const esbuild = require('esbuild');

const watch = process.argv.includes('--watch');

async function buildExtension() {
  const ctx = await esbuild.context({
    entryPoints: ['src/extension/extension.ts'],
    bundle: true,
    outfile: 'dist/extension.js',
    external: ['vscode'],
    format: 'cjs',
    platform: 'node',
    target: 'node18',
    sourcemap: true,
    minify: !watch,
    logLevel: 'info',
    define: {
      'import.meta.url': 'import_meta_url',
    },
    inject: ['./esbuild.import-meta-url-shim.js'],
  });

  if (watch) {
    await ctx.watch();
  } else {
    await ctx.rebuild();
    await ctx.dispose();
  }
}

async function buildWebviewBundle(entryPoint, outfile) {
  const ctx = await esbuild.context({
    entryPoints: [entryPoint],
    bundle: true,
    outfile,
    format: 'iife',
    platform: 'browser',
    target: 'es2020',
    sourcemap: true,
    minify: !watch,
    logLevel: 'info',
    define: {
      'process.env.NODE_ENV': watch ? '"development"' : '"production"',
    },
  });

  if (watch) {
    await ctx.watch();
  } else {
    await ctx.rebuild();
    await ctx.dispose();
  }
}

async function main() {
  await Promise.all([
    buildExtension(),
    buildWebviewBundle('src/webview/settings/index.tsx', 'dist/webview-settings.js'),
    buildWebviewBundle('src/webview/playground/index.tsx', 'dist/webview-playground.js'),
  ]);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
