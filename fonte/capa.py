# desenha a capa do jogo (capa.png, 240x136, com a paleta da fase 1); build.py grava essa imagem no cartucho
from assets import *
from nes import bg1,side,plate,road
from lib import *
K,M_,D_,F_=[g(q) for q in('0F','16','05','36')]
c=CS[0]; c.a[:]=0
bg1(c)
# ponte
c.poly([(X(-1.1,0),HZ),(X(1.1,0),HZ),(X(1.1,1),H),(X(-1.1,1),H)],K)
road(c,plate(c,dk='01',md='03',lt='23',nu=6,stag=True))
side(c,-1,1.02,-1.04,'01','03','23'); side(c,1,1.02,1.04,'01','03','23')
# clarao atras do chefe
yy,xx=np.mgrid[:H,:W]; dx_,dy_=(xx-119.5)/1.2,yy-72; rr=np.hypot(dx_,dy_); raio=np.floor((np.arctan2(dy_,dx_)+math.pi)/(2*math.pi)*28+.5)%2==0; alto=(yy<104)&(yy>31)
c.a[(rr<64)&raio&alto]=D_; c.a[(rr<46)&alto]=D_; c.a[(rr<52)&raio&alto]=M_; c.a[(rr<37)&alto]=M_; c.a[(rr<42)&raio&alto]=g('27'); c.a[(rr<30)&alto]=g('27')
# horda: do fundo para a frente, dos dois lados do chefe
rnd=random.Random(5)
def foes(y,h,xs):
    for i,x in enumerate(xs): c.ell(x+1,y-1,h*.3,2,K); c.blit(foe(h,(i+h)%2,K,M_,D_,F_,g('28'),'thug'),x,y+(i%2))
foes(72,16,(66,78,162,174)); foes(80,21,(56,72,168,184)); 
_src2=open('nes.py').read(); ns=dict(globals()); i0=_src2.index('def b1(g)'); i1=_src2.index('def b2(g)')
exec(_src2[i0:i1].replace('s=Spr(48,46)','s=Spr(84,78);s.k=1.5'),ns); boss=ns['b1'](g)
c.ell(120,104,34,5,K); c.blit(boss,120,106)
foes(92,28,(44,65,176,197)); foes(107,36,(26,50,190,215))
# esquadrao, de costas, com fuzis apontados para a frente
def sq(x,y,h_,f,fogo):
    c.ell(x+2,y-2,h_*.34,3,K); c.blit(soldier(h_,f,K,g('11'),g('31'),g('00'),'beret'),x,y)
    gx=x+round(h_*.27); gy=y-round(h_*.5); n=round(h_*.42); c.rect(gx-1,gy-n-1,5,n+3,K); c.rect(gx,gy-n,3,n,g('00')); c.rect(gx,gy-n,1,n,g('30')); c.rect(gx-1,gy-5,5,4,g('10'))
    if fogo:
        for r_,q in((5,'27'),(4,'28'),(2,'30')):
            for d in range(-r_,r_+1): w=max(0,(r_-abs(d))//2); c.rect(gx+1-w,gy-n-3+d,2*w+1,1,g(q)); c.rect(gx+1+d,gy-n-3-w//2,1,w+1,g(q))
for i,(x,y) in enumerate([(84,119),(108,117),(132,117),(156,119)]): sq(x,y,36,i%2,i in(0,3))
for i,(x,y) in enumerate([(70,136),(95,134),(120,133),(145,134),(170,136)]): sq(x,y,43,(i+1)%2,i in(1,4))
# titulo
L_={'H':'##.##/##.##/#####/##.##/##.##','O':'#####/##.##/##.##/##.##/#####','R':'####./##.##/####./##.##/##.##','D':'####./##.##/##.##/##.##/####.','A':'.###./##.##/#####/##.##/##.##','U':'##.##/##.##/##.##/##.##/#####','B':'####./##.##/####./##.##/####.'}
def logo(st,x,y,hi,md,dk,k=3,v=5):
    m=np.zeros((H,W),bool)
    for i,ch in enumerate(st):
        for j,row in enumerate(L_[ch].split('/')):
            for n,b in enumerate(row):
                if b=='#': m[y+j*v:y+j*v+v,x+(i*6+n)*k:x+(i*6+n)*k+k]=1
    s=lambda dx,dy:np.roll(np.roll(m,dy,0),dx,1); o=np.zeros_like(m)
    for dx in range(-2,5):
        for dy in range(-2,5): o|=s(dx,dy)
    c.a[o]=K; c.a[s(2,2)|s(1,1)]=dk; c.a[m]=md; c.a[m&~s(0,1)]=hi; c.a[m&~s(1,0)]=hi
logo('HORDA',23,4,g('36'),M_,D_); logo('RUBRA',126,4,g('30'),g('10'),g('00'))
# rodape, na fonte do TIC-80
c.rect(0,127,W,9,K)
for j,v in enumerate((0xe00000000000000000000000000000000000,0x111e39e38060000f00000000078000c600000,0x26836c360079301839e7cf38f65e39f78e78f,0x288e74e78065301b6591934d379964c65b65c,0x269865864064f0196593137d365864c65c607,0x111f39f38078300f3997cf0cf79838764e61e,0xe0000000000e000000000380000000000000)):
    for i in range(146):
        if v>>(145-i)&1: c.px(47+i,128+j,g('10'))
if __name__=='__main__':
    im=Image.fromarray(c.a,'P'); im.putpalette([int(h[i:i+2],16) for h in c.P.h for i in(0,2,4)]+[0]*(768-3*len(c.P.h))); im.save('capa.png'); print('cores',len(np.unique(c.a)),c.a.max()); im.resize((960,544),0).convert('RGB').save('/tmp/capa4.png')
