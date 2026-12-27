"""Regenerate static grids with Python 3.13 and CoolProp 8.1.0."""
import json
import math
from pathlib import Path
from functools import lru_cache
from expand import expand
import CoolProp
import CoolProp.CoolProp as C

assert CoolProp.__version__ == "8.1.0"
ROOT = Path(__file__).resolve().parents[1]
data = {}
models = {}

def add(key, axes, fn):
    names = list(axes)
    grids = [list(x) for x in axes.values()]
    rows = []
    for x in grids[0]:
        for y in (grids[1] if len(grids)>1 else [None]):
            result = fn(x,y) if y is not None else fn(x)
            if not rows:
                cols = list(result)
            assert list(result) == cols and all(map(math.isfinite, result.values()))
            rows.append([float(format(v,'.12g')) for v in result.values()])
    data[key] = dict(axes=dict(zip(names,grids)),cols=cols,rows=rows)
    models[key] = fn

def sat(fluid, axis):
    state = C.AbstractState("HEOS",fluid)
    def values(x):
        out = {}
        for q,s in enumerate("fg"):
            if axis == 'T':
                state.update(C.QT_INPUTS,q,x+273.15)
                out["P"] = state.p()/1000
            else:
                state.update(C.PQ_INPUTS,x*1000,q)
                out["T"] = state.T()-273.15
            out.update({k+s:v for k,v in dict(v=1/state.rhomass(),rho=state.rhomass(),
                       h=state.hmass()/1000,u=state.umass()/1000,s=state.smass()/1000).items()})
        out["hfg"] = out["hg"]-out["hf"]
        return out
    return values

def save():
    text = json.dumps(data,ensure_ascii=False,separators=(',',':'))
    (ROOT/'data/grids.js').write_text("globalThis.grids="+text+";\n", encoding='utf8')

add('steam',dict(T=[0.01,*range(1,371)]),sat('Water','T'))
def diffusion(t,p):
    return dict(D=2.11e-5*((t+273.15)/273.15)**1.94*101.325/p)

def steps(lo,hi,step):
    return [round(lo+i*step,8) for i in range(round((hi-lo)/step)+1)]

def pressure_grid(limit):
    return sorted({101.325,*steps(1,10,.1),*steps(10,100,1),*steps(100,1000,5),
                   *steps(1000,limit,25)})

add('steamP',dict(P=pressure_grid(21000)),sat('Water','P'))
add('r134a',dict(T=range(-50,96)),sat('R134a','T'))
add('r134aP',dict(P=pressure_grid(3500)),sat('R134a','P'))

def water(t,p):
    s = C.AbstractState('HEOS','Water')
    s.update(C.PT_INPUTS,p*1000,t+273.15)
    assert (t>=200 and s.phase()==C.iphase_gas) or (t<200 and s.phase()==C.iphase_liquid) or t>=374
    return dict(v=1/s.rhomass(),rho=s.rhomass(),h=s.hmass()/1000,u=s.umass()/1000,
                s=s.smass()/1000,cp=s.cpmass()/1000)

add('super',dict(T=range(200,601,5),P=[p for p in pressure_grid(1500) if p>=50]),water)
add('compressed',dict(T=range(5,181,5),P=range(1100,10001,100)),water)

def humid(t,r):
    def get(k):
        return C.HAPropsSI(k,'T',t+273.15,'P',101325,'R',r/100)
    return dict(W=get('W'),ha=get('H')/1000,dew=get('D')-273.15,wet=get('B')-273.15,va=get('V'))

add('humid',dict(T=range(10,51),R=range(10,101,2)),humid)
def transport(fluid,mode):
    s = C.AbstractState('HEOS',fluid)
    s.update(C.PT_INPUTS,101325,298.15)
    h0 = s.hmass()
    def props(t):
        s.update(C.PT_INPUTS,101325,t+273.15)
        if mode=='balance':
            return dict(dh=(s.hmass()-h0)/1000,cp=s.cpmass()/1000,rho=s.rhomass())
        mu,rho = s.viscosity(),s.rhomass()
        out = dict(rho=rho,mu=mu*1000,nu=mu/rho,beta=s.isobaric_expansion_coefficient())
        if mode=='heat':
            out.update(cp=s.cpmass()/1000,k=s.conductivity(),Pr=s.Prandtl(),
                       alpha=s.conductivity()/(rho*s.cpmass()))
        return out
    return props

for key,fluid,lo,hi in [('air','Air',-50,500),('water','Water',1,99),('co2','CO2',-30,400)]:
    add(key,dict(T=range(lo,hi+1)),transport(fluid,'heat'))
for key,hi in [('ethanol',75),('methanol',60)]:
    add(key,dict(T=range(-20,hi+1)),transport(key.title(),'flow'))
for key in ['nitrogen','oxygen']:
    add(key,dict(T=range(-50,1001,5)),transport(key.title(),'balance'))

@lru_cache(None)
def pressure(fluid,t):
    return C.PropsSI('P','T',273.15+t,'Q',0,fluid)/1000

def solvents(t):
    return {key:pressure(fluid,t) for key,fluid in
            zip(['pw','pe','pm','pb','pt'],['Water','Ethanol','Methanol','Benzene','Toluene'])}

def vle(t,x):
    pb,pt = pressure('Benzene',t),pressure('Toluene',t)
    p = x/100*pb+(1-x/100)*pt
    return dict(bubble=p,y=x*pb/p,volatility=pb/pt)

@lru_cache(None)
def saturated(t):
    return sat('Water','T')(t)

def wet(t,q):
    vals = saturated(t)
    return dict(P=vals['P'],**{k:(1-q/100)*vals[k+'f']+q/100*vals[k+'g'] for k in 'vhus'})

add('solvents',dict(T=range(10,151)),solvents)
add('vle',dict(T=range(20,151),x=range(101)),vle)
add('wet',dict(T=range(5,351),q=range(0,101,5)),wet)
def viscosities(fluids):
    states = {k:C.AbstractState('HEOS',v) for k,v in fluids.items()}
    def values(t):
        for s in states.values():
            s.update(C.PT_INPUTS,101325,273.15+t)
        return {k:s.viscosity()*1000 for k,s in states.items()}
    return values

add('liquids',dict(T=range(10,61)),viscosities(dict(water='Water',ethanol='Ethanol',
    methanol='Methanol',benzene='Benzene',toluene='Toluene')))
add('gases',dict(T=range(-30,401)),viscosities(dict(air='Air',nitrogen='Nitrogen',
    oxygen='Oxygen',co2='CO2',hydrogen='Hydrogen')))
def xy(x):
    lo,hi=75,115
    for _ in range(38):
        t=(lo+hi)/2
        value=vle(t,x)
        if value['bubble']<101.325:
            lo=t
        else:
            hi=t
    return dict(T=t,y=value['y'],volatility=value['volatility'])

add('xy',dict(x=range(101)),xy)
for fluid in ['CO2','Methane']:
    state=C.AbstractState('HEOS',fluid)
    def real(t,p,s=state):
        s.update(C.PT_INPUTS,p*1000,273.15+t)
        return dict(Z=s.compressibility_factor(),rho=s.rhomass())
    add(fluid.lower()+'Z',dict(T=range(50,251,5),P=range(100,20001,100)),real)

def schmidt(t):
    s=C.AbstractState('HEOS','Air')
    s.update(C.PT_INPUTS,101325,273.15+t)
    nu=s.viscosity()/s.rhomass()
    d=diffusion(t,101.325)['D']
    return dict(Sc=nu/d,D=d,nu=nu)

add('schmidt',dict(T=range(-40,41)),schmidt)
from scipy.optimize import brentq
from scipy.special import j0,j1,jn_zeros

@lru_cache(None)
def modes(bi):
    # Roots of the convective boundary equations and centerline amplitudes.
    p,si,co=math.pi,math.sin,math.cos
    wall,cylinder,sphere=[],[],[]
    count=55 if bi<=10 else 8
    zeros=jn_zeros(0,count)
    for i in range(count):
        r=brentq(lambda x:x*si(x)-bi*co(x),i*p,(i+.5)*p)
        wall.append((r,4*si(r)/(2*r+si(2*r))))
        r=brentq(lambda x:x*j1(x)-bi*j0(x),zeros[i-1] if i else 0,zeros[i])
        cylinder.append((r,2*j1(r)/(r*(j0(r)**2+j1(r)**2))))
        r=brentq(lambda x:(1-bi)*si(x)-x*co(x),i*p+1e-9,(i+1)*p)
        sphere.append((r,4*(si(r)-r*co(r))/(2*r-si(2*r))))
    return dict(wall=wall,cylinder=cylinder,sphere=sphere)

def centers(fo,bi):
    return {shape:sum(a*math.exp(-r*r*fo) for r,a in terms) for shape,terms in modes(bi).items()}

add('heisler',dict(Fo=steps(.2,3,.025),Bi=sorted({round(10**(i/24),7) for i in range(-48,49)}|{.5,2,5})),centers)
from scipy.special import i0e, i1e, k0e, k1e

def profile(x,b):
    a,d,c=(terms[0][0]*x for terms in modes(b).values())
    return dict(wall=math.cos(a),cylinder=j0(d),sphere=math.sin(c)/c if c else 1)

def first(b):
    w,c,s=(terms[0] for terms in modes(b).values())
    return dict(wroot=w[0],wamp=w[1],croot=c[0],camp=c[1],sroot=s[0],samp=s[1])

def energy(t,b):
    fo=t/b**2
    means=dict(wall=lambda z:math.sin(z)/z,cylinder=lambda z:2*j1(z)/z,
        sphere=lambda z:3*(math.sin(z)-z*math.cos(z))/z**3)
    return {shape:1-sum(a*means[shape](z)*math.exp(-z*z*fo) for z,a in terms)
            for shape,terms in modes(b).items()}

def annular(m,r):
    a,b=m/(r-1),m*r/(r-1)
    return dict(eff=2/(a*(r*r-1))*(k1e(a)*i1e(b)-i1e(a)*k1e(b)*math.exp(-2*m))/
        (k0e(a)*i1e(b)+i0e(a)*k1e(b)*math.exp(-2*m)))
def logs(start,end):
    return [round(10**(i/20),8) for i in range(start*20,end*20+1)]
add('roots',dict(Bi=logs(-2,2)),first)
add('profiles',dict(pos=steps(0,1,.02),Bi=logs(-2,2)),profile)
add('energy',dict(BFo=logs(-1,1),Bi=logs(-1,1)),energy)
add('massProfile',dict(pos=steps(0,1,.02),res=logs(-2,2)),lambda x,m:profile(x,1/m))
add('massEnergy',dict(Fom=steps(.2,3,.05),res=logs(-2,2)),lambda fo,m:energy(fo/m**2,1/m))
add('massCenter',dict(Fom=steps(.2,3,.05),res=logs(-2,2)),lambda fo,m:centers(fo,1/m))
add('annular',dict(mL=steps(.05,5,.05),rr=steps(1.1,5,.1)),annular)
add('fins',dict(mL=steps(.01,10,.01)),lambda x:dict(rect=math.tanh(x)/x,
 tri=i1e(2*x)/(x*i0e(2*x)),para=2/(1+math.sqrt(1+4*x*x)),pin=math.tanh(x)/x))
expand(add,transport,sat,data)
for k in ['steamP','r134aP','heisler','massCenter','roots','profiles','energy','massProfile','massEnergy']:
    data[k]['logAxes']=list(data[k]['axes']) if k=='energy' else [list(data[k]['axes'])[-1]]
data['orifice']['logAxes']=['Re']
save()

def validation() -> None:
    import random, subprocess
    requests=[]
    rng=random.Random(920)
    report=['# Off-grid checks','',
         'For each stored numeric grid, 32 randomly selected cell centers were compared with direct model evaluations. '
        'The figures are the largest absolute differences in the sample for each output, in the base units of the grid. '
        'This checks interpolation only. It does not bound the model error or the error across all cells. '
        'Logarithmic axes use geometric centers. Categorical tables and direct equations are excluded. '
        'Column IDs are defined in catalog.js, release.js and models.js.','']
    for key,grid in data.items():
        if key not in models: continue
        axes=list(grid['axes'].values())
        errors=dict.fromkeys(grid['cols'],0)
        for _ in range(32):
            indices=[rng.randrange(len(a)-1) for a in axes]
            x=[math.sqrt(a[i]*a[i+1]) if name in grid.get('logAxes',[]) else (a[i]+a[i+1])/2 for name,a,i in zip(grid['axes'],axes,indices)]
            direct=models[key](*x)
            requests.append([key,dict(zip(grid['axes'],x))])
            rows=[0]
            for a,i in zip(axes,indices):
                rows=[r*len(a)+j for r in rows for j in (i,i+1)]
            for j,k in enumerate(grid['cols']):
                estimate=sum(grid['rows'][r][j] for r in rows)/len(rows)
                errors[k]=max(errors[k],abs(estimate-direct[k]))
        report.append('- **'+key+'** — '+', '.join(k+' '+format(v,'.3g') for k,v in errors.items()))
    # Check JS against the independently evaluated cell-center averages.
    js="""const {lookup}=require('./js/engine')
    const cases=JSON.parse(require('fs').readFileSync(0,'utf8'))
    process.stdout.write(JSON.stringify(cases.map(([id,x])=>lookup(id,x).values)))"""
    actual=json.loads(subprocess.run(['node','-e',js],cwd=ROOT,input=json.dumps(requests),
                      capture_output=True,text=True,check=True).stdout)
    for (key,point),result in zip(requests,actual,strict=True):
        grid=data[key]
        rows=[0]
        from bisect import bisect_left
        for axis,x in zip(grid['axes'].values(),point.values()):
            hi=bisect_left(axis,x)
            rows=[r*len(axis)+j for r in rows for j in (hi-1,hi)]
        for j,k in enumerate(grid['cols']):
            expected=sum(grid['rows'][r][j] for r in rows)/len(rows)
            assert math.isclose(result[k],expected,rel_tol=1e-9,abs_tol=1e-10),(key,k,point)
    report.extend(['',f'Node.js reproduced the expected cell averages for {len(actual)} sampled points.'])
    (ROOT/'docs/VALIDATION.md').write_text('\n'.join(report)+'\n',encoding='utf8')

validation()
