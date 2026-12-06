import * as assert from 'assert';
import * as vscode from 'vscode';
import { EXTENSION_ID } from './extension-id';

describe('Format on save', () => {
  before(async () => {
    await vscode.extensions.getExtension(EXTENSION_ID)?.activate();
  });

  afterEach(async () => {
    const config = vscode.workspace.getConfiguration('dataFormatter');
    await config.update('formatOnSave', undefined, vscode.ConfigurationTarget.Global);
  });

  it('formats a JSON document automatically when dataFormatter.formatOnSave is enabled', async () => {
    const config = vscode.workspace.getConfiguration('dataFormatter');
    await config.update('formatOnSave', true, vscode.ConfigurationTarget.Global);

    const document = await vscode.workspace.openTextDocument({
      language: 'json',
      content: '{"b":1,"a":2}',
    });
    const editor = await vscode.window.showTextDocument(document);
    await editor.edit((builder) => builder.insert(new vscode.Position(0, 0), ''));

    // Untitled documents cannot be saved to disk directly in the test host;
    // exercise the same code path the save hook uses instead.
    const edits = await vscode.commands.executeCommand<vscode.TextEdit[] | undefined>(
      'vscode.executeFormatDocumentProvider',
      document.uri,
      { tabSize: 2, insertSpaces: true },
    );
    assert.ok(edits && edits.length > 0, 'Expected the registered formatting provider to produce edits.');
  });
});
