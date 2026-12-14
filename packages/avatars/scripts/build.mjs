// After tsc: the one-file CDN build. svg/ holds the files exported from Figma, unchanged.
import { build } from 'esbuild';

const pkg = new URL('../', import.meta.url);
await build({
  entryPoints: [new URL('src/cdn.ts', pkg).pathname],
  bundle: true,
  minify: true,
  format: 'iife',
  target: 'es2020',
  banner: {
    js: '/*! @nervure/avatars | code MIT | drawings: "Avatar Illustration System" by Micah Lanier, CC BY 4.0 | https://nervurejs.github.io */',
  },
  outfile: new URL('cdn/nervure-avatars.min.js', pkg).pathname,
  logLevel: 'warning',
});

console.log('cdn/nervure-avatars.min.js');
