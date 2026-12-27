import {Malla,azar,v,y,polar,offset,tinta,cos,sin,PI,tau} from '../estudio/malla.js'
import {malezaDe} from './malezas.js'

// Un modelo en unidades del radio del recipiente. La lupa, la mesa y el
// recorrido comparten cada vértice, incluidos el cuello y la raíz al tirar.
export function hierba(g,p,radio,altura=0){
 const ficha=malezaDe(p),tipo=ficha.id,m=new Malla(1)
 const R=i=>azar(p.semillaVisual,'hierba'+i),giro=tau*R(0)
 const hoja=({o,a,l,w,h,c,perfil,arco=.048})=>{
  const dir=polar(a),lat=polar(a+PI/2),n=perfil==='diente'||perfil==='ortiga'?16:9
  const pliegue=perfil==='pasto'?.44:.17
  const curva=(u,k)=>{
   const t=Math.max(0,sin(u*PI)),d=Math.abs(k)
   let ancho=t**.64,extra=0
   if(perfil==='diente'){
    ancho*=.45+.85*u
    if(u<.82){ancho*=Math.round(u*n)%2?1.2:.52;extra=-d*d*ancho*.16}
   }
   if(perfil==='ortiga')ancho*=(Math.round(u*n)%2?1.08:.84)*(1.35-u*.84)
   if(perfil==='llanten')ancho=t**.6*(.47+.95*u)
   if(perfil==='pasto')ancho=(.64+.36*t)*(1-u**6)
   if(perfil==='verdolaga')ancho=t**.48*(.36+1.25*u)
   if(perfil==='vinagrillo'){
    ancho=t**.5*u+.32*t
    extra=-.29*Math.exp(-k*k*19)*u**5
   }
   const nervio=perfil==='llanten'?cos(k*PI*4)*.044:0
   const altura=h*u+arco*t+w*ancho*(pliegue*k*k+.09*k*sin(7*u+a)+nervio)
   return offset(o,dir,l*(u+extra),lat,k*w*ancho,y,altura)
  }
  const cols=perfil==='llanten'||perfil==='vinagrillo'?9:perfil==='pasto'?3:5
  m.banda(n,cols,(u,_,j)=>{
   const k=2*j/(cols-1)-1
   const vena=k===0||perfil==='llanten'&&Math.abs(k)===.5
   m.punto(curva(u,k),vena?tinta(c,0xdcdf83,.29):c,.58+.47*u+.08*k)
  },false)
 }
 const tallo=(o,a,d,h,c=0x83a54e,w=.012)=>{
  const q=offset(o,polar(a),d,y,h)
  m.tallo([o,o.clone().lerp(q,.47).addScaledVector(y,.017),q],w,c,w*.53,6)
  return q
 }
 const flor=(o,n,r,c)=>{
  for(let i=0;i<n;i++){
   const a=i*tau/n
   hoja({o,a,l:r,w:r*(n>12?.107:.29),h:r*(.28+.25*sin(i*9)),c,arco:r*.04})
  }
  m.huevo(o,r*.4,r*.36,r*.4,0xf4ab24,9)
 }
 const base=v(0,.027,0)
 m.tallo([v(.016,-.16,.015),v(-.01,-.069,0),base],.003,0xb08a53,.019,7)
 for(let i=0;i<4;i++)tallo(v(0,-.055,0),i*2.4,.059,-.065,0xcdb180,.005)
 if(tipo==='diente'||tipo==='llanten'||tipo==='pasto'){
  const pasto=tipo==='pasto',diente=tipo==='diente'
  for(let i=0;i<(pasto?16:9);i++){
   const a=i*2.4+giro,t=R(i+1)
   hoja({o:base,a,l:(pasto?.1:.28)+.16*t,w:pasto?.023:diente?.074:.102,
    h:(pasto?.23:.045)+.24*(1-t),c:pasto?0x8eae3f:diente?0x658e28:0x4d8239,
    arco:pasto?.12:.048,perfil:tipo})
  }
  const q=tallo(base,giro,.085,pasto?.46:.37,0x91ab42,diente?.013:.007)
  if(diente)flor(q,19,.086,0xffcf26)
  else if(pasto)for(let i=0;i<6;i++){
   const a=i*2.4,o=tallo(q,a,.095-.01*i,.1+i*.017,0x99aa50,.005)
   for(let j=0;j<3;j++)m.huevo(offset(o,y,j*.016,polar(a),j*.006),.009,.017,.008,0xd1cd83,6)
  }else{
   const fin=tallo(q,giro,.029,.156,0x7d763c)
   for(let i=0;i<22;i++)m.huevo(offset(q.clone().lerp(fin,i/22),polar(i*2.4),.01),.009,.012,.008,0xb3a261,6)
  }
 }else if(tipo==='vinagrillo'||tipo==='malva'){
  const trio=tipo==='vinagrillo'
  for(let i=0;i<6;i++){
   const a=giro+i*2.4,o=tallo(base,a,.15+.09*R(i+34),.12+.188*R(i+90),trio?0x9d6543:0x719640,.009)
   if(trio)for(let j=0;j<3;j++)hoja({o,a:a+j*tau/3,l:.119,w:.064,h:.04,c:0x68a239,perfil:tipo,arco:.012})
   else m.banda(6,43,(u,_,j)=>{
    const t=j/42,b=(t-.5)*5.18,d=u*(.133+.013*cos(7*tau*t)+.003*cos(35*tau*t))
    m.punto(offset(o,polar(a+b),d,y,u*.035+.028*sin(u*PI)+d*.071*cos(7*tau*t)),
     j%6===0?0x9fb263:0x52894b,.66+u*.35)
   },false)
  }
  flor(tallo(base,giro+2,.09,.37),5,trio?.059:.038,trio?0xffdb37:0xf8e4f4)
 }else{
  const vertical=tipo==='ortiga',grasa=tipo==='verdolaga'
  for(let i=0;i<(vertical?1:4);i++){
   const a=giro+i*2.4
   let o=base
   for(let j=0;j<4;j++){
    o=tallo(o,a+.21*sin(j),vertical?.016:.071,vertical?.108:grasa?.021:.043,grasa?0xaf4a3c:0x7d9d46,grasa?.017:.009)
    for(const lado of [-1,1]){
     const b=a+(vertical?j*PI/2:0)+lado*1.33
     hoja({o,a:b,l:vertical?.185-j*.021:.111,w:vertical?.078-j*.008:.047,h:.061,
      c:grasa?0x85a643:vertical?0x447638:0x76a343,perfil:tipo,arco:.014})
     if(vertical)for(let u=1;u<=5;u++)m.huevo(offset(o,polar(b),.012*u,y,-.005*u),.01,.01,.01,0x97ac54,5)
    }
   }
   if(!vertical&&i%2===0)flor(o,grasa?5:10,.039,grasa?0xffd741:0xfff9ea)
  }
 }
 const obj=m.montar(g,'Maleza · '+ficha.nombre)
 obj.userData.altura=altura
 obj.userData.zona='suelo';obj.userData.maleza=ficha.id
 obj.scale.setScalar(radio*(.86+.13*R(91)))
 const ang=.75+R(88)*1.63
 obj.position.set(radio*.55*cos(ang),altura,radio*.55*sin(ang))
 return obj
}
