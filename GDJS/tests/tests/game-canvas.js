describe('gdjs.RuntimeGameRenderer canvas tests', () => {
    let runtimeGame;
    let renderer;
    let gameContainer;

    beforeEach(() => {
        runtimeGame = gdjs.getPixiRuntimeGame();
        renderer = runtimeGame.getRenderer();
        gameContainer = document.createElement('div');
    });

    it('should correctly create standard canvas and domElementsContainer', async () => {
        await renderer.createStandardCanvas(gameContainer);

        const actualGameCanvas = renderer.getCanvas();
        const actualDomElementsContainer = renderer.getDomElementContainer();

        expect(actualGameCanvas).to.not.be(null);
        expect(actualDomElementsContainer).to.not.be(null);
        expect(actualGameCanvas.parentElement).to.be(gameContainer);
        expect(actualDomElementsContainer.parentElement).to.be(gameContainer);
    });

    it('should correctly initialize external canvas and create domElementsContainer', async () => {
        const gameCanvas = document.createElement('canvas');
        gameContainer.appendChild(gameCanvas);
        await renderer.initializeRenderers(gameCanvas);
        renderer.initializeCanvas(gameCanvas);

        const actualGameCanvas = renderer.getCanvas();
        const actualDomElementsContainer = renderer.getDomElementContainer();

        expect(actualGameCanvas).to.not.be(null);
        expect(actualDomElementsContainer).to.not.be(null);
        expect(actualGameCanvas).to.be(gameCanvas);
        expect(actualDomElementsContainer.parentElement).to.be(gameContainer);
    });

    it('should remove canvas and domElementsContainer on dispose', async () => {
        await renderer.createStandardCanvas(gameContainer);

        const actualGameCanvas = renderer.getCanvas();
        const actualDomElementsContainer = renderer.getDomElementContainer();

        expect(actualGameCanvas).to.not.be(null);
        expect(actualDomElementsContainer).to.not.be(null);
        expect(actualGameCanvas.parentElement).to.be(gameContainer);
        expect(actualDomElementsContainer.parentElement).to.be(gameContainer);

        runtimeGame.dispose(true);

        const actualGameCanvasAfterDispose = renderer.getCanvas();
        const actualDomElementsContainerAfterDispose = renderer.getDomElementContainer();

        expect(actualGameCanvasAfterDispose).to.be(null);
        expect(actualDomElementsContainerAfterDispose).to.be(null);

        expect(gameContainer.childNodes.length).to.be(0);
    });
});

['none', 'MSAA'].forEach((antialiasingMode) => {
    describe('gdjs.RuntimeGameRenderer shared stencil buffer (' + antialiasingMode + ')', () => {
        let runtimeGame;
        let renderer;

        beforeEach(async () => {
            runtimeGame = gdjs.getPixiRuntimeGame({
                propertiesOverrides: {
                    windowWidth: 32,
                    windowHeight: 16,
                    antialiasingMode,
                },
            });
            renderer = runtimeGame.getRenderer();
            await renderer.createStandardCanvas(document.createElement('div'));
        });

        afterEach(() => runtimeGame.dispose(true));

        it('initializes a stencil-enabled PixiJS WebGL context', () => {
            const pixiRenderer = renderer.getPIXIRenderer();
            expect(pixiRenderer).to.not.be(null);
            const gl = pixiRenderer.gl;

            expect(gl.getParameter(gl.FRAMEBUFFER_BINDING)).to.be(null);
            expect(gl.getContextAttributes().stencil).to.be(true);
            expect(gl.getParameter(gl.STENCIL_BITS)).to.be.greaterThan(0);
        });
    });
});
