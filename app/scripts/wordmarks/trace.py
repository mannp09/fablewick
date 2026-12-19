# run from this folder: traces ../../../src/assets/fablewick-logo.jpg (the smooth original) into trace.json
# trace the logo's letters and flame from the smooth original into bezier paths (Schneider curve fitting between corners)
import numpy as np,json
from PIL import Image
from skimage import measure
from scipy import ndimage as nd
def bez(c,t): t=t[:,None]; return (1-t)**3*c[0]+3*(1-t)**2*t*c[1]+3*(1-t)*t*t*c[2]+t**3*c[3]
def fit(p,t1,t2,err):
    if len(p)==2:
        d=np.linalg.norm(p[1]-p[0])/3; return [np.array([p[0],p[0]+t1*d,p[1]+t2*d,p[1]])]
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; u=s/s[-1]
    for it in range(12):
        b0,b1,b2,b3=(1-u)**3,3*u*(1-u)**2,3*u*u*(1-u),u**3
        A1=t1*b1[:,None]; A2=t2*b2[:,None]; C=np.array([[np.sum(A1*A1),np.sum(A1*A2)],[np.sum(A1*A2),np.sum(A2*A2)]])
        r=p-(p[0]*(b0+b1)[:,None]+p[-1]*(b2+b3)[:,None]); X=np.array([np.sum(r*A1),np.sum(r*A2)])
        L=np.linalg.norm(p[-1]-p[0])
        try: a=np.linalg.solve(C,X)
        except np.linalg.LinAlgError: a=[0,0]
        if a[0]<1e-3*L or a[1]<1e-3*L: a=[L/3,L/3]
        c=np.array([p[0],p[0]+t1*a[0],p[-1]+t2*a[1],p[-1]]); q=bez(c,u); d=np.sum((q-p)**2,1); k=int(d.argmax())
        if d[k]<err*err: return [c]
        d1=3*((1-u)**2)[:,None]*(c[1]-c[0])+6*((1-u)*u)[:,None]*(c[2]-c[1])+3*(u*u)[:,None]*(c[3]-c[2]); d2=6*(1-u)[:,None]*(c[2]-2*c[1]+c[0])+6*u[:,None]*(c[3]-2*c[2]+c[1])
        den=np.sum(d1*d1,1)+np.sum((q-p)*d2,1); u=np.clip(u-np.where(den!=0,np.sum((q-p)*d1,1)/np.where(den==0,1,den),0),0,1); u=np.maximum.accumulate(u)
    k=min(max(k,1),len(p)-2); w=min(14,k,len(p)-1-k); t=p[k-w]-p[k+w]; t=t/(np.linalg.norm(t)+1e-9)
    return fit(p[:k+1],t1,t,err)+fit(p[k:],-t,t2,err)
def path(pts,err=.75,corner=40,span=3.6,smooth=2.4):
    p=pts[:-1]; s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]; n=max(40,int(s[-1]/.5)); g=np.linspace(0,s[-1],n,endpoint=False)
    p=np.c_[np.interp(g,s,pts[:,0]),np.interp(g,s,pts[:,1])]; k=int(span/.5)
    ps=nd.gaussian_filter1d(p,1.2,axis=0,mode='wrap')
    a=ps-np.roll(ps,k,0); b=np.roll(ps,-k,0)-ps; ang=np.degrees(np.abs((np.arctan2(b[:,1],b[:,0])-np.arctan2(a[:,1],a[:,0])+np.pi)%(2*np.pi)-np.pi))
    c=[i for i in range(n) if ang[i]>corner and ang[i]==max(ang[(i+j)%n] for j in range(-2*k,2*k+1))]
    if not c: c=[0]
    q=nd.gaussian_filter1d(p,smooth/.5,axis=0,mode='wrap'); out=[]
    for i,s0 in enumerate(c):
        e=c[(i+1)%len(c)]; idx=np.arange(s0,e if e>s0 else e+n)%n; idx=np.r_[idx,e%n]
        seg=q[idx].copy(); m=min(8,len(seg)//3)
        if len(c)>1 or True:  # keep true corners
            for j in range(m): w=j/m; seg[j]=p[idx[j]]*(1-w)+seg[j]*w; seg[-1-j]=p[idx[-1-j]]*(1-w)+seg[-1-j]*w
        m=min(9,(len(seg)-1)); t1=seg[m]-seg[0]; t2=seg[-1-m]-seg[-1]
        if len(c)==1: t2=-t1
        out+=fit(seg,t1/np.linalg.norm(t1),t2/np.linalg.norm(t2),err)
    return out
def d(segs,ox=0,oy=0,k=1):
    f=lambda q:f"{(q[0]-ox)*k:.2f} {(q[1]-oy)*k:.2f}"
    return 'M'+f(segs[0][0])+''.join('C'+' '.join(map(f,s[1:])) for s in segs)+'Z'
if __name__=='__main__':
    im=Image.open('../../../src/assets/fablewick-logo.jpg').convert('RGB'); W,H=im.size; big=np.asarray(im.resize((W*4,H*4),Image.LANCZOS)).astype(float)
    g=big.mean(2); lab,n=nd.label(g<130); names='Fablewick'; ob=[(s[1].start,i+1) for i,s in enumerate(nd.find_objects(lab)) if (lab[s]==i+1).sum()>5000]; ob.sort(); out={}
    # the flame: saturation, not darkness
    sat=big.max(2)-big.min(2); fl,m=nd.label(nd.binary_fill_holes(nd.gaussian_filter(sat,2)>60)&(np.arange(W*4)>800*4)&(np.arange(W*4)<880*4)&(np.arange(H*4)[:,None]<335*4))
    ob=[o for o in ob if True]; print(len(ob),m)
    for ch,(x,i) in zip(names,ob):
        mask=nd.binary_dilation(lab==i,iterations=8); f=np.where(mask,g,236); f=nd.gaussian_filter(f,1.2)
        cs=[c for c in measure.find_contours(f,125) if len(c)>120]
        segs=[path((c[:,::-1]+.5)/4) for c in cs]; out[ch]=[[s.tolist() for s in p] for p in segs]; print(ch,[len(p) for p in segs])
    f=nd.gaussian_filter(np.where(np.isin(fl,[k for k in range(1,m+1) if (fl==k).sum()>1000]) if m else 0,sat,0),1.5)
    s2=nd.gaussian_filter(sat,1.5); s2[:, :800*4]=0; s2[:,880*4:]=0; s2[336*4:]=0
    cs=[c for c in measure.find_contours(s2,70) if len(c)>150]; out['flame']=[[s.tolist() for s in path((c[:,::-1]+.5)/4,err=.35,smooth=.8)] for c in cs]; print('flame',[len(p) for p in out['flame']])
    json.dump(out,open('trace.json','w'))
