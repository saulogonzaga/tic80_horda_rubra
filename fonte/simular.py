import sys,subprocess,re,io,contextlib,os,concurrent.futures as cf
with contextlib.redirect_stdout(io.StringIO()): import build as B
bot=open('bot.lua').read(); N=int(sys.argv[1]); ST=[int(c) for c in sys.argv[2]]; EX=sys.argv[3] if len(sys.argv)>3 else ''
SRC=B.src
if os.environ.get('SRCF'): SRC=B.pack(open(os.environ['SRCF']).read())

def one(a):
    k,mode,seed,re_,no,nn,lv=a; xt=''
    if '|' in mode: mode,xt=mode.split('|')
    fn=f'q{os.getpid()}_{k}_{abs(hash(a))}_{seed}_{re_}_{nn}.tic'
    B.cart(SRC+f'\n{EX}\nQUIET=true BMODE="{mode}" SEED={seed} REACT={re_} NOISE={no} START={k} NN={nn} LV0={lv} {xt}\n'+bot.replace('if START then play(START,','if START and START>1 then play(START,'),fn)
    o=subprocess.run(['./run',fn,'1','0','x'],capture_output=True,text=True).stdout; os.remove(fn); return o.strip().split('\n')[-1]
C=[('habil','mix|NR=1.9 FK=.7 VARRE=true',5,.02,10,2),('medio','mix|VARRE=true',14,.1,10,2)]
if '-l' in sys.argv: C=[('parado desde o inicio','desvia',10,.02,10,2),('para com 20 no min 1','mix|VARRE=true PARA=65',5,.02,10,2),('para com 20 aos 150 s','mix|VARRE=true PARA=150',5,.02,10,2)]
if 'BOTS' in os.environ: C=[eval(x) for x in os.environ['BOTS'].split(';')]
J=[(k,m,s,r,z,nn,lv) for k in ST for _,m,r,z,nn,lv in C for s in range(1,N+1)]
with contextlib.redirect_stdout(io.StringIO()), cf.ThreadPoolExecutor(4) as ex: R=list(ex.map(one,J))
i=0
for k in ST:
    o=[]
    for c in C:
        L=R[i:i+N]; i+=N; T=sorted(int(re.search(r't=(\d+)',l)[1]) for l in L); o.append(f"{c[0]} {sum(' win ' in l for l in L)*100//N}% ({T[0]}/{T[N//2]}) perto {sum(float(l.split('fill=')[1]) for l in L)/N:.0f}")
    print('fase',k,' | '.join(o))
