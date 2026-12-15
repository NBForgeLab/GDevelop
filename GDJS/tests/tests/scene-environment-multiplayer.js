// @ts-check

describe('Multiplayer scene environment', () => {
  /** @type {Array<{ game: gdjs.RuntimeGame, container: HTMLDivElement }>} */
  const games = [];

  afterEach(() => {
    for (const { game, container } of games.splice(0)) {
      game.dispose(true);
      container.remove();
    }
  });

  const createPlayer = async () => {
    /** @type {LayoutData} */
    const sceneData = {
      name: 'World',
      mangledName: 'World',
      title: '',
      r: 0,
      v: 0,
      b: 0,
      stopSoundsOnStartup: false,
      renderer3DWorldScale: 1,
      objects: [],
      objectsGroups: [],
      instances: [],
      behaviorsSharedData: [],
      usedResources: [],
      variables: [],
      uiSettings: {
        grid: false,
        gridType: 'rectangular',
        gridWidth: 10,
        gridHeight: 10,
        gridOffsetX: 0,
        gridOffsetY: 0,
        gridColor: 0,
        gridAlpha: 1,
        snap: false,
        windowMask: false,
      },
      layers: ['', 'Props'].map((name) => ({
        name,
        renderingType: '3d',
        visibility: true,
        cameras: [],
        effects: [],
        ambientLightColorR: 0,
        ambientLightColorG: 0,
        ambientLightColorB: 0,
        isLightingLayer: false,
        followBaseLayerCamera: false,
      })),
      environmentEffects: [
        {
          name: 'LocalSun',
          effectType: 'Scene3D::DirectionalLight',
          doubleParameters: { intensity: 1.65 },
          stringParameters: {},
          booleanParameters: {},
        },
      ],
    };
    const game = gdjs.getPixiRuntimeGame({ layouts: [sceneData] });
    const container = document.createElement('div');
    games.push({ game, container });
    document.body.appendChild(container);
    await game.getRenderer().createStandardCanvas(container);
    const scene = new gdjs.RuntimeScene(game);
    scene.loadFromScene({ sceneData, usedExtensionsWithVariablesData: [] });
    const local = scene.getVariables().get('MyGraphicsPreference');
    gdjs.multiplayerVariablesManager.disableVariableSynchronization(
      scene,
      local
    );
    const shared = scene.getVariables().get('Daylight');
    const clientOwned = scene.getVariables().get('PlayerTwoScore');
    clientOwned.setPlayerOwnership(2);
    const actions = gdjs.evtTools.camera;
    return {
      scene,
      local,
      shared,
      clientOwned,
      manager: gdjs.makeMultiplayerMessageManager(),
      read: () =>
        actions.getEnvironmentEffectNumber(scene, 'LocalSun', 'intensity'),
      /** @param {number} intensity */
      write: (intensity) =>
        actions.setEnvironmentEffectDoubleParameter(
          scene,
          'LocalSun',
          'intensity',
          intensity
        ),
    };
  };

  it('keeps preferences local while exchanging owned scene variables in both directions', async () => {
    const host = await createPlayer();
    const client = await createPlayer();
    client.scene.networkId = host.scene.getOrCreateNetworkId();
    host.write(3);
    client.write(0.5);
    host.local.setNumber(3);
    client.local.setNumber(0.5);
    host.shared.setNumber(2);
    client.clientOwned.setNumber(25);
    const actions = gdjs.evtTools.camera;
    actions.enableEnvironmentEffect(host.scene, 'LocalSun', false);

    // Only the peer transport is replaced. The scene message builders, player
    // ownership checks and receiving handlers run as in the multiplayer extension.
    const mp = gdjs.multiplayer;
    const original = {
      hostPeerId: mp.hostPeerId,
      playerNumber: mp.playerNumber,
      _isReadyToSendOrReceiveGameUpdateMessages:
        mp._isReadyToSendOrReceiveGameUpdateMessages,
    };
    const transport = gdjs.multiplayerPeerJsHelper;
    /** @type {Map<string, gdjs.multiplayerPeerJsHelper.IMessagesList>} */
    const inbox = new Map();
    try {
      mp.hostPeerId = 'host';
      mp._isReadyToSendOrReceiveGameUpdateMessages = true;
      gdjs.multiplayerPeerJsHelper = {
        ...transport,
        getCurrentId: () => (mp.playerNumber === 1 ? 'host' : 'client'),
        getAllPeers: () => [mp.playerNumber === 1 ? 'client' : 'host'],
        getAllMessagesMap: () => inbox,
        sendDataTo: async (ids, name, data) => {
          if (!ids.length) return;
          const messages = new transport.MessagesList(name);
          messages.pushMessage(
            JSON.parse(JSON.stringify(data)),
            gdjs.multiplayerPeerJsHelper.getCurrentId()
          );
          inbox.set(name, messages);
        },
      };
      mp.playerNumber = 1;
      host.manager.handleUpdateSceneMessagesToSend(host.scene);
      expect(inbox.size).to.be(1);
      const packet = JSON.stringify(
        Array.from(inbox.values(), (list) => list.getMessages())
      );
      expect(packet).not.to.contain('MyGraphicsPreference');
      expect(packet).not.to.contain('LocalSun');
      mp.playerNumber = 2;
      client.manager.handleUpdateSceneMessagesReceived(client.scene);
      inbox.clear();
      expect(client.shared.getAsNumber()).to.be(2);
      expect(client.local.getAsNumber()).to.be(0.5);
      expect(client.read()).to.be(0.5);
      expect(
        actions.isEnvironmentEffectEnabled(client.scene, 'LocalSun')
      ).to.be(true);

      // Opting in requires a separate event applying the synchronized value.
      client.write(client.shared.getAsNumber());
      expect(client.read()).to.be(2);
      client.manager.handleUpdateSceneMessagesToSend(client.scene);
      expect(inbox.size).to.be(1);
      mp.playerNumber = 1;
      host.manager.handleUpdateSceneMessagesReceived(host.scene);
      expect(host.clientOwned.getAsNumber()).to.be(25);
      expect(host.local.getAsNumber()).to.be(3);
      expect(host.read()).to.be(3);
      expect(actions.isEnvironmentEffectEnabled(host.scene, 'LocalSun')).to.be(
        false
      );
    } finally {
      gdjs.multiplayerPeerJsHelper = transport;
      Object.assign(mp, original);
    }
  });

  it('does not serialize scene lighting as a layer effect even with explicit layer and visual sync', async () => {
    const host = await createPlayer();
    const client = await createPlayer();
    host.write(3);
    client.write(0.5);
    host.scene.getLayer('Props').show(false);
    const snapshot = host.scene.getNetworkSyncData({
      playerNumber: 1,
      isHost: true,
      syncLayers: true,
      syncSceneVisualProps: true,
    });
    if (!snapshot || !snapshot.layers)
      throw new Error('Missing layer snapshot');
    expect(snapshot.layers[''].effects).to.eql({});
    expect(snapshot.layers.Props.effects).to.eql({});
    expect(JSON.stringify(snapshot)).not.to.contain('LocalSun');
    client.scene.updateFromNetworkSyncData(
      JSON.parse(JSON.stringify(snapshot)),
      {}
    );
    expect(client.scene.getLayer('Props').isVisible()).to.be(false);
    expect(client.read()).to.be(0.5);
    expect(host.read()).to.be(3);
  });
});
