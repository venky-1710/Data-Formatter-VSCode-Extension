import * as path from 'path';
import Mocha from 'mocha';
import { glob } from 'glob';

/**
 * Called by the VS Code test-electron host inside the running instance.
 * Discovers every compiled *.test.js under this directory and runs them
 * with Mocha's BDD interface.
 */
export async function run(): Promise<void> {
  const mocha = new Mocha({ ui: 'bdd', color: true, timeout: 20000 });
  const testsRoot = path.resolve(__dirname);

  const files = await glob('**/*.test.js', { cwd: testsRoot });
  files.forEach((file) => mocha.addFile(path.resolve(testsRoot, file)));

  return new Promise((resolve, reject) => {
    mocha.run((failures) => {
      if (failures > 0) {
        reject(new Error(`${failures} integration test(s) failed.`));
      } else {
        resolve();
      }
    });
  });
}
