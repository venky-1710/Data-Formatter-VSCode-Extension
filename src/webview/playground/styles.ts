export const STYLES = `
  html, body {
    height: 100%;
    margin: 0;
  }

  body {
    font-family: var(--vscode-font-family);
    color: var(--vscode-foreground);
    background-color: var(--vscode-editor-background);
    display: flex;
    flex-direction: column;
  }

  main {
    display: flex;
    flex-direction: column;
    height: 100vh;
    padding: 16px 20px 20px;
    box-sizing: border-box;
  }

  header {
    margin-bottom: 12px;
  }

  .title-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .icon {
    font-size: 1.1em;
    color: var(--vscode-charts-blue, var(--vscode-textLink-foreground));
  }

  h1 {
    font-size: 1.3em;
    font-weight: 600;
    margin: 0;
  }

  .subtitle {
    color: var(--vscode-descriptionForeground);
    margin: 4px 0 0;
  }

  .loading {
    color: var(--vscode-descriptionForeground);
    padding: 16px 0;
  }

  .toolbar {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 12px;
    flex-wrap: wrap;
  }

  .toolbar label {
    font-weight: 600;
    font-size: 0.9em;
  }

  .toolbar select {
    background-color: var(--vscode-input-background);
    color: var(--vscode-input-foreground);
    border: 1px solid var(--vscode-input-border, transparent);
    border-radius: 2px;
    padding: 4px 6px;
    min-width: 160px;
  }

  .primary-button,
  .secondary-button,
  .copy-button {
    border-radius: 2px;
    padding: 5px 14px;
    cursor: pointer;
    font-size: 0.9em;
    border: 1px solid transparent;
  }

  .primary-button {
    background-color: var(--vscode-button-background);
    color: var(--vscode-button-foreground);
    margin-left: auto;
  }

  .primary-button:hover:not(:disabled) {
    background-color: var(--vscode-button-hoverBackground);
  }

  .primary-button:disabled {
    opacity: 0.6;
    cursor: default;
  }

  .secondary-button,
  .copy-button {
    background-color: var(--vscode-button-secondaryBackground, transparent);
    color: var(--vscode-button-secondaryForeground, var(--vscode-foreground));
    border-color: var(--vscode-button-border, var(--vscode-widget-border, rgba(128, 128, 128, 0.4)));
  }

  .secondary-button:hover,
  .copy-button:hover {
    background-color: var(--vscode-button-secondaryHoverBackground, rgba(128, 128, 128, 0.15));
  }

  .panes {
    display: flex;
    gap: 16px;
    flex: 1;
    min-height: 0;
  }

  .pane {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
    border: 1px solid var(--vscode-widget-border, rgba(128, 128, 128, 0.2));
    border-radius: 4px;
    overflow: hidden;
  }

  .pane-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 6px 10px;
    font-size: 0.85em;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--vscode-descriptionForeground);
    background-color: var(--vscode-sideBar-background, rgba(128, 128, 128, 0.06));
    border-bottom: 1px solid var(--vscode-widget-border, rgba(128, 128, 128, 0.2));
  }

  .code-area {
    flex: 1;
    resize: none;
    border: none;
    outline: none;
    padding: 12px;
    font-family: var(--vscode-editor-font-family, monospace);
    font-size: var(--vscode-editor-font-size, 13px);
    background-color: var(--vscode-editor-background);
    color: var(--vscode-editor-foreground, var(--vscode-foreground));
  }

  .error-banner {
    flex: 1;
    margin: 12px;
    padding: 10px 12px;
    border-radius: 4px;
    background-color: var(--vscode-inputValidation-errorBackground, rgba(244, 71, 71, 0.15));
    border: 1px solid var(--vscode-inputValidation-errorBorder, rgba(244, 71, 71, 0.4));
    color: var(--vscode-errorForeground, var(--vscode-foreground));
    font-family: var(--vscode-editor-font-family, monospace);
    font-size: 0.9em;
    overflow: auto;
  }
`;
