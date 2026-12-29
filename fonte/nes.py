from lib import *
import lib, sys, math
N={'0F':'000000','00':'747474','10':'bcbcbc','30':'fcfcfc','01':'24188c','02':'0000a8','03':'44009c','04':'8c0074','05':'a80010','06':'a40000','07':'7c0800','08':'402c00','0B':'003c14','0C':'183c5c','11':'0070ec','12':'2038ec','13':'8000f0','16':'d82800','17':'c84c0c','18':'887000','1B':'009038','1C':'008088','21':'3cbcfc','23':'cc88fc','26':'fc7460','27':'fc9838','28':'f0bc3c','29':'80d010','2A':'4cdc48','2C':'00e8d8','31':'a8e4fc','36':'fcbcb0','37':'fcd8a8'}
BASE=['0F','00','10','30','11','31','05','16','36','28']
class C(Cv):
    def __init__(s,env): 
        n=BASE+[e for e in env if e not in BASE]; super().__init__(Pal(**{'c'+q:N[q] for q in n}))
    def g(s,q): return s.P['c'+q]
def soldier(h,f,K,M,L,G,kind):
    "from behind: black mass, one mid tone and light only on the left edge"
    k=h/28; s=Spr(20*k+2,30*k+2); s.k=k; a,b=(2.2,0) if f else (0,2.2)
    s.po([(-5,12),(0,12),(-1,a),(-6,a)],K); s.po([(0,12),(5,12),(6,b),(1,b)],K)
    s.po([(-4.6,11),(-2.4,11),(-3.6,a+4),(-5.4,a+4)],M); s.po([(1,11),(2.8,11),(3.4,b+4),(1.8,b+4)],M); s.rc(-6,a,-3,a+2,M); s.rc(1.4,b,3.6,b+2,M)
    w=8 if kind=='heavy' else 6.8
    s.po([(-w,20),(w,20),(4.6,10),(-4.6,10)],K); s.po([(-w+.8,19.6),(-2.6,19.6),(-2.6,11),(-4,11)],M); s.po([(3,19.6),(5,19.6),(3.6,12),(2.6,12)],M)
    if kind=='jet':
        for q in(-2.3,2.3): s.rc(q-1.9,10.5,q+1.9,20,G); s.rc(q-1.9,10.5,q-.7,20,L); s.rc(q-1.2,8.6,q+1.2,10.4,K)
    elif kind=='tank':
        s.el(0,15,3.6,5.2,G); s.ln([(-2,11.5),(-2,18.5)],1.2,L); s.rc(-3.4,14.4,3.4,15.4,K)
    else: s.rc(-3,12,3,19,G if kind!='cape' else M); s.rc(-3,17.4,1.5,19,L); s.rc(-3,14.6,3,15.6,K)
    s.ln([(-w+.4,18.5),(-w-.6,13.5),(-4,11.4)],2.6,M); s.ln([(-w,18.8),(-w-1,15)],1.1,L)
    s.ln([(w-.6,18.5),(w+.4,14),(4.5,12.6)],2.6,K)
    if kind=='heavy': s.el(-w,19,3.2,2.8,M); s.el(-w-.6,20,1.7,1.4,L); s.el(w,19,3,2.6,K); s.el(w-.6,19.8,1.6,1.3,M)
    s.rc(4.8,13,7.8,16,K)
    if kind=='beret': s.el(0,22,3,3,K); s.rc(-2.4,20.6,-.4,22.6,M); s.el(-.6,25,4.8,2.6,K); s.el(-1.2,25.2,4,2,M); s.rc(-3.6,25.4,-1,26.6,L)
    elif kind=='tank': s.po([(-4.4,20),(4.4,20),(4,26),(0,28.6),(-4,26)],K); s.po([(-3.6,20.6),(-.6,20.6),(-.4,27),(-3.2,25.4)],M); s.rc(-3,24,-1.8,26,L)
    else: s.el(0,23.6,4.7,4.8,K); s.el(-.9,23.9,3.6,4,M); s.el(-2,25.4,1.5,1.5,L); s.rc(-4.4,20.6,4.4,21.8,K); 
    if kind=='heavy': s.rc(-.8,24,.8,29.4,L)
    return s.bake(K if h>12 else None)
def foe(h,f,K,R_,D,F,E,kind):
    "from the front, light on the left; far ones collapse to head + body"
    k=h/28
    if h<9:
        w=max(3,round(h*.62)); r=np.full((h,w),T,np.uint8); hd=max(2,h//3); r[hd:h-1,:]=D; r[hd:h-1,0]=R_; r[0:hd,1 if w>3 else 0:w-1 if w>3 else w]=R_; r[hd-1,w//2]=F; r[h-1,0 if f else w-1]=K; r[hd+1:h,w-1]=K; return r
    s=Spr(20*k+2,30*k+2); s.k=k; a,b=(2.4,0) if f else (0,2.4)
    s.po([(-5,12),(0,12),(-1.4,a),(-6,a)],K); s.po([(0,12),(5,12),(6,b),(1.4,b)],K); s.po([(-4.6,11),(-2,11),(-3.4,a+1),(-5.6,a+1)],D); s.po([(1.4,11),(3,11),(4,b+1),(2.4,b+1)],D)
    s.po([(-7.4,20.5),(7.4,20.5),(4.4,10),(-4.4,10)],K); s.po([(-7,20),(0,20),(0,11),(-4,11)],R_); s.po([(1.2,20),(6,20),(3.6,11),(1.2,11)],D)
    if kind=='bot':
        for y in(12.5,15,17.5): s.rc(-3.6,y,3.6,y+1.1,K)
        s.rc(-1.2,13,1.2,19,F)
    elif kind=='droid': s.el(0,16,2.6,2.6,K); s.el(0,16,1.6,1.6,E)
    elif kind=='thug': s.po([(-2.2,20),(2.2,20),(0,12)],F); s.rc(-4.4,10,4.4,11.6,K)
    elif kind=='gas': s.ln([(-5,20),(4,11)],1.8,K); s.rc(-3.4,12,-1,14.6,E)
    else: s.po([(-6,19),(0,15),(6,19),(6,17),(0,13),(-6,17)],E)
    s.ln([(-7,19),(-8.2,13),(-5,11)],2.7,R_); s.ln([(7,19),(8.2,13),(5,11)],2.7,D); s.el(-5.6,11,1.6,1.6,F)
    s.rc(-7,9.4,2.6,11.2,K)
    if kind=='thug': s.el(0,22.8,3.9,4.2,K); s.el(-.4,22.4,3.1,3.6,F); s.rc(-3,21.8,-1.2,23.4,K); s.rc(1,21.8,2.8,23.4,K); s.half(0,24.4,4.8,4.4,R_)
    elif kind=='bot': s.po([(-4,27),(4,27),(3,19.8),(-3,19.8)],K); s.po([(-3.6,26.6),(1,26.6),(1,20.6),(-2.6,20.6)],F); s.half(0,24.6,4.4,4,R_); s.rc(-3,23,-.6,25,K); s.rc(.8,23,3,25,K); s.rc(-2.4,23.4,-1.2,24.6,E); s.rc(1.2,23.4,2.4,24.6,E); s.rc(-2,20.6,2,21.4,K)
    elif kind=='gas': s.el(0,23.6,4.8,5,K); s.el(-.8,24,3.8,4.3,R_); s.el(-1.9,23.4,1.6,1.6,K); s.el(2,23.4,1.6,1.6,K); s.rc(-2.5,23,-1.4,24.2,E); s.rc(1.5,23,2.6,24.2,E); s.el(0,20.2,2,1.7,F)
    elif kind=='droid': s.el(0,23.6,4.6,4.8,K); s.el(-.8,24,3.7,4,R_); s.rc(-3.6,22.4,3.8,24.6,K); s.rc(-2.8,23,2.8,24,E)
    else: s.el(0,23,4.3,4.4,K); s.half(-.4,23.4,3.8,4.2,R_); s.rc(-3,21.2,3,23,K); s.rc(-2.4,21.6,-.8,22.6,E); s.rc(.8,21.6,2.4,22.6,E); s.po([(-4,25),(-7.4,29),(-2.4,27)],F); s.po([(4,25),(7.4,29),(2.4,27)],F)
    return s.bake(K if h>12 else None)
def gun(K,D,M,L,k=1):
    s=Spr(24*k,11*k); s.k=k
    s.rc(-11,5.4,-2,7.4,M); s.rc(-11,6.6,-2,7.4,L); s.rc(-11,4.6,-9.4,8.2,D); s.rc(-3,3.4,6,8.6,D); s.rc(-3,6.8,6,8.6,M); s.rc(-2,7.8,4,8.6,L); s.rc(-1,9,3,10,D)
    s.po([(6,7.6),(11,8.4),(11,2.6),(6,5)],D); s.po([(6,7.6),(11,8.4),(11,7),(6,6.4)],M); s.rc(-1.6,0,.8,3.6,M); s.rc(3,.6,5,3.6,D); return s.bake(K)
# ---------------- bosses, about 40x44
def b1(g):  # brawler with a minigun arm
    s=Spr(48,46);K,D,M,F,G,L,W_=[g(q) for q in('0F','05','16','36','00','10','30')]
    s.po([(-3,18),(-12,18),(-14,0),(-4,0)],K);s.po([(3,18),(12,18),(14,0),(4,0)],K);s.po([(-10,17),(-6,17),(-9,3),(-13,3)],G);s.po([(5,17),(8,17),(10,3),(7,3)],G)
    s.po([(-17,37),(17,37),(10,15),(-10,15)],K);s.po([(-16,36),(-4,36),(-4,16),(-9,16)],M);s.po([(5,36),(13,36),(8,17),(5,17)],D);s.po([(-4,36),(4,36),(2,20),(-2,20)],F);s.rc(-4,30,4,31,K);s.rc(-.5,20,.5,36,K);s.rc(-10,14,10,17,K);s.rc(-3,14,3,17,L)
    s.el(-16,33,6,5.6,M);s.el(-17.5,35,3,2.4,F);s.ln([(-18,29),(-19,20)],7,F);s.ln([(-16.5,29),(-17.5,20)],2,K);s.el(-19,16,4.6,4.6,K);s.el(-19.6,16.4,3.6,3.6,G);s.rc(-22,17,-19,19,L)
    s.el(16,33,6,5.6,D);s.rc(13,14,22,29,K);s.rc(14,14,16,28,L);s.rc(17,14,18.6,28,G);s.rc(19.6,14,21,28,G);s.rc(12.6,23,22.4,25,M);s.rc(13,12,22,14,G)
    s.el(0,39,6,6,K);s.el(-.6,38.6,5,5.2,F);s.rc(-5.4,38.6,5.4,41.4,K);s.rc(-4,39.4,-1.4,40.6,W_);s.rc(1.4,39.4,4,40.6,W_);s.po([(-5,42),(-4,46),(0,44.4),(4,46),(5,42)],M);s.rc(-3,35,2.6,36.4,K);s.rc(1.6,34,5.4,44,K) if 0 else None
    return s.bake(K)
def b2(g):  # tracked war robot
    s=Spr(48,46);K,D,M,F,G,L,Y_=[g(q) for q in('0F','05','16','36','00','10','28')]
    for q in(-13,13):
        s.rc(q-8,0,q+8,13,K);s.rc(q-7,9.6,q+7,12.4,G);s.rc(q-7,11.4,q+3,12.4,L)
        for y in(1,3.6,6.2): s.rc(q-7,y,q+7,y+1.4,G);s.rc(q-7,y,q-3,y+1.4,L)
    s.rc(-6,6,6,16,K);s.rc(-4,8,-1,15,G)
    s.po([(-17,33),(17,33),(12,14),(-12,14)],K);s.po([(-16,32),(-2,32),(-2,15),(-11,15)],M);s.po([(3,32),(14,32),(10,15),(3,15)],D);s.rc(-14,30.6,-3,32,F)
    s.el(0,24,6.4,6.4,K);s.el(0,24,5,5,G);s.el(0,24,3.4,3.4,K);s.el(0,24,2.2,2.2,Y_)
    for q in(-1,1): s.rc(q*19-4,18,q*19+4,38,K);s.rc(q*19-3,19,q*19-1,37,L);s.rc(q*19,19,q*19+2.4,37,G);s.rc(q*19-3,26,q*19+3,28,K);s.el(q*19,38,3.6,3,M if q<0 else D);s.rc(q*19-1.4,14,q*19+1.4,18,G)
    s.po([(-7,34),(7,34),(5,43),(-5,43)],K);s.po([(-6,35),(0,35),(0,42),(-4.4,42)],L);s.po([(1,35),(5.4,35),(4,42),(1,42)],G);s.rc(-5,37.4,5,39.8,K);s.rc(-3.6,38,3.6,39.2,Y_);s.rc(5,42,6,46,G)
    return s.bake(K)
def b3(g):  # mutant tank on pipes
    s=Spr(48,46);K,D,M,F,G,L,A,B_=[g(q) for q in('0F','05','16','36','00','10','1B','2A')]
    for q in(-1,1): s.ln([(q*8,14),(q*17,18),(q*18,2)],6.6,K);s.ln([(q*8-1,14.5),(q*17-1,18),(q*18-1,3)],3.2,G);s.ln([(q*9-2,16),(q*17-2,19)],1.2,L);s.rc(q*18-5,0,q*18+5,3,K);s.rc(q*18-4,1,q*18+2,2.6,L)
    s.po([(-12,16),(12,16),(9,6),(-9,6)],K);s.po([(-11,15),(-1,15),(-1,7),(-8,7)],M);s.po([(2,15),(10,15),(7,7),(2,7)],D)
    s.rc(-12,15,12,40,K);s.rc(-10.6,16,10.6,38,A)
    s.rc(-10.6,16,-8.6,38,g('30'));
    s.el(1,28,7,8,B_);s.el(1.4,29,5.6,5.6,K);s.el(1,29,4.6,4.8,F);s.el(0,30,2.6,2.8,g('30'));s.el(.4,29.6,1.3,1.6,K);s.ln([(-1,21),(-4,17)],1.6,B_);s.ln([(2,21),(2,17)],1.6,B_);s.ln([(4,21),(7,18)],1.6,B_)
    for x,y in((-6,34),(7,36),(-5,20),(8,23)): s.el(x,y,1.1,1.1,g('30'))
    s.half(0,38,13,7,K);s.half(0,38,11.6,5.6,M);s.po([(-9,39),(-7,42),(-1,43),(-1,39)],F);s.rc(-13,37,13,39.4,K);s.rc(-12,37.6,4,38.6,L);s.rc(-13,14,13,17,K);s.rc(-12,15,4,16,L)
    for q in(-1,1): s.ln([(q*12,34),(q*19,34),(q*20,25)],5,K);s.ln([(q*12,34.6),(q*19-1,34.6),(q*20-1,26)],2,M);s.rc(q*20-3.4,20,q*20+3.4,26,K);s.rc(q*20-2.4,21,q*20,25,L)
    return s.bake(K)
def b4(g):  # sentinel with core eye
    s=Spr(48,46);K,D,M,F,G,L,W_,Z=[g(q) for q in('0F','05','16','36','00','10','30','2C')]
    s.po([(-9,18),(-2,18),(-4,0),(-12,0)],K);s.po([(2,18),(9,18),(12,0),(4,0)],K);s.po([(-8,17),(-5,17),(-7,2),(-11,2)],L);s.po([(-5,17),(-3,17),(-5,2),(-7,2)],G);s.po([(4,17),(6.4,17),(9,2),(6,2)],G);s.rc(-12,7.6,-3,9.2,K);s.rc(3,7.6,12,9.2,K)
    s.el(0,27,15,14,K);s.el(-1,27.6,13.4,12.4,D);s.el(-3,29,10.8,10.4,M);s.el(-7,35,3.6,2.4,F);s.el(0,27,8.6,8.6,K);s.el(0,27,7.2,7.2,G);s.el(0,27,5.6,5.6,K);s.el(0,27,4.4,4.4,Z);s.el(-1,28,2,2,W_)
    for i in range(8): x,y=11.4*math.cos(i*.785+.39),10.8*math.sin(i*.785+.39);s.el(x,27+y,1.1,1.1,K)
    for q in(-1,1): s.po([(q*12,33),(q*20,42),(q*23,28),(q*21,10),(q*18,24)],K);s.po([(q*14,33),(q*19.4,39.4),(q*21,28),(q*20.6,16),(q*18.6,28)],L if q<0 else G);s.ln([(q*15,33),(q*19.4,36)],1,K);s.ln([(q*18,28),(q*22,29)],1,K)
    s.po([(-4,40),(4,40),(2,45),(-2,45)],K);s.rc(-1.8,40,0,44,L)
    return s.bake(K)
def b5(g):  # furnace giant
    s=Spr(48,46);K,D,M,F,G,L,Y_,O_=[g(q) for q in('0F','05','16','36','00','10','28','27')]
    for q in(-1,1): s.rc(q*8-5.4,0,q*8+5.4,14,K);s.rc(q*8-4,1,q*8-1,13,L);s.rc(q*8-1,1,q*8+2.6,13,G);s.rc(q*8-5,6,q*8+5,7.4,K)
    s.po([(-15,38),(15,38),(18,26),(12,12),(-12,12),(-18,26)],K);s.po([(-14,37),(-7,37),(-7,13),(-11,13),(-16.6,26)],M);s.po([(8,37),(13,37),(16,26),(11,13),(8,13)],D);s.rc(-14,35.4,8,37,F)
    s.half(0,18,8.4,13,K);s.rc(-8.4,13,8.4,18,K);s.half(0,18,7,11.4,M);s.rc(-7,14,7,18,M);s.half(0,16,5.4,10.4,O_);s.rc(-5.4,14,5.4,17,O_);s.half(0,14.6,3.6,8,Y_)
    for x in(-4,0,4): s.rc(x-.7,14,x+.7,31,K)
    s.rc(-7,21,7,22.2,K)
    for q in(-1,1): s.el(q*18,34,6,5.6,K);s.el(q*18-1,34.6,4.6,4.2,M if q<0 else D);s.el(q*18-2.4,36.4,1.6,1.3,F);s.rc(q*19-4.4,12,q*19+4.4,29,K);s.rc(q*19-3.4,17,q*19-1,28,L);s.rc(q*19-1,17,q*19+2.4,28,G);s.rc(q*19-4,22,q*19+4,23.4,K);s.el(q*19,12.4,5,4.6,K);s.el(q*19-.8,13,3.6,3.4,M if q<0 else D)
    s.rc(-6,36,6,43,K);s.rc(-5,37,-1,42,L);s.rc(0,37,4,42,G);s.rc(-4.4,38.6,4.4,40.4,K);s.rc(-3.8,39,-1.2,40,Y_);s.rc(1.2,39,3.8,40,Y_)
    for q in(-10,10): s.rc(q-2.6,37,q+2.6,45,K);s.rc(q-1.6,37,q,44,G);s.rc(q-2.6,43,q+2.6,44.4,O_)
    return s.bake(K)
# ---------------- texture and backgrounds
def road(c,fn):
    for y in range(HZ,H):
        t=(y-HZ)/102; w=hw(t); d=110/w
        for x in range(W):
            u=(x-CX+.5)/w
            if abs(u)<=1: 
                q=fn(u,d,t)
                if q is not None: c.a[y,x]=q
def plate(c,dk,md,lt,nu=6,nv=3.2,rivet=True,stag=False,glow=None):
    g=c.g
    def f(u,d,t):
        v=d*nv; i=int(v//1); a=(u+1)/2*nu+(.5 if stag and i%2 else 0); fu=a%1; fv=v%1
        pu=1/(hw(t)*2/nu); pv=nv*d*d*.93/110*1.0
        if t<.1: return g(dk) if (i%2) else g('0F')
        if fu<pu or fv<pv: return g(glow) if glow and (int(a)*7+i*3)%5==0 else g('0F')
        if fv>1-pv*1.01 or fu<2*pu: return g(md)
        if t>.3 and rivet and (fu<4*pu and fu>=3*pu or fu>1-3*pu and fu<=1-2*pu) and (.12<fv<.12+pv): return g(lt)
        if (int(a)*5+i*3)%7==0: return g(md) if (int(u*hw(t))+int(v*30))%3 else g(dk)
        return g(dk)
    return f
def side(c,sgn,t1,u,dk,md,lt,h=11,post=True,n=13):
    "girder parapet: lit top edge, black gaps, posts"
    g=c.g; a=sc(0);b=sc(t1); x0,x1=X(u,0),X(u,t1); y0,y1=HZ,Y(t1)
    c.poly([(x0,y0-h*a),(x1,y1-h*b),(x1,y1+2*b),(x0,y0+1)],g('0F'))
    for i in range(n):
        t=(i/n)**1.5*t1;t2=((i+.8)/n)**1.5*t1;s,s2=sc(t)*h,sc(t2)*h; xa,xb,ya,yb=X(u,t),X(u,t2),Y(t),Y(t2)
        c.poly([(xa,ya-s*.8),(xb,yb-s2*.8),(xb,yb-s2*.1),(xa,ya-s*.1)],g(dk)); c.line(xa,ya-s*.8,xb,yb-s2*.8,g(md)); 
        if s>4: c.line(xa,ya-s*.1,xb,yb-s2*.75,g('0F'),1 if s<8 else 2); c.line(xa,ya-s*.8,xa,ya-s*.1,g(md))
    c.line(x0,y0-h*a,x1,y1-h*b,g(md),2 if h>6 else 1); c.line(x0,y0-h*a-1,x1,y1-h*b-1,g(lt))
def tower(c,x,y,w,dk,md,lt,win,R,ragged=False,gothic=False):
    g=c.g;x,y,w=int(x),int(y),int(w); c.rect(x,y,w,H-y,g('0F')); 
    c.rect(x,y,1,H-y,g(md)); c.rect(x+1,y,w-2,1,g(lt)); c.rect(x+1,y+1,w-2,2,g(dk)); c.rect(x+w-3,y+3,2,H-y,g(dk))
    if gothic: 
        m=x+w//2
        for i in range(9): c.rect(m-(9-i)//3-1+0,y-9+i if 0 else y-i-1,2*((9-i)//3)+2,1,g(dk)); 
        for i in range(9): c.px(m-(9-i)//3-1,y-i-1,g(md))
        c.rect(m,y-14,1,6,g(lt))
    if ragged:
        for i in range(w): c.rect(x+i,y-3,1,R.randrange(0,7),g('0F') if i%3 else g(dk))
        for i in range(0,w,4): c.rect(x+i,y-R.randrange(3,8),1,8,g(md))
    for yy in range(y+6,H,6):
        c.rect(x+1,yy+4,w-2,1,g(dk))
        for xx in range(x+3,x+w-4,4):
            r=R.random(); c.rect(xx,yy,2,3,g(win) if r<.22 else g(dk) if r<.75 else g(md))
def pipe(c,x,w,y0,y1,dk,md,lt):
    g=c.g; x,w=int(x),int(w); c.rect(x-1,y0,w+2,y1-y0,g('0F')); c.rect(x,y0,w,y1-y0,g(dk)); c.rect(x+1,y0,max(1,w//2-1),y1-y0,g(md)); c.rect(x+max(1,w//5),y0,max(1,w//7),y1-y0,g(lt))
    for y in range(int(y0)+5,int(y1),19): c.rect(x-2,y,w+4,5,g('0F')); c.rect(x-1,y+1,w+2,3,g(dk)); c.rect(x-1,y+1,w//2+1,3,g(md)); c.rect(x-1,y+1,w//2,1,g(lt))
def liquid(c,y0,dk,md,lt,seed):
    R=random.Random(seed);g=c.g; c.rect(0,y0,W,H-y0,g('0F'))
    y=y0
    while y<H:
        f=(y-y0)/(H-y0); x=-R.randrange(20)
        while x<W: w=R.randrange(5,9+int(22*f)); c.rect(x,y,w,1+int(2*f),g(dk)); c.rect(x+1,y,w//2,1,g(md)); (R.random()<.35 and c.rect(x+2,y,max(1,w//5),1,g(lt))); x+=w+R.randrange(2,6+int(10*f))
        y+=2+int(4*f)
def bg1(c):
    g=c.g;R=random.Random(8)
    c.ell(200,26,13,13,g('23')); c.ell(196,23,2.4,2,g('13')); c.ell(204,29,3.2,2.4,g('13')); c.ell(207,20,1.5,1.5,g('13'))
    for y,x,w in((22,186,16),(27,196,24),(31,180,22)): c.rect(x,y,w,1,g('0F')); 
    for i in range(16): c.px(R.randrange(W),R.randrange(14,33),g('03') if i%3 else g('10'))
    for x in range(0,W,9): tower(c,x,R.randrange(25,32),9,'01','01','03','03',R)
    for x,y,w in((0,24,18),(20,38,15),(37,29,17),(56,42,14),(73,31,13),(222,25,18),(203,40,16),(187,33,14),(170,42,14),(155,33,12)): tower(c,x,y,w,'01','03','13','28',R,gothic=w>14)
def bg2(c):
    g=c.g;R=random.Random(3)
    for y in range(14,40):
        q=['0F','0F','07','07','17','17','27','27'][min(7,(y-14)//3)]; c.rect(0,y,W,1,g(q))
        if (y-14)%3==2 and y<35: q2=['0F','0F','07','07','17','17','27','27','27'][min(8,(y-14)//3+1)]; c.a[y,::2]=g(q2)
    c.rect(0,40,W,H,g('0F')); x=0
    while x<W: w=R.randrange(6,13); y=R.randrange(21,33); c.rect(x,y,w,H-y,g('07')); c.rect(x+R.randrange(w-2),y-3,2,4,g('07')); [c.rect(xx,yy,1,2,g('17')) for xx in range(x+1,x+w-1,3) for yy in range(y+3,40,4) if R.random()<.45]; x+=w
    for x,y,w in((0,30,20),(24,45,16),(42,36,15),(60,46,13),(76,37,11),(220,31,20),(200,47,17),(184,38,14),(168,46,13),(154,39,10)): tower(c,x,y,w,'0C','1C','10','0F',R,ragged=True)
def bg3(c):
    g=c.g; c.rect(0,14,W,24,g('0B'))
    for x in range(0,W,12): c.rect(x,14,1,24,g('0F')); c.rect(x+1,14,1,24,g('0C'))
    for y in(18,27): c.rect(0,y,W,4,g('0F')); c.rect(0,y+1,W,2,g('0C')); c.rect(0,y+1,W,1,g('1B'))
    liquid(c,34,'1B','2A','30',5)
    for x,w in((4,13),(40,8),(62,6),(222,13),(192,8),(172,6)): pipe(c,x,w,14,90 if w>9 else 60 if w>7 else 46,'0C','00','10')
    for x,y,w in((8,88,15),(41,58,8),(224,88,13),(193,58,8)): 
        for i in range(3): c.rect(x-3-i*2,y+3+i*3,w+i*4,1,g('30') if i==0 else g('2A'))
    for x in(26,212): c.rect(x,20,8,8,g('0F')); c.rect(x+1,21,6,6,g('28')); 
def bg4(c):
    g=c.g;R=random.Random(12)
    for i in range(190): c.px(R.randrange(W),R.randrange(14,136),g(R.choice(['01','01','12','0C','10','30'])))
    yy,xx=np.mgrid[:H,:W]; r=((xx-213)**2+(yy-50)**2)**.5; m=r<32; c.a[m]=g('01'); c.fill(m&((xx-203)**2+(yy-41)**2<27**2),g('12')); 
    for y,x0,x1,q in((28,196,216,'1C'),(30,192,210,'2C'),(35,186,204,'1C'),(37,190,214,'1C'),(39,187,196,'2C'),(47,184,208,'1C'),(49,184,198,'2C'),(58,186,200,'1C')): c.rect(x0,y,x1-x0,2,g(q))
    c.fill(m&(r>30)&(xx<214),g('2C'))
    for x in(6,34,58,):
        w=[20,14,10][(6,34,58).index(x)]; y0=[14,14,14][0]; b=[136,80,58][(6,34,58).index(x)]
        c.rect(x,y0,w,b-y0,g('0F')); c.rect(x,y0,2,b-y0,g('10')); c.rect(x+2,y0,1,b-y0,g('0C')); c.rect(x+w-3,y0,2,b-y0,g('00')); 
        for y in range(y0,b-w+4,w): c.line(x+2,y,x+w-3,y+w,g('00')); c.line(x+w-3,y,x+2,y+w,g('0C')); c.rect(x,y,w,2,g('00')); c.rect(x,y,w//2,1,g('10'))
        c.rect(x+w//2-1,b-3,3,3,g('16'))
def bg5(c):
    g=c.g; R=random.Random(6); c.rect(0,14,W,22,g('0F'))
    for x in range(0,W,16):
        for y in range(14,36,6): c.rect(x+(y//6%2)*8+1,y+1,14,4,g('07')); c.rect(x+(y//6%2)*8+1,y+1,14,1,g('04') if (x+y)%5 else g('17'))
    for x in(22,190): c.rect(x-2,14,34,22,g('0F')); c.half if 0 else None; c.ell(x+15,34,14,17,g('17')); c.ell(x+15,36,10,13,g('27')); c.ell(x+15,38,6,9,g('28')); c.rect(x-2,14,34,3,g('0F')); [c.rect(q,14,2,22,g('0F')) for q in range(x+3,x+30,6)]
    liquid(c,34,'17','27','28',9)
    for x,w,b in((2,14,112),(60,8,54),(224,14,112),(174,8,54)): pipe(c,x,w,14,b,'07','00','10'); c.rect(x-3,b,w+6,2,g('28'))
V=[('Metrópole noturna',['01','03','13','23'],bg1,b1,'beret','thug',dict(dk='01',md='03',lt='23',nu=6,stag=True),('01','03','23')),
('Cidade em ruínas',['0C','1C','07','17','27'],bg2,b2,'pack','bot',dict(dk='0C',md='1C',lt='10',nu=5,stag=False),('07','17','27')),
('Usina química',['0B','1B','2A','0C'],bg3,b3,'tank','gas',dict(dk='0B',md='0C',lt='1B',nu=8,nv=4.2),('0C','1B','2A')),
('Estação espacial',['01','12','0C','1C','2C'],bg4,b4,'jet','droid',dict(dk='01',md='12',lt='2C',nu=4,nv=2.6),('0C','1C','2C')),
('Fundição',['07','04','17','27'],bg5,b5,'heavy','demon',dict(dk='07',md='04',lt='27',nu=6,nv=3,glow='27'),('07','17','27'))]
SQ=[(-1.5,.81),(-.5,.8),(.5,.81),(1.5,.8),(-1.5,.985),(-.5,.995),(.5,.985),(1.5,.995)]
def scene(i):
    name,env,bg,boss,sk,fk,pl,sd=V[i-1]; c=C(env); g=c.g; K=g('0F')
    bg(c); c.poly([(X(-1.1,0),HZ),(X(1.1,0),HZ),(X(1.1,1),H),(X(-1.1,1),H)],K); road(c,plate(c,**pl))
    for t in(.66,.84): c.road(t,t+.1,-.52,-.47,g('28')); c.road(t+.08,t+.1,-.52,-.47,g(sd[1]))
    side(c,-1,1.02,-1.04,*sd); side(c,1,1.02,1.04,*sd)
    E_=g({'gas':'2A','droid':'2C'}.get(fk,'28')); F=g('10' if fk=='bot' else '36')
    en=lambda h,f:foe(max(5,round(h*1.06)),f,K,g('16'),g('05'),F,E_,fk)
    b=boss(g); done=[0]
    def after(t):
        if t>.27 and not done[0]: done[0]=1; c.ell(X(-.5,.27),Y(.27),19,3,K); c.blit(b,X(-.5,.27),Y(.27)+1)
    horde(c,en,skip=lambda u,t:(.25<t<.31 and abs(u+.5)<.4) or (t>.45 and u>-.24),after=after,gap=8.4,ul=-.9)
    side(c,1,.6,.05,'00','10','30',h=8,n=9)
    def gate(t,u0,u1,h,a,l,st,k):
        x0,x1,y=round(X(u0,t)),round(X(u1,t)),round(Y(t))
        if k==1: c.rect(x0,y-h,x1-x0,h,K); c.rect(x0,y-h,x1-x0,1,l); c.rect(x0,y-h,1,h,l); c.rect(x1,y-h,1,h,a); c.text(st,(x0+x1)/2+.5,y-h/2+.5,g('30')); return
        for q in range(0,h,2): c.rect(x0,y-h+q,x1-x0,1,a)
        for q in range(0,h,8): c.a[y-h+q,x0:x1:2]=l
        c.rect(x0-3,y-h-4,x1-x0+6,6,K); c.rect(x0-2,y-h-3,x1-x0+4,3,g('00')); c.rect(x0-2,y-h-3,x1-x0+4,1,g('10'))
        for x in range(x0+4,x1-3,8): c.rect(x,y-h-2,4,2,g('28')); c.rect(x+1,y-h-1,2,1,K)
        for x in(x0-3,x1-4): c.rect(x,y-h-6,8,h+7,K); c.rect(x+1,y-h-5,6,h+5,g('00')); c.rect(x+1,y-h-5,2,h+5,g('10')); c.rect(x+1,y-h-5,1,h+2,g('30')); [c.rect(x+1,q,6,1,K) for q in range(y-h+1,y,6)]; c.rect(x+2,y-h-5,4,3,l); c.rect(x,y-2,8,3,K); c.rect(x+1,y-2,6,1,g('10'))
        c.text(st,(x0+x1)/2,y-h/2+1,g('30'),K,k,BG)
    gate(.05,.2,.92,9,g('11'),g('31'),'x2',1)
    t=.325;x0,x1,y=round(X(.15,t)),round(X(.92,t)),round(Y(t)); m=(x0+x1)//2
    c.rect(x0-1,y-20,x1-x0+2,21,K); c.poly([(X(.15,.26),Y(.26)-14),(X(.92,.26),Y(.26)-14),(x1,y-18),(x0,y-18)],g('00')); c.rect(x0,y-18,x1-x0,1,g('30')); c.rect(x0,y-17,x1-x0,17,g('00')); 
    for q in range(4): w=(x1-x0)/4; xx=round(x0+q*w); c.rect(xx,y-17,1,17,g('10')); c.rect(xx+w-2,y-17,2,17,K); c.rect(xx+2,y-15,1,1,g('30')); c.rect(xx+2,y-3,1,1,g('30'))
    c.rect(x0,y-1,x1-x0,1,K); c.rect(m-9,y-14,19,11,K); c.text('45',m+.5,y-8.5,g('28'),None,1,BG)
    m+=6;y+=3
    c.rect(m-14,y-35,29,13,K)
    for q in((m-14,y-35,29,1),(m-14,y-23,29,1),(m-14,y-35,1,13),(m+14,y-35,1,13)): c.rect(*q,g('28'))
    c.blit(gun(K,g('00'),g('10'),g('30'),.92),m+.5,y-23)
    gate(.555,.14,.95,20,g('05'),g('16'),'-2',2)
    for x in(131,149,167): x+=5; c.poly([(x-4,91),(x,85),(x+4,91),(x,94)],g('28')); c.rect(x-1,87,2,6,g('30')); c.rect(x-5,90,11,1,g('28'))
    for y in(76,86): c.rect(116,y,3,6,K); c.rect(117,y,1,5,g('30')); c.rect(118,y+1,1,4,g('28'))
    for k,t in SQ: c.ell(139+k*18+(4 if t>.9 else 0)+2,Y(t)-1,9,2.4,K)
    cache={}
    for i_,(k,t) in enumerate(SQ): c.blit(soldier(round(29*sc(t)),i_%2,K,g('11'),g('31'),g('00'),sk),139+k*18+(4 if t>.9 else 0),Y(t))
    # HUD: black strip, blocky energy bar
    c.rect(0,0,W,14,K); c.rect(0,14,W,1,g(sd[1])); c.rect(0,15,W,1,K)
    c.blit(soldier(29,0,K,g('11'),g('31'),g('00'),sk)[:11,3:-9],10,12); c.text('x8',22,7,g('30')); c.text('2:47',52,7,g('28')); c.text('CHEFE',88,7,g('16'))
    for q in range(16): c.rect(101+q*5,4,4,6,g('16') if q<11 else g('00')); c.rect(101+q*5,4,4,1,g('36') if q<11 else g('00')); 
    for q in range(11,16): c.rect(102+q*5,5,2,4,K)
    c.blit(gun(K,g('00'),g('10'),g('30'),.8),203,12); c.text('N2',226,7,g('30')); c.save(f'{i}.png')
if __name__=='__main__':
    for n in sys.argv[1:]: scene(int(n))
