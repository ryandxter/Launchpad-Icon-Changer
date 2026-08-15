import type { Configuration } from 'electron-builder';

const isAdHoc = process.env.CSC_IDENTITY_AUTO_DISCOVERY === 'false' || process.env.AD_HOC === 'true';

const config: Configuration = {
  appId: 'com.launchpad.iconstudio',
  productName: 'Launchpad Icon Studio',
  copyright: 'Copyright © 2026 Launchpad Icon Studio Contributors',

  directories: {
    output: 'dist/bundle',
    buildResources: 'build',
  },

  files: [
    'out/**/*',
    'package.json',
  ],

  extraResources: [
    {
      from: 'dist/python/darwin/mac_icon_studio',
      to: 'python/darwin/mac_icon_studio',
      filter: ['**/*'],
    },
    {
      from: 'dist/bin',
      to: 'bin',
      filter: ['**/*'],
    },
  ],

  mac: {
    icon: 'build/icon.icns',
    category: 'public.app-category.developer-tools',
    target: [
      {
        target: 'dmg',
        arch: ['arm64', 'x64'],
      },
      {
        target: 'zip',
        arch: ['arm64', 'x64'],
      },
    ],
    identity: isAdHoc ? null : undefined,
    hardenedRuntime: true,
    gatekeeperAssess: false,
    entitlements: 'build/entitlements.mac.plist',
    entitlementsInherit: 'build/entitlements.mac.inherit.plist',
    fileAssociations: [
      {
        ext: ['icns'],
        name: 'Apple Icon Image',
        role: 'Editor',
      },
      {
        ext: ['png'],
        name: 'Portable Network Graphics',
        role: 'Viewer',
      },
    ],
  },

  dmg: {
    icon: 'build/icon.icns',
    title: 'Launchpad Icon Studio Installer',
    format: 'UDBZ',
    iconSize: 96,
    window: {
      width: 540,
      height: 380,
    },
    contents: [
      {
        x: 140,
        y: 190,
        type: 'file',
      },
      {
        x: 400,
        y: 190,
        type: 'link',
        path: '/Applications',
      },
    ],
  },
};

export default config;
