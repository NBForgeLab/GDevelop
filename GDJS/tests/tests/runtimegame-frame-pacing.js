describe('RuntimeGame frame pacing', function () {
  const startGame = (maximumFps) => {
    const game = gdjs.getPixiRuntimeGame({
      propertiesOverrides: { maxFPS: maximumFps },
    });
    const elapsedTimes = [];
    let tick;
    sinon.stub(game, 'hasScene').returns(true);
    sinon.stub(game, '_getFirstSceneName').returns('');
    sinon.stub(game, '_forceGameResolutionUpdate');
    sinon.stub(game, '_setupGameVisibilityEvents');
    sinon.stub(game._watermark, 'displayAtStartup');
    sinon.stub(game.getRenderer(), 'startGameLoop').callsFake((callback) => {
      tick = callback;
    });
    sinon.stub(game.getSceneStack(), 'step').callsFake((elapsedTime) => {
      elapsedTimes.push(elapsedTime);
      return true;
    });
    game.startGameLoop();
    return { game, tick, elapsedTimes };
  };

  it('runs 60 game frames across 100 display callbacks without losing simulation time', function () {
    const { tick, elapsedTimes } = startGame(60);
    for (let callback = 0; callback < 100; callback++) tick(10);

    expect(elapsedTimes.length).to.be(60);
    expect(elapsedTimes.reduce((total, elapsed) => total + elapsed, 0)).to.be(
      1000
    );
    expect(new Set(elapsedTimes).size).to.be(2);
  });

  it('follows a display running close to 60 Hz without intentional frame halving', function () {
    const { tick, elapsedTimes } = startGame(60);
    for (let callback = 0; callback < 120; callback++) tick(1000 / 59.94);

    expect(elapsedTimes.length).to.be(120);
  });

  [60, 75, 144].forEach((refreshRate) => {
    it('schedules 60 FPS at ' + refreshRate + ' Hz', function () {
      const { tick, elapsedTimes } = startGame(60);
      for (let callback = 0; callback < refreshRate * 10; callback++) {
        tick(1000 / refreshRate);
      }

      expect(elapsedTimes.length).to.be(600);
    });
  });

  it('uses actual elapsed time after a stall and never runs multiple steps per callback', function () {
    const { tick, elapsedTimes } = startGame(60);
    tick(10);
    tick(190);
    expect(elapsedTimes).to.eql([200]);
    tick(10);
    expect(elapsedTimes).to.eql([200]);
    tick(10);
    expect(elapsedTimes).to.eql([200, 20]);
  });

  it('keeps pending simulation time when the frame limit changes', function () {
    const { game, tick, elapsedTimes } = startGame(30);
    tick(10);
    game.setMaximumFps(0);
    expect(game.getMaximumFps()).to.be(0);
    tick(10);
    tick(10);
    expect(elapsedTimes).to.eql([20, 10]);
  });

  it('tracks step start time during a step and records duration afterwards', function () {
    const game = gdjs.getPixiRuntimeGame({
      propertiesOverrides: { maxFPS: 0 },
    });
    let tick;
    let startTimeDuringStep = NaN;
    sinon.stub(game, 'hasScene').returns(true);
    sinon.stub(game, '_getFirstSceneName').returns('');
    sinon.stub(game, '_forceGameResolutionUpdate');
    sinon.stub(game, '_setupGameVisibilityEvents');
    sinon.stub(game._watermark, 'displayAtStartup');
    sinon.stub(game.getRenderer(), 'startGameLoop').callsFake((callback) => {
      tick = callback;
    });
    sinon.stub(game.getSceneStack(), 'step').callsFake(() => {
      startTimeDuringStep = game.getCurrentStepStartTime();
      return true;
    });

    expect(Number.isNaN(game.getCurrentStepStartTime())).to.be(true);
    expect(game.getLastStepDuration()).to.be(Infinity);

    game.startGameLoop();
    tick(16);

    expect(Number.isFinite(startTimeDuringStep)).to.be(true);
    expect(Number.isNaN(game.getCurrentStepStartTime())).to.be(true);
    expect(Number.isFinite(game.getLastStepDuration())).to.be(true);
    expect(game.getLastStepDuration()).to.be.greaterThan(-1);
  });
});
