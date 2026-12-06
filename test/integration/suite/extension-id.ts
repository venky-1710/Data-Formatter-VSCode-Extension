import * as path from 'path';

/**
 * The published extension id is `${publisher}.${name}` from package.json.
 * Derived here instead of hardcoded so a publisher rename (as happened
 * once already) can never silently break every integration test again.
 */
// eslint-disable-next-line @typescript-eslint/no-var-requires
const packageJson = require(path.resolve(__dirname, '../../../../package.json'));

export const EXTENSION_ID = `${packageJson.publisher}.${packageJson.name}`;
