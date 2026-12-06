import * as assert from 'assert';
import * as vscode from 'vscode';

const EXTENSION_ID = 'data-formatter.data-formatter';

describe('Extension activation', () => {
  it('is present and activates', async () => {
    const extension = vscode.extensions.getExtension(EXTENSION_ID);
    assert.ok(extension, `Expected extension "${EXTENSION_ID}" to be installed in the test host.`);
    await extension!.activate();
    assert.strictEqual(extension!.isActive, true);
  });
});

describe('Command registration', () => {
  const expectedCommands = [
    'dataFormatter.formatDocument',
    'dataFormatter.formatSelection',
    'dataFormatter.beautifyJson',
    'dataFormatter.minifyJson',
    'dataFormatter.formatSql',
    'dataFormatter.selectSqlDialect',
    'dataFormatter.openSettingsDashboard',
    'dataFormatter.openPlayground',
  ];

  it('registers every documented command', async () => {
    await vscode.extensions.getExtension(EXTENSION_ID)?.activate();
    const allCommands = await vscode.commands.getCommands(true);
    for (const command of expectedCommands) {
      assert.ok(allCommands.includes(command), `Expected command "${command}" to be registered.`);
    }
  });
});
