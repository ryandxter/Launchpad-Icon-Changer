export const APP_NAME = 'Launchpad Icon Studio';
export const DEFAULT_PORT = 8999;

export * from './ipc-config';

export interface AppInfo {
  name: string;
  bundle_id: string;
  path: string;
  icon_path?: string;
  has_custom_icon: boolean;
  status?: string;
}

export interface ApiResponse<T = unknown> {
  status: string;
  message?: string;
  data?: T;
  error?: string;
}
