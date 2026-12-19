# 2026-12-19, his words: "make ramkabir just like fablewick icon and font with flame on the kabir i", "the black bordering of the fablewick words could be more smooth"
# the two wordmarks as clean vectors: Fablewick's own letters (trace.json), and Ramkabir from the same letters plus an R, m and r drawn from their parts
import json,sys
T=json.load(open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'trace.json'))); F=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
SO={'F':53,'a':None,'b':441,'l':672,'e':None,'w':None,'i':1293,'c':None,'k':1584}
BASE=392
def path(ch):  # -> (d in letter units: 2x the artwork, x from the letter's own left edge, y as in the artwork), width
    pts=[q for p in T[ch] for s in p for q in s]; x0=min(q[0] for q in pts); x1=max(q[0] for q in pts)
    f=lambda q,dx:f"{F((q[0]-x0)*2+dx)} {F((q[1]-245)*2)}"
    return (lambda dx:''.join('M'+f(p[0][0],dx)+''.join('C'+' '.join(f(q,dx) for q in s[1:]) for s in p)+'Z' for p in T[ch])),(x1-x0)*2
import re
def shift(d):
    def g(dx):
        out=[]; 
        for c,a in re.findall(r'([MCLZ])([^MCLZ]*)',d):
            n=[float(v) for v in a.replace(',',' ').split()]; out.append(c+' '.join(F(v+(dx if i%2==0 else 0)) for i,v in enumerate(n)))
        return ''.join(out)
    return g
# a foot: the i's stem and slab, from y=234 down; stem left edge at 0, right at 36
FOOT=lambda x,top:f"M{x+66} 390C{x+65} 389 {x+65} 387 {x+64} 386C{x+61} 382 {x+42} 378 {x+36} 375C{x+31} 329 {x+33} 290 {x+34} {top}L{x-1} {top}C{x+1} 290 {x+1} 364 {x-3} 371C{x-9} 381 {x-23} 377 {x-30} 386C{x-31} 387 {x-31} 389 {x-32} 390C{x-16} 395 {x+49} 394 {x+66} 390Z"
I="M66 390C65 389 65 387 64 386C61 382 42 378 36 375C31 329 33 280 34 234C35 218 38 202 36 186C27 187 -26 199 -31 205C-34 208 -33 210 -35 214C-25 214 -10 212 -3 220C1 225 2 363 -3 371C-9 381 -23 377 -30 386C-31 387 -31 389 -32 390C-16 395 49 394 66 390Z"
ARCH=lambda x:f"M{x+33} 226C{x+50} 206 {x+74} 187 {x+98} 187C{x+130} 187 {x+143} 208 {x+143} 244C{x+143} 270 {x+142} 290 {x+142} 312L{x+110} 312C{x+110} 290 {x+108} 272 {x+108} 256C{x+107} 228 {x+98} 214 {x+78} 214C{x+62} 214 {x+46} 224 {x+33} 240Z"
M=I+ARCH(0)+FOOT(109,243)+ARCH(109)+FOOT(218,243)
R_=I+"M33 232C46 208 66 187 88 187C104 187 114 195 114 207C114 219 105 226 95 226C83 226 77 217 65 219C52 221 42 236 33 256Z"
RC=("M78 392C77 390 78 388 77 386C72 378 49 382 41 370C35 361 37 290 38 255L38 119L38 103C27 103 14 104 2 104C-7 103 -21 100 -29 103C-34 105 -33 106 -35 110C-25 114 -9 114 -3 124C2 134 4 356 -2 368C-8 383 -26 378 -32 386C-33 388 -32 390 -33 391C-8 395 52 394 78 392Z"
    "M30 103C52 102 72 100 94 100C142 100 169 128 169 170C169 217 130 251 78 256C64 257 50 257 36 256L36 241C50 242 62 242 72 240C108 235 128 210 128 174C128 138 108 117 74 117C62 117 50 118 37 119L30 119Z"
    "M62 250L104 243C121 270 145 305 172 340C192 366 205 378 235 390C215 393 189 393 168 392C139 356 112 318 90 284C80 268 72 257 62 250Z")
def same_way(d):  # every piece drawn the same way round, so overlaps join instead of cutting holes
    out=''
    for sub in re.findall(r'M[^M]*',d):
        p=[]; 
        for c,a in re.findall(r'([MCL])([^MCLZ]*)',sub):
            n=[float(v) for v in a.split()]; q=list(zip(n[::2],n[1::2]))
            if c=='M': p.append(q[0])
            elif c=='L':
                for e in q: b=p[-1]; p+=[b,e,e]
            else: p+=q
        b=p[-1]
        if b!=p[0]: p+=[b,p[0],p[0]]
        ar=sum(p[i][0]*p[(i+3)%len(p)][1]-p[(i+3)%len(p)][0]*p[i][1] for i in range(0,len(p)-1,3))
        if ar<0: p=p[::-1]
        out+='M%s %s'%tuple(map(F,p[0]))+''.join('C'+' '.join(F(v) for q in p[i:i+3] for v in q) for i in range(1,len(p),3))+'Z'
    return out
RC,M,R_=map(same_way,(RC,M,R_))
W={'R':(shift(RC),-35,235),'m':(shift(M),-35,284),'r':(shift(R_),-35,114)}
def word(w,gaps):
    x=0; L=[]; fl=None
    for ch,g in zip(w,gaps):
        x+=g
        if ch in W: f,a,b=W[ch]; d=f(x-a); wid=b-a
        else: f,wid=path(ch); d=f(x)
        if ch=='i': fl=x
        L.append(d); x+=wid
    return L,x,fl
FP=[q for p in T['flame'] for s in p for q in s]; IX=min(q[0] for p in T['i'] for s in p for q in s)
def flame(x):
    f=lambda q:f"{F((q[0]-IX)*2+x)} {F((q[1]-245)*2)}"
    return ''.join('M'+f(p[0][0])+''.join('C'+' '.join(map(f,s[1:])) for s in p)+'Z' for p in T['flame'])
G='<linearGradient id="{i}" gradientUnits="userSpaceOnUse" x1="{a}" y1="30" x2="{b}" y2="160"><stop offset="0" stop-color="#F6A63C"/><stop offset=".45" stop-color="#EC7B2D"/><stop offset=".72" stop-color="#F08A35"/><stop offset="1" stop-color="#FBC869"/></linearGradient>'
def svg(w,gaps,fill,edge,ew,title,pad=8,top=14):
    L,wid,fx=word(w,gaps); fd=flame(fx); gid='flame-'+w.lower(); all_=''.join(L)
    s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-pad} {top} {F(wid+2*pad)} {F(408-top)}" role="img" aria-label="{title}"><defs>{G.format(i=gid,a=F(fx+30),b=F(fx+75))}</defs>'
    if ew: s+=f'<path d="{all_}{fd}" fill="{edge}" stroke="{edge}" stroke-width="{ew}" stroke-linejoin="round"/>'
    return s+f'<path d="{all_}" fill="{fill}"/><path d="{fd}" fill="url(#{gid})"/></svg>',(wid+2*pad)/(408-top)
A=[(c0-p1)*2 for c0,p1 in zip((199,304,394,509,566,656,819,877,966),(199,298,396,503,559,653,817,869,961))]
FG=A; FG[3]-=20; FG[4]-=6; RG=[0,-2,9,8,2,-4,-9,4]
if __name__=='__main__':  # python logo.py: writes the two logos the site uses (white letters, a thin smooth dark edge)
    import os
    here=os.path.dirname(os.path.abspath(__file__)); out=os.path.join(here,'..','..','src','assets','brand')
    for w,g in (('Fablewick',FG),('Ramkabir',RG)):
        s,_=svg(w,g,'#fff','#05070f',8,w); open(os.path.join(out,w.lower()+'.svg'),'w',newline='\n').write(s); print(w,re.search('viewBox="([^"]+)"',s)[1],len(s))
