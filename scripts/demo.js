import { build } from 'esbuild'
import { readFileSync, writeFileSync } from 'node:fs'
const examples = [
  'flow',
  'plans',
  'runs',
  'recipe',
  'coffee',
  'orbit',
  'draft',
  'checklist',
].map((id) => readFileSync('examples/' + id + '.iui', 'utf8'))
const js = await build({
  stdin: {
    resolveDir: process.cwd(),
    loader: 'jsx',
    contents: `
 import React from 'react'
 import {createRoot} from 'react-dom/client'
 import {apply} from './src/client.jsx'
 const examples=${JSON.stringify(examples)}
 apply({slots:{inject:(_,f)=>f(),register:(_,Panel)=>{
 const demo=examples.map((code,index)=><div key={index} data-chat-node-key={index}><Panel sessionId="demo" code={code}>Unable to render</Panel></div>)
 createRoot(document.querySelector('main')).render(<><div>{demo[0]}{demo[2]}{demo[6]}{demo[7]}</div><div>{demo[1]}{demo[3]}{demo[5]}{demo[4]}</div></>)
 }}})
 `,
  },
  bundle: true,
  write: false,
  loader: { '.css': 'text' },
  minify: true,
  define: { 'process.env.NODE_ENV': '"production"' },
})
writeFileSync(
  process.argv[2] || 'demo.html',
  `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>DSH Intelligent UI · 互动示例</title>
<style>
:root{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color-scheme:light dark;--dsw-alias-bg-primary:light-dark(white,#1c1e22);--dsw-alias-label-primary:light-dark(#171921,#eee);background:light-dark(#f3f6fa,#101216);color:var(--dsw-alias-label-primary)}
body{margin:0 auto;max-width:1120px;padding:44px 32px 64px}
main{display:grid;grid-template-columns:1.14fr 1fr;gap:20px}
main>div{min-width:0}
header{display:flex;align-items:center;gap:18px;padding:0 0 18px}
h1{margin:0;font-weight:650;font-size:clamp(26px,4.8vw,52px);letter-spacing:-.05em;line-height:1.15}
h1 span{color:#3883eb}
header p{font-size:15px;color:#768194;margin:8px 0 0;letter-spacing:.05em}
header svg{width:70px;flex:none}
main .iu-panel{margin:0 0 20px;box-shadow:0 6px 18px #14325806;background:var(--dsw-alias-bg-primary);border-radius:16px} main .iu-panel>.iu-box:not(:has(input,button)){padding:20px}
main .iu-plot{height:171px}
@media(max-width:780px){body{padding:24px 12px}main{display:flex;flex-direction:column;gap:0}header svg{width:44px}header{gap:12px}header p{font-size:12px}}
</style><header><svg viewBox="0 0 72 72" aria-hidden="true"><rect x="0" y="0" width="72" height="72" rx="20" fill="#3883eb"/><g stroke="white" stroke-width="4" stroke-linecap="round"><path d="M16 25H56M16 47H56"/><g fill="#3883eb"><circle cx="29" cy="25" r="7"/><circle cx="44" cy="47" r="7"/></g></g></svg><div><h1>DSH <span>Intelligent UI</span></h1><p>看清流程，比较方案，拖动滑块试算。</p></div></header><main></main><script>${js.outputFiles[0].text.replaceAll('</script', '<\\/script')}</script></html>`,
)
