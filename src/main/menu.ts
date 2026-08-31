import { app, Menu, MenuItemConstructorOptions, shell } from 'electron';

export function setupApplicationMenu(): void {
  app.setName('Launchpad Icon Studio');

  if (process.platform === 'darwin') {
    app.setAboutPanelOptions({
      applicationName: 'Launchpad Icon Studio',
      applicationVersion: '3.1.0',
      version: '3.1.0',
      copyright: 'Copyright © 2026 Launchpad Icon Studio Contributors',
      credits: 'Powered by Electron, Vite, Tailwind CSS v4, Google Antigravity & PyObjC Cocoa Engine',
      website: 'https://github.com/ryandxter/Launchpad-Icon-Changer'
    });
  }

  const isMac = process.platform === 'darwin';

  const template: MenuItemConstructorOptions[] = [
    ...(isMac
      ? [
          {
            label: app.name,
            submenu: [
              { role: 'about' as const },
              { type: 'separator' as const },
              {
                label: 'Preferences...',
                accelerator: 'CmdOrCtrl+,',
                click: (): void => {
                  // Forward to renderer if needed
                }
              },
              { type: 'separator' as const },
              { role: 'services' as const },
              { type: 'separator' as const },
              { role: 'hide' as const },
              { role: 'hideOthers' as const },
              { role: 'unhide' as const },
              { type: 'separator' as const },
              { role: 'quit' as const }
            ]
          }
        ]
      : []),
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' }
      ]
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' }
      ]
    },
    {
      label: 'Window',
      submenu: [
        { role: 'minimize' },
        { role: 'zoom' },
        ...(isMac
          ? [
              { type: 'separator' as const },
              { role: 'front' as const },
              { type: 'separator' as const },
              { role: 'window' as const }
            ]
          : [{ role: 'close' as const }])
      ]
    },
    {
      role: 'help',
      submenu: [
        {
          label: 'GitHub Documentation',
          click: async (): Promise<void> => {
            await shell.openExternal('https://github.com/ryandxter/Launchpad-Icon-Changer');
          }
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}
