-- title:  Horda Rubra
-- author: GonzagaBrothers
-- desc:   Segure a Horda Rubra em cinco fases, com portais, armas e chefes
-- version: 1.3
-- input:  mouse
-- script: lua
-- saveid: esquadraoazul1

--@ASSETS@

-- ===== ajustes de jogo (mexa aqui) =====
STAGE=300        -- duracao da fase, em segundos
MAXVIS=20        -- limite de soldados; o que passar vira tiro acelerado
TURBO=.6         -- segundos de tiro acelerado por soldado que passar do limite
TURBOMAX=4       -- maximo acumulado, em segundos
VF=0.0100        -- velocidade do chao, portais e caixas
WPN={
 {n="PISTOLA",      per=22,dmg=1.0,rng=2.25,spd=.13},
 {n="METRALHADORA", per=8, dmg=.72,rng=2.25,spd=.16},
 {n="ESPINGARDA",   per=36,dmg=1.05,rng=2,spd=.14},
 {n="FOGUETE",      per=72,dmg=4.4,rng=2.25,spd=.085},
}
LVL={1,1.45,2}
-- fases: off/k = ponto da curva de portais, caixas e tipos de inimigo; r0/r1 = inimigos por segundo no comeco e no fim;
-- gap = respiro entre ondas, em segundos; eh = vida da horda; ve = velocidade; bh = horda durante os chefes;
-- run/sh = corredores e escudeiros por onda; gv = quanto os portais nascem negativos; cx = dureza das caixas; bs = vida dos 5 chefes
STG={
 {nm="METR`OPOLE NOTURNA",off=0,k=1,r0=1.6,r1=10.5,gap=7,eh=0.229,ve=0.0085,bh=.5,run=0,sh=0,gv=0.5,cx=1.2,bs={280,440,630,820,850}},
 {nm="CIDADE EM RU`INAS",off=70,k=.75,r0=2.6,r1=11.5,gap=6,eh=0.230,ve=0.0083,bh=.5,run=2,sh=0,gv=0.5,cx=1.2,bs={480,590,710,830,990}},
 {nm="USINA QU`IMICA",off=80,k=.75,r0=3.4,r1=12.5,gap=5,eh=0.182,ve=0.0085,bh=.5,run=3,sh=1,gv=1,cx=1.2,bs={540,660,770,900,1160}},
 {nm="ESTA|C~AO ESPACIAL",off=90,k=.75,r0=4.2,r1=13.5,gap=4,eh=0.135,ve=0.0087,bh=.5,run=3,sh=1,gv=.75,cx=1.2,bs={530,640,700,850,900}},
 {nm="FUNDI|C~AO",off=100,k=.75,r0=5,r1=15,gap=4,eh=0.129,ve=0.0087,bh=.5,run=4,sh=2,gv=0.75,cx=1.2,bs={520,600,660,770,910}},
}
BANDA=1.8         -- largura do bloco da horda (o corredor todo tem 2)
ITEM=12          -- segundos entre um item e outro
LARG=.62         -- largura de portais e caixas
ATRAI=.006      -- quanto os inimigos se desviam para o esquadrao quando chegam perto
DURO=.35         -- dureza de portais e caixas (o alcance das armas e curto)
MULT=2.6         -- multiplica a quantidade de inimigos comuns
RALO=.45         -- horda que continua vindo no respiro entre ondas
ONDA=8           -- segundos de ataque em cada onda
BOSS={{t=60,k="bA"},{t=120,k="bB"},{t=180,k="bA",pal=1},{t=240,k="bB",pal=2},{t=300,k="bC",big=true}}

-- cores
K,GY,LG,WH,BL,LB,DR,RD,SK,YE,D1,P3,P13,P23,OR,TR=0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15
PLT={--@PALS@
}
-- piso: colunas, passo, cor, placa, brilho | mureta: fundo, meio, luz | horda resistente: DR,RD
LOOK={
 {6,.3125,10,11,nil, 10,11,13, 12,13},
 {5,.3125,10,11,nil, 12,13,14, 14,9},
 {8,.238, 10,11,nil, 11,12,13, 14,9},
 {4,.385, 10,11,nil, 10,12,13, 14,9},
 {6,.333, 10,11,14,  10,12,14, 14,9},
}
F=math.floor R=math.random MX=math.max MN=math.min AB=math.abs
D0=1.17                         -- distancia do esquadrao

function Y(d) return 14.04+121.96/d end
function X(u,d) return 120+u*110/d end
function quad(ax,ay,bx,by,cx,cy,dx,dy,c) tri(ax,ay,bx,by,cx,cy,c) tri(ax,ay,cx,cy,dx,dy,c) end
function pal(a,b) if a then poke4(0x7FE0+a,b) else for i=0,15 do poke4(0x7FE0+i,i) end end end
function white() for i=0,14 do poke4(0x7FE0+i,3) end end
function S(b,x,y,sc) spr(b[1],x,y,TR,sc or 1,0,0,b[2],b[3]) end
function T(s,x,y,c,o) -- texto com contorno, centrado
 local w=#s*6 x=F(x-w/2)
 if o then for i=-1,1 do for j=-1,1 do if i~=0 or j~=0 then print(s,x+i,y+j,o,true) end end end end
 print(s,x,y,c,true) return x end
function acc(x,y,i,k,c) x=x+i*6 y=y-2 -- acentos: a fonte do TIC-80 nao tem
 if k=="~" then pix(x+1,y,c) pix(x+2,y-1,c) pix(x+3,y,c) pix(x+4,y-1,c)
 elseif k=="^" then pix(x+1,y,c) pix(x+2,y-1,c) pix(x+3,y,c)
 elseif k=="," then pix(x+2,y+7,c) pix(x+1,y+8,c)
 else pix(x+2,y,c) pix(x+3,y-1,c) end end
NCH={["+"]=10,["-"]=11,x=12,["/"]=13}
function num(s,x,y,sc,c)
 s=tostring(s) local w=6*sc x=F(x-#s*w/2) y=F(y)
 for q=1,2 do
  if q==1 then for i=0,14 do poke4(0x7FE0+i,0) end else pal() if c then pal(3,c) end end
  for i=1,#s do local ch=s:sub(i,i) local b=A["n"..(NCH[ch] or ch)]
   if q==1 then for _,o in ipairs{{-1,0},{1,0},{0,-1},{0,1}} do spr(b[1],x+(i-1)*w+o[1]*sc,y+o[2]*sc,TR,sc) end
   else spr(b[1],x+(i-1)*w,y,TR,sc) end end end
 pal() end

-- ===== som =====
-- canal 0: ruido de fundo | 1: sons distantes e marcha | 2: inimigos | 3: esquadrao
pr={0,0,0} prt={0,0,0}
function snd(id,note,dur,p,vol,ch)
 ch=ch or 3 if p>=pr[ch] or prt[ch]<=0 then sfx(id,note,dur,ch,vol or 12) pr[ch]=p prt[ch]=dur end end
-- ruido de fundo de cada fase (por enquanto, so a fase 1)
AMB={
 {24,{"C-3","G-3","C-4","E-4"},4,{420,900},{{25,"A-5",150,2},{26,"D#4",44,2},{27,"C-4",118,3},{27,"F-4",118,3}}}, -- vento, sirene, buzina, carro
 {24,{"C-3","D-3","G-3","A-3"},4,{300,640},{{35,"D-3",120,4},{32,"E-4",60,3},{35,"A-2",120,4},{32,"B-3",60,3}}},  -- vento grave, desabamento, ferro rangendo
 {34,{"C-4","E-4"},3,{40,150},{{28,"C-5",26,4},{28,"F-5",26,4},{28,"A-4",26,4},{28,"D-5",26,3},{29,"C-6",90,3}}},    -- caldeira, bolhas, vapor
 {30,{"G-4","A-4","E-4"},7,{240,520},{{31,"E-6",70,2},{31,"B-5",70,2},{32,"C-4",60,2},{29,"A-5",90,2}}},             -- zumbido, radar, casco rangendo
 {34,{"A-3","C-4","D-4"},4,{80,260},{{33,"E-5",40,3},{33,"D-5",40,3},{29,"G-5",90,3},{35,"C-3",120,3}}},              -- fogo, martelo, vapor, estrondo
}
stage=1 atick=0 farin=240
function ambience()
 for i=1,3 do prt[i]=prt[i]-1 end
 local a=AMB[stage]
 if atick%150==0 then sfx(a[1],a[2][R(#a[2])],-1,0,a[3]) end atick=atick+1
 farin=farin-1 if farin<=0 then local f=a[5][R(#a[5])] snd(f[1],f[2],f[3],3,f[4],1) farin=R(a[4][1],a[4][2]) end
 if mode=="play" then -- marcha: mais alta com mais inimigos e mais perto
  local c,near=#en,9 if c>0 then near=en[c].d end
  if c>2 and frame%22==0 then snd(15,"D-3",10,1,MN(9,F(2+c/14+5/near)),1) end
 end end

-- ===== cenario fixo (banco de video 0) =====
function tower(x,y,w,dk,md,lt,win,got,rag)
 rect(x,y,w,136-y,K) rect(x,y,1,136-y,md) rect(x+1,y,w-2,1,lt) rect(x+1,y+1,w-2,2,dk) rect(x+w-3,y+3,2,136-y,dk)
 if got then local m=x+w//2
  for i=0,8 do local q=(9-i)//3 rect(m-q-1,y-i-1,2*q+2,1,dk) pix(m-q-1,y-i-1,md) end
  rect(m,y-14,1,6,lt) end
 if rag then for i=0,w-1 do rect(x+i,y-3,1,R(0,6),i%3>0 and K or dk) end for i=0,w-1,4 do rect(x+i,y-R(3,7),1,8,md) end end
 for yy=y+6,135,6 do rect(x+1,yy+4,w-2,1,dk)
  for xx=x+3,x+w-5,4 do local r=R() rect(xx,yy,2,3,r<.22 and win or r<.75 and dk or md) end end end
function pipe(x,w,y1,dk)
 rect(x-1,14,w+2,y1-14,K) rect(x,14,w,y1-14,dk) rect(x+1,14,w//2-1,y1-14,GY) rect(x+MX(1,w//5),14,MX(1,w//7),y1-14,LG)
 for y=19,y1-1,19 do rect(x-2,y,w+4,5,K) rect(x-1,y+1,w+2,3,dk) rect(x-1,y+1,w//2+1,3,GY) rect(x-1,y+1,w//2,1,LG) end end
function liquid(dk,md,lt)
 rect(0,34,240,102,K) local y=34
 while y<136 do local f=(y-34)/102 local x=-R(0,19)
  while x<240 do local w=R(5,8+F(22*f)) rect(x,y,w,1+F(2*f),dk) rect(x+1,y,w//2,1,md) if R()<.35 then rect(x+2,y,MX(1,w//5),1,lt) end x=x+w+R(2,5+F(10*f)) end
  y=y+2+F(4*f) end end
BGF={
function()
 elli(200,26,13,13,P23) elli(196,23,2,2,P13) elli(204,29,3,2,P13) elli(207,20,1,1,P13)
 rect(186,22,16,1,K) rect(196,27,24,1,K) rect(180,31,22,1,K)
 for i=1,16 do pix(R(0,239),R(15,32),i%3>0 and P3 or LG) end
 for x=0,239,9 do tower(x,R(25,31),9,D1,D1,P3,P3) end
 for _,q in ipairs{{0,24,18},{20,38,15},{37,29,17},{56,42,14},{73,31,13},{222,25,18},{203,40,16},{187,33,14},{170,42,14},{155,33,12}} do
  tower(q[1],q[2],q[3],D1,P3,P13,YE,q[3]>14) end end,
function()
 local sk={K,K,12,12,13,13,14,14,14}
 for y=14,40 do local b=MN(8,(y-14)//3+1) rect(0,y,240,1,sk[b]) if (y-14)%3==2 then for x=0,239,2 do pix(x,y,sk[b+1]) end end end
 rect(0,40,240,96,K) local x=0
 while x<240 do local w,y=R(6,12),R(21,32) rect(x,y,w,136-y,12) rect(x+R(0,w-3),y-3,2,4,12)
  for xx=x+1,x+w-2,3 do for yy=y+3,40,4 do if R()<.45 then rect(xx,yy,1,2,13) end end end x=x+w end
 for _,q in ipairs{{0,30,20},{24,45,16},{42,36,15},{60,46,13},{76,37,11},{220,31,20},{200,47,17},{184,38,14},{168,46,13},{154,39,10}} do
  tower(q[1],q[2],q[3],10,11,LG,K,false,true) end end,
function()
 rect(0,14,240,24,10) for x=0,239,12 do rect(x,14,1,24,K) rect(x+1,14,1,24,11) end
 for y=18,27,9 do rect(0,y,240,4,K) rect(0,y+1,240,2,11) rect(0,y+1,240,1,12) end
 liquid(12,13,WH)
 for _,q in ipairs{{4,13,90},{40,8,60},{62,6,46},{222,13,90},{192,8,60},{172,6,46}} do pipe(q[1],q[2],q[3],11)
  for i=0,2 do rect(q[1]-3-i*2,q[3]+i*3,q[2]+6+i*4,1,i==0 and WH or 13) end end
 for x=26,212,186 do rect(x,20,8,8,K) rect(x+1,21,6,6,YE) end end,
function()
 local st={10,10,11,12,LG,WH} for i=1,190 do pix(R(0,239),R(15,135),st[R(6)]) end
 circ(213,50,32,10)
 for y=19,81 do for x=181,239 do local a,b=(x-203)^2+(y-41)^2,(x-213)^2+(y-50)^2
  if b<1024 then if a<729 then pix(x,y,11) end if b>900 and x<214 then pix(x,y,13) end end end end
 for _,q in ipairs{{28,196,20,12},{30,192,18,13},{35,186,18,12},{37,190,24,12},{39,187,9,13},{47,184,24,12},{49,184,14,13},{58,186,14,12}} do rect(q[2],q[1],q[3],2,q[4]) end
 for i,x in ipairs{6,34,58} do local w,b=({20,14,10})[i],({136,80,58})[i]
  rect(x,14,w,b-14,K) rect(x,14,2,b-14,LG) rect(x+2,14,1,b-14,12) rect(x+w-3,14,2,b-14,GY)
  for y=14,b-w+3,w do line(x+2,y,x+w-3,y+w,GY) line(x+w-3,y,x+2,y+w,12) rect(x,y,w,2,GY) rect(x,y,w//2,1,LG) end
  rect(x+w//2-1,b-3,3,3,RD) end end,
function()
 for x=0,239,16 do for y=14,35,6 do local a=x+(y//6%2)*8+1 rect(a,y+1,14,4,10) rect(a,y+1,14,1,(x+y)%5>0 and 11 or 12) end end
 for x=22,190,168 do rect(x-2,14,34,22,K) elli(x+15,34,14,17,12) elli(x+15,36,10,13,14) elli(x+15,38,6,9,YE) rect(x-2,14,34,3,K) for q=x+3,x+29,6 do rect(q,14,2,22,K) end end
 liquid(12,14,YE)
 for _,q in ipairs{{2,14,112},{60,8,54},{224,14,112},{174,8,54}} do pipe(q[1],q[2],q[3],10) rect(q[1]-3,q[3],q[2]+6,2,YE) end end }
function city()
 vbank(0) cls(0) math.randomseed(8) BGF[stage]() rect(0,14,240,1,UA) math.randomseed(tstamp()+F(time())) end
function setstage(k) -- troca desenhos (guardados na memoria de mapa), cores e som
 stage=k SG=STG[k] LK=LOOK[k] UA,UB=LK[7],LK[8]
 if k==1 then sync(1,0,false) else memcpy(0x4000,0x8000+(k-2)*8192,k==5 and 8064 or 8192) end
 for b=0,1 do vbank(b) for i=0,14 do poke(0x3FC0+30+i,tonumber(PLT[k]:sub(i*2+1,i*2+2),16)) end end
 cityok=false atick=0 farin=200 end

function floor_()
 local nu,st,dk,md,gl,wd,wm,wl=table.unpack(LK,1,8)
 quad(X(-1.12,6.1),32,X(1.12,6.1),32,X(1.12,1),136,X(-1.12,1),136,K)
 quad(X(-1,6.1),34,X(1,6.1),34,X(1,1),136,X(-1,1),136,dk)
 local n0=F(scroll/st) local fr=scroll-n0*st
 for i=-1,16 do local d=1+i*st-fr+st local e=d+st
  if e>.95 and d<6 then d=MX(d,.95) e=MN(e,6.1)
   local yd,ye=Y(d),Y(e) local r=n0+i local sg=(r%2==0 and stage~=4) and 1/nu or 0
   for a=0,nu-1 do if (a*5+r*3)%7==0 then local u=-1+a*2/nu quad(X(u,e),ye,X(u+2/nu,e),ye,X(u+2/nu,d),yd,X(u,d),yd,md) end end
   if d<4.4 then line(X(-1,d),yd,X(1,d),yd,K) if d<2.6 then line(X(-1,d),yd+1,X(1,d),yd+1,(gl and r%3==0) and gl or md) end
    for a=0,nu do local u=-1+a*2/nu+sg if u<1 then line(X(u,e),ye,X(u,d),yd,(gl and (a*7+r*3)%5==0) and gl or K) end end end
  end end
 -- muretas
 for s=-1,1,2 do local u=1.04*s
  quad(X(u,6.1),32,X(u,1),125,X(u,1),138,X(u,6.1),35,K)
  quad(X(u,6.1),32.5,X(u,1),127,X(u,1),135,X(u,6.1),34,wd)
  for i=0,9 do local d=1+i*.45-(scroll%.45) if d>.97 then local x,y,h=X(u,d),Y(d),11/d
    line(x,y-h,x,y,wm) if d<3 then line(x,y,X(u,d+.36),Y(d+.36)-h*.7,K) end end end
  line(X(u,6.1),32,X(u,1),125,wm) line(X(u,6.1),31,X(u,1),124,wl) end
end

-- ===== partida =====
function newgame(k,nn,ww,ll,kk)
 if stage~=k or not SG then setstage(k) end
 frame=0 su=0 hc=0 hv=.004 n=nn or 1 w=ww or 1 lv=ll or 1 acc_=0 who=0 kills=kk or 0 lost=0 intro=150
 en={} ob={} bl={} fx={} tx={} boss=nil bi=1 nextob=1 obn=0 spawnacc=0 shake=0 flash=0 msg=nil lasthit=-99 turbo=0
 for i=1,20 do mz={} end form() end
function form() -- posicoes do esquadrao
 local m=MN(n,MAXVIS) local c=m<=2 and m or m<=6 and 3 or m<=12 and 4 or 5
 cols=MX(c,1) pos={} local rows=(m+c-1)//MX(c,1)
 for i=0,m-1 do local r=i//c local inrow=MN(c,m-r*c)
  pos[i+1]={(i%c-(inrow-1)/2)*(c==5 and 12 or 14)+(r%2)*2,132-r*(rows>3 and 8 or 11)} end
 half=((cols-1)/2*(cols==5 and 12 or 14)+8)/100 end
function say(s,x,y,c) if #tx<12 then tx[#tx+1]={s=s,x=x,y=y,c=c,t=0} end end
function boom(x,y,big) if #fx<50 then fx[#fx+1]={x=x,y=y,t=0,b=big} end end
function lose(k,why)
 if k<=0 then return end
 k=MN(k,n) n=n-k lost=lost+k lasthit=frame shake=MX(shake,k>1 and 14 or 4)
 for i=1,MN(k,5) do local p=pos[MX(1,#pos-i+1)] if p then boom(120+su*100+p[1],p[2]-10,true) end end
 local l=lt_ if l and l.t<26 and l.k then l.k=l.k+k l.s="-"..l.k l.t=MN(l.t,8) l.x=120+su*100 else say("-"..k,120+su*100,84,RD) lt_=tx[#tx] lt_.k=k end snd(5,"C-5",14,4,12,2)
 form() if n<=0 then over() end end
function gain(k) local x=n+k-MAXVIS n=MN(n+k,MAXVIS) form()
 if x>0 then turbo=MN(turbo+x*TURBO*60,TURBOMAX*60) msg={s="TIRO ACELERADO!",t=80,c=OR} end end

function se(s) return SG.off+s*SG.k end -- tempo na curva de dificuldade
function tier(s) -- vida e cor dos inimigos sobem com o tempo
 local r=R()
 if s>200 and r<(s-200)/260 then return 3 end
 if s>75 and r<(s-55)/230 then return 2 end
 return 1 end
THP={1,3,7,1,34} -- comum, medio, forte, corredor, escudeiro
function HPM(s) return .9+s/150 end
function rate(s) -- inimigos por segundo; ondas com respiro
 if s<4 then return 0 end
 local b=(SG.r0+(SG.r1-SG.r0)*MN(1,s/STAGE))*MULT if stage==1 and s<20 then b=.75 end
 local c=s%(ONDA+SG.gap) local k=c<ONDA and 1.5 or RALO
 if boss then k=k*SG.bh end
 return b*k end
function put(t,u,d,s,v,p) -- um inimigo do tipo t
 if #en<290 then en[#en+1]={u=MX(-.93,MN(.93,u)),d=d,hp=t==4 and 1 or MX(1,THP[t]*HPM(se(s))*SG.eh),t=t,v=v,p=p or R(0,15)} end end
function special(s) -- corredores no respiro, escudeiros abrindo a onda
 local L=(ONDA+SG.gap)*60 local c=frame%L local w=frame//L if s<20 then return end
 if SG.run>0 and c>=ONDA*60 and (c-ONDA*60)%24==0 and (c-ONDA*60)//24<SG.run+s//100 then
  if c==ONDA*60 then runu=-.8+R()*1.6 snd(7,"A-5",8,3,8,2) end
  put(4,runu+(R()-.5)*.16,6,s,SG.ve*2) end
 if SG.sh>0 and s>=30 and c%150==40 and c//150<SG.sh and not(boss and boss.big) then
  local u=MX(-.8,MN(.8,hc+(R()-.5)*.5)) local v=SG.ve*.9 put(5,u,5.6,s,v)
  for i=0,3 do put(tier(se(s)),u+(i%2-.5)*.1,5.95+i//2*.35,s,v) end end end
function row(k,d,s) for i=1,k do if #en<260 then local t=tier(se(s))
  en[#en+1]={u=MX(-.93,MN(.93,hc+BANDA*((i-.5+R()*.8-.4)/k-.5))),d=d+R()*.25,hp=MX(1,THP[t]*HPM(se(s))*SG.eh),t=t,v=SG.ve*(.94+R()*.12),p=R(0,15)} end end end

function slot() local c repeat c=R(-1,1)*.6 until c~=lastc lastc=c return c end
function mkob(s)
 s=se(s)
 local c=slot() local a,z=c-LARG/2,c+LARG/2
 obn=obn+1 local base=1+s/22
 local need=(1.6+s*.085)*DURO          -- dano para o portal subir 1 ponto
 if obn%10==8 then -- raros: x2 de um lado, /2 do outro
  local f=R()<.5
  ob[#ob+1]={k="g",u0=-.95,u1=-.04,d=6,op=f and "x" or "/",val=2}
  ob[#ob+1]={k="g",u0=.04,u1=.95,d=6,op=f and "/" or "x",val=2,pair=true}
 elseif obn%3==0 then
  local ww=w if obn==3 and stage==1 then ww=2 elseif R()<.6 or w==1 then ww=R(2,4) end
  if ww==w and lv>=3 then ww=2+(w-1)%3 end
  local hp=F((6+s*1.7)*SG.cx*DURO)
  ob[#ob+1]={k="c",u0=a,u1=z,d=6,hp=hp,w=ww}
 else
  local v=obn==1 and 1 or obn==2 and stage==1 and 0 or R(0,2)-MN(6,F(1+SG.gv+s/40))
  ob[#ob+1]={k="g",u0=a,u1=z,d=6,op="+",val=v,need=need,a=0,cap=MN(3+F(s/45),9)} end end

function fire()
 local W_=WPN[w] local m=MN(n,MAXVIS) local sh=MN(m,10) local mul=m/sh*LVL[lv]
 if turbo>0 then turbo=turbo-1 end
 acc_=acc_+sh/W_.per*(turbo>0 and 2 or 1)
 while acc_>=1 do acc_=acc_-1 who=who%m+1 local p=pos[who]
  mz[who]=frame+4
  local u=su+p[1]/100
  if w==3 then for i=-2,2 do bl[#bl+1]={u=u,d=D0,v=W_.spd,s=i*.0085,dmg=W_.dmg*mul,e=W_.rng} end
  else bl[#bl+1]={u=u,d=D0,v=W_.spd,s=0,dmg=W_.dmg*mul,e=W_.rng,r=w==4} end
  if w==1 then snd(0,"E-5",5,1,7) elseif w==2 then snd(1,"A-4",4,1,6) elseif w==3 then snd(2,"C-4",9,1,9) else snd(3,"G-3",14,1,9) end
 end end

function hurt(e,dmg)
 local h=e.hp e.hp=h-dmg
 if e.hp<=0 and not e.dead then e.dead=true kills=kills+1
  local s=1/e.d boom(X(e.u,e.d),Y(e.d)-10*s,s>.45) if frame%3==0 then snd(4,({"A-4","E-4","C-5","D-5","G-4"})[e.t],9,1,6+F(4/e.d),2) end end
 return dmg-h end

function splash(u,d,dmg)
 boom(X(u,d),Y(d)-8/d,true) boom(X(u-.1,d),Y(d)-14/d,true) boom(X(u+.1,d),Y(d)-3/d,true) snd(6,"C-2",16,3,10)
 for _,e in ipairs(en) do if not e.dead and AB(e.u-u)<.26 and AB(e.d-d)<.55 then hurt(e,dmg) end end end

function bossdmg(x)
 boss.hp=boss.hp-x boss.fl=3
 if boss.hp<=0 and not boss.dead then boss.dead=60 snd(13,"D-4",60,9,13,2) shake=20 zone=nil end end

function weapon(o)
 if o.w==w then lv=MN(lv+1,3) else w=o.w lv=1 end
 acc_=0 msg={s=WPN[w].n..(lv>1 and " N"..lv or "!"),t=110,c=YE} snd(8,"E-4",30,6) end

function bullets()
 local HIT=n<4 and .12 or .088
 local bins={} for i=-1,22 do bins[i]={} end
 for _,e in ipairs(en) do if not e.dead and e.d>1 then local b=bins[F((e.u+1)*10)] if b then b[#b+1]=e end end end
 local out={}
 for _,b in ipairs(bl) do
  local d2=b.d+b.v local c=F((b.u+1)*10) local live=true
  while live do -- acerta sempre o alvo mais proximo
   local hit,hd=nil,d2+.06
   for i=c-1,c+1 do local q=bins[i] if q then for _,e in ipairs(q) do
     if not e.dead and e.d<hd and e.d>=b.d-.08 and AB(e.u-b.u)<(e.t==5 and HIT+.03 or HIT) then hit=e hd=e.d end end end end
   local obj
   for _,o in ipairs(ob) do if not o.off and o.d<hd and o.d>=b.d-.08 and b.u>=o.u0-.03 and b.u<=o.u1+.03 and (o.k=="c" or o.op=="+") then obj=o hd=o.d hit=nil end end
   if boss and not boss.dead and boss.d<hd and boss.d>=b.d-.1 and AB(boss.u-b.u)<(boss.big and .3 or .23) then hit=nil obj=nil
     bossdmg(b.dmg) boom(X(b.u,boss.d),Y(boss.d)-(20+R(0,20))/boss.d) if b.r then splash(b.u,boss.d,b.dmg*.7) end live=false
   elseif obj then live=false
     if b.r then boom(X(b.u,obj.d),Y(obj.d)-12/obj.d,true) snd(6,"C-2",12,3,9) end
     local dm=b.dmg*(b.r and 1.7 or 1)
     if obj.k=="c" then obj.hp=obj.hp-dm obj.fl=2 snd(7,"G-5",3,1,5)
       if obj.hp<=0 then obj.off=true weapon(obj) splash((obj.u0+obj.u1)/2,obj.d,0) end
     elseif obj.val<obj.cap then obj.a=obj.a+dm obj.fl=2
       while obj.a>=obj.need and obj.val<obj.cap do obj.a=obj.a-obj.need obj.val=obj.val+1 obj.pop=6 snd(7,obj.val>=0 and "C-6" or "E-5",6,3,9) end end
   elseif hit then
     if b.r then splash(b.u,hit.d,b.dmg) live=false
     elseif hit.t==5 then hit.fl=3 hurt(hit,b.dmg) live=false snd(7,"D-6",3,1,5) -- o escudo para a bala
     else b.dmg=hurt(hit,b.dmg) if b.dmg<=.05 then live=false end end
   else break end
  end
  b.d=d2 b.u=b.u+b.s
  if live and b.d<b.e and AB(b.u)<1.02 then out[#out+1]=b end
 end
 bl=out end

function input()
 local mx,my,md=mouse() if mx>=247 and my>=247 then md=false end -- dedo fora da imagem: o TIC-80 manda 255,255
 if md and pmd then local dx=mx-pmx if AB(dx)<120 then su=su+dx/100*1.3 end end
 pmx=mx pmd=md
 local v=.024
 if btn(2) or key(1) then su=su-v end
 if btn(3) or key(4) then su=su+v end end

function update()
 frame=frame+1 local s=frame/60
 input() local lim=MX(.35,1-half) su=MX(-lim,MN(lim,su))
 scroll=scroll+VF
 -- horda: um bloco que serpenteia pelo corredor
 hc=hc+hv local lm=MX(.05,.95-BANDA/2) if AB(hc)>lm then hv=-hv hc=hc>0 and lm or -lm end if frame%240==0 then hv=(R()<.5 and -1 or 1)*(.001+R()*.004) end
 if not(boss and boss.dead) and not(bi>#BOSS and not boss) then
  spawnacc=spawnacc+rate(s)/60 special(s)
  local g=(stage==1 and s<20) and 1 or MN(12,3+F(s/25)) if spawnacc>=g then spawnacc=spawnacc-g row(g,6,s) end end
 -- portais e caixas
 nextob=nextob-1 if nextob<=0 and (bi<=#BOSS or boss and not boss.dead) then mkob(s) nextob=ITEM*60 if obn==1 then ob[1].d=3.6 ob[1].u0=-LARG/2 ob[1].u1=LARG/2 nextob=200 end end
 -- chefes
 if bi<=#BOSS and s>=BOSS[bi].t and not boss then local b=BOSS[bi]
  boss={u=0,d=6,hp=SG.bs[bi],mx=SG.bs[bi],k=b.k,pal=b.pal,big=b.big,st=0,fl=0,c=0} bi=bi+1
  msg={s=b.big and "CHEFE FINAL!" or "CHEFE!",t=130,c=RD} snd(13,b.big and "G-3" or "E-4",66,8,14,2) end
 fire() bullets() bossai(s)
 -- inimigos
 local o={} for _,e in ipairs(en) do
  if not e.dead then e.d=e.d-e.v
   if e.d<2.6 and e.d>D0 then -- fim da mureta: avancam sobre o esquadrao
     local du=su-e.u if AB(du)>.05 then e.u=e.u+(du>0 and ATRAI or -ATRAI) end end
   if e.d<=D0 and not e.past then
     if AB(e.u-su)<half+.08 then e.dead=true boom(X(e.u,e.d),Y(e.d)-10,true) lose(1) else e.past=true end end
   if e.d<1.0 and not e.dead then e.dead=true if n>0 then lose(1) end end end
  if not e.dead then o[#o+1]=e end end en=o
 if mode~="play" then return end
 o={} for _,q in ipairs(ob) do q.d=q.d-VF if q.fl and q.fl>0 then q.fl=q.fl-1 end if q.pop and q.pop>0 then q.pop=q.pop-1 end
  if q.d<=D0 and not q.off then q.off=true cross(q) if mode~="play" then return end end
  if not q.off then o[#o+1]=q end end ob=o
 local a={} for i,e in ipairs(en) do a[i]=e end
 for i=2,#a do local e=a[i] local j=i-1 while j>0 and a[j].d<e.d do a[j+1]=a[j] j=j-1 end a[j+1]=e end en=a
end

function cross(q)
 if q.op=="x" or q.op=="/" then if (su<0)~=(q.u0<0) then return end
 elseif su<q.u0-.1 or su>q.u1+.1 then return end
 local x=120+su*100
 if q.k=="c" then boom(x-12,100,true) boom(x+12,104,true) boom(x,96,true) lose(3)
 elseif q.op=="x" then local k=n gain(n) say("x2",x,84,YE) snd(8,"C-5",30,6) flash=6
 elseif q.op=="/" then lose(n-MX(1,n//2))
 elseif q.val>0 then gain(q.val) say("+"..q.val,x,84,LB) snd(8,"G-4",24,5)
 elseif q.val<0 then lose(-q.val) end end

function bossai(s)
 local b=boss if not b then return end
 if b.fl>0 then b.fl=b.fl-1 end
 if b.dead then b.dead=b.dead-1 b.c=b.c+1
  if b.dead%5==0 then boom(X(b.u,b.d)+R(-18,18),Y(b.d)-R(0,45),true) snd(6,"E-2",10,8) end
  if b.dead<=0 then boss=nil kills=kills+1
   if b.big then for _,e in ipairs(en) do hurt(e,999) end win() end end
  return end
 b.c=b.c+1
 if b.st<=0 and b.c%20==0 then snd(14,b.big and "C-4" or "F-4",12,3,F(5+9/b.d),2) end
 local stop=1.62
 if b.d>stop then b.d=MX(stop,b.d-(b.d>3.4 and .0085 or .0062)) end
 if b.d<2.3 and b.st<=0 then local du=su-b.u if AB(du)>.02 then b.u=b.u+(du>0 and .0075 or -.0075) end end
 if b.d<=stop then
  if b.st<=0 then b.wait=(b.wait or 50)-1 if b.wait<=0 then b.st=52 b.tu=b.u snd(13,"A-4",40,5,12,2) end
  else b.st=b.st-1
   if b.st==0 then b.wait=(b.big and 87 or 112)-stage*2 shake=16 snd(6,"C-2",24,7)
    for i=-1,1 do boom(120+(b.tu+i*.16)*100,122,true) end
    if AB(su-b.tu)<.3+half*.4 then lose(5) end end end end
 if b.big and b.c%260==200 and b.d<4.6 then row(5,b.d+.35,s) snd(13,"C-5",30,4,11,2) end
end

function over() mode="over" lock=70 best() snd(13,"C-4",66,9,13,2) end
function win() mode="win" lock=100 best() snd(8,"C-5",50,9) end
function best() if kills>pmem(0) then pmem(0,kills) end if mode=="win" then pmem(1,MX(pmem(1),stage)) end end

-- ===== desenho (banco de video 1) =====
FH={5.5,7,9,11,13,15,17.5,20.5}
function denemy(e)
 local s=1/e.d local h=25*s local i=1 while i<9 and h>FH[i] do i=i+1 end
 local x,y=X(e.u,e.d),Y(e.d)
 if e.t==4 then local b=A["r"..(i-1)..((frame+e.p)//4%2)]
  if s>.3 then for q=0,2 do line(x-8*s+q*8*s,y-h-2-q%2*3,x-8*s+q*8*s,y-h-6*s-3-q%2*3,WH) end end
  if (frame+e.p)//6%2==0 then pal(YE,WH) end -- pisca, para nao se confundir com a horda
  spr(b[1],x-b[2]*4,y-b[3]*8+1,TR,1,0,0,b[2],b[3]) pal() return end
 local b=A["f"..(i-1)..((frame+e.p)//7%2)]
 if e.t==2 then pal(DR,LK[9]) pal(RD,LK[10]) elseif e.t==3 then pal(DR,GY) pal(RD,LG) pal(SK,WH) end
 spr(b[1],X(e.u,e.d)-b[2]*4,Y(e.d)-b[3]*8+1,TR,1,0,0,b[2],b[3])
 if e.t>1 then pal() end
 if e.t==5 then b=A["h"..(i-1)] if e.fl and e.fl>0 then e.fl=e.fl-1 white() end
  spr(b[1],x-b[2]*4,y-b[3]*8-F(1.5*s),TR,1,0,0,b[2],b[3]) pal() end end
function dgate(o)
 local s=1/o.d local x0,x1,y=F(X(o.u0,o.d)),F(X(o.u1,o.d)),F(Y(o.d)) local h=F(31*s)
 local good=o.op=="x" or (o.op=="+" and o.val>0) local a,l=good and BL or DR,good and LB or RD
 if o.op=="+" and o.val==0 then a,l=GY,LG end
 if o.fl and o.fl>0 then a=l end
 for q=0,h,2 do rect(x0,y-h+q,x1-x0,1,a) end
 local st if o.op=="+" then st=(o.val>0 and "+" or "")..o.val else st=o.op..o.val end
 if s<.4 then rect(x0,y-h,x1-x0,1,l) rect(x0,y-h,1,h,l) rect(x1,y-h,1,h,l) if s>.24 or o.op=='+' then num(st,(x0+x1)/2,y-h/2-4,1) end
 else
  local p=F(9*s) rect(x0-1,y-h-3,x1-x0+2,5,K) rect(x0,y-h-2,x1-x0,3,GY) rect(x0,y-h-2,x1-x0,1,LG)
  for x=x0+4,x1-4,8 do rect(x,y-h-1,4,1,YE) end
  for _,x in ipairs{x0-p//2,x1-p//2} do rect(x-1,y-h-6,p+2,h+7,K) rect(x,y-h-5,p,h+5,GY) rect(x,y-h-5,MX(1,p//3),h+5,LG) rect(x,y-h-5,1,h+2,WH)
   for q=y-h+1,y,6 do rect(x,q,p,1,K) end rect(x+1,y-h-5,p-2,3,l) end
  local big=(s>.5 and x1-x0>#st*12+4) and 2 or 1
  num(st,(x0+x1)/2,y-h/2-4*big+1-(o.pop and o.pop>0 and 2 or 0),big) end end
function dcrate(o)
 local s=1/o.d local x0,x1,y=F(X(o.u0,o.d)),F(X(o.u1,o.d)),F(Y(o.d)) local h=F(40*s) local e=o.d+.4
 rect(x0-1,y-h-1,x1-x0+2,h+2,K) quad(X(o.u0,e),Y(e)-40/e,X(o.u1,e),Y(e)-40/e,x1,y-h,x0,y-h,GY)
 local c=o.fl and o.fl>0 and LG or GY
 rect(x0,y-h,x1-x0,h,c) rect(x0,y-h,x1-x0,1,WH)
 local w4=(x1-x0)/4 for q=0,3 do local xx=F(x0+q*w4) rect(xx,y-h+1,1,h-1,LG) rect(xx+w4-2,y-h+1,2,h-1,K) if s>.3 then pix(xx+2,y-h+3,WH) pix(xx+2,y-3,WH) end end
 local m=(x0+x1)//2 local big=s>.55 and 2 or 1 local st=tostring(MX(1,math.ceil(o.hp)))
 if s>.2 then local tw=#st*3*big+2 rect(m-tw-1,y-h//2-4*big-1,tw*2+2,8*big+2,K) num(st,m,y-h//2-4*big+1,big,YE) end
 local b=A["w"..o.w] local ty=MX(15,F(Y(e)-40/e-15+((frame//16)%2)))
 rect(m-14,ty,29,14,K) rectb(m-14,ty,29,14,(frame//8)%2==0 and YE or OR) spr(b[1],m-12,ty-3,TR,1,0,0,3,2) end
PSTEEL={[RD]=LG,[DR]=GY,[YE]=RD}
function bpal(k) if k==1 then pal(RD,LK[10]) pal(DR,LK[9]) return end
 for a,b in pairs(stage==3 and {[12]=DR,[13]=RD} or stage==4 and {[LG]=RD,[GY]=DR,[WH]=SK} or PSTEEL) do pal(a,b) end end
function dboss(b)
 if b.dead and b.dead%4<2 then return end
 local a=A[b.k] local s=(b.big and 1.72 or 1.42)/b.d local W2,H2=a[2]*8*s,a[3]*8*s
 local x,y=X(b.u,b.d),Y(b.d)+1
 local bob=(b.c//10%2)*s if b.st>0 then bob=-MN(12,(52-b.st))*s*.7 if b.st<7 then bob=3 end end
 if b.d>1.62 or b.st<=0 then x=x+((b.c//10%2)*2-1)*s*.8 end
 elli(x,y,W2*.42,3*s+1,K)
 y=y+bob if b.fl>0 and frame%9<2 then white() elseif b.pal then bpal(b.pal) end
 local u,v=(a[1]%16)*8,(a[1]//16)*8 local U,V=u+a[2]*8,v+a[3]*8 local l,r,t=x-W2/2,x+W2/2,y-H2
 ttri(l,t,r,t,l,y,u,v,U,v,u,V,0,TR) ttri(r,t,l,y,r,y,U,v,u,V,U,V,0,TR) pal() end
function dsquad()
 local cx=120+su*100
 for i=#pos,1,-1 do local p=pos[i] local x,y=F(cx+p[1]),p[2]
  elli(x+1,y,8,2,K) end
 for i=#pos,1,-1 do local p=pos[i] local x,y=F(cx+p[1]),p[2]
  local a=A["s"..((frame//8+i)%2)] spr(a[1],x-a[2]*4,y-a[3]*8+1,TR,1,0,0,a[2],a[3])
  local g=x+5 -- arma na mao
  if w==1 then rect(g,y-17,2,6,LG) rect(g,y-17,1,6,WH)
  elseif w==2 then rect(g-1,y-15,4,6,K) rect(g,y-21,2,11,GY) rect(g,y-21,1,11,LB)
  elseif w==3 then rect(g-1,y-14,4,5,DR) rect(g-1,y-20,3,8,LG) rect(g,y-20,1,8,GY)
  else rect(g-2,y-22,5,14,K) rect(g-1,y-20,3,11,GY) rect(g-1,y-20,1,11,WH) rect(g-1,y-23,3,3,RD) end
  if lv>1 then pix(g,y-9,lv==2 and YE or RD) pix(g+1,y-9,lv==2 and YE or RD) end
  if (mz[i] or 0)>frame then spr(A.mf[1],g-3,y-(w==1 and 24 or 28),TR) end end end
function dbul(b)
 local x,y=X(b.u,b.d),Y(b.d)-13/b.d local s=1/b.d
 if b.r then rect(x-2*s,y-3*s,MX(2,4*s),MX(2,7*s),RD) pix(x,y-3*s,WH) rect(x-s,y+4*s,MX(1,2*s),MX(1,4*s),(frame//2%2==0) and YE or OR)
 else local l=MX(2,F(8*s)) rect(x-(s>.5 and 1 or 0),y,s>.5 and 2 or 1,l,YE) pix(x,y,WH) end end
function dfx()
 local o={} for _,e in ipairs(fx) do e.t=e.t+1 local i=e.t//4 if i<3 then local a=A[(e.b and "x" or "y")..i] local h=a[2]*4 spr(a[1],e.x-h,e.y-h,TR,1,0,0,a[2],a[3]) o[#o+1]=e end end fx=o
 o={} for _,e in ipairs(tx) do e.t=e.t+1 if e.t<45 then num(e.s,e.x,e.y-e.t/2,2,e.c) o[#o+1]=e end end tx=o end
function mmss(s) s=MX(0,s) return F(s//60)..":"..string.format("%02d",F(s%60)) end
function hud()
 rect(0,0,240,14,K)
 S(A.hd,1,-3) print("x"..n,18,4,(frame-lasthit<24 and frame//3%2==0) and RD or WH,true)
 if turbo>0 then rect(35,9,F(28*turbo/(TURBOMAX*60)),3,frame//4%2==0 and YE or OR) print("TURBO",37,2,OR,false,1,true) elseif n>=MAXVIS then print("MAX",41,5,LB,false,1,true) end
 local left=STAGE-frame/60 print(left>0 and mmss(left) or "0:00",67,4,YE,true)
 if boss then print("CHEFE",95,5,RD,false,1,true) local q=math.ceil(16*MX(0,boss.hp)/boss.mx)
  for i=0,15 do local x=117+i*5 if i<q then rect(x,4,4,6,RD) rect(x,4,4,1,SK) else rectb(x,4,4,6,GY) end end
 else local x=100 rect(x,7,92,1,GY) local f=MN(1,frame/60/STAGE) rect(x,6,92*f,3,LB)
  for i,b in ipairs(BOSS) do local bx=x+92*b.t/STAGE-2 rect(bx,b.big and 3 or 5,b.big and 6 or 4,b.big and 8 or 5,i<bi and GY or RD) if b.big then pix(bx+1,5,YE) pix(bx+4,5,YE) end end end
 local b=A["w"..w] spr(b[1],203,-3,TR,1,0,0,3,2) print("N"..lv,227,4,WH,true) end
function shade(y,h) rect(0,y,240,h,K) rect(0,y,240,1,UA) rect(0,y+h-1,240,1,UA) end

function world()
 vbank(0) poke(0x3FF9,shake>0 and R(-2,2) or 0) if not cityok then city() cityok=true end floor_()
 vbank(1) poke(0x3FF8,TR) poke(0x3FF9,shake>0 and R(-1,1) or 0) cls(TR) pal()
 if shake>0 then shake=shake-1 end end
function slider() -- no comeco da fase, mostra que o controle e arrastar na imagem
 local y=129 rect(56,y-5,128,11,K) local c=frame//15%2==0 and WH or LB
 tri(60,y,65,y-4,65,y+4,c) tri(179,y,174,y-4,174,y+4,c)
 for x=70,165,8 do rect(x,y,5,1,LG) end
 local x=120+math.sin(frame/22)*44 rect(x-7,y-3,14,7,BL) rect(x-7,y-3,14,1,LB) end
function scene()
 world()
 -- junta tudo por distancia: horda ja vem ordenada
 local far={} for _,o in ipairs(ob) do far[#far+1]={o.d,o.k=="c" and dcrate or dgate,o} end
 if boss then far[#far+1]={boss.d,dboss,boss} end
 table.sort(far,function(a,b) return a[1]>b[1] end)
 if boss and boss.st>0 then local x=120+boss.tu*100 local c=boss.st//4%2==0 and RD or YE -- zona do golpe
  elli(x,120,30+half*40,9,DR) ellib(x,120,30+half*40,9,c) ellib(x,120,24+half*30,6,c) end
 local i=1 for _,e in ipairs(en) do
  while far[i] and far[i][1]>=e.d do far[i][2](far[i][3]) i=i+1 end denemy(e) end
 while far[i] do far[i][2](far[i][3]) i=i+1 end
 for _,b in ipairs(bl) do dbul(b) end
 if n>0 then dsquad() end dfx()
 if flash>0 then flash=flash-1 end
 if intro>0 and mode=="play" then intro=intro-1 if intro<140 then T("FASE "..stage,120,38,YE,K) TA(SG.nm,50,WH,K) end end
 if mode=="play" and frame<330 then slider() end
 if msg then msg.t=msg.t-1 if msg.t//6%4>0 then T(msg.s,120,24,msg.c,K) end if msg.t<=0 then msg=nil end end
 hud() end

function TA(s,y,c,o,max) -- linha centrada com acentos: ` agudo, ~ til, | cedilha antes da letra
 local cl,mk="",{} for ch in s:gmatch(".") do
  if ch=="`" or ch=="~" or ch=="|" then mk[#mk+1]={#cl,ch=="`" and "'" or ch=="|" and "," or "~"} else cl=cl..ch end end
 local x=F(120-#cl*3) local v=cl:sub(1,max or 99)
 if o then T(v..(" "):rep(#cl-#v),120,y,c,o) else print(v,x,y,c,true) end
 for _,m in ipairs(mk) do if m[1]<#v then acc(x,y,m[1],m[2],c) end end return #cl,x end
function foot() -- rodape; o simbolo (c) e desenhado porque a fonte nao tem
 rect(0,126,240,10,K) local x=47
 circb(x+3,130,3,LG) line(x+3,129,x+4,129,LG) pix(x+2,130,LG) line(x+3,131,x+4,131,LG)
 print("2026 by GonzagaBrothers",x+9,128,LG,true) end
function title()
 frame=frame+1 scroll=scroll+VF world()
 su=math.sin(frame/70)*.12 if n~=3 or #pos~=3 then n=3 form() end dsquad()
 shade(17,57)
 for i=0,1 do print("HORDA",62-i*2,23-i*2,i==0 and DR or RD,true,4) print("RUBRA",62-i*2,49-i*2,i==0 and UA or WH,true,4) end
 for i=0,5 do local a=A["f8"..((frame//9+i)%2)] local k=i%3 spr(a[1],(i<3 and 3 or 186)+k*17,72-a[3]*8-(k==1 and 0 or 5),TR,1,0,0,a[2],a[3]) end
 if frame//20%3>0 then T("TOQUE PARA JOGAR",120,83,WH,K) end
 T("ARRASTE O DEDO OU USE AS SETAS",120,96,LB,K) foot()
 if pmem(0)>0 then rect(0,0,240,14,K) T("RECORDE: "..pmem(0).." INIMIGOS",120,4,YE) end end

STORY={"A HORDA RUBRA TOMOU A METR`OPOLE.","S`O O ESQUADR~AO AZUL AINDA RESISTE,","E O CAMINHO AT`E A FUNDI|C~AO, ONDE","ELA FABRICA SUAS M`AQUINAS,","PASSA POR CINCO FRENTES."}
function story()
 frame=frame+1 scroll=scroll+VF*.5 world() shade(22,92)
 local left=stt//2 stt=stt+1
 for i,s in ipairs(STORY) do local y=30+(i-1)*12
  local len,x=TA(s,y,WH,nil,MX(0,left))
  if i==1 then print(("HORDA RUBRA"):sub(1,MX(0,left-2)),x+12,y,RD,true) elseif i==2 then print(("ESQUADRAO AZUL"):sub(1,MX(0,left-5)),x+30,y,BL,true) if left>13 then acc(x,y,12,"~",BL) end end
  if left>0 and left<len and frame%6==0 then snd(7,"C-4",2,0,3) end
  left=left-len-6 end
 if left>=0 then stt=MX(stt,9999) if frame//20%3>0 then TA("TOQUE PARA COME|CAR",98,YE) end end end

FIM={"A FUNDI|C~AO CAIU E AS M`AQUINAS","PARARAM. SEM ELAS, A HORDA RUBRA","FUGIU DA METR`OPOLE.","O ESQUADR~AO AZUL VENCEU!"}
function ending()
 frame=frame+1 scroll=scroll+VF*.5 world() dsquad() shade(22,76)
 for i,s in ipairs(FIM) do TA(s,30+(i-1)*11,i==4 and LB or WH) end
 T("INIMIGOS DERROTADOS: "..kills,120,76,YE)
 if lock>0 then lock=lock-1 elseif frame//20%3>0 then T("TOQUE PARA VOLTAR",120,88,WH) end end
function panel()
 lock=lock-1 scroll=scroll+(mode=="win" and VF or 0) frame=frame+1 bl={} scene()
 shade(34,66)
 if mode=="win" then T("FASE "..stage.." COMPLETA!",120,41,YE,K)
  T("INIMIGOS: "..kills,120,53,WH)
  if stage<5 then T("SOLDADOS QUE SEGUEM: "..half_(),120,63,LB) TA("PR`OXIMA: "..STG[stage+1].nm,77,UB) else TA("A HORDA RUBRA PERDEU SUA F`ABRICA",70,LB) end
 else TA("O ESQUADR~AO CAIU!",41,RD,K) T("FASE "..stage.."   RESISTIU "..mmss(endt),120,55,YE) T("INIMIGOS: "..kills,120,65,WH) if endt<STAGE then T("FALTAVAM "..mmss(STAGE-endt),120,75,LG) else T("A HORDA RUBRA VENCEU",120,75,LG) end end
 if lock<=0 and frame//20%3>0 then TA(mode=="win" and "TOQUE PARA CONTINUAR" or "TOQUE PARA RECOME|CAR",89,WH) end end
function half_() return MX(1,(n+1)//2) end -- metade do esquadrao segue para a proxima fase

function tap() local _,_,md=mouse() local t=(md and not pt) pt=md
 return t or btnp(4) or btnp(5) or keyp(48) or keyp(50) end
function play(k,nn,ww,ll,kk) newgame(k,nn,ww,ll,kk) scroll=0 mode="play" pmd=true pmx=mouse() end
function totitle() setstage(1) mode="title" n=3 w=1 lv=1 form() turbo=0 end
function BOOT() scroll=0 newgame(1) totitle() pt=true end
function TIC()
 if frame==nil then BOOT() end
 ambience()
 local t=tap()
 if mode=="title" then title() if t then mode="story" stt=0 end
 elseif mode=="story" then story() if t then if stt<9999 then stt=9999 else play(1) end end
 elseif mode=="play" then update() if mode~="play" then endt=frame/60 end scene()
 elseif mode=="end" then ending() if lock<=0 and t then totitle() end
 else panel() if lock<=0 and t then
   if mode=="over" then play(1)
   elseif stage<5 then play(stage+1,half_(),w,lv,kills) else mode="end" lock=90 end end end
end
