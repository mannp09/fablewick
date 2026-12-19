# Draws the two 1200x630 link-preview pictures from the site's own art.
import sys,base64,pathlib
from playwright.sync_api import sync_playwright
APP=pathlib.Path(__file__).resolve().parent.parent
b=lambda p:'data:'+('image/svg+xml' if p.endswith('svg') else 'image/*')+';base64,'+base64.b64encode((APP/p).read_bytes()).decode()
import random; random.seed(42)
spark='<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M12 0 L13.5 10.5 L24 12 L13.5 13.5 L12 24 L10.5 13.5 L0 12 L10.5 10.5 Z" fill="{c}"/></svg>'
def stars(c,n=34,avoid=()):
    o=''
    while n:
        s=random.uniform(7,22); x=random.uniform(12,1170); y=random.uniform(12,500)
        if any(l-30<x<r+10 and t-30<y<b_+10 for l,t,r,b_ in avoid): continue
        n-=1; o+=f'<i style="position:absolute;left:{x}px;top:{y}px;width:{s}px;height:{s}px;opacity:{random.uniform(.25,1)};filter:drop-shadow(0 0 5px #ffe8ba)">{spark.format(c=c)}</i>'
    return o
sky='background:linear-gradient(180deg,#0b1130,#1a2250 46%,#382e5e 80%,#5c4263)'
home=f'''<body style="margin:0;width:1200px;height:630px;position:relative;overflow:hidden;{sky}">{stars('#fff6e0',34,[(165,165,1035,375),(230,420,970,480)])}
<div style="position:absolute;left:{170+860*.736-380}px;top:{220-380}px;width:760px;height:760px;background:radial-gradient(circle closest-side,rgba(255,206,140,.62),rgba(242,170,100,.3) 16%,rgba(230,140,90,.12) 46%,transparent)"></div>
<img src="{b('src/assets/brand/fablewick.svg')}" style="position:absolute;left:170px;top:182px;width:860px">
<p style="position:absolute;top:420px;width:1200px;margin:0;text-align:center;font:500 40px Manrope,'Segoe UI';color:#f6f1e8;letter-spacing:-.012em">A free storybook library for curious kids</p></body>'''
rk=f'''<body style="margin:0;width:1200px;height:630px;position:relative;overflow:hidden">
<img src="{b('public/art/heritage/the-foot-that-said-ram/cover-trim-1600.jpg')}" style="position:absolute;width:1200px;height:675px;top:-40px">
<div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(20,20,60,.86),rgba(20,20,60,.6) 48%,transparent 78%)"></div>
<div style="position:absolute;left:{1200*.774-210}px;top:{675*.65-40-210}px;width:420px;height:420px;mix-blend-mode:screen;background:radial-gradient(circle closest-side,rgba(255,200,120,.7),rgba(246,160,84,.24) 36%,transparent)"></div>{stars('#ffdfa8',14,[(60,190,560,430),(600,0,1200,630),(0,430,1200,630)])}
<div style="position:absolute;left:76px;top:200px;font-family:Manrope,'Segoe UI';color:#f6f1e8"><div style="font-size:32px;font-weight:600;color:#f2b06e">Fablewick, Heritage Edition</div><img src="{b('src/assets/brand/ramkabir.svg')}" style="display:block;width:490px;margin:14px 0 0 -2px"><div style="font-size:30px;margin-top:18px">Five stories, three reading levels</div></div></body>'''
font=f"<style>@font-face{{font-family:Manrope;src:url({b('src/assets/fonts/Manrope-Variable.woff2')});font-weight:200 900}}</style>"
with sync_playwright() as p:
    br=p.chromium.launch(); pg=br.new_page(viewport={'width':1200,'height':630})
    for n,h in (('fablewick-logo',home),('ramkabir-logo',rk)):
        pg.set_content(font+h); pg.wait_for_timeout(500); pg.evaluate('document.fonts.ready'); pg.screenshot(path=str(APP/f'public/og/{n}.jpg'),type='jpeg',quality=86)
    br.close()
