import * as path from 'path';
import { runTests } from '@vscode/test-electron';

/**
 * Entry point launched directly by Node (via `npm run test:integration`).
 * Downloads/launches a real VS Code instance with this extension installed
 * and points it at suite/index.js, which registers the Mocha tests.
 */
async function main(): Promise<void> {
  const extensionDevelopmentPath = path.resolve(__dirname, '../../../');
  const extensionTestsPath = path.resolve(__dirname, './suite/index');
  const workspacePath = path.resolve(extensionDevelopmentPath, 'test/integration/fixtures');

  await runTests({
    extensionDevelopmentPath,
    extensionTestsPath,
    launchArgs: [workspacePath, '--disable-extensions'],
  });
}

main().catch((error) => {
  console.error('Failed to run integration tests:', error);
  process.exit(1);
});
