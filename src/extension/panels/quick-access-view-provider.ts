import * as vscode from 'vscode';

/**
 * The Activity Bar sidebar view: a small, always-available panel with one
 * click to the Playground (the primary "just try it" action) and a
 * shortcut to the Settings Dashboard. Uses plain command-URI links rather
 * than a script bundle, since a tiny nav panel doesn't need React.
 */
export class QuickAccessViewProvider implements vscode.WebviewViewProvider {
  resolveWebviewView(webviewView: vscode.WebviewView): void {
    webviewView.webview.options = {
      enableCommandUris: true,
    };
    webviewView.webview.html = this.renderHtml();
  }

  private renderHtml(): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline';" />
  <style>
    body {
      font-family: var(--vscode-font-family);
      color: var(--vscode-foreground);
      padding: 12px;
    }
    p {
      color: var(--vscode-descriptionForeground);
      font-size: 0.9em;
      margin-top: 0;
    }
    .button {
      display: block;
      text-align: center;
      text-decoration: none;
      border-radius: 2px;
      padding: 6px 10px;
      margin-bottom: 8px;
      font-size: 0.9em;
    }
    .primary {
      background-color: var(--vscode-button-background);
      color: var(--vscode-button-foreground);
    }
    .primary:hover {
      background-color: var(--vscode-button-hoverBackground);
    }
    .secondary {
      background-color: var(--vscode-button-secondaryBackground, transparent);
      color: var(--vscode-button-secondaryForeground, var(--vscode-foreground));
      border: 1px solid var(--vscode-button-border, var(--vscode-widget-border, rgba(128, 128, 128, 0.4)));
    }
    .secondary:hover {
      background-color: var(--vscode-button-secondaryHoverBackground, rgba(128, 128, 128, 0.15));
    }
  </style>
</head>
<body>
  <p>Format code or tune settings without leaving the sidebar.</p>
  <a class="button primary" href="command:dataFormatter.openPlayground">Open Playground</a>
  <a class="button secondary" href="command:dataFormatter.openSettingsDashboard">Open Settings Dashboard</a>
</body>
</html>`;
  }
}
