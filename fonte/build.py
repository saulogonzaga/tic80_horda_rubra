import numpy as np
from PIL import Image
import sys,assets as a,sound as s,re
def pack(src):
 return src.replace('--@ASSETS@','A={'+','.join('%s={%d,%d,%d}'%(k,*v) for k,v in a.ids.items())+'}').replace('--@PALS@',','.join('"%s"'%p for p in a.PALS))
src=pack(open('game.lua').read())
_c=np.array(Image.open('capa.png')).reshape(-1); CAPA=bytes((_c[0::2]|_c[1::2]<<4).astype(np.uint8)) # tela do banco 0 = capa no TIC-80
def cart(code,fn):
    code=code.encode('ascii')+b'\0'; assert len(code)<65000
    ch=lambda t,d:bytes([t,len(d)&255,len(d)>>8,0])+d
    st=lambda d:d.rstrip(b'\0') or b'\0'
    b=ch(12,a.PALB)+ch(10,s.WAVES)+ch(1,a.TILES)+ch(2,a.SPR)+ch(4,a.MAP)+ch(18,CAPA)+ch(9,st(s.SAMPLES))+ch(5,code)
    open(fn,'wb').write(b); print(fn,len(b),'code',len(code))
if __name__=='__main__': cart(src,'jogo.tic')
if __name__=='__main__' and len(sys.argv)>1: cart(src+open(sys.argv[1]).read(),'test.tic')
if __name__=='__main__':
    import base64; t=open('jogo.tic','rb').read()
    open('../horda-rubra.tic','wb').write(t); open('../web/cart.js','w').write("const CART='"+base64.b64encode(t).decode()+"';")
