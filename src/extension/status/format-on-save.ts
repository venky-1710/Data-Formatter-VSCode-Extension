import * as vscode from 'vscode';
import type { FormatterManager } from '../../core/formatter-manager';
import type { FormatterRegistry } from '../../core/formatter-registry';
import { ConfigurationService } from '../configuration/configuration-service';
import { buildFormatRequest } from '../providers/format-request-helpers';

/**
 * Registers a willSaveTextDocument listener that formats documents on save
 * when enabled and a provider is registered for the language, using
 * waitUntil so the edit lands atomically as part of the save operation.
 */
export function registerFormatOnSave(
  context: vscode.ExtensionContext,
  manager: FormatterManager,
  registry: FormatterRegistry,
): void {
  context.subscriptions.push(
    vscode.workspace.onWillSaveTextDocument((event) => {
      const config = new ConfigurationService(event.document.uri);
      if (!config.getFormatOnSave()) {
        return;
      }
      if (!registry.isLanguageSupported(event.document.languageId)) {
        return;
      }

      const document = event.document;
      event.waitUntil(
        (async () => {
          const request = buildFormatRequest(document, config);
          const result = await manager.format(request);
          if (!result.ok) {
            return [];
          }
          const fullRange = new vscode.Range(
            document.positionAt(0),
            document.positionAt(document.getText().length),
          );
          return [vscode.TextEdit.replace(fullRange, result.text)];
        })(),
      );
    }),
  );
}
