import * as crypto from 'crypto';
import * as vscode from 'vscode';
import type { FormatterManager } from '../../core/formatter-manager';
import { buildLanguageOptions } from '../../shared/webview/language-options';
import type { PlaygroundHostToWebviewMessage, PlaygroundWebviewToHostMessage } from '../../shared/webview/playground-messages';
import { ConfigurationService } from '../configuration/configuration-service';

const VIEW_TYPE = 'dataFormatter.playground';
const DEFAULT_LANGUAGE = 'json';

/**
 * A standalone "try it now" screen: the user types or pastes code, picks a
 * language, and gets formatted output back by running the real
 * FormatterManager — the exact same formatting pipeline the editor
 * commands use — without touching any open file.
 */
export class PlaygroundPanel {
  private static current: PlaygroundPanel | undefined;

  private readonly panel: vscode.WebviewPanel;
  private readonly disposables: vscode.Disposable[] = [];

  static createOrShow(extensionUri: vscode.Uri, manager: FormatterManager): void {
    if (PlaygroundPanel.current) {
      PlaygroundPanel.current.panel.reveal(vscode.ViewColumn.Active);
      return;
    }

    const panel = vscode.window.createWebviewPanel(VIEW_TYPE, 'Data Formatter Playground', vscode.ViewColumn.Active, {
      enableScripts: true,
      retainContextWhenHidden: true,
      localResourceRoots: [vscode.Uri.joinPath(extensionUri, 'dist')],
    });

    PlaygroundPanel.current = new PlaygroundPanel(panel, extensionUri, manager);
  }

  private constructor(
    panel: vscode.WebviewPanel,
    private readonly extensionUri: vscode.Uri,
    private readonly manager: FormatterManager,
  ) {
    this.panel = panel;
    this.panel.webview.html = this.renderHtml();

    this.panel.webview.onDidReceiveMessage(
      (message: PlaygroundWebviewToHostMessage) => this.handleMessage(message),
      null,
      this.disposables,
    );

    this.panel.onDidDispose(() => this.dispose(), null, this.disposables);
  }

  private handleMessage(message: PlaygroundWebviewToHostMessage): void {
    switch (message.type) {
      case 'ready':
        this.postMessage({ type: 'init', languages: buildLanguageOptions(), defaultLanguage: DEFAULT_LANGUAGE });
        return;
      case 'format':
        void this.format(message.requestId, message.languageId, message.text);
        return;
    }
  }

  private async format(requestId: number, languageId: string, text: string): Promise<void> {
    const options = new ConfigurationService().getFormatOptions();
    const result = await this.manager.format({ languageId, text, options });

    if (result.ok) {
      this.postMessage({ type: 'formatResult', requestId, ok: true, text: result.text });
    } else {
      this.postMessage({ type: 'formatResult', requestId, ok: false, error: result.error.message });
    }
  }

  private postMessage(message: PlaygroundHostToWebviewMessage): void {
    void this.panel.webview.postMessage(message);
  }

  private renderHtml(): string {
    const webview = this.panel.webview;
    const scriptUri = webview.asWebviewUri(vscode.Uri.joinPath(this.extensionUri, 'dist', 'webview-playground.js'));
    const nonce = crypto.randomBytes(16).toString('base64');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${webview.cspSource}; style-src 'unsafe-inline' ${webview.cspSource}; script-src 'nonce-${nonce}';" />
  <title>Data Formatter Playground</title>
</head>
<body>
  <div id="root"></div>
  <script nonce="${nonce}" src="${scriptUri}"></script>
</body>
</html>`;
  }

  private dispose(): void {
    PlaygroundPanel.current = undefined;
    this.panel.dispose();
    while (this.disposables.length) {
      this.disposables.pop()?.dispose();
    }
  }
}
