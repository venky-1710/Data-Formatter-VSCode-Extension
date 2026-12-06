import type { SettingField } from './settings-schema';

export type SettingsValues = Record<string, string | number | boolean>;

/** Messages sent from the extension host to the webview. */
export type HostToWebviewMessage =
  | { readonly type: 'init'; readonly schema: readonly SettingField[]; readonly values: SettingsValues }
  | { readonly type: 'valuesChanged'; readonly values: SettingsValues };

/** Messages sent from the webview to the extension host. */
export type WebviewToHostMessage =
  | { readonly type: 'ready' }
  | { readonly type: 'updateSetting'; readonly key: string; readonly value: unknown }
  | { readonly type: 'resetDefaults' };
