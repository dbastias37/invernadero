import {v,y,polar as D,offset as at,curva as S,tinta as mix,sin,cos,PI,tau,min,max,abs} from './malla.js'
import {oro,tira,eje,flor,lamina} from './organos.js'

// Todos los tamaños de la geometría están en metros. Los tallos secundarios
// interpolan el segmento representado, incluso en el nivel de detalle lejano.
const perfil=u=>max(0,sin(PI*u))
function tallo(m,o,delta,R,c,end=.74){
 const line=eje(1,u=>at(o,delta,u))
 m.tallo(line.path,R,c,R*end,8)
 return line
}
function corte(b,e,d=.18){
 b.ancla=e(d)
 return b.parte
}
function piedras(b){
 const {m,t,n,color:C,variante:V,r,estres}=b,lod=m.lod
 const par=S(t,.15,4.83),muda=S(t,1.37,4.3),pasa=S(t,7,8)
 const H=[.025,.027,.032,.028,.045,.031][n-55]*(1-.12*estres)
 const W=[.016,.015,.022,.013,.035,.031][n-55]*(1-.09*estres)
 const con=n===58,granito=n===59,A=-.36+V*.21
 function lobulos(a,esc,antiguo=false){
  if(esc<.0001)return
  const sec=antiguo?muda*(granito?.24:1):0,h=H*esc*(1-.63*sec),w=W*esc*(1+.39*sec)
  const c=mix(C,0xb79866,sec*.94+.14*estres)
  const N=[33,19,12][lod],K=[42,24,14][lod]
  for(let lado of [0,1]){
   const d=D(a+lado*PI),z=D(a+lado*PI+PI/2)
   const inicioHoja=m.pos.length/3
   m.banda(N,K,(u,f,j,k)=>{
    const x=cos(f),q=sin(f),tapa=S(u,.65,.76),ang=PI*u/2
    const rad=(granito||con)?perfil(u)**(con?.47:.63):sin(ang)**.28*(1-S(u,.62,1))
    const comp=granito?.88:con?.63:.17
    const dx=rad*(x<0?comp*x:x)
    const margen=(granito?.53:con?.24:.19)*sin(ang)+sec*.52*u
    let X=(granito||con?margen:(.092+.095*S(u,.18,.58))*sin(ang)**.28+sec*.52*u)+dx*(granito?.57:con?.63:.82),Z=q*rad*(granito?.65:con?.52:.86)
    let Y=granito?u:con?u-.026*dx:sin(min(u/.76,1)*PI/2)*.965+.035*tapa
    if(con)X+=.24*u*u
    if(granito)X+=.21*u*u
    X*=.96+.025*cos(4*f+u)*rad
    const p=at(v(),d,w*X,y,h*Y,z,w*Z)
    const arco=cos(24*X+2*sin(13*Z+lado))+.74*sin(21*Z+2*cos(14*X+lado))
    const mancha=cos(22*Z+lado)*sin(19*X+1.2*cos(18*Z))+sin(42*Z-13*X)*.38
    let tin=c
    if(granito)tin=mix(c,0x2e3131,S(r(lado*6000+j+k*K),.91,.96)*.98)
    else if(con)tin=mix(c,0xdb6e4d,.63*S(u,.87,.99))
    else{
     const ventana=S(u,.64,.751)*(1-S(abs(Z),.73,.9))
     let matiz=n===55?mix(0x434229,0xaaa062,S(mancha,-.28,.39)):n===56?mix(0x627b7e,0xf4eedd,S(abs(arco),.42,.78)):mix(0x5a3026,0xe2ae68,S(mancha,-.32,.12))
     tin=mix(c,matiz,ventana*(1-.89*sec))
    }
    m.punto(p,tin,.65+.39*u+.03*cos(f*9))
   })
   m.limbo((antiguo?'a':'h')+lado,'carnosa')
   m.foliar(inicioHoja,(antiguo?'a':'h')+lado)
  }
 }
 if(n===60){
  const scale=.42+.58*par
  for(let i=0;i<5;i++){
   const e=scale*(i<2?1:S(t,.72*i,.72*i+1.72))*(1-.11*i)
   if(e<.001)continue
   for(let s of [0,1]){
    const a=A+s*PI+i*PI*.5,d=D(a),z=D(a+PI/2),L=.043*e,W=.0135*e
    const el=.27+.213*i-estres*.14,N=[24,16,10][lod]
    const punto=(u,f)=>{
     const ancho=perfil(u)**.8*(.86+.51*u)
     const alto=ancho*(.15+.46*abs(cos(f))+.57*min(0,sin(f)))
     return at(v(),d,L*u*cos(el),z,W*ancho*cos(f),y,L*(u*sin(el)+.14*u*u)+W*alto)
    }
    const inicioHoja=m.pos.length/3
    m.banda(N,[16,12,8][lod],(u,f,j,k)=>{
     m.punto(punto(u,f),mix(C,0xecf1c3,S(r(i*1000+j+k*27),.83,1)*.78),.64+.35*u+.15*sin(f))
    })
    m.limbo('h'+i+'.'+s,'carnosa')
    for(let side of [-1,1])for(let j=0;j<7;j++){
     const u=Math.round(N*(.25+.097*j))/N,q=punto(u,side<0?PI:0)
     const l=W*(.22+.24*perfil(u)),p=at(q,z,l*.28*side,y,l*.65,d,-l*.23)
     m.tallo([q,p],l*.22,0xc6da83,l*.081,5)
     m.tallo([p,at(p,z,-l*.09*side,y,l*.43,d,-l*.31)],l*.083,0xfff8cd,l*.013,4)
    }
    m.foliar(inicioHoja,'h'+i+'.'+s)
   }
  }
  m.huevo(v(),.006*scale,.008*scale,.006*scale,0x85a659,12)
 }else{
  lobulos(A+PI/2,(.52+.16*S(t,0,1.68))*(granito?1.12:1-S(t,2.19,4.86)),true)
  lobulos(A,S(t,.93,4.85))
 }
 const f=S(t,4.63,5.91)
 if(!f)return
 const elev=(n===60?.039:H*1.12)*f
 const fin=v(0,elev,0),largo=W*(n===59?.78:n===60?.82:.89)*f
 const pie=tallo(m,v(),v(0,.75*elev,0),largo*.095,0x8e9c61)
 const P=corte(b,tallo(b.parte,pie(1),v(0,.25*elev,0),largo*.08,0x99954d),.62)
 const color=n===55&&V||n===56?0xfffdf2:n===59?0xff8734:con&&V?0xffbed3:0xffcf17
 const abierto=S(t,5.15,6.26)*(1-.91*pasa)
 const petalos=[52,35,26][lod]
 for(let i=0;i<petalos;i++){
  let a=i*oro,angulo=1.45-(.82+.39*i/petalos)*abierto
  const w=largo*(.63+.45*i/petalos)*(.93+.15*r(i))
  lamina(b,P,fin,a,w,largo*.094,angulo,-.36*abierto,mix(color,pasa>.3?0x9c6c42:0xfff6b2,pasa*.75+.28*r(i+117)),'petalo')
 }
 P.disco(fin,largo*.22,largo*.17,largo*.22,0xd87f1e,12)
 for(let j=0;j<[44,23,9][lod];j++){
  const p=at(fin,D(j*oro),largo*.205*r(j),y,largo*(.18+.11*r(j+51)))
  P.filamento([fin,p],largo*.016,0xffdb59,largo*.009,3)
  P.antera(p,largo*.028,largo*.045,largo*.028,0xffc629,5)
 }
}

// Sección en canal. Los márgenes, nervaduras y glándulas reutilizan vértices
// concretos de la malla. La punta continúa en el zarcillo o en la bisagra.
function cinta(m,p,a,L,W,E,B,color,tipo,mini=false,id=a){
 const d=D(a),z=D(a+PI/2),K=mini?8:[16,12,8][m.lod]
 const N=mini?9:tipo===95?[38,24,12][m.lod]:[22,14,9][m.lod]
 const punto=(u,f)=>{
  const k=cos(f),s=sin(f),e=E+B*u
  let ancho=perfil(u)**.42
  if(tipo===96)ancho=perfil(u)**.32*(1-u)**.86
  if(tipo===95||tipo===94)ancho=perfil(u)**.28*(1-.13*u)*(1-u**(tipo===94?5:14))**.32
  if(tipo===97)ancho=perfil(u)**.75*(.56+.95*u)+.07
  if(tipo===98)ancho=perfil(u)**.31*(.56+.67*u)+.04
  if(tipo===100)ancho=perfil(u)**.77*(.52+.91*u)
  if(tipo===0)ancho=perfil(u)**.65*(1.23-.55*u)
  const h=W*ancho*(k*k*(tipo===95?.51:tipo===94||tipo===96?.37:.19)+s*(tipo===98?.18:.065))
  const dx=abs(B)<.001?u*cos(E):(sin(e)-sin(E))/B
  const dy=abs(B)<.001?u*sin(E):(cos(E)-cos(e))/B
  return at(p,d,L*dx-h*sin(e),z,W*ancho*k,y,L*dy+h*cos(e))
 }
 m.banda(N,K,(u,f)=>{
  const k=cos(f),p=punto(u,f)
  let c=color
  if(tipo===95)c=mix(c,0xe4e9e2,.68*S(cos(56*u+sin(22*u+k)+.73*k),-.25,.48))
  if(tipo===94||tipo===100)c=mix(c,0xc9da65,.22*S(abs(k),.19,.01))
  if(tipo===96)c=mix(c,0xe3e8df,.35*perfil(u))
  if(tipo===0)c=mix(c,0xffe3bf,.24*abs(k)**5)
  m.punto(p,c,.72+.25*u+.06*sin(f)+.09*cos(9*k))
 })
 if(tipo)m.limbo(id,'carnosa')
 const lado=(i,s)=>punto(i/N,s<0?PI:0)
 if(tipo===95&&!mini&&m.lod===0)for(let i=6;i<N;i+=2)for(let s of [-1,1]){
  const q=lado(i,s)
  m.tallo([q,at(q,z,s*W*.068,y,W*.042)],W*.017,0x825142,W*.002,4)
 }
 const vena=eje(N,u=>punto(u,PI/2))
 if(!mini&&tipo!==96)m.tallo(vena.path,W*.033,mix(color,0xd8e785,.43),W*.008,5)
 return {fin:vena(1),vena,lado,N}
}
function bromelia(b){
 const {n,m,parte,t,color:C,estres,r,variante:V}=b,air=n===96,silver=n===95
 const [L,W,H]=air?[.065,.005,.019]:silver?[.426,.038,.095]:[.293,.024,.064]
 const ciclo=S(t,.25,5.28),f=S(t,4.03,5.74),pasa=S(t,7,8)
 const bractea=air?V?0xbe1737:0xf54838:silver?V?0xef4d98:0xfb9abb:V?0xff6532:0xd51926
 function copa(M,o,esc,mini,hijo=-1){
  const pie=tallo(M,o,v(0,H*esc,0),W*.61*esc,0x97a968,.63)
  const total=mini?8:air?39:silver?16:22
  for(let i=0;i<total;i++){
   const k=i/total,u=mini?1:i<8?1:S(t,3.23*k-1.11,3.23*k+.94)
   if(u<.003)continue
   const a=oro*i+.41+.31*r(i),s=esc*u*(.84+.27*r(i+90))*(1-.36*k)
   const angle=(air?1.14:1.22)+.29*k-.21*estres,B=(air?-1.72:-1.94)*(1-.83*k)-.46*estres
   const tin=air?mix(C,bractea,mini?0:S(k,.16,.63)*f*(1-.72*pasa)):mix(C,0x97aa48,.14*r(i+722))
   const inicioHoja=M.pos.length/3
   cinta(M,pie(k),a,L*s,W*s,angle,B,tin,n,mini,`c${hijo}.${i}`)
   if(!mini)M.foliar(inicioHoja,'h'+i)
  }
  return pie
 }
 const pie=copa(m,v(),(air?.39:silver?.34:.31)+(air?.61:silver?.66:.69)*ciclo,false)
 if(air){
  for(let i=0;i<6;i++){
   const w=(.27+.73*ciclo)*(.016+.018*r(i)),a=i*oro+.29
   const linea=eje(10,u=>at(v(),D(a),w*u,y,-w*(.29*u+.11*sin(PI*u)),D(a+PI/2),.14*w*sin(8*u)))
   m.tallo(linea.path,w*.019,0x99734d,w*.005,5)
  }
 }
 if(!f)return
 const p=pie(1),alto=air?.009:silver?.244:.137
 const vara=tallo(m,p,v(0,alto*f,0),W*.28*f,mix(0x89aa59,bractea,.46),.7)
 if(!air){
  const count=silver?30:19
  for(let j=0;j<count;j++){
   const u=j/count,q=vara(.13+.87*u),s=f*(.93+.15*r(101+j))
   const tamanio=(silver?.085:.109)*(1-.49*u)*s
   const tono=mix(mix(C,bractea,S(u,.06,.47)),0xa16c44,.72*pasa)
   cinta(m,q,j*oro,tamanio,(silver?.023:.021)*s*(1-.48*u),silver?.87:.64,-.59,tono,0,true)
  }
 }
 const g=S(t,5.33,6.23)*(1-.93*pasa),N=air?3:silver?13:14
 if(g)for(let i=0;i<N;i++){
  const a=i*oro,k=i/N,o=vara(air?.73:.76+.24*k)
  const l=(air?.027:silver?.043:.032)*g*(.91+.22*r(i))
  const d=D(a),q=at(o,d,l*(air?.23:.92)*(1-k),y,l*(.47+.41*k))
  const c=air?0x6d3ca9:silver?0x4e54e1:0xfff9d1
  m.filamento([o,q],l*.10,c,l*.118,7)
  for(let j=0;j<3;j++)lamina(b,m,q,a+j*tau/3,l*.26,l*.096,.88,-.67,c,'petalo')
  const u=at(q,y,l*.36)
  m.filamento([q,u],l*.024,0xfff5de,l*.016,4);m.antera(u,l*.045,l*.081,l*.049,0xffba29,6)
 }
 for(let i=0;i<2;i++){
  const esc=S(t,5.66+i*.96,7.31+i*.55)*(.46-i*.12)
  if(!esc)continue
  const M=i?m:parte,d=D(i?2.62:.39),q=pie(.08),dist=esc*L*.49
  const ejeH=tallo(M,q,at(v(),d,dist,y,-H*.047*esc),W*.41*esc,0x8ba763)
  if(!i)corte(b,ejeH,.79)
  copa(M,ejeH(1),esc,true,i)
 }
}
function trampa(b,o,a,s,ang,i){
 const {m,variante:V,color:C,t}=b,d=D(a),z=D(a+PI/2)
 const ejeHoja=at(v(),d,cos(ang),y,sin(ang)),normal=at(v(),d,-sin(ang),y,cos(ang))
 const largo=.03*s,ancho=.011*s,activa=i===3?S(t,5.62,5.84)*(1-S(t,6.74,7.93)):0
 const spread=1.16-.96*activa-.23*sin(3*a),N=[28,18,12][m.lod]
 const bisagra=tallo(m,o,ejeHoja.clone().multiplyScalar(largo),.0008*s,0x89b43c,.4)
 for(let side of [-1,1]){
  const forma=m.piel?.forma
  const P=(u,k)=>{
   const w=ancho*perfil(u)**.69
   // Dejar fijos la bisagra (k=0) y el borde dentado (k=1).
   const relieve=forma?4*k*(1-k)*sin(PI*u)*(forma.copa+forma.rizo*sin(9*u+side*a)):0
   return at(bisagra(u),z,w*k*side*sin(spread),normal,w*(k*cos(spread)+.15*k*k-.08*k+relieve))
  }
  m.banda(N,7,(u,_,j)=>{
   const k=j/6
   m.punto(P(u,k),mix(V?0xbfd943:0xcf3544,C,S(k,.65,.99)+S(abs(u-.5),.34,.47)),.81+.18*k)
  },false)
  m.limbo('trampa'+i+'.'+side,'valva',s)
  m.tallo(tira(N,u=>P(u,1)),.00054*s,C,.00031*s,5)
  for(let j=1;j<N;j+=N===28?2:1){
   const u=(j+(side>0&&N===28?1:0))/N
   if(u>=1)continue
   const p=P(u,1),l=ancho*(.17+.46*perfil(u))
   m.tallo([p,at(p,z,side*l*(.32-.48*activa),normal,l*.51),at(p,z,side*l*(.58-activa),normal,l,d,(u-.5)*l)],l*.099,0xbacc4b,l*.011,4)
  }
  if(!m.lod)for(let j of [8,14,20]){
   const q=P(j/N,.5)
   m.tallo([q,at(q,normal,s*.002,z,-side*s*.0012)],s*.00011,0x642427,s*.000021,4)
  }
 }
}
function rocio(b,L,a,s){
 const {m,variante:V}=b
 const color=V?0xdbed90:0xc62742,d=D(a),z=D(a+PI/2)
 for(let i=Math.round(L.N*.42);i<L.N;i++)for(let side of [-1,1]){
  const k=i/L.N,base=L.lado(i,side),h=s*.004*(.75+.49*b.r(i))
  const q=at(base,z,h*side*.86,y,h*.57,d,h*(k-.52))
  m.tallo([base,at(base,z,h*side*.62,y,h*.16),q],h*.067,color,h*.039,3)
  m.huevo(q,h*.148,h*.164,h*.147,mix(color,0xfff0df,.46),5)
  if(!m.lod&&side===1){
   const a=L.vena(k),p=at(a,y,h*.39)
   m.tallo([a,p],h*.049,color,h*.03,3)
   m.huevo(p,h*.11,h*.12,h*.11,0xf4ddd9,5)
  }
 }
}
// El borde forma un anillo independiente del opérculo. Las nervaduras siguen
// las mismas secciones que la pared hueca y el zarcillo entra por el fondo.
function jarra(b,o,a,s,abre){
 const {m,n,variante:V}=b,nep=n===100,d=D(a),z=D(a+PI/2),H=s*(nep?.157:.127),W=s*(nep?.025:.029)
 const N=[21,15,9][m.lod],K=[28,16,12][m.lod]
 const color=nep?V?0xaf3940:0xc1bf4d:mix(b.color,0xabbb51,V?.15:.4),borde=nep?0x8d2631:V?0xa4503e:0x851734
 const ejeJ=eje(N,u=>at(o,d,H*(nep?.057*u:.97*sin(1.63*u)),y,H*(nep?u:u**1.74)))
 const punto=(u,f)=>{
  const w=W*(nep?.67+.41*sin(PI*u*1.66)+.47*u**5:.51+.61*perfil(u)+.23*u**5)*S(u,0,.18)**.44
  const inclin=nep?0:1.22*(1-u)
  return at(ejeJ(u),d,w*cos(f)*cos(inclin),z,w*sin(f),y,-w*cos(f)*sin(inclin)+.21*u**4*w*cos(f))
 }
 m.banda(N,K,(u,f)=>{
  let c=mix(color,borde,nep?S(cos(7*f+cos(35*u))*sin(33*u+sin(17*f)),.31,.53):.33*S(u,.3,.8))
  m.punto(punto(u,f),c,.68+.33*u)
 })
 m.limbo('jarra'+a,'carnosa',s)
 const anillo=tira(K,u=>punto(1,tau*u))
 m.tallo(anillo,W*.102,borde,W*.102,7)
 if(!m.lod)for(let j=0;j<K;j++){
  const q=anillo[j],d=D(a+j*tau/K)
  m.tallo([at(q,d,-.113*W),at(q,y,W*.097),at(q,d,W*.116)],W*.018,0xe2b351,W*.009,4)
 }
 for(let j=0;j<K;j+=nep?K/2:4){
  const f=j*tau/K
  const vena=eje(N,u=>punto(u,f))
  m.tallo(vena.path,W*.023,borde,W*.013,4)
  if(!nep&&m.lod<2)for(let k=4;k<=N-3;k+=3){
   for(let lado of [-1,1]){
    const q=punto((k+1)/N,f+lado*tau/K)
    const fin=punto((k+3)/N,f+lado*2*tau/K)
    m.tallo([vena(k/N),q,fin],W*.016,borde,W*.003,4)
   }
  }
 }
 const origen=punto(1,0),ang=nep?.14+1.69*abre:1.85
 m.banda(14,11,(u,_,j)=>{
  const k=j/5-1,h=perfil(u)**.57*k
  const p=at(origen,d,-W*2*u*cos(ang),y,W*(2*u*sin(ang)+h*h*(nep?.19:.33)*sin(12*u+k)),z,W*h*(nep?.81:1.13))
  m.punto(p,mix(color,borde,nep?.21:.64*S(cos(14*k+cos(9*u)),.08,.56)))
 },false)
 m.limbo('tapa'+a,'plana',abre)
}
function vara(b,o,s){
 if(s<.001)return
 const {m,parte:P,n,t,variante:V}=b
 const l=s*[.202,.194,.246,.169][n-97],q=at(o,y,l*.23),a=n===98?.38:1.36
 m.tallo([o,q],l*.014,0x698d39,l*.011)
 const ejeF=eje(19,k=>at(q,y,l*(.77*k-(n===99?.12*k**19:n===98?.17*k**6:0)),D(a),l*(.08*k+(n===98?.29:n===99?.12:0)*k**4)))
 P.tallo(ejeF.path,l*.011,0x849043,l*.006)
 corte(b,ejeF,.31)
 if(n===99){
  const p=ejeF(1)
  for(let i=0;i<5;i++){
   const j=i*tau/5
   lamina(b,P,p,j,l*.132,l*.05,.57,-1.34,0x93404c,'petalo')
   lamina(b,P,p,j+.63,l*.172,l*.053,-.33,-1.41,0x861a35,'petalo')
  }
  const q=at(p,y,-.089*l)
  P.tallo([p,q],.011*l,0xd2b041,.006*l)
  P.disco(q,l*.083,l*.023,l*.083,0xc6b351,13)
  return
 }
 const count=n===100?26:n===98?10:6
 for(let i=0;i<count;i++){
  const k=i/count,d=D(i*oro),u=n===97?.91+.09*k:.59+.41*k
  const p=ejeF(u),q=at(p,d,l*(n===97?.135:.071)*(1-.41*k),y,l*(n===97?.13:.053))
  P.tallo([p,q],l*.0041,0x7fa24f,l*.002,4)
  const abrir=S(t,4.98+k,5.89+k)*(1-S(t,6.39+k,7.44+k))
  const c=n===100?0xcead4a:n===98&&!V?0xe479b4:0xfff7eb
  const R=l*(n===100?.014:.036)
  P.huevo(q,R*.32,R*.49,R*.32,0x879433,7)
  flor({...b,m:P},q,i,R*abrir,c,n===100?4:5)
 }
}
function carnivora(b){
 const {n,m,t,r,color:C,estres}=b,nep=n===100,alto=nep?.237:.012
 const esc=.29+.71*S(t,0,5.4),count=nep?9:n===98?15:9
 const pie=tallo(m,v(),v(0,alto*esc,0),esc*.005,0x72952c,.74)
 m.huevo(v(),.007*esc,.006*esc,.007*esc,0xb9bb70,13)
 for(let i=0;i<count;i++){
  const k=i/count,g=i<5?1:S(t,4.7*k-1.3,4.7*k+.52)
  if(g<.001)continue
  const a=oro*i+.61,d=D(a),p=pie(k),s=esc*g*(.84+.27*r(i))
  const inicioHoja=m.pos.length/3
  if(n===99){jarra(b,p,a,s,1);m.foliar(inicioHoja,'h'+i);continue}
  const e=nep?.89:.35+1.11*k-estres*.22
  const curl=n===98&&i===3?S(t,4.45,6.44):0
  const bend=nep?-1.09:n===98?-.84+3.03*curl:-.39
  const L=cinta(m,p,a,(nep?.218:n===97?.059:.106)*s,(nep?.023:n===97?.006:.0038)*s,e,bend,C,n)
  if(n===97)trampa(b,L.fin,a,s,e+bend+.33,i)
  else if(n===98)rocio(b,L,a,s)
  else{
   const f=S(t,1.18+2.96*k,3.55+2.96*k)*(1-S(k,.75,.97))
   const hilo=eje(16,u=>at(L.fin,d,s*.095*sin(1.7*u),y,-s*(.045+.09*f)*u*u))
   m.tallo(hilo.path,.0014*s,0x7b934b,.001*s,5)
   if(f>.001)jarra(b,hilo(1),a+.41,.81*s*f,S(f,.67,1))
  }
  m.foliar(inicioHoja,'h'+i)
 }
 vara(b,pie(1),S(t,4.13,5.82))
}
export function modelar(b){
 b.n=Number(b.e.clave.slice(1))
 if(b.n<61)piedras(b)
 else if(b.n<97)bromelia(b)
 else carnivora(b)
}
