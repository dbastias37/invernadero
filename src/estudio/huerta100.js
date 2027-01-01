import {guiar,hasta} from '../poda/brotes.js'
import {y,v,offset,polar,curva,tinta,cos,sin,PI,tau,min,max} from './malla.js'
import {lamina,flor,tira,oro,embrion} from './organos.js'

// Hoja palmeada con pecíolo, senos y nervios que nacen en la misma inserción.
function palmeada(b,o,a,L,n,hue,prof,ratio=.62){
 if(L<1e-5)return
 const {m,estres}=b,d=polar(a),e=polar(a+PI/2),q=offset(o,d,.42*L,y,.52*L)
 const inicioHoja=m.pos.length/3
 m.peciolo([o,offset(o,d,L*.18,y,.31*L),q],.021*L,0x73923d,.012*L)
 function plano(u,A){
  const amp=(1-prof*(1-cos(n*A))*.5+.036*cos(33*A))*(.69+.31*cos(A))
  return offset(q,d,amp*u*L*cos(A),e,amp*u*L*ratio*sin(A),y,L*(.23*u-(.36+estres*.55)*u*u+.04*sin(n*A+1)*u))
 }
 const K=n*[12,7,4][m.lod]
 m.banda([11,8,4][m.lod],K,(u,A)=>m.punto(plano(u,A),hue,.8+.1*u+.1*cos(n*A)))
 m.limbo(b.idHoja??a,'radial')
 for(let k=0;k<n;k++)m.tallo(tira(6,u=>plano(.91*u,tau*k/n)),.009*L,tinta(hue,0xe7e497,.5),.001*L,4)
 m.foliar(inicioHoja,a)
}
// Corola acampanada con garganta contrastada, pétalos unidos en la base.
function campana(m,p,a,w,c,garganta,caida,fructifera=false){
 if(w<.0001)return
 const D=polar(a),E=polar(a+PI/2),N=offset(v(),y,cos(caida),D,sin(caida)),R=offset(v(),D,cos(caida),y,-sin(caida))
 m.tubo(8,m.lod?20:40,(u,A)=>{
  let k=w*(.066+u**1.31)*(.91+.12*cos(5*A))
  m.punto(offset(p,N,w*(u+.11*cos(A*5)*u*u),E,k*cos(A),R,k*sin(A)),tinta(garganta,c,curva(u,.32,.61)),.9+.11*cos(5*A))
 })
 if(fructifera){
  // Flor pistilada sobre el ovario ínfero. Tres lóbulos hendidos,
  // con anillos suficientes para el refinamiento del modo foto.
  const punta=offset(p,N,w*.64)
  m.filamento([p,punta],w*.071,0xdd9c19,w*.095)
  m.disco(punta,w*.19,w*.138,w*.19,0xffc238,12,(q,u,az)=>{
   const h=sin(PI*u),r=1+h*(.27*cos(3*az)-.073*cos(6*az))
   q.x*=r
   q.z*=r
   q.y+=.15*h*cos(3*az)
  },[R,N,E])
  return
 }
 if(m.lod===2){
  m.filamento([p,offset(p,N,.86*w)],w*.07,0xecab21,w*.13)
  return
 }
 const okra=m.piel?.clave==='F037'
 m.pistilo(p,N,w*(okra?1.12:.93),w*(okra?.061:.035),okra?5:1,okra?0x842b36:0xc6af35)
 const n=okra?16:5
 for(let i=0;i<n;i++){
  const a=okra?i*oro:tau*i/n,h=okra?.46+.49*i/n:.72
  const fin=offset(p,N,w*h,R,w*.143*sin(a),E,w*.143*cos(a))
  m.filamento([offset(p,N,w*(h-.17)),fin],w*.021,0xecab21,w*.014)
  m.antera(fin,w*.043,w*(okra?.05:.11),w*.04,0xf6c84a,8,null,[R,N,E])
 }
}
function farol(b,key){
 const {t,m,parte,base,r,variante:V,color}=b,okra=key===37,uva=key===36
 const g=curva(t,1.83,5.78),H=g*(okra?.87:uva?.67:.51)*(V?.9:1)
 if(!g)return
 const eje=u=>offset(base,y,u*H,polar(2.3),H*.019*sin(8*u))
 m.tallo(tira(14,eje),g*(okra?.012:.007),okra&&V?0x8c4040:0x6b923f,.003*g,8)
 for(let k=0;k<(okra?10:8);k++){
  let a=1.3+k*oro,d=polar(a),P=eje(.15+k*(okra?.09:.11)),U=curva(t,1.89+.215*k,3.2+.21*k)
  if(!U)continue
  let l=(.19+.056*r(k)-k*.009)*U,B=s=>offset(P,d,s*l,y,l*(.4*s+.57*s*s))
  if(okra)palmeada(b,P,a,l,7,0x4b7834,.43,.92)
  else{
   m.tallo(tira(7,B),.004*U,0x618439,.0018*U)
   for(let j=0;j<5;j++){
    let A=a+(j%2?1:-1)*(1.36-.22*j),p=B(.13+j*.214),L=(uva?.148:.129)*U*(1-.08*j),q=offset(p,polar(A),L*.27,y,L*.14)
    m.peciolo([p,q],L*.013,0x628038,L*.006)
    lamina(b,m,q,A,L,L*(uva?.43:.34),.64,-1.27,tinta(uva?0x436932:0x4d832a,0x9bb240,r(j+k)*.25),uva?'basil':'berenjena')
   }
  }
  if(okra&&k<2)continue
  const i=k-(okra?2:0),age=t-i*.27,ped=curva(age,4,4.73),z=curva(age,4.79,6.41),mad=curva(age,5.83,7.06)
  if(!ped)continue
  let mat=i?m:parte,n=okra?P:B(.7),q=offset(n,d,(okra?.047:.029)*ped,y,(okra?.052:-.032)*ped)
  mat.tallo([n,offset(n,d,ped*.022,y,ped*(okra?.019:-.004)),q],ped*(okra?.005:.0024),0x628338,ped*(okra?.006:.002))
  if(!i)b.ancla=q
  campana(mat,q,a,(okra?.052:.017)*ped*(1-curva(age,4.92,5.3)),okra?0xffecaa:0xfacf36,0x67223a,okra?.55:2.38)
  if(!z)continue
  if(okra){
   let C=u=>offset(q,d,.042*z*u,y,z*(V?.134:.159)*u)
   mat.banda(16,20,(u,A)=>{
    let w=.018*z*(1-.83*u)*curva(u,0,.14)**.32*(1+.145*cos(A*5))*(1-curva(u,.88,1))
    mat.punto(offset(C(u),polar(A),w),tinta(color,0xad8b54,curva(age,7.17,8)),.92+.13*cos(A*5))
   })
  }else{
   const R=(uva?.013:.031)*z,K=10
   mat.huevo(offset(q,y,-1.11*R),R,1.02*R,R,tinta(0x71a738,color,mad),22)
   const col=tinta(0x84ba3d,uva?0xe8bc67:0xb2be59,mad)
   for(let k=0;k<5;k++){
    let forma=(u,h)=>{
     let A=tau/5*(k+.5*h*(1-.61*curva(u,.36,1)*mad)),L=uva?2.64:2.28
     let rad=R*((uva?1.36:1.08)*max(0,sin(PI*u))**.61+.68*mad*curva(u,.56,.97))*(.96+.11*cos(A*K))
     return offset(q,y,-L*R*u*(1-.49*mad*u*u)*(1-.067*h*h),polar(A),rad)
    }
    mat.banda(12,9,(u,_,j)=>mat.punto(forma(u,j*.25-1),col,.96-.08*cos(j*PI/2)),false)
    mat.tallo(tira(13,u=>forma(u,0)),R*.033,tinta(col,0x8d6928,.28),.012*R,4)
   }
  }
 }
}
function granos(b,key){
 const {t,m,parte,base,r,variante:V,color}=b,maiz=key===39,ama=key===41,g=curva(t,1.81,5.86)
 if(!g)return
 const H=(maiz?1.45:ama?.88:.78)*g*(V?.88:1)
 const P=u=>offset(base,y,H*u,polar(.2),.017*g*sin(u*7))
 const verde=maiz?0x55842b:ama?0x5e7c28:0x628338
 m.tallo(tira(18,P),(maiz?.017:.012)*g,ama?0x9d4a36:0x7d9a42,.005*g,10)
 for(let k=0;k<13;k++){
  const a=maiz?.27+k*PI:k*oro,p=P(.044+k*.071),u=curva(t,1.92+k*.2,3.1+.228*k)
  if(!u)continue
  let L=(maiz?.54:ama?.192:.161)*u*(.59+.51*sin(PI*(k+.7)/14))
  if(maiz){
   lamina(b,m,p,a,L*(V?.94:1),L*.069,1.23,-1.9+1.04*k/12,verde,'cinta')
   m.tallo([offset(p,y,-.014*u),p],.018*u,0x7d9b4a,.016*u)
   if(k<7&&t>3.2){
    let q=P(.041),z=curva(t,3.2,4.42)
    m.tallo(tira(6,s=>offset(q,polar(k*oro),.089*s*z,y,-.115*z*s**1.6)),.004*z,0x987145,.0015*z)
   }
  }else{
   let q=offset(p,polar(a),L*.35,y,L*.17)
   m.tallo([p,q],L*.02,0x937540,L*.012)
   lamina(b,m,q,a,L,L*(ama?.38:.41),.64,-1.31,tinta(verde,0xbb4521,.13*r(k)),ama?'basil':'berenjena')
  }
 }
 const w=curva(t,4.56,6.12),mad=curva(t,5.87,7.25)
 if(!w)return
 if(maiz){
  for(let j=0;j<11;j++){
   const d=polar(j*oro),A=u=>offset(P(1),d,.111*u*w*(j/10),y,w*u*(.271-.012*j))
   m.tallo(tira(5,A),w*.0023,0xb7a442,.00051*w)
   for(let k=2;k<16;k++)m.antera(A(k/16),.0034*w,.008*w,.0034*w,tinta(0xe6c844,0x926839,mad),5)
  }
  for(let j=0;j<2;j++){
   const M=j?m:parte,a=1.12+j*PI,d=polar(a),q=P(.45+j*.18)
   const W=curva(t,4.53+j*.45,6.6),L=W*(j?.18:.231),C=u=>offset(q,d,L*u*.62,y,L*u)
   if(!W)continue
   if(!j)b.ancla=C(.32)
   M.tallo([q,C(.94)],.015*W,0xe6c782,.012*W)
   const F=u=>.021*W*max(0,sin(PI*u))**.24
   M.banda(46,36,(u,A)=>M.punto(offset(C(u),polar(A),F(u)*(.95+.037*cos(12*A)+.049*cos(23*u*tau))),tinta(0xd6dfa2,color,mad),.87+.085*cos(12*A)+.088*cos(23*u*tau)))
   for(let k=0;k<7;k++){
    const A=a+k*tau/7
    M.banda(12,6,(u,_,z)=>{
     const apertura=mad*(k===0||k===1||k===6?.096:.014)
     M.punto(offset(C(u*1.014),polar(A+(.52-z*.21)*(1-u**6)),F(u)*1.19+u*u*apertura*W,y,-u*u*apertura*.41*W),tinta(0x6f992e,0xc5bc66,.4*mad),.85+.13*cos(z))
    },false)
   }
   for(let k=0;k<14;k++)M.filamento(tira(7,s=>offset(C(1),polar(k*oro),s*W*.017,y,W*s*(.075-.054*s+.01*sin(k+s*4)))),.00077*W,tinta(0xffefb4,0x7d4321,mad),.00032*W,4)
  }
 }else{
  // Curva de cada rama de la inflorescencia, erguida o péndula.
  for(let k=0;k<(ama?10:16);k++){
   const M=k?m:parte,p=P(1-.019*k),D=polar(1.4+k*oro),L=(ama?.39:.242)*w*(1-k*.036)
   const C=s=>offset(p,D,L*(ama?.57*sin(s*1.56):s*.4),y,L*(ama?.32*s-1.12*s*s:s))
   if(!k)b.ancla=C(.1)
   M.tallo(tira(9,C),.005*w,0x918838,.002*w)
   const col=tinta(0x96aa4c,color,curva(t,4.62,6.44))
   const K=m.lod?21:40
   for(let i=0;i<K;i++){
    let u=(i+.31)/K,z=w*(.013-.006*u)*(ama?.95:1.24)*(.8+.34*r(k*100+i))
    M.disco(offset(C(u),polar(i*oro),z*.74),z,z*1.37,z,tinta(col,0xffde91,r(k+i)*.16),6)
   }
  }
 }
}

function guias(b,key){
 const {m,t,base,parte,r,color,variante:V}=b,ix=key-42,compacto=key===45
 const g=curva(t,1.84,5.82)
 if(!g)return
 for(let lado of [1,-1]){
  const D=polar(lado===1?.32:3.18),E=polar(lado===1?1.89:4.75)
  const L=g*(compacto?.14:key===42?.66:.832)*(lado===1?1:.75)
  const P=u=>offset(base,D,u*L,E,L*.047*sin(8*u),y,g*(.013*sin(PI*u)+.044*u**9))
  m.tallo(tira(16,P),.008*g,0x659236,.003*g)
  for(let k=0;k<(compacto?5:8);k++){
   const a=(k%2===0?-1.21:1.49)+.18*sin(k*oro),u=curva(t,1.92+k*.35,3.4+k*.32)
   if(!u)continue
   const p=P((k+.43)/(compacto?5:8))
   const desde=m.pos.length/3
   palmeada({...b,idHoja:lado+'.'+k},p,a,[.141,.171,.166,.231,.211,.188,.191][ix]*u,[5,5,7,5,7,5,5][ix],tinta(0x356b2c,0xa0bc44,r(k+lado)*.31),[.26,.065,.59,.42,.125,.23,.09][ix],.99)
   m.foliar(desde,'g'+lado+'.'+k)
   if(!compacto)m.tallo(tira(27,s=>offset(p,D,u*(.059*s+.013*sin(18*s)),E,.016*u*s,y,u*(.056*s+.011*(1-cos(s*18))))),.0012*u,0x88b34b,.0004*u,4)
  }
  for(let j=0;j<2;j++){
   const n=(lado===1?0:1)+j*2,age=t-n*.42,ped=curva(age,4.38,5.45),z=curva(age,5.4,6.92)
   if(!ped)continue
   const M=n?m:parte,p=P(j?.82:.38),a=(lado===1?1.19:1.96)+j*PI,d=polar(a),e=polar(a+1.57)
   const R=(V?[.022,.088,.129,.027,.114,.069,.081]:[.021,.092,.106,.032,.138,.077,.086])[ix]*z
   const largo=(V?[.106,.233,.255,.191,.191,.186,.337]:[.208,.188,.315,.224,.206,.268,.269])[ix]*z
   const q=offset(p,d,ped*(compacto?.067:.121),y,curva(1-z,0,1)*ped*.077+R)
   M.tallo([p,offset(p,d,ped*.044,y,ped*.044),q],ped*.0045,key===46?0xa38c54:0x69933e,ped*(key===46?.013:.006))
   if(!n)b.ancla=q
   const C=s=>offset(q,d,largo*s,y,key===47?-.018*z*s:.008*z*sin(s*PI))
   if(z){
    const tono=tinta(0x6fa33c,color,curva(age,5.62,6.95))
    function piel(s,A){
     const k=max(0,sin(s*PI)),costilla=cos(A*(key===46?11:9))
     let w=k**[.23,.5,.52,.27,.38,.29,.4][ix]
     if(key===45)w*=.79+.36*s
     if(key===46)w*=.89+.089*costilla
     if(key===47)w*=.54+.61*curva(s,.46,.83)
     if(key===48)w*=.71-.37*cos((s-.4)*PI*3)+.32*s
     if(key===42)w*=1+.035*sin(23*s+2*A)*cos(9*A)
     return offset(C(s),e,R*w*cos(A),y,R*w*sin(A))
    }
    M.banda(m.lod?18:36,m.lod?26:64,(s,A)=>{
     let c=tono
     if(key===44)c=tinta(tono,0x143e2a,curva(cos(A*11+.33*sin(s*36+A)),.08,.49)*.84)
     if(key===45)c=tinta(tono,0xcae796,.28*curva(cos(A*9),.8,.94))
     M.punto(piel(s,A),c,.91+.056*cos(A*9)+.031*sin(103*s+A))
    })
    if(key===43&&!V&&m.lod<2)for(let n=0;n<21;n++)for(let h of [-1,1])M.tallo(tira(30,s=>piel(s,tau*n/21+h*3*s+.067*sin(s*15+n))),.00065*z,0xddc395,.00063*z,3)
   }
   campana(M,C(1),a,ped*(1-curva(age,5.56,6.2))*(ix<3?.022:.064),key===48?0xfff9e8:0xffc41a,key===48?0xc3cf83:0xdf7d11,1.17,true)
  }
 }
}

function leguminosas(b,key){
 const {m,parte,r,t,base,variante:V,color}=b,lenteja=key===53,g=curva(t,1.92,5.91)
 if(!g)return
 for(let k=0;k<5;k++){
  const d=polar(1.12+k*oro),u=curva(t,1.91+k*.35,4.9+k*.23),H=u*(lenteja?.32:.438)*(.74+.32*r(k))*(V?.88:1)
  if(!u)continue
  const eje=s=>offset(base,d,H*(s*.4+.04*sin(5*s)),y,H*s)
  m.tallo(tira(12,eje),.0032*u,0x658739,.001*u)
  for(let j=0;j<8;j++){
   let a=1.12+k*oro+(j%2?1:-1)*(1.26-.067*j),p=eje(.16+j*.118),L=(lenteja?.072:.091)*u*(1-.041*j)
   let P=s=>offset(p,polar(a),L*s,y,L*(.42*s+.15*sin(PI*s)))
   m.tallo(tira(6,P),L*.012,0x84a543,L*.005,4)
   for(let h=0;h<5;h++)for(let s of [-1,1]){
    let ell=L*(.253-h*.019),q=P(.21+h*.152)
    lamina(b,m,q,a+s*(1.3-.09*h),ell,ell*(lenteja?.21:.394),.46,-.45,tinta(lenteja?0x558656:0x4b812b,0x9dd962,.28*r(h+j+k)),'fino')
   }
   if(!lenteja)lamina(b,m,P(1),a,L*.21,L*.091,.23,-.31,0x6f9d38,'fino')
   else m.tallo(tira(16,s=>offset(P(1),polar(a),s*L*.42,polar(a+1.57),L*.072*sin(10*s),y,L*.073*(1-cos(10*s)))),L*.006,0x8cb85b,.00011,3)
  }
  for(let j=0;j<4;j++){
   const age=t-.26*j-.13*k,z=curva(age,4.58,5.51),w=curva(age,5.4,6.32)
   if(!z)continue
   const M=k+j?m:parte,p=eje(.514+j*.118),q=offset(p,d,.049*z,y,-.016*z)
   M.tallo([p,offset(p,d,.029*z,y,.003*z),q],z*.001,0x86a23f,z*.00078)
   if(!(j+k))b.ancla=q
   flor({...b,m:M},q,1.22+k*oro,z*(1-curva(age,5.4,5.91))*(lenteja?.006:.011),V?0xd5b8e1:0xfffcdf,5,'leg')
   if(!w)continue
   const R=(lenteja?.005:.008)*w*(V?.83:1),L=(lenteja?.018:.026)*w
   const E=polar(1.12+k*oro+PI/2),C=s=>offset(q,d,L*(.39*s+.13*sin(PI*s)),y,-L*s)
   const forma=(s,a)=>offset(C(s),E,R*sin(a)*sin(PI*s)**.71,d,R*(lenteja?.38:.85)*cos(a)*sin(PI*s)**.48*(.88-.155*cos(4*PI*s)))
   M.banda(16,10,(s,a)=>M.punto(forma(s,a),tinta(0x78a73f,color,curva(age,6.2,7.6)),.93+.1*cos(a*2)))
   M.tallo(tira(12,s=>forma(s,PI/2)),R*.064,0x9eaa58,R*.03,4)
   M.tallo([C(1),offset(C(1),d,-R*.42,y,-R*.58)],.16*R,0x957541,.000026,4)
  }
 }
}

function aromatica(b,key){
 const {t,m,parte,color,r,variante:V,estres}=b,i=key-55,rom=i===2,menta=i===4,postrada=V&&(i===1||rom)
 const g=curva(t,.84,6.38),H=[.285,.158,.432,.319,.377][i],A=[.065,.04,.088,.082,.071][i]
 if(menta){
  for(let s of [-1,1]){
   let P=k=>v(s*k*(.02+g*.16),.003*sin(PI*k),.014*g*sin(k*6))
   m.tallo(tira(12,P),.0028,0x6c683c,.0018)
   for(let n=1;n<4;n++){
    const p=P(n*.25),h=.083*curva(t,2+n*.45,5.36+n*.45)
    if(!h)continue
    m.tallo([p,offset(p,y,h)],.002,0x699842,.001)
    for(let j=0;j<3;j++)for(let e=0;e<2;e++){
     const inicio=m.pos.length/3
     lamina({...b,idHoja:'m'+s+'.'+n+'.'+j+'.'+e},m,offset(p,y,h*(1-.25*j)),1+j*1.57+PI*e,h*.45,h*.143,.57,-.66,color,'fino')
     m.foliar(inicio,'m'+s+'.'+n+'.'+j+'.'+e)
    }
   }
  }
 }
 const K=rom?12:9
 for(let k=0;k<K;k++){
  let a=1.21+k*oro,d=polar(a),u=k?curva(t,.67+k*.26,3.69+k*.23):1
  if(!u)continue
  const L=u*(A+g*(H-A))*(k?.64+.36*r(k):1),slope=(k?.22+r(k+5)*.74:.14)+(postrada?.62:0)
  const h=k?L:A+curva(b.poda?.cortes.a?.edad??t,.84,6.38)*(H-A)
  let P=s=>offset(v(),d,L*slope*s*(k?b.poda?.ancho||1:1),y,h*(s*(postrada?.39:1)-.29*slope*s*(1-s)-.22*estres*s*s))
  let M=k?m:parte
  const cut=.514
  let stemcol=i===1||rom?0x8b6541:0x7b8b44
  const tope=b.poda?guiar(b,k?'r'+k:'a',tira(36,P),a,.0033*u):1
  if(!tope)continue
  m.tallo(hasta(tira(7,s=>P(s*cut)),tope/cut),.0033*u,stemcol,.0021*u,6)
  if(tope>cut)M.tallo(hasta(tira(7,s=>P(cut+(1-cut)*s)),(tope-cut)/(1-cut)),.0021*u,0x699435,.00097*u,6)
  if(!k)b.ancla=P(.591)
  const N=Math.floor(2+g*(rom?17:i===1?11:6))
  for(let n=0;n<N;n++)for(let par=0;par<2;par++){
   const z=(n+1)/(N+.33)*(1-.17*curva(t,4.8,6.11)),p=P(z),az=a+n*PI*.5+par*PI
   if(z>tope)continue
   const len=[.032,.011,.037,.078,.056][i]*u*(.49+.51*g)*(.87+.23*r(k+n))*(1-.24*z)
   const W=len*[.35,.217,.044,.247,.286][i],mesh=z>=cut?M:m
   const D=polar(az),E=polar(az+PI/2),ang=(rom?.87:.51)-.3*estres
   function pt(s,j){
    const ripple=(i>=3?.063:0)*sin(PI*s*21)*(V?1.81:1)
    const wide=max(0,sin(PI*s))**(rom?.29:.63)*(1+ripple)
    return offset(p,D,len*s*cos(ang),y,len*(s*sin(ang)-s*s*(rom?.12:.53))+W*wide*(j*j*(rom?-.42:.136)+ripple),E,W*j*wide)
   }
   let R=mesh.lod?5:i>=3?19:7
   const inicioHoja=mesh.pos.length/3
   mesh.banda(R,5,(s,A,j)=>mesh.punto(pt(s,(j-2)*.5),j===2?tinta(color,0xaab880,.35):rom&&(j===0||j===4)?0xbac3a8:color,.81+.18*s),false)
   mesh.limbo('h'+k+'.'+n+'.'+par,'plana',u)
   mesh.foliar(inicioHoja,'h'+k+'.'+n+'.'+par)
  }
  let w=curva(t,4.83+r(k)*.55,6.23)*(1-.83*curva(t,7.22,8))
  if(w&&tope===1){
   let top=(i<2?6:8)
   for(let n=0;n<top;n++){
    const az=a+n*oro,dir=polar(az),p=P(1-n*(rom?.054:i===3?.035:.017)),S=[.005,.003,.009,.013,.005][i]*w
    const q=offset(p,dir,S*.89,y,S*.33)
    const c=tinta((V&&i<3)?0xf7f6ec:[0xe99fc9,0xdb9ec6,0x8895ef,0xa780d7,0xdea9da][i],0x976543,curva(t,7.2,8))
    M.disco(q,S*.58,S*.66,S*.52,0x98647c,5)
    for(let e=0;e<3;e++)lamina(b,M,q,az+.34*(e-1),S,S*(e===1?.51:.26),e===1?1.3:.08,-.34,c,'petalo')
   }
  }
 }
}

function inicio(b,key){
 const {e,m,t,variante:V,r}=b,leg=key>=52,guia=key>=42&&key<=48,maiz=key===39
 const [L,W,D]=e.mm.map(a=>a*.0005)
 const teg=[0xe9b95c,0xd5a248,0x635947,0,0xebad2d,0xe7cb94,0x873325,0xf6e5b5,0xe8c997,0x3d261f,0xffeaba,0xe0c59b,0xd5ae86,0xbe9666,0,0,0,V?0x976438:0xe3b880,V?0xaa6e45:0x939654][key-35]
 const u=curva(t,.84,2.15),h=u*(maiz?.041:guia?.056:leg?.039:.027),q=v(.006*sin(u*PI),h,0)
 b.base=q
 let caida=curva(t,leg||maiz?2.16:1.55,leg||maiz?3.34:2.26),a=1-caida
 if(a){
  const c=offset(leg||maiz?v():q,y,L*a),gap=curva(t,.16,1.42)
  embrion(m,leg||maiz?v():q,c,Math.min(D*.62,.00079)*a*gap)
  const ancho=V&&leg?.81:1
  const K=m.lod?11:26
  const punto=(s,A,j)=>{
   const rad=max(0,sin(PI*s))**(maiz||key===48?.31:.52),shape=guia?.78+.39*s:key===52?1.28-.89*s:maiz?.69+.61*s:1
   const w=shape*rad*(key===37||leg?1+.057*sin(7*A+4*s):1)
   return offset(c,v(1,0,0),a*ancho*W*w*cos(A),y,a*ancho*L*(2*s-1),v(0,0,1),a*ancho*D*(w*sin(A)+gap*j*.42*(1-s)**2))
  }
  for(let j of [-1,1])m.banda(K,K,(s,_,i,n)=>{
   let A=j*PI*i/(K-1)
   m.punto(punto(s,A,j),tinta(teg,0xffebbf,.085*r(i+n)+(maiz&&j===1&&s<.5?.39:0)),.84+.16*s)
  },false)
  if(guia||key===40)for(let A of [0,PI])m.tallo(tira(K,s=>punto(s,A,1)),D*.12*a,0xe5bd82,D*.135*a,6)
  if(key===52)m.huevo(offset(c,y,L*a*.88),W*a*.19,L*a*.34,D*a*.31,teg,12)
 }
 if(!u)return
 const w=u*(maiz||guia?.0023:.0012)
 m.tallo([v(),offset(q,y,-h*.53),q],w,0x8bae48,.8*w)
 const z=curva(t,1.28,2.23)*(1-curva(t,2.73,3.72))
 if(z&&!leg)for(let i=0;i<(maiz?1:2);i++){
  const l=(guia?.047:maiz?.083:.024)*z
  lamina(b,m,q,.17+i*PI,l,l*(guia?.34:maiz?.076:.18),maiz?1.43:.64,-.815,0x93b448,'cot')
 }
}
export function modelar(b){
 const key=Number(b.e.clave.slice(1))
 if(key>=55)return aromatica(b,key)
 inicio(b,key)
 if(key<=37)farol(b,key)
 else if(key<=41)granos(b,key)
 else if(key<=48)guias(b,key)
 else leguminosas(b,key)
}
