/**
 * Plain CSS injected as a <style> tag at runtime (see index.tsx) rather than
 * a linked stylesheet, so the webview's strict CSP only needs to allow
 * inline *styles*, not an extra script/style resource to fetch.
 */
export const STYLES = `
  body {
    font-family: var(--vscode-font-family);
    color: var(--vscode-foreground);
    background-color: var(--vscode-editor-background);
    padding: 0 20px 32px;
  }

  header {
    position: sticky;
    top: 0;
    background-color: var(--vscode-editor-background);
    padding-top: 16px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--vscode-widget-border, rgba(128, 128, 128, 0.2));
    margin-bottom: 20px;
  }

  .title-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .icon {
    font-size: 1.3em;
  }

  h1 {
    font-size: 1.3em;
    font-weight: 600;
    margin: 0;
  }

  .subtitle {
    color: var(--vscode-descriptionForeground);
    margin: 4px 0 12px;
  }

  .loading {
    color: var(--vscode-descriptionForeground);
    padding: 16px 0;
  }

  .reset-button {
    background-color: var(--vscode-button-secondaryBackground, transparent);
    color: var(--vscode-button-secondaryForeground, var(--vscode-foreground));
    border: 1px solid var(--vscode-button-border, var(--vscode-widget-border, rgba(128, 128, 128, 0.4)));
    border-radius: 2px;
    padding: 4px 10px;
    cursor: pointer;
    font-size: 0.9em;
  }

  .reset-button:hover {
    background-color: var(--vscode-button-secondaryHoverBackground, rgba(128, 128, 128, 0.15));
  }

  .settings-section {
    margin-bottom: 24px;
  }

  .settings-section h2 {
    font-size: 1em;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--vscode-descriptionForeground);
    margin: 0 0 4px;
  }

  .fields {
    display: flex;
    flex-direction: column;
  }

  .field-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 12px 0;
    border-bottom: 1px solid var(--vscode-widget-border, rgba(128, 128, 128, 0.12));
  }

  .field-row:last-child {
    border-bottom: none;
  }

  .field-label label {
    font-weight: 600;
    display: block;
  }

  .field-description {
    color: var(--vscode-descriptionForeground);
    font-size: 0.9em;
    margin: 2px 0 0;
  }

  .field-control {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
  }

  .field-control select,
  .field-control input[type='number'] {
    background-color: var(--vscode-input-background);
    color: var(--vscode-input-foreground);
    border: 1px solid var(--vscode-input-border, transparent);
    border-radius: 2px;
    padding: 4px 6px;
    min-width: 140px;
  }

  .field-control input[type='checkbox'] {
    width: 18px;
    height: 18px;
  }

  .saved-badge {
    color: var(--vscode-charts-green, #4caf50);
    font-size: 0.8em;
    opacity: 0;
    transition: opacity 0.2s ease;
    white-space: nowrap;
  }

  .saved-badge.visible {
    opacity: 1;
  }
`;
