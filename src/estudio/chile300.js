import {guiar,hasta} from '../poda/brotes.js'
// Vivero de flora nativa. Las distancias del perfil están en milímetros.
// Cada rama es una polilínea compartida por su malla, las axilas y las hojas.
import {v,y,polar,offset as add,curva as s,tinta as mix,cos,sin,PI,tau,max,min,abs} from './malla.js'
import {eje,oro,tira} from './organos.js'

function rama(m,n,fn,w,c,W=.25*w,lados=6){
 const r=eje(n,fn)
 m.tallo(r.path,w,c,W,lados)
 return r
}
function hoja(b,o,a,g,h,C,i,clave){
 const {k,m,estres,e:{perfil:P}}=b
 const L=g*P[4]*.001,W=g*P[5]*.001
 const D=polar(a),Z=polar(a+PI/2)
 const tall=k===65?.27:k===68||k===66?.046:k===64?.087:.145
 const R=W*(k===66?.071:.056),f=add(o,D,L*tall*cos(h),y,L*tall*sin(h))
 const vein=k===72?0xd6bc61:mix(C,0xc2c365,k===71?.47:.31)
 m.peciolo([o,f],R,k===64||k===65?0x95503a:vein,R*.72,5)
 const dientes=k===66?9:k===67?6:k===65?13:k===64?8:0
 const N=m.lod===2?5:m.lod?8:dientes?dientes*2:12
 const M=m.lod||k===66||k===65?1:2
 const aplan=k===68?.45:k===66?.72:k===69?.56:.63
 const p=(u,z)=>{
  const edge=abs(z),t=max(0,sin(PI*u)),d=dientes?.116*cos(u*tau*dientes)*edge**4:0
  let w=t**aplan
  if(k===64)w*=.64+.68*u
  if(k===65||k===66)w*=(1.32-u*.67)*(1-.46*s(u,.73,.99))
  if(k===71||k===72)w*=.79+.48*u
  const H=h-u*(.27+estres*.59+.1*sin(i))
  const lift=W*t*((k===68?-.23:.17)*z*z+.082*z*sin(a+3*u)+
    (k===69?.080*sin(16*u)*edge:k===68?.061*sin(40*u+4*z)*edge:0))
  return add(f,D,L*cos(H)*u+W*t*d,y,L*sin(H)*u+lift,Z,z*W*w*(1-d))
 }
 m.banda(N,2*M+1,(u,_,j)=>m.punto(p(u,j/M-1),j===M?vein:C,.76+.22*u+.04*cos(a+j)),false)
 if(!m.limbo(clave,'plana',min(1,g))&&!m.lod){
  const A=rama(m,(k===65||k===66)?Math.ceil(N/3):N,u=>p(u,0),R*.55,vein,R*.08,4)
  if(k===71||k===72||!(i%5)){
   const n=k===72?7:4
   for(let j=0;j<n;j++)for(const z of [-1,1]){
    const u=(j+.5)*.76/n
    const seg=tira(3,x=>p(u+.17*x,z*.91*x))
    seg[0]=A(u)
    m.tallo(seg,R*.23,vein,R*.04,3)
   }
  }
  if(k===68)for(let j=0;j<4;j++){
   const q=p((3+5*(j>>1))/N,j%2?.5:-.5)
   m.huevo(q,R*.84,R*.63,R*.84,mix(C,0x898c52,.27),4)
  }
 }
}
function follaje(b,p,a,g,h,i){
 const {k,m,r,variante,t,e:{perfil:P}}=b
 if(g<.002)return
 const inicioHoja=m.pos.length/3,clave='h'+i+'.'+Math.round(a*1e5)
 const brote=k===64||k===71?0xb66a39:0xb2ca61
 const C=mix(mix(P[7],k===66?0x49787b:0x839037,variante*.23+.16*r(i)),brote,.57*max(0,1-g))
 const d=polar(a)
 if(k===64){
  // Hoja imparipinnada con folíolo terminal y dientes a ambos lados.
  const L=.136*g,A=rama(m,8,u=>add(p,d,L*u*cos(h),y,L*u*(sin(h)-.26*u)),.0016*g,0x99573b,.00059*g)
  for(let j=0;j<3;j++)for(let z of [-1,1])
   hoja(b,A(.22+j*.259),a+z*(1.35-.15*j),g*(.88+.084*j),h*.66,C,i+j,`${clave}.${j}.${z}`)
  hoja(b,A(1),a,g*1.18,h-.28,C,i,clave)
 }else if(k===73){
  // Espino: espinas estipulares, raquis, pinnas opuestas y folíolos pareados.
  for(const z of [-1,1])m.tallo([p,add(p,polar(a+z*.95),.024*g,y,.010*g)],.00155*g,0xc8ad77,.00003*g,5)
  const L=P[4]*g*.001*(1-.97*s(t,7.48,8))
  h-=b.estres*.53
  const X=rama(m,6,u=>add(p,d,L*u*cos(h),y,L*u*(sin(h)-u*.15)),L*.017,0x95a14d,L*.004,4)
  const Y=m.lod===2?2:3,B=[12,7,4][m.lod]
  for(let j=0;j<Y;j++)for(const z of [-1,1]){
   const q=X(.28+.72*j/(Y-1)),u=a+z*(1.24-j*.23),D=polar(u),Z=polar(u+PI/2)
   const pinna=rama(m,5,x=>add(q,D,.64*L*x,y,L*x*(.15-.24*x)),L*.010,C,L*.004,3)
   for(let f=0;f<B;f++)for(const side of [-1,1]){
    const w=pinna((f+1)/B)
    m.banda(m.lod?2:3,2,(x,_,z0)=>m.punto(add(w,Z,L*.121*x*side,D,L*(.077*x+(z0-.5)*.573/B*sin(x*PI)**.41),y,L*.043*x),C,.79+x*.22),false)
    m.limbo(`${clave}.${j}.${z}.${f}.${side}`,'plana',min(1,g))
   }
  }
 }else hoja(b,p,a,g,h,C,i,clave)
 m.foliar(inicioHoja,clave)
}
// Corola de pétalos superpuestos. El borde se repliega hacia dentro al envejecer.
function corola(M,o,a,r,n,col,abre,edad=0,grande=false){
 if(r<.00001)return
 const rad=grande?1.08:.85
 for(let i=0;i<n;i++){
  const az=a+tau*i/n,d=polar(az),z=polar(az+PI/2)
  const N=grande?[15,9,5][M.lod]:M.lod?3:5,K=grande&&!M.lod?4:1
  M.petalo(N,K*2+1,(u,_,j)=>{
   const q=j/K-1,an=1.42-abre*(rad+.42*u)+edad*.47*sin(PI*u)
   const w=r*max(0,sin(u*PI))**.47*(.46+.92*u)*(grande?.55:1.88/n)
   const g=add(o,d,r*u*cos(an),z,q*w,y,r*u*sin(an)+w*(q*q*.17+.11*q+.047*sin(13*u+q*7)))
   M.punto(g,mix(col,grande?0xffcbcd:0xffd789,.34*(1-u)+.04*cos(q*19)),.82+.18*u)
  },false)
 }
 M.disco(o,.24*r,.22*r,.24*r,0xe7b633,6)
 const N=grande?[32,17,8][M.lod]:M.lod?0:5
 for(let j=0;j<N;j++){
  const ang=j*oro+a,pt=add(o,polar(ang),r*abre*(grande?.32:.18),y,r*(.39+.099*cos(j*5)))
  M.filamento([o,pt],r*.014,grande?0xd84b7b:0xffdd81,r*.009,3)
  M.antera(pt,r*.038,r*.056,r*.033,0xffbd36,5)
 }
}
function estrella(M,p,a,L,c,abre){
 M.disco(p,.32*L,.31*L,.32*L,c,8)
 for(let j=0;j<5;j++){
  const d=polar(a+j*tau/5),z=polar(a+j*tau/5+PI/2)
  for(let l of [-1,1]){
   const f=(u,q)=>add(p,d,L*u,z,l*L*(.25*sin(PI*u)**.58*sin(q*PI)+abre*.12*sin(PI*u)*q),y,L*(.55*u+.26*(q-.5)*sin(u*PI)-.23*sin(u*PI)))
   M.petalo(M.lod?5:10,M.lod?3:6,(u,_,i)=>M.punto(f(u,i/(M.lod?2:5)),c,.71+u*.29),false)
   if(!M.lod)M.tallo(tira(10,u=>f(u,1)),L*.019,mix(c,0xffcf8d,.26),L*.008,3)
  }
  if(abre>.24)M.antera(add(p,d,.51*L,y,.15*L),.08*L*abre,.17*L,.07*L*abre,0x483020,5)
 }
}
function cupula(M,p,a,L,c,abre){
 for(let j=0;j<4;j++){
  const az=a+PI*j/2
  M.banda(7,5,(u,_,i)=>{
   const angle=az+(i-2)*.38*(1-u**4)
   const dist=L*(.68*sin(PI*u/1.6)+.27*abre*u)
   M.punto(add(p,polar(angle),dist,y,-L*u),c,.88+.1*u)
  },false)
 }
 for(let j=-1;j<=1;j++){
  const q=add(p,polar(a),L*j*.36,y,-.85*L),n=j?3:2
  M.huevo(q,L*.19,L*.59,L*.19,0x815133,7)
  for(let l=0;l<n;l++){
   const d=polar(a+tau*l/n)
   M.banda(5,2,(u,_,i)=>M.punto(add(q,d,L*i*.29*sin(u*PI)**.46,y,L*u-L*.5),0xe9b971),false)
  }
 }
}
function vaina(M,q,a,L,c){
 const Z=polar(a+PI/2),d=polar(a)
 M.banda(M.lod?10:22,M.lod?6:12,(u,theta)=>{
  const w=L*sin(PI*u)**.32*(1+.044*sin(11*PI*u))
  M.punto(add(q,y,-L*u,Z,.172*w*sin(theta),d,L*.22*sin(u*PI)+.125*w*cos(theta)),c,.88+.12*cos(theta*2))
 })
}
function pompon(M,p,L,az){
 M.disco(p,.77*L,.77*L,.77*L,0xf4ad18,9)
 const N=[40,21,8][M.lod]
 for(let j=0;j<N;j++){
  const h=(j+.5)*2/N-1,d=polar(j*oro+az).multiplyScalar(Math.sqrt(1-h*h)).addScaledVector(y,h)
  const q=add(p,d,L)
  M.filamento([add(p,d,L*.57),q],.052*L,0xffd427,L*.013,3)
  if(!M.lod)M.antera(q,.065*L,.055*L,.065*L,0xffeb8e,4)
 }
}
function racimo(b,p,a,i){
 const {t,k,m,parte,r,e:{perfil:P},color}=b
 const fase=t-.18*r('f'+i),u=s(fase,4.43,5.49)
 if(u<.0001)return
 const cae=s(fase,5.99,6.8),primer=i===0,esp=k===73,aguja=k===64||k===70
 const N=k===64?5:k===65?7:k===70?9:k===66||k===67||esp||k===71?1:k===69?3:5
 const L=u*(k===64?.13:k===70?.16:esp?.038:N===1?.024:.056),D=polar(a)
 const W=u*(k===70?.0043:esp?.0013:.0017)
 const X=k===65&&primer?parte:m
 const Y=rama(X,9,z=>add(p,D,L*z*(.86-.21*cae),y,L*z*((k===70?-.38:.91)-.24*z-(k===67?.15:k===66||k===70?.68:1.35)*cae*z)),W,0x7c8341,W*.31)
 if(X===parte)b.ancla=Y(.16)
 const fl=u*(1-s(fase,6.02,6.53)),abre=s(fase,5.14,5.86)
 if(aguja&&fl>.0001){
  for(let j=0;j<22;j++){
   const d=polar(a+j*oro),q=Y(.14+j*.041)
   const q2=add(q,d,fl*.014,y,fl*.007)
   m.tallo([q,q2],fl*.0019,k===64?0xfff4d8:0xe48c64,.0011*fl,5)
   m.disco(q2,fl*.003,fl*.004,fl*.003,k===64?0xffedd5:0xb24b35,6)
  }
 }
 for(let j=0;j<N;j++){
  const ang=a+oro*j,U=Y(.995-.748*j/N)
  const red=primer&&j===0&&X===m,M=red?parte:X
  const A=add(U,polar(ang),u*(aguja?.019:.011),y,u*(.008-.021*cae))
  M.tallo([U,A],W*.65,0x7b803d,W*.46,5)
  if(red)b.ancla=U.clone().lerp(A,.47)
  const Lf=fl*(.31+.69*abre)
  if(!aguja&&Lf>.0001){
   if(esp)pompon(M,A,Lf*.0145,ang)
   else if(k===66){
    for(let h=0;h<3;h++){
     const q=add(A,polar(h*2.09),Lf*.004,y,-Lf*.006)
     M.tallo([A,q],.00053*Lf,0x999154)
     M.disco(q,Lf*.0025,Lf*.0038,Lf*.0026,0xb75431,6)
    }
   }else corola(M,A,ang,Lf*(k===67?.011:.0065),k===68?9:k===69||k===71?6:5,k===69||k===71||k===72?0xe3d769:0xfff6d7,abre)
  }
  const g=s(fase,5.94,6.79),R=.001*P[6]*g*(1-.14*r(i*19+j))
  if(R<.000001)continue
  const mad=s(fase,6.29,.065*j+6.79)
  let c=mix(0x8c9c42,color,mad)
  if(k===64)c=mix(mix(0x8c9c42,0xc9362d,mad),color,s(fase-.082*j,6.58,7.26))
  if(k===66)cupula(M,A,ang,R,c,s(fase,6.54,7.61))
  else if(k===67)estrella(M,A,ang,R,c,s(fase,6.64,7.54))
  else if(k===73)vaina(M,A,ang,R*5,c)
  else{
   const H=R*(k===71||k===69?1.38:k===68||k===70?1.22:1)
   M.huevo(add(A,y,-H*.98),R,H,R,c,primer&&j===0?22:9,(w,u,a)=>{
    if(k===71)return mix(c,0x5f4524,.19+.18*sin(41*u+cos(a*7))*sin(a*13))
    if(k===70)w.x*=1-.16*w.y
    return mix(c,0xffdb99,.07*(1-u))
   })
   M.huevo(A,R*.29,R*.15,R*.29,0x6a5a34,6)
  }
 }
}
function arbol(b){
 const {m,k,t,e:{perfil:P},r,variante:V}=b
 const [H,R,N,T,,,,,c]=P
 const g=s(t,.6,4.79),esp=k===73,arb=k===65,plano=k===66
 const h=H*.001*(.23+.77*s(b.poda?.cortes.a?.edad??t,.6,4.79))*(V?.95:1),rad=.001*R*(.26+.74*g)*(V?1.12:1)*(b.poda?.ancho||1)
 const D=.0031+.0117*g
 const X=eje(17,x=>v(D*(sin(5*x)+.4*sin(13*x))*(plano?.21:1),h*x,D*sin(8*x)*.52))
 const tope=guiar(b,'a',X.path,.78,D)
 m.tallo(hasta(X.path,tope),D,c,D*(1-.86*tope),10)
 m.huevo(v(),D*1.21,D*.81,D*1.21,c,12)
 if(tope===1)m.huevo(X(1),D*.19,D*.33,D*.19,mix(c,0x8a9435,.48),7)
 for(let j=0;j<(k===64||esp?3:6);j++){
  if(.49+j*(k===64||esp?.25:.1)>tope)continue
  const o=X(.49+j*(k===64||esp?.25:.1))
  follaje(b,o,oro*j,.52+.12*g,.56,j)
  if(arb||k===68)follaje(b,o,oro*j+PI,.51+.12*g,.62,j+7)
 }
 const ap=arb?.09:esp?.26:plano?.27:.33
 const zt=s(t,6,7)
 for(let i=0;i<N;i++){
  const z=i/(N-1),a=1.34+i*oro+.21*(r(i)-.5)
  const d=polar(a),side=polar(a+PI/2)
  const u=i<2?.13+.87*g:s(t,.7+1.75*z,2.71+2.05*z)
  if(u<.001)continue
  if(ap+(.93-ap)*z>tope)continue
  const o=X(ap+(.93-ap)*z)
  const w=rad*u*(.83+.31*r('r'+i))*(plano?1-.69*z:esp?.98-.21*z:.66+.43*sin(z*PI)-.32*z)
  const dh=h*u*(plano?.059:arb?.57-.37*z:esp?.44-.29*z:.37-.23*z)
  const L=eje(12,x=>add(o,d,w*(x+.078*sin(PI*x)),side,w*.061*sin(6*x),y,dh*x+w*(.095*sin(PI*x)-zt*.055*x*x)))
  const fin=guiar(b,'r'+i,L.path,a,D*.49*u)
  if(!fin)continue
  m.tallo(hasta(L.path,fin),D*.49*u,mix(c,0x638442,.19),D*.094*u)
  for(let j=0;j<T;j++){
   const f=.23+.755*j/(T-1),p=L(f),q=i*19+j
   if(f>fin)continue
   const sz=u*s(u,.0,f*.83)*(.78+.37*r(q))*(k===64?1.19:plano?1.28:1)
   const az=a+(j%2?1:-1)*(1.38-.44*f)
   follaje(b,p,az,sz,plano?.13:.23+.37*r('h'+q),q)
   if(k===68||arb||k===71)follaje(b,p,az+PI,sz*.95,.3+.23*r(q),q+87)
  }
  if(k!==64&&(!esp||i%2===0))for(const z0 of [-1,1]){
   const l=u*s(t,2.3+i*.054,4.62)
   if(l<.001)continue
   if((z0===1?.43:.69)>fin)continue
   const phi=a+z0*.98,q=L(z0===1?.43:.69)
   const B=rama(m,5,x=>add(q,polar(phi),w*(plano?.68:.49)*l*x,y,dh*l*x*(plano?.35:.57)),D*.23*l,c,D*.067*l)
   for(let j=0;j<(esp?1:plano?5:3);j++){
    const p=B(esp?.82:plano?.18+.19*j:.38+.31*j)
    const aa=phi+(j%2?-1:1)*1.2
    follaje(b,p,aa,l*.89,.37,i*52+j)
    if(k===68||arb||k===71)follaje(b,p,aa+PI,l*.94,.42,i*52+j+19)
   }
  }
  if(fin>=.88)racimo(b,L(.88),a,i)
  if(esp&&fin>=.65)racimo(b,L(.65),a+.71,i+91)
 }
}
function palma(b){
 const {m,e:{perfil:P},t,estres,r,variante}=b
 const g=s(t,.88,5.14),H=.023+.001*P[0]*g,R=.012+.052*g
 const c=mix(P[7],0x6e973b,variante*.33)
 m.banda(46,m.lod?10:21,(u,a)=>{
  const w=R*(1+.14*cos(PI*u)-.13*s(u,.74,.98)+.021*cos(46*PI*u))
  m.punto(add(v(),y,u*H,polar(a),w),mix(P[8],0xc0b199,.28+.23*cos(tau*23*u)))
 })
 m.huevo(v(),R*1.14,R*.28,R*1.14,0x866c4d,18)
 m.huevo(v(0,H,0),R*.83,R*.71,R*.83,0x65582d,14)
 for(let j=0;j<P[2];j++){
  const rad=j*oro,V=polar(rad),Z=polar(rad+PI/2),z=j/(P[2]-1)
  const u=j<4?.78+.22*g:s(t,.68+z*2.31,2.48+z*2.41)
  if(u<.001)continue
  const L=(.164+.001*P[1]*g)*u*(1-.31*z*z)*(.87+.19*r(j))
  const o=v(0,H-R*.47*(1-z),0)
  const inicioHoja=m.pos.length/3
  const A=rama(m,16,x=>{
   const a=.62+.9*z+.63*(1-g)-x*(.92-.6*z+.19*estres)
   return add(o,V,L*x*cos(a),y,L*x*sin(a))
  },L*.021,0x8c8740,L*.0019)
  // La fronda juvenil se abre en pinnas a ambos lados del mismo eje.
  const N=[17,12,8][m.lod]
  for(let f=0;f<N;f++)for(let sg of [-1,1]){
   const k=.18+.79*f/(N-1),p=A(k)
   const size=L*(.09+.17*sin(k*PI))*(.42+.58*g)
   const U=polar(rad+sg*(.85+.59*g-.41*k))
   m.petalo(m.lod?4:7,3,(x,_,q)=>{
    const w=(q-1)*L*(.28+.75*(1-g))/N*sin(PI*x)**.56
    const lift=size*x*(.68+.35*z-x*(1.05+.19*estres))
    m.punto(add(p,U,size*x,V,w,Z,-sg*w*.47,y,lift+abs(w)*.43),c,.78+.16*x+.04*q)
   },false)
   m.limbo(`f${j}.${f}.${sg}`,'plana',g)
  }
  m.foliar(inicioHoja,'f'+j)
 }
 for(let j=0;j<4;j++)racimo(b,v(0,H*.98,0),1.2+j*PI/2,j)
}
function roseta(b){
 const {k,m,t,e:{perfil:P},r,color,estres,variante}=b
 const pu=k===75,g=s(t,1.05,4.48),R=pu?.009+.014*g:.006+.008*g
 const stem=rama(m,6,x=>v(0,x*R*(.74+1.45*g),0),R,0x6e6c36,R*.75)
 m.huevo(stem(1),R*.78,R*.75,R*.78,0x71904e,12)
 m.huevo(v(),R,R*.6,R,0x7c743a,12)
 for(let i=0;i<(pu?24:15);i++){
  const n=pu?24:15,a=i*oro,h=i/n
  const f=i<6?.81+.19*g:s(t,.58+h*1.8,2.2+h*2.3)
  if(f<.001)continue
  const L=P[4]*.001*f*((pu?.38:.51)+(pu?.62:.49)*g)*(.88+.23*r(i))
  const W=P[5]*.001*f*(.57+.43*g)
  const q=stem(.14+.83*h),d=polar(a),Z=polar(a+PI/2)
  const C=mix(P[7],0xb7c393,.05+.21*h+.09*variante)
  const shape=(x,z)=>{
   const A=.44+.91*h+.15*(1-g)-x*(.433+.021*estres-.11*h)-.19*estres*h
   const w=W*(pu?(1-x)**.69*(.28+1.15*s(x,0,.09)):max(0,sin(PI*x))**.53*(.37+x*1.01))
   return add(q,d,L*x*cos(A),Z,z*w,y,L*x*sin(A)+w*(pu?.44*abs(z):.19*z*z))
  }
  const N=m.lod?10:22,M=m.lod?1:2
  const inicioHoja=m.pos.length/3
  m.banda(N,M*2+1,(x,_,j)=>m.punto(shape(x,j/M-1),C,.72+x*.18+.054*j),false)
  m.limbo('h'+i,'plana',f)
  if(pu&&m.lod<2)for(let j=2;j<N-1;j+=2)for(let side of [-1,1]){
   const p=shape(j/N,side)
   m.tallo([p,add(p,Z,side*W*.24,y,W*.125),add(p,Z,side*W*.27,d,-.34*W,y,W*.2)],W*.082,0xa18347,.00001,3)
  }
  m.foliar(inicioHoja,'h'+i)
 }
 const f=s(t,3.55,5.72)
 if(f<.001)return
 const H=f*P[0]*.001
 if(pu){
  const ejeFlor=rama(m,18,x=>v(.014*f*sin(x*3),x*H,0),.017*f,0x919347,.006*f,10)
  for(let j=0;j<18;j++){
   const a=1.28+j*oro,w=j/18,dir=polar(a)
   const o=ejeFlor(.59+.387*w),M=j?m:b.parte
   const L=f*.125*(1-.46*w),u=s(t,4.45+w*.76,5.57+w*.39)
   if(!u)continue
   const B=rama(M,8,x=>add(o,dir,x*L*u,y,L*u*x*(.68+.51*w)),.0051*f*u,0x8b8e35,.0012*f*u)
   if(!j)b.ancla=B(.17)
   for(let z=0;z<7;z++){
    const base=B(.15+.089*z),ang=a+.88*(z%2?1:-1)
    const abre=s(t,5+w,5.85+w*.58)
    const seca=s(t,6.96+w*.46,7.84+w*.16)
    const D=polar(ang),Z=polar(ang+PI/2),size=.046*u*(.5+.5*abre)*(1-.51*seca)
    const cone=add(base,D,size*.63,y,size*.78)
    const C=mix(mix(0x818f37,color,abre),0x8a6d3f,seca)
    M.tubo(m.lod?4:8,m.lod?6:12,(x,az)=>{
     const radius=size*(.112+.24*x*abre)*(.98+.13*cos(az*3))
     M.punto(add(base.clone().lerp(cone,x),Z,radius*cos(az),y,radius*sin(az)*.63,D,-radius*sin(az)*.78),C,.67+.33*x)
    })
    if(m.lod===0)for(let i=-1;i<=1;i++)M.tallo([base,add(cone,Z,size*.124*i,D,size*.12,y,.13*size)],.026*size,0xdd8a25,.017*size,3)
   }
  }
 }else{
  for(let j=0;j<5;j++){
   const a=1.31+j*oro,d=polar(a),z=H*(.81+.21*r(j)),q=stem(.73)
   const E=rama(m,13,x=>add(q,d,H*(.11+.27*r(8+j))*x,y,z*x),.0036*f,0x9f4b4c,.0014*f)
   for(let i=0;i<3;i++){
    const p=E(1-i*.118),M=i===0&&j===0?b.parte:m
    const time=t-.27*i-.12*r(j),abre=s(time,5.06,5.97),seca=s(time,6.82,7.48)
    const L=.041*f*(.38+.62*abre)*(1-.89*seca)
    const tip=add(p,polar(a+i*oro),.045*f,y,.043*f)
    M.tallo([p,tip],.00144*f,0x944646)
    if(M===b.parte)b.ancla=p.clone().lerp(tip,.57)
    M.huevo(tip,.008*f,.009*f,.008*f,mix(0x657444,0xa27550,seca),9)
    corola(M,tip,a,L,5,mix(color,0x986047,seca),abre,seca,true)
   }
  }
 }
}
export function modelar(b){
 b.k=+b.e.clave.slice(1)
 if(b.k===70)palma(b)
 else if(b.k>=74)roseta(b)
 else arbol(b)
}
