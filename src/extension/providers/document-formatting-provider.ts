import * as vscode from 'vscode';
import type { FormatterManager } from '../../core/formatter-manager';
import { ConfigurationService } from '../configuration/configuration-service';
import { buildFormatRequest, resultToEdits } from './format-request-helpers';

export class DataFormatterDocumentFormattingProvider implements vscode.DocumentFormattingEditProvider {
  constructor(private readonly manager: FormatterManager) {}

  async provideDocumentFormattingEdits(
    document: vscode.TextDocument,
    _options: vscode.FormattingOptions,
    token: vscode.CancellationToken,
  ): Promise<vscode.TextEdit[] | undefined> {
    const config = new ConfigurationService(document.uri);
    const request = buildFormatRequest(document, config);
    const result = await this.manager.format(request);
    if (token.isCancellationRequested) {
      return undefined;
    }
    return resultToEdits(document, result);
  }
}

export class DataFormatterRangeFormattingProvider implements vscode.DocumentRangeFormattingEditProvider {
  constructor(private readonly manager: FormatterManager) {}

  async provideDocumentRangeFormattingEdits(
    document: vscode.TextDocument,
    range: vscode.Range,
    _options: vscode.FormattingOptions,
    token: vscode.CancellationToken,
  ): Promise<vscode.TextEdit[] | undefined> {
    const config = new ConfigurationService(document.uri);
    const selectedText = document.getText(range);
    const request = buildFormatRequest(document, config, selectedText);
    const result = await this.manager.format(request);
    if (token.isCancellationRequested) {
      return undefined;
    }
    if (!result.ok) {
      return undefined;
    }
    return [vscode.TextEdit.replace(range, result.text)];
  }
}
