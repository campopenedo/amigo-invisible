#!/bin/bash
# Prepara la versión web en docs/, que es la carpeta que publica GitHub Pages.
set -e; cd "$(dirname "$0")/.."; rm -rf docs; mkdir docs; cp app/*.js app/*.css docs/; cp web/icono-*.png web/manifest.webmanifest docs/; touch docs/.nojekyll
python3 - <<'P'
import os,json,hashlib
m='<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icono-180.png"><link rel="icon" href="icono-192.png"><meta name="theme-color" content="#f8f3ee"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Amigo">'
t=open('app/index.html',encoding='utf8').read(); assert '<!--WEB-->' in t
open('docs/index.html','w',encoding='utf8').write(t.replace('<!--WEB-->',m).replace(" file:",""))
f=sorted(x for x in os.listdir('docs') if x[0]!='.'); h=hashlib.sha256(b''.join(open('docs/'+x,'rb').read() for x in f)).hexdigest()[:12]
s=open('web/sw.js',encoding='utf8').read().replace('__VERSION__',h).replace('__ARCHIVOS__',json.dumps(['./']+f))
open('docs/sw.js','w',encoding='utf8').write(s); print('web lista',h)
P
