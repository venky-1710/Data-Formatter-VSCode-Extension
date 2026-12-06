import * as vscode from 'vscode';
import type { FormatRequest, FormatResult } from '../../shared/types';
import type { ConfigurationService } from '../configuration/configuration-service';

export function buildFormatRequest(
  document: vscode.TextDocument,
  config: ConfigurationService,
  overrideText?: string,
): FormatRequest {
  return {
    languageId: document.languageId,
    text: overrideText ?? document.getText(),
    filePath: document.uri.fsPath,
    options: config.getFormatOptions(),
  };
}

/**
 * Converts a FormatResult into a single full-document TextEdit. Returning
 * undefined on failure leaves the original document untouched, satisfying
 * the "never destroy content on failure" requirement.
 */
export function resultToEdits(document: vscode.TextDocument, result: FormatResult): vscode.TextEdit[] | undefined {
  if (!result.ok) {
    return undefined;
  }
  const fullRange = new vscode.Range(
    document.positionAt(0),
    document.positionAt(document.getText().length),
  );
  return [vscode.TextEdit.replace(fullRange, result.text)];
}
