// Writes the front page from the piece.json of each folder beside it: node front.mjs
import fs from 'node:fs';import path from 'node:path';
const D=import.meta.dirname,esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const pieces=fs.readdirSync(D).filter(f=>/^[a-z0-9-]+$/.test(f)&&fs.existsSync(path.join(D,f,'piece.json'))).sort().map(f=>{const p=JSON.parse(fs.readFileSync(path.join(D,f,'piece.json'),'utf8'));for(const k of ['title','text','picture','alt','licence','version'])if(!p[k])throw Error(`${f}/piece.json has no ${k}`);if(!fs.existsSync(path.join(D,f,p.picture)))throw Error(`${f}/${p.picture} is missing`);return{f,...p}});
if(!pieces.length)throw Error('no folder with a piece.json');
fs.writeFileSync(path.join(D,'index.html'),`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Art</title><meta name="description" content="Small pieces for the browser."><meta name="color-scheme" content="dark"><link rel="icon" href="data:,">
<style>body{margin:0;background:#09090b;color:#e4e4e7;font:16px/24px system-ui,sans-serif}main{max-width:960px;margin:0 auto;padding:56px 24px 72px}h1{font-size:28px;line-height:36px;margin:0 0 32px;font-weight:600}ul{list-style:none;margin:0;padding:0;display:grid;gap:40px 24px;grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr))}img{display:block;width:100%;height:auto;border-radius:12px;image-rendering:pixelated}a{color:inherit;text-decoration:none;display:block;border-radius:12px}a:hover h2,a:focus-visible h2{text-decoration:underline;text-underline-offset:4px}a:focus-visible{outline:2px solid #fbbf77;outline-offset:6px}h2{font-size:18px;line-height:26px;margin:16px 0 4px;font-weight:600}p{margin:0;color:#b4b4bd;max-width:62ch}.s{font-size:13px;line-height:20px;color:#8f8f99;margin-top:8px}</style></head>
<body><script>if(new URLSearchParams(location.search).has('measure'))location.replace('./desk/'+location.search)</script><main><h1>Art</h1><ul>
${pieces.map(p=>`<li><a href="./${p.f}/"><img src="./${p.f}/${esc(p.picture)}" alt="${esc(p.alt)}" width="960" height="600"><h2>${esc(p.title)}</h2><p>${esc(p.text)}</p></a><p class="s">${esc(p.version)} · ${esc(p.licence)}</p></li>`).join('\n')}
</ul></main></body></html>
`);console.log(pieces.map(p=>`${p.f} ${p.version}`).join('\n'));
