(() => {
  function createMockCallback() {
    let callCount = 0;
    function call() {
      callCount++;
    }
    call.expectToHaveBeenCalled = () => {
      expect(callCount).to.not.be(0);
    };
    call.expectToHaveBeenCalledOnce = () => {
      expect(callCount).to.be(1);
    };
    call.expectToNotHaveBeenCalled = () => {
      expect(callCount).to.be(0);
    };
    return call;
  }

  describe('gdjs.AsyncTaskManager', function () {
    class NeverResolvingTask extends gdjs.AsyncTask {
      update() {
        return false;
      }
    }

    const runtimeGame = gdjs.getPixiRuntimeGame();
    const runtimeScene = new gdjs.RuntimeScene(runtimeGame);
    const asyncTasksManager = runtimeScene.getAsyncTasksManager();

    this.beforeEach(() => asyncTasksManager.clearTasks());

    it('should call a resolved callback', function () {
      const cb = createMockCallback();
      asyncTasksManager.addTask(new gdjs.ResolveTask(), cb);
      cb.expectToNotHaveBeenCalled();
      asyncTasksManager.processTasks(runtimeScene);
      cb.expectToHaveBeenCalled();
    });

    it('should not call callbacks twice', function () {
      const cb = createMockCallback();
      asyncTasksManager.addTask(new gdjs.ResolveTask(), cb);
      cb.expectToNotHaveBeenCalled();
      asyncTasksManager.processTasks(runtimeScene);
      asyncTasksManager.processTasks(runtimeScene);
      cb.expectToHaveBeenCalledOnce();
    });

    it('should not call an unresolved callback', function () {
      const cb = createMockCallback();
      asyncTasksManager.addTask(new NeverResolvingTask(), cb);
      cb.expectToNotHaveBeenCalled();
      asyncTasksManager.processTasks(runtimeScene);
      cb.expectToNotHaveBeenCalled();
    });
  });

  describe('gdjs.PromiseTask', function () {
    const runtimeGame = gdjs.getPixiRuntimeGame();
    const runtimeScene = new gdjs.RuntimeScene(runtimeGame);
    const asyncTasksManager = runtimeScene.getAsyncTasksManager();

    it('exposes the fulfilled result and runs the callback once', async () => {
      const task = new gdjs.PromiseTask(Promise.resolve(42));
      const cb = createMockCallback();
      asyncTasksManager.addTask(task, cb);
      cb.expectToNotHaveBeenCalled();
      asyncTasksManager.processTasks(runtimeScene);
      cb.expectToNotHaveBeenCalled();
      expect(await task.promise).to.be(42);
      cb.expectToNotHaveBeenCalled();
      asyncTasksManager.processTasks(runtimeScene);
      asyncTasksManager.processTasks(runtimeScene);
      cb.expectToHaveBeenCalledOnce();
    });

    it('logs a rejected Promise and completes its callback once with no result', async () => {
      const originalOutput = gdjs.Logger.getLoggerOutput();
      /** @type {Array<string>} */
      const errors = [];
      try {
        gdjs.Logger.setLoggerOutput({
          log(_group, message, type) {
            if (type === 'error') errors.push(message);
          },
        });
        const task = new gdjs.PromiseTask(
          Promise.reject(new Error('expected test rejection'))
        );
        const cb = createMockCallback();
        asyncTasksManager.addTask(task, cb);
        expect(await task.promise).to.be(undefined);
        cb.expectToNotHaveBeenCalled();
        asyncTasksManager.processTasks(runtimeScene);
        asyncTasksManager.processTasks(runtimeScene);
        cb.expectToHaveBeenCalledOnce();
        expect(errors).to.have.length(1);
        expect(errors[0]).to.contain('expected test rejection');
      } finally {
        gdjs.Logger.setLoggerOutput(originalOutput);
      }
    });
  });

  describe('gdjs.WaitTask', () => {
    const runtimeGame = gdjs.getPixiRuntimeGame();
    const runtimeScene = new gdjs.RuntimeScene(runtimeGame);
    const asyncTasksManager = runtimeScene.getAsyncTasksManager();
    const timeManager = runtimeScene.getTimeManager();

    it('Should resolve when the time has elapsed', async () => {
      const cb = createMockCallback();
      asyncTasksManager.addTask(
        new gdjs.evtTools.runtimeScene.WaitTask(1000),
        cb
      );
      cb.expectToNotHaveBeenCalled();
      timeManager.update(500, 0);
      cb.expectToNotHaveBeenCalled();
      asyncTasksManager.processTasks(runtimeScene);
      cb.expectToNotHaveBeenCalled();
      timeManager.update(500, 0);
      cb.expectToNotHaveBeenCalled();
      asyncTasksManager.processTasks(runtimeScene);
      cb.expectToHaveBeenCalled();
    });
  });
})();
