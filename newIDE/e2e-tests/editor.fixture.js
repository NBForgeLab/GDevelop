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

      const app = await electron.launch({
        executablePath,
        args: [
          path.join(desktopDirectory, 'app'),
          `--user-data-dir=${testInfo.outputPath('profile')}`,
          '--disable-update-check',
          ...(projectFile
            ? [path.join(projectDirectory, path.basename(projectFile))]
            : []),
        ],
        cwd: desktopDirectory,
        env: { ...process.env, GDEVELOP_DEV_SERVER_URL: baseURL },
      });
      try {
        // The development build opens DevTools, which can appear before the editor.
        const isEditorWindow = (page) => page.url().startsWith(`${baseURL}/`);
        const page =
          app.windows().find(isEditorWindow) ||
          (await app.waitForEvent('window', {
            predicate: isEditorWindow,
            timeout: 60_000,
          }));
        const browserWindow = await app.browserWindow(page);
        await browserWindow.evaluate((window) =>
          window.webContents.closeDevTools()
        );
        await browserWindow.dispose();
        await use({ page, projectDirectory });
      } finally {
        await app.close();
      }
      return;
    }

    const browser = await playwright.chromium.launch({ headless });
    try {
      const context = await browser.newContext({ baseURL, locale });
      let projectServer;
      try {
        const page = await context.newPage();
        const editorUrl = new URL('/', baseURL);
        if (projectFile) {
          projectServer = await serveProject(projectFile);
          editorUrl.searchParams.set('project', projectServer.url);
        }
        await page.goto(editorUrl.href, { waitUntil: 'domcontentloaded' });
        await use({ page });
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

module.exports = { test, expect };
