// After tsc: the one-file CDN build. svg/ holds the files of microsoft/fluentui-emoji, unchanged.
import { build } from 'esbuild';

const pkg = new URL('../', import.meta.url);
await build({
  entryPoints: [new URL('src/cdn.ts', pkg).pathname],
  bundle: true,
  minify: true,
  format: 'iife',
  target: 'es2020',
  banner: {
    js: '/*! @nervure/emoji | MIT | drawings: Fluent Emoji, (c) Microsoft Corporation, MIT | https://nervurejs.github.io */',
  },
  outfile: new URL('cdn/nervure-emoji.min.js', pkg).pathname,
  logLevel: 'warning',
});
console.log('cdn/nervure-emoji.min.js');
