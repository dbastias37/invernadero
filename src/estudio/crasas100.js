// Rosetas, hojas carnosas y tallos de esqueje. Dimensiones de referencia en metros.
import {v,y,offset,polar,curva,tinta,cos,sin,PI,tau,max,min} from './malla.js'
import {hojasSedum} from './sedum.js'
import {oro,tira,eje} from './organos.js'

// Radio de roseta, ancho y grosor relativos, ápice, número de hojas, altura del eje.
const formas=[
 [.066,.165,.066,.99,29,.019],[.078,.205,.062,.85,21,.098],
 [.054,.163,.096,.54,47,.015],[.091,.232,.114,1.2,25,.02],
 [.049,.238,.103,.89,16,.094],[.046,.239,.21,.45,15,.051],
 [.052,.159,.064,.91,41,.012],[.022,.169,.083,.91,36,.008],
 [.09,.177,.026,.48,34,.316],[.055,.22,.046,.7,23,.149],
 [.063,.301,.034,.48,38,.015],[.047,.178,.065,.46,31,.013],
 [.052,.34,.109,.52],[.048,.43,.114,.5],[.017,.58,.175,1.03],
 [.005,.35,.21,1.01],[.108,.162,.06,.57],[.019,.392,.092,.55],
 [.021,.227,.21,.77],[.019,.21,.216,.41]
]
export function modelar(b){
 const {m,parte,t,e,r,estres:S=0,variante:V=0}=b,n=+e.clave.slice(1)
 const [R,W,H,P,N,h]=formas[n-2],C=V?e.otro:e.color,F=e.petalo
 const u=curva(t,1,5.4),mad=curva(t,4.5,6.5),seco=curva(t,7,8)
 const crece=(n<14?e.mm[0]*.0005/R:.39),esc=crece+(1-crece)*u
 const lod=m.lod
 // Una hoja es una malla cerrada de secciones convexas, con variación de volumen
 // por órgano y un nervio hundido en los limbos aplanados.
 function hoja(M,p,a,L,E,k,sec=0,mini=false){
  if(L<.00003)return p
  const d=polar(a),z=polar(a+PI*.5),A=E-.14*S-.52*sec
  const eje=offset(v(),d,cos(A),y,sin(A)),arriba=offset(v(),d,-sin(A),y,cos(A))
  const piel=M.piel?.perfil
  const fase=6.283*r('piel'+k+a)
  const curvaL=n===12?.5+.72*S+.27*V:n===18?.24:n===20?.08:.099
  const rec=mini||n===17||n===20
  let cols=(rec?[8,6,4]:[16,12,8])[lod],filas=(rec?[6,4,3]:[13,9,5])[lod]
  const color=tinta(tinta(C,0xf3c749,.099*r(a*7)),0x945432,.62*sec)
  const perfil=(q,f,pintar)=>{
   let s=sin(f),c=cos(f),bell=max(0,sin(q*PI))
   let w=bell**P,grosor=bell**(n===7||n===21?.41:.62)
   if([3,4,6,7,10,11,12,13,14,15,19,21].includes(n))w*=.55+.84*q
   if(n===16||n===17)w=curva(q,0,.13)*(1-q**1.6)*1.21
   if(n===5||n===2||n===8)w=bell**.68*(1.42-q*.84)
   if(n===18)w=bell**.53*(.98+.25*V-.23*q)
   if(n===7||n>=20)grosor=w
   const borde=Math.abs(c),z1=L*(W*c*w+(n===18?.31*q*(q-1.45):0)),y1=L*(H*grosor*(1-S*.25)*(s>0&&H<.15?.49*s:s)+curvaL*q*q+((n===12?.076:.022)*w*c*c))
   // El pelo y el limbo consultan el mismo perfil, incluso en la punta.
   const onda=piel?bell*(piel.curva*.00032+piel.onda*.0005*sin(13*q+fase)):0
   const margen=piel?1+.0006*piel.borde*bell*cos(21*q+fase):1
   const punto=offset(p,eje,L*q,arriba,y1+L*onda,z,z1*margen)
   if(!pintar)return punto
   let ink=color
   if(n===2)ink=tinta(ink,0x260f1f,curva(q,.31,.94)*.89)
   if(n===3)ink=tinta(ink,0x7c1a39,max(curva(borde,.89,.99),s>0?curva(.22+.22*V+.05*cos(q*13)-borde,.01,.18)*curva(q,.2,.4):0))
   if([4,5,8,9,11,14,15,16].includes(n)){
    let tip=curva(q,n===4?.935:n===8?.65:.83,1)
    if([11,15,16].includes(n)||V&&[5,14].includes(n))tip=max(tip,curva(borde,.911,.99)*curva(q,.21,.52))
    if(n===14&&!V)tip=0
    ink=tinta(ink,n===8||n===9?0x6e1c36:0xba3037,tip)
   }
   if(V&&(n===11||n===19))ink=tinta(ink,0xf4e9b0,curva(borde,.59,.83)*(n===11?.68:1))
   if(n===21)ink=tinta(ink,V?0xed7998:0xb4231f,curva(q,.53-.23*S,.998))
   if(n===7||n===6||n===20)ink=tinta(ink,0xffede9,.17*max(s,0)*q)
   M.punto(punto,ink,.68+.29*q+.115*s+.047*sin(k*6.2))
  }
  const inicioHoja=M.pos.length/3
  M.banda(filas,cols,(q,f)=>perfil(q,f,true))
  M.limbo(k+'.'+a,'carnosa')
  if((n===4||n===11)&&!mini&&lod<2)for(let j=0;j<(lod?7:n===4?26:15);j++){
   let f=n===11?(j%2)*PI:r(k*90+j)*PI,q=.26+r(k*49+j+63)*.7
   let p0=perfil(q,f),l=L*(n===4?.068:.019)
   const tip=offset(p0,z,l*cos(f),arriba,l*sin(f),eje,l*.68)
   M.tallo([p0,tip],l*.145,0xfff5db,l*.018,3)
  }
  M.foliar(inicioHoja,'r'+k+'.'+Math.round(a*1e5))
  return perfil(1,0)
 }
 function roseta(M,o,g,a,lateral=false){
  if(g<.0005)return o
  const v0=n===9?.31:n===12?.13+.48*S+.21*V:n===10?-.14:.01
  let count=(lateral?Math.round(N*.63):N)+(V&&[4,8,12,13].includes(n)?4:0)
  const eje=R*g*.21
  M.tallo([o,offset(o,y,eje)],R*g*.097,0x809151,R*g*.05)
  const extremos=[]
  for(let i=0;i<count;i++){
   let k=i/count,ap=1-curva(k,.43,1.1)*.85
   let L=g*R*ap*(.94+.08*r(i+17))*(1+V*.05*sin(i))
   let q=offset(o,y,k*eje),ang=a+i*oro
   let inclinacion=v0+k*(1.35-v0)+.046*sin(i)
   const elegida=!lateral&&[2,3,4,5,7,12].includes(n)&&i===1
   const mm=elegida?parte:M
   let p=hoja(mm,q,ang,L,inclinacion,i,lateral?0:(n===8||n===9||n===13?seco:0),lateral)
   if(elegida)b.ancla=q.clone().lerp(p,.55)
   if(n===9&&i>=8&&lod<2){
    for(let j of (V?[3,5,6,7,8]:[3,5,6,8])){
     const x=extremos[i-j]
     let mid=x.clone().lerp(p,.5);mid.y+=R*g*.044
     mm.tallo([x,mid,p],.000225*g,0xfffcf0,.000184*g,3)
    }
   }
   extremos.push(p)
  }
  return offset(o,y,eje)
 }
 // Cada flor prende de un pedicelo. La apertura se desfasa dentro de la misma vara.
 function flor(o,a,L,k,col=F){
  let q=curva(t,5.11+.53*k,5.86+.65*k)
  if(q<=0)return
  const B=curva(q,.21,1),campana=n<=5||n===7
  const color=tinta(col,0xb47d48,.68*curva(t,6.84+.21*k,7.86+.11*k))
  L*=q*(1-.51*seco)
  let np=n===8?12:n===9||n===10||n===11?9:n===12?21:5
  let eje=campana?offset(v(),polar(a),.53,y,-.85):y
  let horizontal=polar(a+PI/2),vert=eje.clone().cross(horizontal)
  const lim=campana?.95:.19
  const radio=campana?.26:.15
  const c=offset(o,eje,lim*L)
  if(campana)m.huevo(o,.32*L,.36*L,.32*L,n===7?0xc2bfbd:0x78a15c,8)
  m.disco(c,radio*L,radio*L,radio*L,0xf8c243,6)
  // En las rosetas abiertas, una corona doble de anteras rodea los carpelos.
  if(!lod&&B>.28&&n>=10&&n<=13){
   // Las panículas tienen hasta 124 flores. Un solo anillo por flor
   // conserva los picos sin construir miles de anteras independientes.
   m.banda(2,4*np,(u,a,j)=>{
    const h=L*(.37-.14*(j%2))*sin(PI*u)
    m.punto(offset(o,polar(a),L*B*(.145+.09*u),y,h),u===.5?0xeb9d24:0xffdd8b)
   })
   m.floral(3)
  }else if(!lod&&!campana&&B>.28&&n<=9){
   for(let j=0;j<2*np;j++){
    const az=j*PI/np,dist=j%2?.19:.28
    const q=offset(o,polar(az),L*B*dist,y,L*(j%2?.31:.37))
    m.filamento([o,q],L*.014,0xffdd8b,L*.009,4)
    m.antera(q,L*.028,L*.041,L*.029,0xdb8529,5)
   }
  }
  for(let j=0;j<np;j++){
   let th=tau*j/np,vec=offset(v(),horizontal,sin(th),vert,cos(th))
   let side=eje.clone().cross(vec)
   let ext=campana?.32*B:B*.87
   let width=campana?.193:1.37/np
   m.petalo(lod?3:5,3,(x,_,ix)=>{
    let z=ix-1
    let out=campana?(.24*sin(x*PI)+ext*x):ext*x
    let up=campana?1.17*x:.21*sin(x*PI)+(.98-.86*B)*x
    let ink=campana&&n!==7&&n!==2?tinta(color,0xffc433,curva(x,.59,.94)):color
    if(n===6&&x>.41&&x<.63&&ix===1)ink=0x8f1733
    const p=offset(o,eje,L*(up+z*z*.053),vec,L*out,side,L*z*width*sin(PI*x)**.62)
    m.punto(p,ink,.79+.21*x)
   },false)
  }
 }
 function flores(base,alt=1){
  const inicio=curva(t,4.33,5.95)
  if(!inicio)return
  const racimo=n<8&&n!==6,esp=n===13,pan=n>=10&&n<=12
  const tallo=[.21,.26,.19,.24,.108,.131,.126,.068,.173,.112,.149,.133,.046,.06,.065,.004,.143,.025,.011,.03][n-2]*alt
  const a=-.53
  const inicioVara=m.pos.length/3,altura=tallo*inicio
  const pos=x=>offset(base,y,altura*(racimo?x-.43*x**5:x),polar(a),altura*(racimo?.58*x*x:.11*x))
  const radio=altura*(racimo?.008:pan||esp?.028:.024)
  m.tallo(tira(13,pos),radio,n===18?0xb2654d:0x889855,radio*.45)
  const fl=n===18?28:pan?22:esp?31:racimo?8:n===20?4:10
  for(let j=0;j<fl;j++){
   const k=(j+.4)/fl,ang=racimo?a+(.64*(j%2)-.32):oro*j+.69
   const p=pos(esp?.13+.87*k:pan?.36+.64*k:racimo?.52+.48*k:n===18?.81+.18*k:.72+.27*k)
   const ancho=esp?.125*(1-k)+.026:pan?.34*(1-k)+.043:racimo?.031:(.18+.35*r(j))*(n===18?.58:n<14?.75:1)
   const d=(n===20?.022:n===14?.066:tallo)*ancho*inicio
   const end=offset(p,polar(ang),d,y,racimo?-d*.1:d*(pan?.57:esp?.31:.38))
   m.tallo([p,end],radio*.31,0x909959,radio*.17,4)
   let l=(racimo?.014:pan?.009:esp?.005:n===18?.005:n===19?.002:n===8?.0115:n===9?.008:n===6?.009:.006)*alt
   flor(end,ang,l,k)
   // Pequeñas cimas en los niveles laterales, con antesis de la punta hacia afuera.
   if(!racimo&&lod!==2){
    const copias=pan||esp||n===18?3:n===19||n===20?1:2
    for(let f=0;f<copias;f++){
     const lado=ang+tau*f/copias+PI*.5
     const origen=p.clone().lerp(end,.49+.21*r(660+f+j))
     const punto=offset(origen,polar(lado),l*inicio*1.26,y,l*inicio*.37)
     m.tallo([origen,punto],radio*.154,0x788651,radio*.088,3)
     flor(punto,lado,l*.91,k+.05*f)
    }
   }
   if((esp||n===8||n===9||n===12)&&j<12){
    let baseHoja=pos(j*.051)
    hoja(m,baseHoja,ang,altura*(.21-.009*j),1,j,0,true)
   }
   if((esp||racimo||n===8||n===9)&&j%2===0)hoja(m,p,ang+1,altura*(.09-.05*k),.74,j,0,true)
  }
  if(n<=5)m.rama(inicioVara,'vara',base,pos(1),radio)
 }
 if(n<14){
  const arbol=n===10||n===11,cuelga=n===6
  const color=arbol?0x946843:0x728454
  const ec=h*(.16+.84*u)
  const tronco=eje(12,x=>offset(v(),y,ec*x*(cuelga?1-.59*u*x:1),polar(-1.09),ec*x*x*(cuelga?.94:.09)*u))
  m.tallo(tronco.path,esc*R*.121,color,esc*R*.076,12)
  let centro=roseta(m,tronco(1),esc,-1)
  if(arbol||cuelga||n===3){
   for(let j=1;j<15;j++){
    const w=R*esc*(.125-.003*j)
    m.huevo(tronco(j/16),w,w*.29,w,0xad905f,8)
   }
  }
  if(arbol||cuelga||[8,9,13].includes(n)){
   const total=arbol?4:cuelga?2:n===9?6:V?5:3
   for(let i=0;i<total;i++){
    const k=curva(t,2.09+i*.45,4.57+i*.5)
    if(!k)continue
    let a=1.09+oro*i,or=tronco(arbol?.23+.12*i:.33)
    const L=R*k*(arbol?1.68:cuelga?1.92:1.49)
    const path=x=>offset(or,polar(a),L*x*(1-.2*x*x),y,L*x*(arbol?.53+.68*x:cuelga?.34-.25*x:.023))
    let M=i===0?parte:m
    if(!i)b.ancla=path(.91)
    let rad=R*k*(arbol?.063:cuelga?.041:.019)
    M.tallo(tira(8,path),rad,color,rad*.73,7)
    roseta(M,path(1),k*(arbol?.68:cuelga?.64:.41),a,true)
   }
  }
  flores(centro)
  return
 }
 // Ramillas decusadas o hélices colgantes. Conservamos un segmento lateral desmontable.
 const jade=n===14||n===15||n===19
 const Hm=[.27,.231,.132,.105,.106,.187,.292,.093][n-14]
 const rad=[.017,.015,.0029,.0018,.014,.006,.0031,.0034][n-14]
 const len=.032+(Hm-.032)*u
 const col=n===19?0x9a493c:jade?0x947c59:n===21?0xa17053:0x658846
 const pos=(p,a,L,x,j)=>{
  if(n===20){
   const h1=L*x
   return offset(p,polar(a),.159*(1-Math.exp(-h1*16)),y,.128*(1-Math.exp(-h1*25))-h1*.83)
  }
  const drift=j===0?.09:jade?.94:n===18?1.22:.57
  return offset(p,polar(a),L*x*drift*(1-.29*x),y,L*x*(j===0?1:.86),polar(a+1.57),.034*L*sin(x*5))
 }
 function rama(p,a,L,j,k,esCorte){
  const M=esCorte?parte:m
  const axis=eje(17,x=>pos(p,a,L,x,j))
  const wide=rad*k*(j===0?1:jade?.43:.79)
  M.tallo(axis.path,wide,col,wide*(jade?.27:.72),9)
  if(esCorte)b.ancla=axis(.23)
  if(n===20){
   const cantidad=Math.max(1,Math.ceil(L/.004))
   const tono=tinta(C,0x8bbfac,.4)
   for(let i=0;i<cantidad;i++)hojasSedum(M,axis(i/cantidad),axis((i+1)/cantidad),i,j,tono,k*(V?.8:1),!lod,1)
   if(!esCorte&&(!j||j===2))flores(axis(1),j?.74:1)
   return axis
  }
  const spiral=n===21
  const hojas=[6,5,15,39,5,8,95,20][n-14]
  const count=(j>0?hojas*.68:hojas)*(j===0?.32+.68*u:1)
  for(let z=0;z<count;z++){
   const v0=jade?.44:n===18?.17:.04
   const f=v0+(1-v0)*z/count,q=axis(f)
   const tam=k*R*curva(count-z,0,1.3)
   for(let l=0;l<(spiral?1:2);l++){
    const angle=a+PI*l+z*(spiral?oro:n===18?.16:PI*.5)
    const tilt=n===17?.98:n===16?.14:n===21?.39+.62*f:.23+.39*f
    hoja(M,q,angle,tam,tilt,z,0,n===17||n===16)
   }
   if(n===17&&!esCorte&&z%5===0&&f>.43)flor(offset(q,polar(a+z),.002),a+z,.0011,f)
  }
  if(!esCorte&&n!==17&&(!j||jade&&j<4))flores(axis(1),j?.74:1)
  return axis
 }
 const central=rama(v(),.36,len,0,esc,false)
 const ramales=[5,4,4,8,1,7,3,4][n-14]
 for(let j=1;j<=ramales;j++){
  const g=curva(t,1.77+.24*j,4.15+.302*j)
  if(!g)continue
  const p=central(n===20?.02:jade?.27+.42*j/ramales:n===17?.015+.6*r(j):.015+.18*r(j))
  const a=1.12+(j-1)*oro
  rama(p,a,Hm*g*(.45+.34*r(j+100))*(V&&n===20?.76:1),j,g*.92,j===1)
 }
}
