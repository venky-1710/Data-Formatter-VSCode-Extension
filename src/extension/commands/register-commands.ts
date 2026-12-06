import * as vscode from 'vscode';
import type { FormatterManager } from '../../core/formatter-manager';
import type { FormatterRegistry } from '../../core/formatter-registry';
import { minifyJson } from '../../formatters/json/json-formatter';
import { ConfigurationService } from '../configuration/configuration-service';
import { buildFormatRequest } from '../providers/format-request-helpers';
import { SettingsPanel } from '../panels/settings-panel';
import { PlaygroundPanel } from '../panels/playground-panel';
import type { SqlDialect } from '../../shared/types';

const SQL_DIALECTS: readonly { label: string; value: SqlDialect }[] = [
  { label: 'Standard SQL', value: 'sql' },
  { label: 'MySQL', value: 'mysql' },
  { label: 'PostgreSQL', value: 'postgresql' },
  { label: 'SQLite', value: 'sqlite' },
  { label: 'T-SQL (SQL Server)', value: 'tsql' },
];

export function registerCommands(
  context: vscode.ExtensionContext,
  manager: FormatterManager,
  _registry: FormatterRegistry,
): void {
  const notify = (config: ConfigurationService, kind: 'info' | 'error', message: string) => {
    if (!config.getNotificationsEnabled()) {
      return;
    }
    if (kind === 'info') {
      void vscode.window.showInformationMessage(message);
    } else {
      void vscode.window.showErrorMessage(message);
    }
  };

  const formatActiveDocument = async (range?: vscode.Range) => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      return;
    }
    const document = editor.document;
    const config = new ConfigurationService(document.uri);
    const text = range ? document.getText(range) : undefined;
    const request = buildFormatRequest(document, config, text);
    const result = await manager.format(request);

    if (!result.ok) {
      notify(config, 'error', `Data Formatter: ${result.error.message}`);
      return;
    }

    const targetRange =
      range ?? new vscode.Range(document.positionAt(0), document.positionAt(document.getText().length));
    await editor.edit((editBuilder) => editBuilder.replace(targetRange, result.text));
    notify(config, 'info', 'Data Formatter: Document formatted successfully.');
  };

  context.subscriptions.push(
    vscode.commands.registerCommand('dataFormatter.formatDocument', () => formatActiveDocument()),

    vscode.commands.registerCommand('dataFormatter.formatSelection', () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor || editor.selection.isEmpty) {
        void vscode.window.showWarningMessage('Data Formatter: Select some text first.');
        return;
      }
      return formatActiveDocument(editor.selection);
    }),

    vscode.commands.registerCommand('dataFormatter.beautifyJson', () => formatActiveDocument()),

    vscode.commands.registerCommand('dataFormatter.minifyJson', async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) {
        return;
      }
      const document = editor.document;
      const config = new ConfigurationService(document.uri);
      const result = minifyJson(document.getText());
      if (!result.ok) {
        notify(config, 'error', `Data Formatter: ${result.error.message}`);
        return;
      }
      const fullRange = new vscode.Range(document.positionAt(0), document.positionAt(document.getText().length));
      await editor.edit((editBuilder) => editBuilder.replace(fullRange, result.text));
      notify(config, 'info', 'Data Formatter: JSON minified.');
    }),

    vscode.commands.registerCommand('dataFormatter.formatSql', () => formatActiveDocument()),

    vscode.commands.registerCommand('dataFormatter.selectSqlDialect', async () => {
      const picked = await vscode.window.showQuickPick(
        SQL_DIALECTS.map((d) => ({ label: d.label, dialect: d.value })),
        { placeHolder: 'Select the SQL dialect used by Data Formatter' },
      );
      if (!picked) {
        return;
      }
      const config = new ConfigurationService();
      await config.setSqlDialect(picked.dialect);
      notify(config, 'info', `Data Formatter: SQL dialect set to ${picked.label}.`);
    }),

    vscode.commands.registerCommand('dataFormatter.openSettingsDashboard', () => {
      SettingsPanel.createOrShow(context.extensionUri);
    }),

    vscode.commands.registerCommand('dataFormatter.openPlayground', () => {
      PlaygroundPanel.createOrShow(context.extensionUri, manager);
    }),
  );
}
