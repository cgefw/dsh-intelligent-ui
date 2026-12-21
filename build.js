import { build } from 'esbuild'
import { readFileSync, writeFileSync } from 'node:fs'
const { name } = JSON.parse(readFileSync('package.json'))
await build({
  entryPoints: ['src/client.jsx'],
  outfile: 'lib/client.js',
  bundle: true,
  minify: true,
  platform: 'browser',
  format: 'cjs',
  external: ['react'],
  loader: { '.css': 'text' },
  banner: {
    js:
      'window.__ModuleLoader__.load({id:' +
      JSON.stringify(name) +
      ',factory:require=>{const module={exports:{}};const exports=module.exports;',
  },
  footer: { js: 'return module.exports;}});' },
})
writeFileSync(
  'NOTICE',
  ['acorn', 'acorn-jsx']
    .map(
      (n) => n + '\n' + readFileSync('node_modules/' + n + '/LICENSE', 'utf8'),
    )
    .join('\n'),
)
