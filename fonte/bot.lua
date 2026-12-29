
BMODE=BMODE or "mix"
_log=0
function input()
 local thr,near=0,9 for _,e in ipairs(en) do if e.u<0.1 then if e.d<near then near=e.d tu_=e.u end if e.d<2.9 then thr=thr+e.hp end end end
 local g=nil for _,o in ipairs(ob) do if not g or o.d<g.d then g=o end end
 local want=btarget or -.45
 if BMODE=="left" then want=-.45 elseif BMODE=="right" then want=.5
 else
  local dps=n*WPN[w].dmg*LVL[lv]*60/WPN[w].per*(w==3 and 3 or w==4 and 2 or 1)
  want=.5
  local lim=thr/dps*60 -- quadros para limpar
  if near<(NR or 1.9) or (near<4 and lim>(near-1.5)/SG.ve*(FK or .55)) then want=-.45 end
  if boss and boss.d<2.8 and not boss.dead and not(g and g.d<2.4) and thr/dps*60<(near-1.2)/SG.ve then want=boss.u end
  if g and g.d<1.75 then -- atravessar?
   if g.k=="c" then want=-.45 elseif g.op=="+" then want=g.val>0 and .5 or -.45
   else local good for _,o in ipairs(ob) do if o.op=="x" then good=o end end if good then want=good.u0<.3 and .28 or .7 end end end
  if boss and boss.st>0 and AB(want-boss.tu)<.6 then want=boss.tu>0 and boss.tu-.75 or boss.tu+.75 end
 end
 if want==-.45 and n<(AIM or 8) and near<9 then want=tu_ end
 if frame%(REACT or 10)==0 then btarget=want+(R()-.5)*(NOISE or .06) end
 su=su+MX(-.03,MN(.03,(btarget or want)-su))
 if QUIET and frame%1200==0 then trace(string.format("  %3ds n=%d w=%d.%d kills=%d en=%d boss=%s",frame//60,n,w,lv,kills,#en,boss and F(boss.hp) or "-")) end
end
if QUIET then
 local up=update local bd=bossai function bossai(s) local h=boss bd(s) if h and not boss then trace('   chefe morto em '..F(h.c/60)..'s d='..string.format('%.1f',h.d)) end end
 function TIC() if frame==nil then BOOT() end math.randomseed(SEED or 1)
  totitle() if START then play(START,NN or 10,2,LV0 or 2) else start() end local g=0
  while mode=="play" and frame<60*420 do up() fx={} tx={} end
  trace(string.format("%s seed %d f%d: %s t=%d n=%d w=%d.%d kills=%d perdidos=%d",BMODE,SEED or 1,stage,mode,frame//60,n,w,lv,kills,lost)) exit() end
end
