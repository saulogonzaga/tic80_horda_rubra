from nes import *
import json
c=C(['01','03','13','23','27']); g=c.g; K=g('0F'); assert c.P.n[14]=='c27'
def trim(a):
    m=a!=T; ys=np.where(m.any(1))[0]; xs=np.where(m.any(0))[0]; return a[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]
blocks=[]  # name,array,tw,th
def add(n,a,tw=None,th=None):
    a=trim(a); h,w=a.shape; tw=tw or -(-w//8); th=th or -(-h//8); assert w<=tw*8 and h<=th*8,(n,w,h)
    b=np.full((th*8,tw*8),T,np.uint8); x=(tw*8-w)//2; b[th*8-h:,x:x+w]=a; blocks.append((n,b,tw,th))
HS=[5,6,8,10,12,14,16,19,22]
for f in(0,1): add(f's{f}',soldier(23,f,K,g('11'),g('31'),g('00'),'beret'))
D,M,F,G,L,W_,Y_=[g(q) for q in('05','16','36','00','10','30','28')]
def bA():  # bruiser with a hammer
    s=Spr(50,48)
    s.po([(-3,18),(-12,18),(-14,0),(-3,0)],K);s.po([(3,18),(12,18),(14,0),(3,0)],K);s.po([(-10,17),(-6,17),(-8,3),(-12,3)],G);s.po([(5,17),(8,17),(10,3),(7,3)],G);s.rc(-14,0,-4,3,D);s.rc(4,0,13,3,D)
    s.el(0,24,15,13,K);s.el(-1.5,24,12.6,11.6,F);s.po([(-15,32),(-7,36),(-5,12),(-12,14)],M);s.po([(7,36),(15,32),(11,14),(5,12)],D);s.rc(-12,12,12,15,K);s.rc(-3,12,3,15,Y_);s.ln([(-4,21),(3,19.6)],1,K);s.el(-1,26,1,1,K)
    s.el(-15,31,5.4,5,M);s.el(-16.4,33,2.6,2,F);s.ln([(-17,28),(-19,18)],6.5,F);s.el(-19,15,4.4,4.2,K);s.el(-19.4,15.4,3.2,3,G)
    s.ln([(15,30),(20,25),(18,17)],6.5,F);s.ln([(17,13),(19,38)],3,Y_);s.rc(11,35,25,45,K);s.rc(12,36,18,44,L);s.rc(18,36,24,44,G);s.rc(12,42,24,44,W_)
    s.el(0,37,6.4,6.4,K);s.el(-.6,36.6,5.2,5.4,F);s.half(0,38.4,6.4,5.6,M);s.rc(-7.6,38,5.6,39.6,D);s.rc(-4,35.4,-1.4,37.4,K);s.rc(1,35.4,3.6,37.4,K);s.rc(-4.4,31.6,4,33.8,K);s.rc(-3,32.4,2.4,33.2,W_)
    return s.bake(K)
def bB():  # riot captain behind a shield
    s=Spr(50,48);P,Q=g('03'),g('13')
    s.po([(-3,18),(-11,18),(-13,0),(-3,0)],K);s.po([(3,18),(11,18),(14,0),(4,0)],K);s.po([(-9,17),(-5,17),(-7,2),(-11,2)],G);s.po([(5,17),(8,17),(11,2),(8,2)],G)
    s.po([(-16,37),(16,37),(10,15),(-10,15)],K);s.po([(-15,36),(-2,36),(-2,16),(-9,16)],M);s.po([(2,36),(14,36),(9,16),(2,16)],D);s.rc(-9,27,9,29,K);s.rc(-9,22,9,23.4,K);s.rc(-9,15,9,17.4,Y_)
    s.el(16,33,5.6,5.4,D);s.el(15,34.6,3,2.4,M);s.ln([(18,30),(21,22),(20,18)],6,D);s.ln([(20,15),(23,40)],2.6,L);s.el(20,17,3.4,3.4,F);s.el(23,41,2.6,3.6,Y_)
    s.el(0,38,7,7.4,K);s.el(-.8,38.6,5.8,6.4,M);s.rc(-6,35.6,6.4,39.4,K);s.rc(-5,36.6,5,38.6,Y_);s.rc(-1,40,1,46,W_)
    s.po([(-24,34),(-5,34),(-5,6),(-14.5,1),(-24,6)],K);s.po([(-23,33),(-6,33),(-6,7),(-14.5,2.4),(-23,7)],G);s.po([(-23,33),(-14.5,33),(-14.5,2.4),(-23,7)],L);s.rc(-23,31.6,-6,33,W_);s.rc(-21,25,-8,29,K);s.rc(-20,26,-9,28,g('31'));s.po([(-14.5,22),(-19,15),(-14.5,8),(-10,15)],K);s.po([(-14.5,20),(-17.6,15),(-14.5,10),(-11.4,15)],M)
    return s.bake(K)
PALN=[['01','03','13','23','27'],['0C','1C','07','17','27'],['0B','0C','1B','2A','27'],['01','12','1C','2C','27'],['07','04','17','18','27']]
CS=[C(p) for p in PALN]
exec(open('bosses.py').read())
import nes as _n
_src=open('nes.py').read()
def big(k):
    names=['b1','b2','b3','b4','b5']; i=_src.index(f'def {names[k]}(g)'); j=_src.index('def b%d(g)'%(k+2)) if k<4 else _src.index('# ---------------- texture')
    ns=dict(globals()); exec(_src[i:j].replace('s=Spr(48,46)','s=Spr(62,60);s.k=1.14'),ns); return ns[names[k]](CS[k].g)
KIND=['thug','bot','gas','droid','demon']
def stageset(k):
    g=CS[k].g; o={}
    for i,h in enumerate(HS):
        for f in(0,1): o[f'f{i}{f}']=foe(h,f,K,g('16'),g('05'),g('10' if k==1 else '36'),g({2:'2A',3:'2C'}.get(k,'28')),KIND[k])
    o['bA'],o['bB']=(bA(),bB()) if k==0 else [fn(g) for fn in MINI[k]]
    o['bC']=big(k); return {n:trim(v) for n,v in o.items()}
SETS=[stageset(k) for k in range(5)]
def icon(k):
    if k==1:
        s=Spr(22,11); s.rc(-6,5,7,9.4,G);s.rc(-6,7.4,7,9.4,L);s.rc(-6,8.6,7,9.4,W_);s.po([(1,6),(7,6),(9,0),(4,0)],G);s.po([(1.4,6),(4,6),(5.6,0),(4,0)],L);s.rc(-2,2.6,1.6,3.6,G); return s.bake(K)
    if k==2: return gun(K,G,L,W_,.92)
    if k==3:
        s=Spr(24,11);s.k=.9; s.rc(-11,6.4,2,8.4,L);s.rc(-11,7.6,2,8.4,W_);s.rc(-9,4,-2,6,D);s.rc(-9,5.2,-2,6,M);s.rc(0,3.6,5,8.4,G);s.po([(4,8),(11,5),(11,.4),(4,4)],D);s.po([(4,8),(11,5),(11,3.6),(4,6)],M); return s.bake(K)
    s=Spr(24,11);s.k=.9; s.po([(-7,9.6),(-7,3),(-11.4,6.3)],M);s.rc(-7,4,9,8.6,G);s.rc(-7,6.6,9,8.6,L);s.rc(-7,7.8,9,8.6,W_);s.rc(8,3,11,9.6,G);s.rc(-1,0,1,4,G);s.rc(4,1,6,4,G);s.rc(-6,4,-4.6,8.6,Y_); return s.bake(K)
for k in(1,2,3,4): add(f'w{k}',icon(k),3,2)
BG.update(font({'1':'.##../###../.##../.##../.##../.##../####.','5':'#####/##.../####./...##/...##/##.##/.###.','7':'#####/...##/..##./..##./.##../.##../.##..','8':'.###./##.##/##.##/.###./##.##/##.##/.###.','9':'.###./##.##/##.##/.####/...##/...##/.###.','/':'...../..#../...../#####/...../..#../.....'}))
for n,ch in enumerate('0123456789+-x/'):
    b=np.full((8,8),T,np.uint8)
    for y,row in enumerate(BG[ch]):
        for x,q in enumerate(row[:6]):
            if q=='#': b[y,x]=W_
    blocks.append((f'n{n}',b,1,1))
O=g('27')
for i,(r,cs) in enumerate([(5,(O,Y_,W_)),(7,(M,O,Y_)),(7.5,(D,M,None))]):
    a=np.full((16,16),T,np.uint8); R=random.Random(i)
    for y in range(16):
        for x in range(16):
            an=math.atan2(y-7.5,x-7.5); q=math.hypot(x-7.5,y-7.5)/(r*(.82+.18*math.sin(an*7+i)))
            if q<1:
                v=cs[0] if q>.72 else cs[1] if q>.4 else cs[2]
                if i==2 and (q<.55 or (x+y)%2): v=None
                if v is not None: a[y,x]=v
    blocks.append((f'x{i}',a,2,2)); 
    b=a[::2,::2].copy(); blocks.append((f'y{i}',b,1,1))
mf=np.full((8,8),T,np.uint8)
for y in range(8):
    for x in range(8):
        q=min(abs(x-3.5)*2.2+abs(y-3.5)*.8,abs(x-3.5)*.8+abs(y-3.5)*2.2)
        if q<3.6: mf[y,x]=Y_ if q>1.9 else W_
blocks.append(('mf',mf,1,1))
s=Spr(14,13); s.el(0,5,5.4,5.4,K); s.el(0,4,4.2,4,F); s.rc(-3,3.6,-1.4,5.4,K); s.rc(1.2,3.6,2.8,5.4,K); s.half(0,6.4,5.6,5,g('11')); s.rc(-6,6,6,7.2,g('11')); s.el(-2.4,9,1.6,1,g('31')); add('hd',s.bake(K),2,2)
def runner(h,f):
    "corredor: passada larga, corpo inclinado, amarelo para se destacar da horda"
    k=h/28
    if h<9:
        w=max(3,round(h*.62)); r=np.full((h,w),T,np.uint8); hd=max(2,h//3); r[hd:h-1,:]=Y_; r[hd:h-1,w-1]=D; r[0:hd,1 if w>3 else 0:w-1 if w>3 else w]=M; r[h-1,0 if f else w-1]=K; return r
    s=Spr(24*k+2,30*k+2); s.k=k; m=-1 if f else 1
    s.ln([(0,11),(m*6,8),(m*6.5,1)],4.6,K); s.ln([(0,11),(-m*4,8),(-m*2,4.5)],4.6,K)
    s.ln([(0,11),(m*6,8),(m*6.5,1.6)],2.6,Y_); s.ln([(0,11),(-m*4,8),(-m*2,5)],2.4,D); s.rc(m*6.5-2,0,m*6.5+2,2,K)
    s.ln([(m*5,18),(m*9,14),(m*7,19)],3.6,K); s.ln([(-m*5,18),(-m*9.5,16),(-m*8,11)],3.6,K)
    s.ln([(m*5,18),(m*9,14),(m*7,19)],1.8,F); s.ln([(-m*5,18),(-m*9.5,16),(-m*8,11)],1.8,F)
    s.po([(-6,20),(6,20),(4,9),(-4,9)],K); s.po([(-5.4,19.4),(1,19.4),(.6,10),(-3.4,10)],Y_); s.po([(1.6,19.4),(5,19.4),(3.4,10),(1.4,10)],D); s.rc(-4,13,3.6,14.4,K)
    s.el(0,21.4,5,5,K); s.el(-.4,21,3.8,3.8,F); s.half(0,22.4,4.6,4,M); s.rc(-4.8,22,4.6,23.4,W_); s.rc(-2.8,19.8,-1,21.4,K); s.rc(1,19.8,2.8,21.4,K)
    return s.bake(K)
def shield(h):
    "escudo de choque: mais largo que o corpo, visor e emblema da Horda"
    k=h/28; w=max(4,round(19*k)); q=max(4,round(20*k)); r=np.full((q,w),T,np.uint8)
    r[:,:]=K; r[1:q-1,1:w-1]=L
    if w>5: r[1:q-1,w//2:w-1]=G; r[1,1:w-1]=W_; r[1:q-1,1]=W_
    if h>=12:
        r[3:5 if h<19 else 6,3:w-3]=K; r[3 if h<19 else 4,4:w-4]=g('31'); c_=q*5//8; z=2 if h<19 else 3
        for y in range(-z,z+1): e=z-abs(y); r[c_+y,w//2-e:w//2+e+(w%2)]=M
        r[0,0]=r[0,w-1]=r[q-1,0]=r[q-1,w-1]=T
    elif w>4: r[q//2,2:w-2]=M
    return r
for i,h in enumerate(HS):
    for f in(0,1): add(f'r{i}{f}',runner(h,f))
    add(f'h{i}',shield(h))
def pack(items,rows):
    used=np.zeros((rows,16),bool); pos={}
    for n,w,h in sorted(items,key=lambda q:(-q[2],-q[1])):
        for ty in range(rows+1-h):
            tx=next((x for x in range(17-w) if not used[ty:ty+h,x:x+w].any()),None)
            if tx is not None: break
        else: raise SystemExit('sheet full at '+n)
        used[ty:ty+h,tx:tx+w]=1; pos[n]=(ty*16+tx,w,h)
    return pos,used
ids={}
pos,used=pack([(n,w,h) for n,b,w,h in blocks],16); com=np.full((128,128),T,np.uint8)
for n,b,w,h in blocks: q=pos[n][0]; y,x=q//16*8,q%16*8; com[y:y+h*8,x:x+w*8]=b; ids[n]=(q+256,w,h)
print('common',used.sum())
items=[(n,-(-max(S_[n].shape[1] for S_ in SETS)//8),-(-max(S_[n].shape[0] for S_ in SETS)//8)) for n in SETS[0]]
pos,used=pack(items,16); print('stage',used.sum(),'last row',used[15]); assert not used[15,12:].any()
pages=[]
for S_ in SETS:
    pg=np.full((128,128),T,np.uint8)
    for n,w,h in items:
        q=pos[n][0]; y,x=q//16*8,q%16*8; v=S_[n]; vh,vw=v.shape; x0=x+(w*8-vw)//2; pg[y+h*8-vh:y+h*8,x0:x0+vw]=v; ids[n]=(q,w,h)
    pages.append(pg)
def sheet_bytes(px):
    o=bytearray()
    for ty in range(16):
        for tx in range(16):
            t=px[ty*8:ty*8+8,tx*8:tx*8+8].reshape(-1); o+=bytes(int(t[i])|int(t[i+1])<<4 for i in range(0,64,2))
    return bytes(o)
PB=[sheet_bytes(np.where(p==T,15,p)) for p in pages]; SPR=sheet_bytes(np.where(com==T,15,com)); TILES=PB[0]
MAP=b''.join(PB[1:])[:32640]
PALB=b''.join(bytes.fromhex(h) for h in CS[0].P.h)+bytes(3); PALB=PALB*2
PALS=[''.join(c_.P.h[10:15]) for c_ in CS]
if __name__=='__main__':
    o=Image.new('RGB',(5*260,512))
    for k,p in enumerate(pages):
        pl=[int(h[i:i+2],16) for h in CS[k].P.h for i in(0,2,4)]+[90,90,120]
        im=Image.fromarray(np.where(p==T,15,p).astype(np.uint8),'P'); im.putpalette(pl+[0]*(768-len(pl))); o.paste(im.resize((256,256),0).convert('RGB'),(k%5*260,0))
        v=SETS[k]
        for m,n in enumerate(('bA','bB','bC')):
            a_=v[n]; im=Image.fromarray(np.where(a_==T,15,a_).astype(np.uint8),'P'); im.putpalette(pl+[0]*(768-len(pl))); im=im.convert('RGB'); s=2; o.paste(im.resize((im.width*s,im.height*s),0),(k*260+(m%2)*128,262+m//2*125))
    o.save('sheet.png')
