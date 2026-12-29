import numpy as np, random
from PIL import Image, ImageDraw
W,H=240,136; S=8; HZ=34; CX=120; T=255
B=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16+1/32
def hw(t): return 18+92*t
def Y(t): return HZ+102*t
def sc(t): return hw(t)/110
def X(u,t): return CX+u*hw(t)
class Pal:
    def __init__(s,/,**k):
        assert len(k)<=16,len(k); s.n=list(k); s.h=list(k.values())
    def __getitem__(s,k): return s.n.index(k)
class Spr:
    "shapes drawn at 8x in pixel units, reduced to palette pixels by majority"
    def __init__(s,w,h): s.w,s.h=int(w+3),int(h+3); s.im=Image.new('L',(s.w*S,s.h*S),T); s.d=ImageDraw.Draw(s.im); s.ox=s.w/2; s.oy=s.h-1; s.k=1
    def p(s,x,y): return ((s.ox+x*s.k)*S,(s.oy-y*s.k)*S)
    def el(s,x,y,rx,ry,c): a=s.p(x-rx,y+ry); b=s.p(x+rx,y-ry); s.d.ellipse([a,b],fill=c)
    def half(s,x,y,rx,ry,c,a0=180,a1=360): a=s.p(x-rx,y+ry); b=s.p(x+rx,y-ry); s.d.pieslice([a,b],a0,a1,fill=c)
    def rc(s,x0,y0,x1,y1,c): s.d.rectangle([s.p(x0,y1),s.p(x1,y0)],fill=c)
    def po(s,pts,c): s.d.polygon([s.p(*q) for q in pts],fill=c)
    def ln(s,pts,w,c): s.d.line([s.p(*q) for q in pts],fill=c,width=max(1,int(w*s.k*S)),joint='curve')
    def bake(s,out=None):
        a=np.array(s.im).reshape(s.h,S,s.w,S).transpose(0,2,1,3).reshape(s.h,s.w,-1)
        r=np.full((s.h,s.w),T,np.uint8)
        for y in range(s.h):
            for x in range(s.w):
                v,n=np.unique(a[y,x],return_counts=True)
                o=n[v==T].sum()
                if o<=S*S*.5:
                    m=v!=T; r[y,x]=v[m][n[m].argmax()]
        if out is not None: r=outline(r,out)
        return r
def outline(r,c):
    r=np.pad(r,1,constant_values=T); m=r!=T; d=m.copy()
    d[1:]|=m[:-1]; d[:-1]|=m[1:]; d[:,1:]|=m[:,:-1]; d[:,:-1]|=m[:,1:]
    r=r.copy(); r[d&~m]=c; return r
class Cv:
    def __init__(s,pal,bg=0): s.a=np.full((H,W),bg,np.uint8); s.P=pal
    def px(s,x,y,c):
        x,y=int(x),int(y)
        if 0<=x<W and 0<=y<H: s.a[y,x]=c
    def rect(s,x,y,w,h,c): x,y=int(x),int(y); s.a[max(0,y):max(0,y+int(h)),max(0,x):max(0,x+int(w))]=c
    def poly(s,pts,c,lvl=1,c2=None):
        im=Image.new('L',(W,H),0); ImageDraw.Draw(im).polygon([(round(a),round(b)) for a,b in pts],fill=1)
        m=np.array(im)>0; s.fill(m,c,lvl)
    def fill(s,m,c,lvl=1):
        if lvl<1: m=m&(np.tile(B,(H//4,W//4))<lvl)
        s.a[m]=c
    def ell(s,x,y,rx,ry,c,lvl=1):
        yy,xx=np.mgrid[:H,:W]; s.fill(((xx-x)/rx)**2+((yy-y)/ry)**2<=1,c,lvl)
    def line(s,x0,y0,x1,y1,c,w=1):
        im=Image.new('L',(W,H),0); ImageDraw.Draw(im).line([(round(x0),round(y0)),(round(x1),round(y1))],fill=1,width=w); s.a[np.array(im)>0]=c
    def grad(s,y0,y1,cs,mask=None):
        n=len(cs)-1
        for y in range(int(y0),int(y1)):
            f=(y-y0)/(y1-y0)*n; i=min(int(f),n-1); f-=i
            for x in range(W):
                if mask is None or mask[y,x]: s.a[y,x]=cs[i+1] if B[y%4,x%4]<f else cs[i]
    def blit(s,r,x,y):
        "bottom-centre anchored"
        h,w=r.shape; x0=round(x-w/2); y0=round(y-h)
        for j in range(h):
            for i in range(w):
                if r[j,i]!=T: s.px(x0+i,y0+j,r[j,i])
    def road(s,t0,t1,u0,u1,c,lvl=1): s.poly([(X(u0,t0),Y(t0)),(X(u1,t0),Y(t0)),(X(u1,t1),Y(t1)),(X(u0,t1),Y(t1))],c,lvl)
    def text(s,st,x,y,c,o=None,k=1,F=None):
        F=F or SM; r=np.full((len(F['0']),sum(len(F[q][0])+1 for q in st)-1),T,np.uint8); i=0
        for q in st:
            g=F[q]
            for j,row in enumerate(g):
                for n,b in enumerate(row):
                    if b=='#': r[j,i+n]=c
            i+=len(g[0])+1
        r=np.kron(r,np.ones((k,k),np.uint8))
        if o is not None: r=outline(outline(r,o),o) if k>1 else outline(r,o)
        h,w=r.shape; x0,y0=round(x-w/2),round(y-h/2)
        for j in range(h):
            for i in range(w):
                if r[j,i]!=T: s.px(x0+i,y0+j,r[j,i])
    def save(s,fn,k=5):
        im=Image.fromarray(s.a,'P'); pl=[]
        for h in s.P.h: pl+=[int(h[i:i+2],16) for i in(0,2,4)]
        im.putpalette(pl+[0]*(768-len(pl)))
        print(fn,len(np.unique(s.a)),'cores'); im.resize((W*k,H*k),0).convert('RGB').save(fn)
def font(d): return {k:v.split('/') for k,v in d.items()}
SM=font({'0':'###/#.#/#.#/#.#/###','1':'##./.#./.#./.#./###','2':'###/..#/###/#../###','3':'###/..#/.##/..#/###','4':'#.#/#.#/###/..#/..#','5':'###/#../###/..#/###','6':'###/#../###/#.#/###','7':'###/..#/..#/.#./.#.','8':'###/#.#/###/#.#/###','9':'###/#.#/###/..#/###',':':'./#/./#/.','+':'.../.#./###/.#./...','-':'.../.../###/.../...','x':'.../#.#/.#./#.#/...',' ':'../../../../..','/':'..#/..#/.#./#../#..',
'A':'.#./#.#/###/#.#/#.#','B':'##./#.#/##./#.#/##.','C':'###/#../#../#../###','E':'###/#../##./#../###','F':'###/#../##./#../#..','H':'#.#/#.#/###/#.#/#.#','S':'###/#../###/..#/###','M':'#...#/##.##/#.#.#/#...#/#...#','V':'#.#/#.#/#.#/#.#/.#.','N':'#..#/##.#/#.##/#..#/#..#','!':'#/#/#/./#','L':'#../#../#../#../###','T':'###/.#./.#./.#./.#.','R':'##./#.#/##./#.#/#.#','O':'###/#.#/#.#/#.#/###','I':'#/#/#/#/#','P':'###/#.#/###/#../#..'})
BG=font({'0':'.###./##.##/##.##/##.##/##.##/##.##/.###.','2':'####./...##/...##/.###./##.../##.../#####','3':'####./...##/...##/.###./...##/...##/####.','4':'##.##/##.##/##.##/#####/...##/...##/...##','5':'#####/##.../####./...##/...##/##.##/.###.','6':'.###./##.../##.../####./##.##/##.##/.###.','-':'..../..../..../####/####/..../....','+':'....../..##../..##../######/..##../..##../......','x':'...../...../##.##/.###./.###./##.##/.....'})
def horde(cv,make,t0=.02,t1=.80,skip=lambda u,t:False,seed=3,after=None,ul=-.93,ur=-.03,gap=4.2,dens=1):
    "rows of enemies back to front; after(t) lets big objects be drawn in depth order"
    R=random.Random(seed); y=Y(t0); cache={}
    while y<Y(t1):
        t=(y-HZ)/102; s=sc(t); 
        if after: after(t)
        w=14.5*s; x=X(ul,t)+R.random()*w
        thin=0 if t<t1-.2 else (t-(t1-.2))/.2*.6
        while x<X(ur,t):
            u=(x-CX)/hw(t)
            if R.random()>thin and not skip(u,t):
                h=max(4,round(24*s)); f=R.randrange(2)
                if (h,f) not in cache: cache[h,f]=make(h,f)
                cv.blit(cache[h,f],x+R.uniform(-.8,.8),y+R.uniform(-.7,.7))
            x+=w*R.uniform(.85,1.2)
        y+=max(2,gap*1.6*s)
SQ=[(-1.5,.84),(-.5,.83),(.5,.84),(1.5,.83),(-1.5,.97),(-.5,.98),(.5,.97),(1.5,.98)]
def squad(cv,make,cx=139,dx=18):
    for i,(k,t) in enumerate(SQ): cv.blit(make(round(24*sc(t)),i%2),cx+k*dx+(4 if t>.9 else 0),Y(t))
