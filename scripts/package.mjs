import {readFileSync,writeFileSync} from 'node:fs'
const read=p=>readFileSync(p,'utf8')
const data=(path,type)=>'data:'+type+';base64,'+readFileSync(path).toString('base64')
const licenses=['three','lucide','@fontsource-variable/inter','@fontsource-variable/source-serif-4','@fontsource/cinzel'].map(pkg=>pkg+'\n'+read('node_modules/'+pkg+'/LICENSE')).join('\n\n')
writeFileSync('dist/NOTICE.txt',licenses)
const crest=data('dist/crest.svg','image/svg+xml')
const html=read('dist/index.html')
 .replaceAll('./crest.svg',crest)
 .replace(/<link rel="stylesheet" crossorigin href="\.\/assets\/([^"]+)">/,(_,file)=>{
  const css=read('dist/assets/'+file).replace(/url\(["']?(?:\.\/)?([^)"']+\.woff2)["']?\)/g,(_,font)=>'url('+data('dist/assets/'+font,'font/woff2')+')')
  return '<style>'+css+'</style>'
 })
 .replace(/<script type="module" crossorigin src="\.\/assets\/([^"]+)"><\/script>/,(_,file)=>'<script type="module">'+read('dist/assets/'+file).replaceAll('</script','<\\/script')+'</script>')
 .replace('</body>',()=>'<template id="licenses">'+licenses.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</template></body>')
if(html.includes('./assets/')||!html.includes('data:font/woff2'))throw Error('Dış dosya kaldı')
writeFileSync('Ludra.html',html)
