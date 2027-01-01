import {Malla,v,y,offset as at,polar,curva as S,tinta as mix,sin,cos,PI,tau,min,max,abs} from './malla.js'
import {eje,oro,tira} from './organos.js'

// Devuelve la posición baricéntrica en la misma diagonal que usa Malla.banda.
// Así los brazos, los pelos y las flores siguen la epidermis en los tres LOD.
function piel(m,N,K,punto,color){
 const inicio=m.pos.length/3
 m.banda(N,K,(u,a,j,i)=>m.punto(punto(u,a,i),color(u,a),.86+.14*u))
 const get=(i,j)=>v().fromArray(m.pos,3*(inicio+i*K+(j%K)))
 return (u,a)=>{
  const x=max(0,min(1,u))*N,i=min(N-1,Math.floor(x)),f=x-i
  const h=((a/tau)%1+1)%1*K,j=Math.floor(h),g=h-j
  const p=get(i,j).multiplyScalar(1-max(f,g))
  p.addScaledVector(get(i+1,j+1),min(f,g))
  return p.addScaledVector(f>g?get(i+1,j):get(i,j+1),abs(f-g))
 }
}
function aguja(m,o,d,l,w,c){
 const h=m.punto(at(o,l,-w),c,.77)
 m.punto(at(o,l,w),c,.86);m.punto(at(o,d,1),c,1.21)
 m.ind.push(h,h+1,h+2)
 if(!m.lod&&w>.00051&&c!==0xf9f7e6){
  m.punto(at(o,l.clone().cross(d).normalize(),w*1.22),c)
  m.ind.push(h,h+2,h+3,h+3,h+2,h+1)
 }
}
function aro(a,b,t){return at(v(),a,cos(t),b,sin(t))}
function marco(D){
 const U=D.clone().cross(abs(D.y)<.93?y:v(0,0,1)).normalize()
 return [U,U.clone().cross(D).normalize()]
}
export function muestraCactus(g,e,f){
 const m=new Malla(f.lod),[L,W,H]=e.pipa.map(n=>n*.0005),n=+e.clave.slice(1)
 const disco=n===87||n===88,plano=n===93,tono=disco?0xcba574:plano?0x151419:0x30201b
 const red=mix(tono,0xf0d394,.46)
 const sup=piel(m,[74,40,21][m.lod],[100,58,28][m.lod],(u,a)=>{
  const r=sin(PI*u),i=r*cos(a),j=cos(PI*u),k=sin(a)*r
  const h=disco?.01:.031
  const z=1+h*cos(a*19+n)*sin(u*PI*29)+.015*sin(47*u+7*a)
  const surco=1-S(i,.5,.92)
  return v(L*(j+(disco?.055:.18)*i),W*i*z*(1-.16*j)*(disco?1:.78+.22*surco),H*k*z*(disco?.67+.5*r:1+.13*j))
 },(u,a)=>mix(tono,disco?0xffdda7:0x795f51,(plano?.045:.1)+.088*cos(19*a)*cos(PI*29*u)))
 if(disco)for(const a of [0,PI])m.tallo(tira(40,u=>sup(u,a)),W*.127,red,W*.122,7)
 const p=sup(.52,0)
 m.huevo(p,L*.235,W*.066,H*.33,0x936b42,17)
 m.huevo(at(p,y,.052*W),L*.146,W*.04,H*.21,0xe6d6a5,17)
 m.montar(g,'Semilla de '+e.nombre)
}

// Radio de la flor, tubo, radio y semilongitud del fruto en mm, dos tonos de fruto.
const rasgos=[
 [32,28,29,29,0xabbd4f,0xd5be44],[49,49,25,34,0xb6b446,0xd8c051],
 [84,112,22,32,0x558248,0x729639],[32,43,13,14,0xb45068,0xc6535e],
 [12,61,11,12,0xbe2338,0xdb4840],[35,41,21,18,0x7a3267,0x873075],
 [40,22,31,46,0xf1b127,0xce2757],[25,15,11,15,0xad2743,0x98284e],
 [27,33],[24,8],[5,2,4.3,4.3,0xfffbe2,0xffd4db],[91,125],[107,117,54,68,0xe72c69,0xc81d40]
]
function reproducir(b,p,D,i=0,tam=1){
 const {n,m,parte,t,variante:V,color}=b
 const [diam,tubo,R,H,c1,c2]=rasgos[n-81],cosechaFlor=!R
 const nav=n===89,ant=n===85,noche=n===92||n===93||n===83,mini=n===91
 const T=t-(i?.09+.21*b.r('y'+i):0),caida=cosechaFlor?7.18:6.08
 const apertura=S(T,5.15,5.9)*(1-.74*S(T,caida,caida+.59))
 const seco=S(T,caida,caida+.72),esc=tam*.001*S(T,4.71,5.68)*(1-(cosechaFlor?.45:1)*S(T,caida+.17,caida+.77))
 if(esc>.0000002){
  const g=cosechaFlor&&!i?parte:m,U=marco(D)[0],B=U.clone().cross(D).normalize()
  const L=esc*tubo,F=esc*diam,E=F*(ant?.48:mini?.23:.16)
  const tono=mix(color,0x996d42,seco*.91)
  const base=ant?0xb91739:nav?color:n===92?0xcba975:0x668e42
  const a=eje([12,8,5][m.lod],u=>at(p,D,L*u,B,L*(n===92?-.29:nav?.19:ant?-.11:0)*sin(PI*u)))
  const o=a(1)
  const pielT=piel(g,a.path.length-1,[14,9,6][m.lod],(u,x,j)=>at(a.path[j],aro(U,B,x),E*(1+.19*cos(5.4*u)+.32*u)),(u,x)=>mix(base,tono,u*u*(.65+.04*cos(6*x))))
  g.floral(1)
  if(cosechaFlor&&!i)b.ancla=a(.58)
  for(let j=0;j<(noche?21:mini?0:6);j++){
   const q=(j+.25)/(noche?22:6),x=j*oro,W=aro(U,B,x),c=mix(base,tono,.21*q)
   aguja(g,pielT(q,x),at(v(),D,E*(noche?2.43:.82),W,E*(.32+.95*q)),aro(U,B,x+PI/2),E*.5,c)
  }
  const count=(noche?32:nav?18:ant?9:mini?8:n===90?17:20)-g.lod*(noche?5:2)
  for(let j=0;j<count;j++){
   const h=j/count,x=j*oro,W=aro(U,B,x),side=aro(U,B,x+PI/2)
   const largo=F*(1.12-.32*h)*(nav?1.52+.24*sin(x):1)
   const ext=noche&&h<.36||n===86&&h<.22
   const color=ext?mix(n===93?0x98b74f:n===92?0xc78652:n===86?0xa83245:0x9e8a65,tono,.14):tono
   const K=[5,3,3][g.lod]
   g.petalo([9,6,4][g.lod],K,(q,_,k)=>{
    const s=2*k/(K-1)-1,f=max(0,sin(PI*q))**(n===90||ext?.91:.64)
    const abierta=apertura*(ant?.126:nav?.8:1)*(1.12-.35*h)
    const z=E*(1-.72*q)+largo*(.21*f+q*abierta)
    const elev=largo*q*(1.05-abierta*(nav?1.45:.89)+abierta*.51*sin(q*PI))+.093*F*f*s*s
    const ancho=largo*s*f*(ext?.095:n===90?.16:nav?.24:.253)*(.68+.6*q)
    const vena=n===81&&k===(K-1)/2?.52:0
    g.punto(at(o,W,z,D,elev,side,ancho,B,nav?-F*q*.22:0),mix(mix(color,0xdc7193,vena),0xfdb646,(1-q)**3*.64),.82+.21*q+.12*s*s)
   },false)
  }
  if(apertura>.01){
   const K=(mini?6:noche?25:12)-g.lod*2
   const largo=F*apertura*(ant?1.44:nav?1.89:.6)
   for(let j=0;j<K;j++){
    const P=at(o,D,largo*(.78+.14*sin(j)),aro(U,B,j*oro),apertura*F*.27,B,nav?-largo*.18:0)
    g.filamento([o,P],F*.013,0xffecb9,F*.014,5)
    g.antera(P,F*.04,F*.061,F*.038,0xffbe32,6,null,[U,D,B])
   }
   g.pistilo(o,at(v(),D,1.27,B,nav?-.18:0).normalize(),largo*1.27,F*.034,noche?9:5,nav?0xd01f57:0xffdf8a)
  }
 }
 if(cosechaFlor)return
 const k=.001*tam*S(T,6.02,6.98)
 if(!k)return
 const g=i?m:parte,[U,B]=marco(D),radio=R*k,h=H*k
 const c=mix(mix(0x799a45,V?c2:c1,S(T,6.29,7)),0x815030,S(T,7.41,8)*.3)
 const punto=piel(g,[17,11,7][m.lod],[24,14,9][m.lod],(u,a)=>{
  const r=radio*sin(u*PI)**.59*(n===87?.76+.41*u:1)
  return at(p,D,h*2*u,aro(U,B,a),r)
 },(u,a)=>mix(c,0xffe099,.04+.03*sin(a*5+u*4)))
 if(i===0)b.ancla=at(p,D,h)
 const escama=n===93,esp=n===81||n===83,gl=n===87||n===88
 if(escama||esp||gl)for(let j=0;j<(escama?21:25);j++){
  const a=j*oro,u=.12+.79*j/25,W=aro(U,B,a),lado=aro(U,B,a+PI/2),o=punto(u,a)
  if(escama){
   const L=radio*(.66+.58*u)
   g.banda(7,5,(q,_,k)=>{
    const s=k*.5-1
    g.punto(at(o,D,L*q,W,radio*(.63*q+.19*sin(PI*q)-.06*s*s),lado,radio*s*(.19+.21*sin(PI*q))*(1-q)),mix(c,0x73ae3a,S(q,.31,.94)),1-.12*s*s)
   },false)
  }else{
   g.huevo(o,radio*.064,radio*.061,radio*.057,gl?0xbe8347:0x778341,5)
   if(!gl)aguja(g,o,at(v(),D,radio*.15,W,radio*.1),lado,radio*.086,0x687132)
   if(m.lod===0)for(let j=-1;j<=1;j++)aguja(g,o,at(v(),W,radio*(gl?.075:.16),lado,radio*.045*j),lado,radio*.011,0xebd69a)
  }
 }
 const fin=at(p,D,h*1.96)
 g.huevo(fin,radio*.16,radio*.16,radio*.16,0x745133,7)
 if(!mini)for(let j=0;j<8;j++){
  const x=j*oro,W=aro(U,B,x)
  aguja(g,fin,at(v(),W,radio*.21,D,radio*.28),aro(U,B,x+PI/2),radio*.13,0x795532)
 }
}
// Altura hasta el primer ápice, radio, costillas, hileras, espinas, largo y brazos.
const columnas=[
 [.81,.046,13,17,7,.035,4,0x547e4c,0x664321],[1.03,.086,28,20,9,.082,5,0x60845e,0x503e2b],
 [.72,.061,7,14,5,.006,2,0x408464,0xceb875],[.57,.058,20,19,4,.018,0,0x6b975e,0xb79f69],
 [.64,.027,20,19,10,.014,3,0x659071,0xf9f7e6],[.78,.053,9,18,7,.018,2,0x468ba0,0xebc053]
]
function columnar(b){
 const {m,t,r,n,e,variante:V,estres}=b,lod=m.lod
 const [largo,rad,N,hileras,espinas,agu,brazos,tono,esp]=columnas[n-81]
 const g=S(t,1.41,5.96),h=.001*e.mm[0]*(1-g)+g*largo,R=(.0005*e.mm[1]*(1-g)+rad*g)*(1-.126*estres)
 const viejo=n===84,can=n===82,ant=n===85
 const C=mix(mix(tono,n===86?0x92b7b3:0x74967c,V*.46),0xa08647,estres*.36)
 let raiz
 for(let j=0;j<=brazos;j++){
  const u=j?S(t,2.42+j*.23,4.95+j*.18):1
  if(!u)continue
  const norma=j?u*(.73+r(24+j)*.135):1
  const filas=Math.round(hileras*(j?.72:1)),cost=j&&can?14:N
  const altura=h*(j?u*(.43+r(74+j)*.34):1),radio=R*norma
  const a=.07+(j-1)*tau/max(1,brazos),d=polar(a)
  const o=j?raiz(can?.68+.18*r(j):n===86?.22+.18*r(j):.082+.075*r(j),a):v()
  const amp=j?u*(can?.305:n===81?.185:n===85?.076:.128)*(1+.14*V+.1*r(212+j)):0
  const giro=q=>.045*sin(q*5+j)
  const A=eje([36,24,16][lod],q=>at(o,y,altura*(j&&can?q**1.43:q),d,amp*(sin(PI/2*min(1,q/(can?.68:.5)))+.12*q)))
  const extremo=min(.44,radio/altura),rel=q=>Math.sqrt(max(0,1-(1-min(1,q/ extremo,(1-q)/extremo))**2))
  const p=piel(m,A.path.length-1,cost*(j&&(ant||can)?[3,3,2][lod]:[5,4,3][lod]),(q,x,i)=>{
   let w=1-(n===83?.23:can?.07:.135)*(.5-.5*cos(cost*x))
   w*=1+.024*cos(q*filas*tau)*g
   return at(A.path[i],polar(x+giro(q)),radio*rel(q)*w)
  },(q,a)=>mix(C,0xcce076,.05+.047*cos(cost*a)+.035*q))
  m.limbo(j,'epidermis')
  if(!j)raiz=p
  for(let i=0;i<cost;i++)for(let f=0;f<filas;f++){
   const k=i*filas+f
   if(lod===2&&k%3===0||lod===1&&j&&k%4===0||j&&can&&k%3)continue
   const q=.067+.895*(f+.17*(i%2))/(filas-.78),x=i*tau/cost
   const P=p(q,x),lado=polar(x+giro(q)+PI/2),dir=at(v(),polar(x+giro(q)),1,y,1.7*(1-S(1-q,0,extremo*.92))).normalize()
   const ancho=min(PI*radio/cost*.31,altura/filas*.135)*min(1,1.68*rel(q))
   const vello=viejo?V?0xfff5d9:0xfaf8ee:n===86?0xffdb93:0xcfba90
   const inicioHoja=m.pos.length/3
   if(!lod&&(!j||!ant&&!can)||n===83||n===86||viejo)m.huevo(P,ancho,ancho*1.23,ancho,vello,4)
   const len=agu*(.23+.77*g)*norma*(.82+.33*r(k+303))
   const total=j&&can?0:max(2,Math.round(espinas*[1,.64,.34][lod]*(j?.68:1)))
   for(let z=0;z<total;z++){
    const x=tau*z/total+k*oro,tang=aro(lado,y,x)
    const L=len*(z===0?1.24:ant?.85:.66)
    const color=n===81?mix(esp,0xe2ddc7,.58*(1-q)):ant&&!z?0xd6b785:esp
    aguja(m,P,at(v(),dir,L*(z===0?.97:ant?.22:.47),tang,L*(z===0?.4:.91)),tang.clone().cross(dir).normalize(),L*(ant?.089:.048)*(1+lod*.48),color)
   }
   if(viejo){
    const K=[6,4,2][lod]
    for(let z=0;z<K;z++){
     const w=len*(2.24+r(k*13+z)*2.47),str=(r(710+k+z)-.5)*.73,ind=m.pos.length/3
     for(let t=0;t<=4;t++){
      const q=t*.25,Q=at(P,dir,w*(q*.26+.29*sin(PI*q)),y,-w*q*q*.84,lado,w*(str*q+.058*sin(q*11+z)*q))
      const ancho=w*(.026+.009*lod)*(1-.84*q),id=ind+2*t
      m.punto(at(Q,lado,-ancho),vello,.87+.22*q);m.punto(at(Q,lado,ancho),vello,1.01+.16*q)
      if(t)m.ind.push(id-2,id-1,id,id,id-1,id+1)
     }
    }
   }
   m.foliar(inicioHoja,'a'+j+'.'+i+'.'+f,'Espinas')
  }
  const cant=can?(j?1:0):j?(n===81?1:0):ant?5:n===83?1:2
  for(let i=0;i<cant;i++){
   const x=tau*Math.round((1+(i+j)*oro)*cost/tau)/cost
   const q=(n===81?.946:ant?.8:.87)-(ant?.049:.09)*i
   reproducir(b,p(q,x),at(polar(x+giro(q)),y,n===81?1.38:ant?.11:.43).normalize(),can?j-1:j+i)
  }
 }
}
function opuntia(b){
 const {m,t,n,e,variante:V,estres}=b,mini=n===88,lod=m.lod
 const g=S(t,1.68,4.26)
 const L=.001*e.mm[0]*(1-g)+g*(mini?.115:.25),W=.0005*e.mm[1]*(1-g)+g*(mini?.036:.078)
 const base=mix(mini?0x649943:0x56906a,0xb59b43,.41*estres)
 function pala(o,k,a,z,id){
  if(k<.001)return null
  const arriba=at(v(),polar(z),sin(a),y,cos(a)),lado=at(v(),polar(z),cos(a),y,-sin(a)),normal=polar(z+PI/2)
  const w=W*k,h=L*k,E=e.mm[2]*.0005*k*(1-.2*estres)
  const A=eje([21,15,10][lod],u=>at(o,arriba,h*u,normal,.053*h*sin(PI*u)))
  const tallo=piel(m,A.path.length-1,[32,20,12][lod],(u,x,i)=>{
   const R=sin(PI*u)**.52*(.76+.44*u)
   return at(A.path[i],lado,w*R*cos(x),normal,E*R*sin(x))
  },(u,x)=>mix(base,0xb4d96b,(.04+.11*u+.1*(1-k)+.033*sin(23*u+8*x))))
  m.limbo(id,'epidermis')
  const rows=mini?9:8
  for(let i=0;i<rows;i++){
   const u=(i+.77)/(rows+.59)
   for(let j=0;j<10;j++){
    if(lod===2&&j%2)continue
    const x=tau*(j+.48*(i%2))/10,p=tallo(u,x)
    const rad=k*(mini?.0025:.0022)*(.65+.35*sin(PI*u)),C=mini?V?0xfff5d9:0xfacd45:0xc8ba91
    m.huevo(p,rad,rad*1.09,rad,C,4)
    if(!lod||mini&&lod===1){
     const D=at(v(),lado,.33*cos(x),normal,sin(x)).normalize()
     for(let n=0;n<(mini?5:2);n++){
      let dir=at(v(),D,rad*(mini?1.48:.92),lado,rad*.83*sin(n*oro),arriba,rad*.72*cos(n*oro))
      aguja(m,p,dir,lado,rad*.24,C)
     }
    }
   }
  }
  if(id>2||id===2&&mini){
   const count=mini?1:2
   for(let j=0;j<count;j++){
    const sig=j?-1:1
    const p=tallo(.942,j?PI:0)
    reproducir(b,p,at(arriba,lado,.44*sig,normal,.21).normalize(),mini?id-2:(id-3)*2+j,.9)
   }
  }
  return tallo
 }
 const root=pala(v(),1,-.04,-.18,0)
 for(const s of [-1,1]){
  const inicioHoja=m.pos.length/3,inicioParte=b.parte.pos.length/3
  const ang=s>0?0:PI,k=S(t,1.73+.21*s,3.63)
  const p=pala(root(.84,ang),.91*k,s*(mini?.42:.67),.21*s,s===1?2:1)
  if(!p)continue
  const k2=S(t,3.29+.17*s,5.14)
  pala(p(.833,PI-ang),k2*.79,s*(mini?.02:.12),-.42,s>0?3:4)
  if(!mini||s<0)pala(p(.879,ang),k2*.68,s*(mini?.77:1.02),.48,s>0?5:6)
  m.foliar(inicioHoja,'p'+s,'Pala')
  b.parte.foliar(inicioParte,'p'+s,'Pala')
 }
}
// Artejos aplanados. En el cactus de Navidad los dientes apuntan al ápice.
// En la reina de la noche se abre una flor en la escotadura del margen.
function planos(b){
 const {m,n,t,r,estres}=b,nav=n===89,grande=n===92
 const verde=mix(nav?0x397d3b:grande?0x437e47:0x568c40,0xab763a,.45*estres)
 function trozo(o,a,z,k,idx,id='base'){
  if(k<.0001)return null
  const L=(grande?.168:.048)*k,W=(grande?.024:.012)*k,E=(grande?.003:.0025)*k
  const d=polar(a),lado=polar(a+PI/2),N=grande?34:nav?20:18
  const A=eje(N,u=>at(o,d,L*(cos(z)*u+(grande?.19:.094)*sin(PI*u)),y,L*(sin(z)*u+.094*sin(PI*u))))
  const color=mix(verde,0xb3d658,max(0,1-k)*.36)
  const p=piel(m,N,[12,8,6][m.lod],(u,x,i)=>{
   const w=nav?.31+.8*S(u,0,.81)-.24*((4*u+.08)%1):(.24+.78*sin(PI*u)**.66)*(.95+.09*cos(tau*u*(grande?9:5)))
   const nor=at(v(),d,-sin(z),y,cos(z))
   return at(A.path[i],lado,W*w*cos(x),nor,E*sin(x)*(1-.61*abs(cos(x))))
  },(u,x)=>mix(color,0xdfd76b,.055+.044*cos(2*x)+.045*u))
  m.limbo(id,'epidermis')
  m.tallo(A.path,E*1.07,mix(color,0xaac271,.23),E*.65,5)
  const fin=A(1)
  m.huevo(fin,E*1.1,E*1.1,E*1.1,color,6)
  for(const s of [0,PI])for(let j=1;j<=(grande?8:4);j++){
   const q=grande?(j-.5)/9:nav?j*.25-.05:(j-.5)/5
   const o=p(q,s),w=E*.35
   m.huevo(o,w,w,w,0xc4b37e,4)
   if(!nav&&!grande)aguja(m,o,at(v(),lado,cos(s)*w*1.5,y,w*2),d,w*.45,0xffe9bc)
  }
  if(grande&&idx>0&&idx<3)reproducir(b,p(.722,idx===1?0:PI),at(d,y,.51).normalize(),idx-1)
  else if(!grande&&idx>0)reproducir(b,fin,at(v(),d,cos(z),y,sin(z)-.12).normalize(),idx-1)
  return {p,fin}
 }
 const inicial=trozo(v(),1.42,1.49,1+S(t,1.41,4.5)*.2,0)
 for(let i=0;i<(grande?6:9);i++){
  let P=inicial.p(i%3===0?.966:.34+.55*r(71+i),i*oro)
  const a=.74+oro*i,cuenta=grande?1:3+i%2
  const inicioHoja=m.pos.length/3,inicioParte=b.parte.pos.length/3
  for(let j=0;j<cuenta;j++){
   const g=S(t,1.49+.09*i+j*.67,2.83+.074*i+j*.67)
   const z=(grande?.79:.91)-j*.52+(r(i*29+j)-.5)*.64-.25*estres
   const pieza=trozo(P,a+.15*sin(j+i),z,g*(grande?1.52:.95),j===cuenta-1?i+1:0,i+'.'+j)
   if(!pieza)break
   P=pieza.fin
  }
  m.foliar(inicioHoja,'r'+i,'Rama')
  b.parte.foliar(inicioParte,'r'+i,'Rama')
 }
}
function muerdago(b){
 const {m,r,t,estres}=b
 const C=mix(0x67a944,0xc29b45,estres*.42)
 const inicial=eje(10,u=>v(.016*u*u,.085*u,0))
 m.tallo(inicial.path,.0025,C,.0023,7)
 m.limbo('base','epidermis')
 m.huevo(inicial(1),.0023,.0023,.0023,C,6)
 for(let i=0;i<16;i++){
  const k=S(t,1.38+i*.085,3.59+i*.078)
  if(!k)continue
  const inicioHoja=m.pos.length/3,inicioParte=b.parte.pos.length/3
  const o=inicial(.25+.75*r(i+510)),a=i*oro,d=polar(a),l=polar(a+PI/2),L=k*(.1+.082*r(i))
  const A=eje(17,u=>at(o,d,L*(1.3*u-.55*u*u),l,.02*k*sin(PI*u),y,L*(1.21*u-1.74*u*u-.32*u*estres)))
  m.tallo(A.path,.00213*k,C,.00165*k,7)
  m.limbo(i,'epidermis')
  for(let j=0;j<3;j++){
   const q=S(t,2.84+j*.39+i*.035,4.53+j*.42)
   if(!q)continue
   const base=A(.62+j*.19),h=q*(.065+.103*r(120+i*3+j))
   const B=eje(10,u=>at(base,l,(j-1)*.43*h*sin(u*1.72),y,-h*u,d,.019*q*sin(PI*u)+u*h*.18))
   m.tallo(B.path,.0018*q,C,.00134*q,7)
   m.limbo(i+'.'+j,'epidermis')
   m.huevo(B(1),.00143*q,.00143*q,.00143*q,C,5)
   if(j===1||!j&&i%2===1)reproducir(b,B(.52+.26*r(701+i)),d,j===1?i:16+i)
  }
  m.foliar(inicioHoja,'r'+i,'Rama')
  b.parte.foliar(inicioParte,'r'+i,'Rama')
 }
}
function pitahaya(b){
 const {m,r,t,estres}=b
 const g=S(t,1.51,4.64),H=.227+g*.48
 const c=mix(0x449254,0xad943d,estres*.4)
 function ala(o,a,iter,k){
  const d=polar(a),lado=polar(a+PI/2),W=(.028+.01*g)*k*(1-.19*estres)
  const A=eje(32,u=>iter?at(o,d,.31*k*u,lado,.026*k*sin(PI*u),y,k*(.38*u-.57*u*u)):at(o,y,H*u,d,.026*g*sin(PI*u)))
  const p=piel(m,32,[24,18,12][m.lod],(u,x,j)=>{
   const D=iter?at(v(),d,1.14*u-.38,y,.31).normalize():d
   const R=W*(.48+.54*max(0,cos(x*3))**.82)*(.94+.06*cos(u*8*tau))*min(1,sin(PI*u)**.51*2.3)
   return at(A.path[j],aro(D,lado,x),R)
  },(u,x)=>mix(c,0xaed558,.089+.073*cos(x*3)))
  m.limbo(iter,'epidermis')
  for(let j=0;j<3;j++)for(let i=1;i<8;i++){
   const x=tau*j/3,o=p((i+.5)/8,x)
   m.huevo(o,W*.07,W*.07,W*.07,0xd5c893,5)
   for(let s of [-1,1])aguja(m,o,at(v(),d,W*.11*cos(x),lado,W*.11*sin(x),y,.09*W*s),lado,W*.022,0x765837)
   if(!iter&&j===1)m.tallo(tira(8,u=>at(o,y,-W*1.31*u,d,-W*.6*sin(u*PI))),W*.032,0xccad79,W*.006,5)
  }
  if(iter&&iter<=2)reproducir(b,p(.6875,0),at(d,y,.37).normalize(),iter-1)
  return p
 }
 const central=ala(v(),0,0,1)
 for(let i=0;i<3;i++){
  const inicioHoja=m.pos.length/3,inicioParte=b.parte.pos.length/3
  const k=S(t,2.68+.36*i,4.73+.31*i)
  if(k)ala(central(.938-.061*i,tau*i/3),tau*i/3+.36,i+1,k)
  m.foliar(inicioHoja,'r'+i,'Rama')
  b.parte.foliar(inicioParte,'r'+i,'Rama')
 }
}
export function modelar(b){
 b.n=Number(b.e.clave.slice(1))
 if(b.n<87)columnar(b)
 else if(b.n<89)opuntia(b)
 else if(b.n===91)muerdago(b)
 else if(b.n===93)pitahaya(b)
 else planos(b)
}
