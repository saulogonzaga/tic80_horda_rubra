
BMODE=BMODE or "mix"
_log=0
function input()
 local near,thr=9,0 for _,e in ipairs(en) do local d=e.d-(e.t==4 and .6 or 0) if d<near then near=d end if e.d<2.9 then thr=thr+e.hp end end
 FILL=(FILL or 0) FN=(FN or 0)+1 for _,e in ipairs(en) do if e.d<2.8 then FILL=FILL+1 end end
 local sw,sx=0,0 for _,e in ipairs(en) do local d=e.d-(e.t==4 and .6 or 0) if d<near+(WIN or .45) then sw=sw+1 sx=sx+e.u end end
 local g for _,o in ipairs(ob) do if not g or o.d<g.d then g=o end end
 local want=sw>0 and sx/sw or 0 local lim=1-half
 local dps=n*WPN[w].dmg*LVL[lv]*60/WPN[w].per*(w==3 and 3 or w==4 and 2 or 1)
 local busy=near<(NR or 1.9) or (near<4 and thr/dps*60>(near-1.5)/SG.ve*(FK or .55))
 local good=g and (g.k=="c" and g.d>1.8 or g.op=="+" and (g.val>0 or g.d>2) or g.op=="x")
 if g and g.op=="/" then for _,o in ipairs(ob) do if o.op=="x" then g=o good=true end end end
 if boss and not boss.dead and boss.d<3 and not busy then want=boss.u end
 if g and good and (not busy or g.d<1.5) and BMODE=="mix" then want=(g.u0+g.u1)/2 end
 if g and not good and g.d<1.7 then local c=(g.u0+g.u1)/2 if AB(want-c)<LARG/2+.16 then local a,b_=c-LARG/2-.16,c+LARG/2+.16 want=(AB(want-a)<AB(want-b_) and a>-lim or b_>lim) and a or b_ end end
 if boss and boss.st>0 then local m=.33+half*.4 if AB(want-boss.tu)<m then want=(boss.tu>0 or (boss.tu==0 and su<0)) and boss.tu-m or boss.tu+m end end
 if BMODE=="left" then want=-.5 elseif BMODE=="right" then want=0 end
 if frame%(REACT or 10)==0 then btarget=want+(R()-.5)*(NOISE or .06) end
 su=su+MX(-.03,MN(.03,(btarget or want)-su))
end
if QUIET then
 local up=update local bd=bossai function bossai(s) local h=boss bd(s) if h and not boss then trace('   chefe morto em '..F(h.c/60)..'s d='..string.format('%.1f',h.d)) end end
 function TIC() if frame==nil then BOOT() end math.randomseed(SEED or 1)
  totitle() if START then play(START,NN or 10,2,LV0 or 2) else play(1) end local g=0
  while mode=="play" and frame<60*420 do up() fx={} tx={} end
  trace(string.format("%s seed %d f%d: %s t=%d n=%d w=%d.%d kills=%d perdidos=%d fill=%.1f",BMODE,SEED or 1,stage,mode,frame//60,n,w,lv,kills,lost,FILL/FN)) exit() end
end
