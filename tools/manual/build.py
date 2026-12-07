#!/usr/bin/env python3
"""Manual de MR- Dirección en PDF (es y en): índice con enlaces, marcadores del PDF y palabras clave.
  python3 tools/manual/build.py <carpeta de capturas>   # capturas <nombre>-<es|en>.png a 3200×1800 (Foundry a 1600×900, DPR 2)
Necesita Chrome con --remote-debugging-port=9333 (CDP_PORT). Deja docs/manual/MR-Direccion-manual-<es|en>.pdf."""
import sys,os,re,json,html,base64,asyncio,pathlib,subprocess,unicodedata
sys.path.insert(0,os.path.dirname(__file__))
from contenido import ES,EN
from PIL import Image
RAIZ=pathlib.Path(__file__).resolve().parents[2];OUT=RAIZ/'docs/manual';IMG=OUT/'img'
CAP=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else None
# Recortes (px de la captura 3200×1800): la parte que importa de cada pantalla.
CROP={'barra':(470,90,2730,270),'escenas':(480,90,1420,890),'motivos':(480,90,1760,540),'figuras':(1500,90,2700,1420),'imagenes':(1500,90,3104,900),
 'mezcla':(1700,90,2740,860),'marcadores':(0,600,700,1520),'carpetas':(2500,0,3200,1300),'ed-escena':(750,230,2450,1570),'ed-imagenes':(750,230,2450,1570),
 'ed-perspectiva':(750,230,2450,1570),'ed-global':(750,230,2450,1570),'explorador':(700,230,2470,1800)}
VER=json.load(open(RAIZ/'module.json'))['version']
def recortar(lang):
    IMG.mkdir(parents=True,exist_ok=True)
    for k,box in CROP.items():
        src=CAP/f'{k}-{lang}.png'
        if not src.exists():continue
        im=Image.open(src).convert('RGB').crop(box)
        if im.width>1800:im=im.resize((1800,round(im.height*1800/im.width)),Image.LANCZOS)
        im.save(IMG/f'{k}-{lang}.jpg',quality=86)
def inline(t):
    t=html.escape(t,quote=False)
    t=re.sub(r'`([^`]+)`',r'<code>\1</code>',t)
    t=re.sub(r'\*\*([^*]+)\*\*',r'<b>\1</b>',t)
    t=re.sub(r'\[([^\]]+)\]\(#([\w-]+)\)',r'<a href="#\2">\1</a>',t)
    return t
def slug(s):return re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFKD',s.lower()).encode('ascii','ignore').decode()).strip('-')
def construir(C):
    lang=C['lang'];secs=C['sections'];kw={}
    for sid,tit,kws,_ in secs:
        for k in kws:kw.setdefault(k,[]).append((sid,tit))
    logo=(RAIZ/'brand/MR_11_Formal_Marfil_Transparente.png').as_uri();banner=(RAIZ/'docs/img/banner.webp').as_uri()
    toc=''.join(f'<li><a href="#{sid}"><span class="n">{i+1}</span>{html.escape(tit)}</a>'+''.join(f'<a class="sub" href="#{b[2]}">{html.escape(b[1])}</a>' for b in blq if b[0]=='h')+'</li>' for i,(sid,tit,_,blq) in enumerate(secs))
    body=''
    for i,(sid,tit,kws,blq) in enumerate(secs):
        body+=f'<section id="{sid}" class="sec"><a class="up" href="#toc">↑ {C["back"]}</a><h1>{html.escape(tit)}</h1><p class="kws">{" · ".join(html.escape(k) for k in kws)}</p>'
        for b in blq:
            if b[0]=='p':body+=f'<p>{inline(b[1])}</p>'
            elif b[0]=='h':body+=f'<h2 id="{b[2]}">{html.escape(b[1])}</h2>'
            elif b[0]=='steps':body+='<ol class="steps">'+''.join(f'<li>{inline(x)}</li>' for x in b[1])+'</ol>'
            elif b[0]=='list':body+='<ul>'+''.join(f'<li>{inline(x)}</li>' for x in b[1])+'</ul>'
            elif b[0]=='tip':body+=f'<aside class="tip">{inline(b[1])}</aside>'
            elif b[0]=='img':
                f=IMG/f'{b[1]}-{lang}.jpg'
                if f.exists():body+=f'<figure class="{b[1]}"><img src="{f.as_uri()}" alt=""><figcaption>{inline(b[2])}</figcaption></figure>'
        body+='</section>'
    keys=sorted(kw,key=lambda k:unicodedata.normalize('NFKD',k.lower()).encode('ascii','ignore'))
    kwhtml=''.join(f'<li><b>{html.escape(k)}</b> → '+', '.join(f'<a href="#{s}">{html.escape(t)}</a>' for s,t in kw[k])+'</li>' for k in keys)
    css=open(os.path.join(os.path.dirname(__file__),'manual.css')).read()
    return f'''<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><title>{C["title"]} · {C["subtitle"]}</title><style>{css}</style></head><body>
<section class="cover"><img class="banner" src="{banner}" alt=""><img class="logo" src="{logo}" alt="MR"><h1 class="t">{C["title"]}</h1><p class="st">{C["subtitle"]}</p><p class="ver">{C["version"].format(v=VER)}</p><p class="cr">{html.escape(C["credits"])}</p></section>
<section id="toc" class="toc"><h1>{C["toc"]}</h1><ol>{toc}<li><a href="#palabras"><span class="n">★</span>{C["kw"]}</a></li></ol></section>
{body}
<section id="palabras" class="kw"><a class="up" href="#toc">↑ {C["back"]}</a><h1>{C["kw"]}</h1><p>{C["kw_intro"]}</p><ul>{kwhtml}</ul></section></body></html>'''
def imprimir(htmlfile,pdf):subprocess.run(['node',os.path.join(os.path.dirname(__file__),'pdf.mjs'),str(htmlfile),str(pdf)],check=True)
for C in (ES,EN):
    if CAP:recortar(C['lang'])
    h=OUT/f'manual-{C["lang"]}.html';h.write_text(construir(C),encoding='utf-8')
    pdf=OUT/f'MR-Direccion-manual-{C["lang"]}.pdf';imprimir(h,pdf);print('ok',pdf,os.path.getsize(pdf)//1024,'KB')
