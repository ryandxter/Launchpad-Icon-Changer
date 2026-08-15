import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { app } from 'electron';

export interface BinaryResolution {
  executable: string;
  argsPrefix: string[];
  isStandaloneBinary: boolean;
}

export class BinaryService {
  /**
   * Resolves the correct execution command for the Python sidecar daemon.
   */
  public static resolveSidecarExecutable(): BinaryResolution {
    const isPackaged = app.isPackaged;

    if (isPackaged) {
      // Packaged production bundle in process.resourcesPath
      const standaloneCandidates = [
        join(process.resourcesPath, 'python', 'darwin', 'mac_icon_studio', 'mac_icon_studio'),
        join(process.resourcesPath, 'python', 'darwin', 'mac_icon_studio'),
        join(process.resourcesPath, 'mac_icon_studio', 'mac_icon_studio'),
        join(process.resourcesPath, 'bin', 'mac_icon_studio')
      ];

      for (const candidate of standaloneCandidates) {
        if (existsSync(candidate)) {
          return {
            executable: candidate,
            argsPrefix: [],
            isStandaloneBinary: true
          };
        }
      }
    }

    // Local precompiled binary check in dist/python/darwin
    const devStandalone = join(app.getAppPath(), 'dist', 'python', 'darwin', 'mac_icon_studio', 'mac_icon_studio');
    if (existsSync(devStandalone)) {
      return {
        executable: devStandalone,
        argsPrefix: [],
        isStandaloneBinary: true
      };
    }

    // Virtualenv python check
    const venvPython = join(app.getAppPath(), '.venv', 'bin', 'python3');
    const scriptPath = join(app.getAppPath(), 'mac_icon_studio.py');

    if (existsSync(venvPython)) {
      return {
        executable: venvPython,
        argsPrefix: [scriptPath],
        isStandaloneBinary: false
      };
    }

    // System Python fallback
    return {
      executable: 'python3',
      argsPrefix: [scriptPath],
      isStandaloneBinary: false
    };
  }
}
