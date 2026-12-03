// @ts-check

describe('Leaderboards', () => {
  it('reports an unexpected authentication rejection to the leaderboard view', async () => {
    const sandbox = sinon.createSandbox();
    sandbox.useFakeTimers();
    const previousProjectData = gdjs.projectData;
    const game = gdjs.getPixiRuntimeGame();
    const scene = new gdjs.RuntimeScene(game);
    const container = document.createElement('div');
    try {
      gdjs.projectData = game.getGameData();
      sandbox
        .stub(game.getRenderer(), 'getDomElementContainer')
        .returns(container);
      sandbox.stub(window, 'fetch').resolves(new Response());
      sandbox.stub(gdjs.Logger.getLoggerOutput(), 'log');

      await gdjs.evtTools.leaderboards.displayLeaderboard(scene, 'test', false);
      const iframe = container.querySelector('iframe');
      if (!iframe) throw new Error('Expected the leaderboard view iframe.');
      const postMessage = sandbox.spy();
      Object.defineProperty(iframe, 'contentWindow', {
        value: { postMessage },
      });
      window.dispatchEvent(
        new MessageEvent('message', { data: 'leaderboardViewLoaded' })
      );

      const authenticationTask = new gdjs.PromiseTask(
        Promise.reject(new Error('test authentication failure'))
      );
      sandbox
        .stub(gdjs.playerAuthentication, 'openAuthenticationWindow')
        .returns(authenticationTask);
      window.dispatchEvent(
        new MessageEvent('message', {
          data: { id: 'openPlayerAuthentication' },
        })
      );
      await authenticationTask.promise;

      expect(postMessage.calledOnce).to.be(true);
      expect(postMessage.firstCall.args).to.eql([
        { id: 'onPlayerAuthenticationErrored' },
        'https://gd.games',
      ]);
    } finally {
      gdjs.evtTools.leaderboards.closeLeaderboardView(scene);
      gdjs.projectData = previousProjectData;
      sandbox.restore();
    }
  });

  describe('formatPlayerName', () => {
    it('it returns name if correct', () => {
      expect(gdjs.evtTools.leaderboards.formatPlayerName('PlayerName')).to.be(
        'PlayerName'
      );
    });

    it('it returns name with underscores instead of whitespaces except for leading and trailing ones that are removed', () => {
      expect(
        gdjs.evtTools.leaderboards.formatPlayerName('\tMy Player Name  ')
      ).to.be('My_Player_Name');
    });

    it("it doesn't change a name with vertical bars and hyphens", () => {
      expect(gdjs.evtTools.leaderboards.formatPlayerName('Pla-yer|Name')).to.be(
        'Pla-yer|Name'
      );
    });

    it('it truncates name if longer than 30', () => {
      expect(
        gdjs.evtTools.leaderboards.formatPlayerName(
          'aPlayerNameTh4tIsT00LongToBeSaved'
        )
      ).to.be('aPlayerNameTh4tIsT00LongToBeSa');
    });

    it('it generates a predefined player name with a random number if input is void/wrong type/empty', () => {
      expect(gdjs.evtTools.leaderboards.formatPlayerName(null)).to.be('');
      expect(gdjs.evtTools.leaderboards.formatPlayerName(undefined)).to.be('');
      expect(gdjs.evtTools.leaderboards.formatPlayerName('')).to.be('');

      expect(gdjs.evtTools.leaderboards.formatPlayerName(5)).to.be('');
      expect(gdjs.evtTools.leaderboards.formatPlayerName(() => {})).to.be('');
    });

    it('it removes accents from latin letters', () => {
      expect(gdjs.evtTools.leaderboards.formatPlayerName('plâyèrÏonisé')).to.be(
        'playerIonise'
      );
    });

    it('it removes non-accepted characters in a long name', () => {
      expect(
        gdjs.evtTools.leaderboards.formatPlayerName(
          'aＰιΥÉᚱｎÀⅯeThatᎥsTooⅬonᏀToBeՏaѵÊĐThisPartAppears'
        )
      ).to.be('aEAeThatsTooonToBeaEThisPartAp');
    });
  });
});
