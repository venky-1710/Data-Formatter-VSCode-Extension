import * as assert from 'assert';
import * as vscode from 'vscode';
import { EXTENSION_ID } from './extension-id';

function countTabsLabeled(label: string): number {
  const tabs = vscode.window.tabGroups.all.flatMap((group) => group.tabs);
  return tabs.filter((tab) => tab.label === label).length;
}

async function waitUntil(predicate: () => boolean, timeoutMs = 5000, intervalMs = 50): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (predicate()) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }
  throw new Error('Timed out waiting for condition.');
}

describe('Formatter Playground webview', () => {
  before(async () => {
    await vscode.extensions.getExtension(EXTENSION_ID)?.activate();
  });

  it('registers the openPlayground command', async () => {
    const commands = await vscode.commands.getCommands(true);
    assert.ok(commands.includes('dataFormatter.openPlayground'));
  });

  it('opens a webview panel without throwing', async () => {
    await vscode.commands.executeCommand('dataFormatter.openPlayground');
    await waitUntil(() => countTabsLabeled('Data Formatter Playground') > 0);
    assert.ok(countTabsLabeled('Data Formatter Playground') > 0);
  });

  it('reveals the existing panel instead of creating a second one when invoked again', async () => {
    await vscode.commands.executeCommand('dataFormatter.openPlayground');
    await waitUntil(() => countTabsLabeled('Data Formatter Playground') > 0);
    await vscode.commands.executeCommand('dataFormatter.openPlayground');
    assert.strictEqual(countTabsLabeled('Data Formatter Playground'), 1, 'Expected exactly one Playground tab.');
  });
});
