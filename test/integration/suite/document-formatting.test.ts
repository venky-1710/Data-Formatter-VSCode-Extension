import * as assert from 'assert';
import * as vscode from 'vscode';
import { EXTENSION_ID } from './extension-id';

async function openUntitled(languageId: string, content: string): Promise<vscode.TextEditor> {
  const document = await vscode.workspace.openTextDocument({ language: languageId, content });
  return vscode.window.showTextDocument(document);
}

describe('Document formatting (real editor commands)', () => {
  before(async () => {
    await vscode.extensions.getExtension(EXTENSION_ID)?.activate();
  });

  it('formats a JSON document in place via dataFormatter.formatDocument', async () => {
    const editor = await openUntitled('json', '{"b":1,"a":2}');
    await vscode.commands.executeCommand('dataFormatter.formatDocument');
    const text = editor.document.getText();
    assert.ok(text.includes('\n'), 'Expected the document to be pretty-printed with newlines.');
    assert.strictEqual(JSON.parse(text).a, 2);
  });

  it('minifies JSON via dataFormatter.minifyJson', async () => {
    const editor = await openUntitled('json', '{\n  "a": 1,\n  "b": 2\n}\n');
    await vscode.commands.executeCommand('dataFormatter.minifyJson');
    const text = editor.document.getText();
    assert.strictEqual(text.trim(), '{"a":1,"b":2}');
  });

  it('formats SQL via dataFormatter.formatSql', async () => {
    const editor = await openUntitled('sql', 'select a,b from t where a=1');
    await vscode.commands.executeCommand('dataFormatter.formatSql');
    const text = editor.document.getText();
    assert.ok(text.includes('SELECT'), 'Expected default keyword case to uppercase SELECT.');
  });

  it('formats JavaScript via the native document formatting provider', async () => {
    const editor = await openUntitled('javascript', 'const x=1;');
    await vscode.commands.executeCommand('editor.action.formatDocument');
    const text = editor.document.getText();
    assert.ok(text.includes('const x = 1;'), `Expected formatted spacing, got: ${text}`);
  });

  it('formats only the selected range via dataFormatter.formatSelection', async () => {
    const editor = await openUntitled('sql', 'select a from t;\nselect b from t;');
    const secondLineRange = editor.document.lineAt(1).range;
    editor.selection = new vscode.Selection(secondLineRange.start, secondLineRange.end);
    await vscode.commands.executeCommand('dataFormatter.formatSelection');
    const lines = editor.document.getText().split('\n');
    assert.ok(lines[0].startsWith('select'), 'First line should be untouched (lowercase).');
    assert.ok(lines[1].includes('SELECT'), 'Second line (selection) should be formatted.');
  });

  it('leaves the document unchanged when formatting invalid JSON', async () => {
    const original = '{"a": }';
    const editor = await openUntitled('json', original);
    await vscode.commands.executeCommand('dataFormatter.formatDocument');
    assert.strictEqual(editor.document.getText(), original);
  });
});
