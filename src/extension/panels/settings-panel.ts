import * as crypto from 'crypto';
import * as vscode from 'vscode';
import { CONFIG_SECTION } from '../../shared/constants';
import { SETTINGS_SCHEMA, coerceSettingValue, findSettingField } from '../../shared/webview/settings-schema';
import type { HostToWebviewMessage, SettingsValues, WebviewToHostMessage } from '../../shared/webview/messages';

const VIEW_TYPE = 'dataFormatter.settingsDashboard';

/**
 * Owns the single Settings Dashboard webview panel: creates/reveals it,
 * reads the live configuration into the shape the webview expects, applies
 * edits the webview sends back, and keeps the panel in sync when settings
 * change from elsewhere (native Settings UI, workspace file, etc.).
 */
export class SettingsPanel {
  private static current: SettingsPanel | undefined;

  private readonly panel: vscode.WebviewPanel;
  private readonly disposables: vscode.Disposable[] = [];

  static createOrShow(extensionUri: vscode.Uri): void {
    if (SettingsPanel.current) {
      SettingsPanel.current.panel.reveal(vscode.ViewColumn.Active);
      return;
    }

    const panel = vscode.window.createWebviewPanel(VIEW_TYPE, 'Data Formatter Settings', vscode.ViewColumn.Active, {
      enableScripts: true,
      retainContextWhenHidden: true,
      localResourceRoots: [vscode.Uri.joinPath(extensionUri, 'dist')],
    });

    SettingsPanel.current = new SettingsPanel(panel, extensionUri);
  }

  private constructor(
    panel: vscode.WebviewPanel,
    private readonly extensionUri: vscode.Uri,
  ) {
    this.panel = panel;
    this.panel.webview.html = this.renderHtml();

    this.panel.webview.onDidReceiveMessage((message: WebviewToHostMessage) => this.handleMessage(message), null, this.disposables);

    vscode.workspace.onDidChangeConfiguration(
      (event) => {
        if (event.affectsConfiguration(CONFIG_SECTION)) {
          this.postMessage({ type: 'valuesChanged', values: this.readCurrentValues() });
        }
      },
      null,
      this.disposables,
    );

    this.panel.onDidDispose(() => this.dispose(), null, this.disposables);
  }

  private handleMessage(message: WebviewToHostMessage): void {
    switch (message.type) {
      case 'ready':
        this.postMessage({ type: 'init', schema: SETTINGS_SCHEMA, values: this.readCurrentValues() });
        return;
      case 'updateSetting':
        void this.updateSetting(message.key, message.value);
        return;
      case 'resetDefaults':
        void this.resetDefaults();
        return;
    }
  }

  private async resetDefaults(): Promise<void> {
    const config = vscode.workspace.getConfiguration(CONFIG_SECTION);
    await Promise.all(
      SETTINGS_SCHEMA.map((field) => config.update(field.key, undefined, vscode.ConfigurationTarget.Global)),
    );
    this.postMessage({ type: 'valuesChanged', values: this.readCurrentValues() });
  }

  private async updateSetting(key: string, rawValue: unknown): Promise<void> {
    const field = findSettingField(key);
    if (!field) {
      return;
    }
    const coerced = coerceSettingValue(field, rawValue);
    if (coerced === undefined) {
      return;
    }
    const config = vscode.workspace.getConfiguration(CONFIG_SECTION);
    await config.update(key, coerced, vscode.ConfigurationTarget.Global);
  }

  private readCurrentValues(): SettingsValues {
    const config = vscode.workspace.getConfiguration(CONFIG_SECTION);
    const values: Record<string, string | number | boolean> = {};
    for (const field of SETTINGS_SCHEMA) {
      const value = config.get(field.key);
      if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
        values[field.key] = value;
      }
    }
    return values;
  }

  private postMessage(message: HostToWebviewMessage): void {
    void this.panel.webview.postMessage(message);
  }

  private renderHtml(): string {
    const webview = this.panel.webview;
    const scriptUri = webview.asWebviewUri(vscode.Uri.joinPath(this.extensionUri, 'dist', 'webview-settings.js'));
    const nonce = crypto.randomBytes(16).toString('base64');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${webview.cspSource}; style-src 'unsafe-inline' ${webview.cspSource}; script-src 'nonce-${nonce}';" />
  <title>Data Formatter Settings</title>
</head>
<body>
  <div id="root"></div>
  <script nonce="${nonce}" src="${scriptUri}"></script>
</body>
</html>`;
  }

  private dispose(): void {
    SettingsPanel.current = undefined;
    this.panel.dispose();
    while (this.disposables.length) {
      this.disposables.pop()?.dispose();
    }
  }
}
