const path = require('node:path');
const { cp, mkdir, readFile, realpath } = require('node:fs/promises');
const { createServer } = require('node:http');
const { test: base, expect, _electron: electron } = require('@playwright/test');

const desktopDirectory = path.join(__dirname, '../electron-app');

const serveProject = async (projectFile) => {
  const directory = await realpath(path.dirname(projectFile));
  const server = createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(
        new URL(request.url, 'http://localhost').pathname
      );
      const file = await realpath(path.resolve(directory, '.' + pathname));
      if (!file.startsWith(directory + path.sep)) {
        response.writeHead(404).end();
        return;
      }
      const contents = await readFile(file);
      response
        .writeHead(200, {
          'Access-Control-Allow-Origin': '*',
          'Content-Type': file.endsWith('.json')
            ? 'application/json'
            : 'application/octet-stream',
        })
        .end(contents);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  return {
    url: `http://127.0.0.1:${server.address().port}/${encodeURIComponent(path.basename(projectFile))}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
};

const test = base.extend({
  projectFile: ['', { option: true }],
  editor: async (
    { baseURL, locale, headless, playwright, projectFile },
    use,
    testInfo
  ) => {
    if (testInfo.project.name === 'electron') {
      const executablePath = require(
        require.resolve('electron', {
          paths: [desktopDirectory],
        })
      );
      const projectDirectory = testInfo.outputPath('projects');
      await mkdir(projectDirectory, { recursive: true });
      if (projectFile)
        await cp(path.dirname(projectFile), projectDirectory, {
          recursive: true,
        });

      const launch = (file) =>
        electron.launch({
          executablePath,
          args: [
            path.join(desktopDirectory, 'app'),
            `--user-data-dir=${testInfo.outputPath('profile')}`,
            '--disable-update-check',
            '--disable-extensions',
            // Closing DevTools while Electron is docking its native window
            // can race initial focus on Windows. Start without opening it.
            '--no-dev-tools',
            ...(file ? [path.join(projectDirectory, path.basename(file))] : []),
          ],
          cwd: desktopDirectory,
          env: { ...process.env, GDEVELOP_DEV_SERVER_URL: baseURL },
        });
      const getEditorPage = async (app) => {
        const isEditorWindow = (page) => page.url().startsWith(`${baseURL}/`);
        const page =
          app.windows().find(isEditorWindow) ||
          (await app.waitForEvent('window', {
            predicate: isEditorWindow,
            timeout: 60_000,
          }));
        const browserWindow = await app.browserWindow(page);
        await browserWindow.evaluate((window) => {
          // Playwright waits for animation frames even when the test window
          // is covered by another application on the desktop.
          window.webContents.setBackgroundThrottling(false);
        });
        await browserWindow.dispose();
        return page;
      };
      let app = await launch(projectFile);
      try {
        await use({
          page: await getEditorPage(app),
          projectDirectory,
          // Native context menus are separate from the renderer DOM. Observe
          // the actual popup event in this isolated Electron process.
          inspectContextMenu: async (open, choose) => {
            const observer = await app.evaluateHandle(
              ({ Menu, BrowserWindow }, labelToClick) => {
                const popup = Menu.prototype.popup;
                const state = {
                  items: null,
                  restore: () => {
                    Menu.prototype.popup = popup;
                  },
                };
                Menu.prototype.popup = function (...args) {
                  state.restore();
                  this.once('menu-will-show', () => {
                    state.items = this.items.map(
                      ({ label, enabled, visible }) => ({
                        label,
                        enabled,
                        visible,
                      })
                    );
                    const item = this.items.find(
                      (item) => item.label === labelToClick
                    );
                    setImmediate(() => {
                      this.closePopup();
                      if (item?.enabled && item.visible)
                        item.click(item, BrowserWindow.getFocusedWindow(), {});
                    });
                  });
                  return popup.apply(this, args);
                };
                return state;
              },
              choose
            );
            try {
              await open();
              await expect
                .poll(() => observer.evaluate((state) => state.items))
                .not.toBeNull();
              return await observer.evaluate((state) => state.items);
            } finally {
              await observer.evaluate((state) => state.restore());
              await observer.dispose();
            }
          },
          reopen: async (file) => {
            await app.close();
            app = await launch(file);
            return getEditorPage(app);
          },
        });
      } finally {
        await app.close();
      }
      return;
    }

    // Opt into the full installed browser for hardware-backed WebGL runs.
    const browser = await playwright.chromium.launch({
      headless,
      channel: process.env.GDEVELOP_TEST_BROWSER_CHANNEL || undefined,
    });
    try {
      let context = await browser.newContext({ baseURL, locale });
      let projectServer;
      try {
        const page = await context.newPage();
        const editorUrl = new URL('/', baseURL);
        if (projectFile) {
          projectServer = await serveProject(projectFile);
          editorUrl.searchParams.set('project', projectServer.url);
        }
        await page.goto(editorUrl.href, { waitUntil: 'domcontentloaded' });
        await use({
          page,
          reopen: async (file) => {
            await context.close();
            await projectServer?.close();
            projectServer = await serveProject(file);
            context = await browser.newContext({ baseURL, locale });
            const reopened = await context.newPage();
            editorUrl.searchParams.set('project', projectServer.url);
            await reopened.goto(editorUrl.href, {
              waitUntil: 'domcontentloaded',
            });
            return reopened;
          },
        });
      } finally {
        try {
          await context.close();
        } finally {
          await projectServer?.close();
        }
      }
    } finally {
      await browser.close();
    }
  },
});

// A click starts an asynchronous write. Wait for the editor to finish writing
// and verifying the file before reading it, including on a second save.
const saveLocalProject = async (page, file) => {
  const saved = page.getByText('Project properly saved', { exact: true });
  await expect(saved).toBeHidden();
  await page.locator('#toolbar-save-button').click();
  await expect(saved).toBeVisible();
  return JSON.parse(await readFile(file, 'utf8'));
};

module.exports = { test, expect, saveLocalProject };
