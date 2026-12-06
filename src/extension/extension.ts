import * as vscode from 'vscode';
import { createDefaultRegistry } from '../core/create-default-registry';
import { FormatterManager } from '../core/formatter-manager';
import { registerCommands } from './commands/register-commands';
import { ConfigurationService } from './configuration/configuration-service';
import {
  DataFormatterDocumentFormattingProvider,
  DataFormatterRangeFormattingProvider,
} from './providers/document-formatting-provider';
import { registerFormatOnSave } from './status/format-on-save';
import { QuickAccessViewProvider } from './panels/quick-access-view-provider';

const SELECTOR_LANGUAGES = [
  'json',
  'jsonc',
  'sql',
  'yaml',
  'javascript',
  'javascriptreact',
  'typescript',
  'typescriptreact',
  'html',
  'css',
  'scss',
  'less',
  'markdown',
];

export function activate(context: vscode.ExtensionContext): void {
  const registry = createDefaultRegistry();
  const manager = new FormatterManager(registry, () => new ConfigurationService().getFormatterPriority());

  const documentFormattingProvider = new DataFormatterDocumentFormattingProvider(manager);
  const rangeFormattingProvider = new DataFormatterRangeFormattingProvider(manager);

  for (const language of SELECTOR_LANGUAGES) {
    context.subscriptions.push(
      vscode.languages.registerDocumentFormattingEditProvider({ language }, documentFormattingProvider),
      vscode.languages.registerDocumentRangeFormattingEditProvider({ language }, rangeFormattingProvider),
    );
  }

  registerCommands(context, manager, registry);
  registerFormatOnSave(context, manager, registry);

  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider('dataFormatter.quickAccessView', new QuickAccessViewProvider()),
  );
}

export function deactivate(): void {
  // No long-lived resources beyond subscriptions, which VS Code disposes automatically.
}
