import * as T from 'three'
import {piel} from './piel.js'
export const {sin,cos,PI:pi,abs,exp,sqrt,max,min}=Math
export const tope=x=>min(1,max(0,x)), tau=2*pi
export function mezcla(a,b,t){
 t=tope(t)
 return (((a>>16)*(1-t)+(b>>16)*t)<<16)|((((a>>8)&255)*(1-t)+((b>>8)&255)*t)<<8)|((a&255)*(1-t)+(b&255)*t)|0
}
export const luz=(a,t)=>t<1?mezcla(0,a,t):mezcla(a,0xfff6c8,(t-1)*.69)
export const oleaje=(x,y,z)=>.45*sin(x*5+z*3)*cos(y*6-x*2)+.33*sin(z*10-y*5)*sin(x*6+y*4)+.22*cos(y*13+z*9+x*7)
const V=(...a)=>new T.Vector3(...a)
// El modelado se hace alrededor del origen en unidades relativas. En la
// última pasada se coloca la base en y=0, incluso cuando cede la pulpa.
export class Talla{
 constructor(n,variante,semilla,estado,detalle){
  this.n=n;this.v=variante;this.s=semilla;this.e=estado;this.d=detalle
  this.xyz=[];this.rgb=[];this.caras=[];this.marcas=[];this.polos=[]
  this.angulo=0;this.brillo=.68;this.radio=.064;this.hoja=false
 }
 trama(U,V,fn,cerrada=false,polos=false){
  const inicio=this.xyz.length/3,L=cerrada?U:U+1
  for(let j=0;j<=V;j++)for(let i=0;i<L;i++){
   const [x,y,z,c,p=.42]=fn(i/U,j/V)
   this.xyz.push(x,y,z);this.rgb.push(c);this.marcas.push(p)
   if(j===V||i===U)continue
   const k=inicio+j*L+i,l=inicio+j*L+(i+1)%L
   if(!polos||j!==0)this.caras.push(k,l,k+L)
   if(!polos||j!==V-1)this.caras.push(l,l+L,k+L)
  }
  if(polos)this.polos.push([inicio,L],[inicio+L*V,L])
 }
 ovo(U,V,fn){
  this.trama(U,V,(u,v)=>{
   const a=u*tau,t=(v-.5)*pi,r=cos(t)
   return fn(sin(a)*r,sin(t),cos(a)*r,a,r)
  },true,true)
 }
 baya([x,y,z],[w,h,d],c,m=9,n=6,p=-.36){
  this.ovo(m,n,(X,Y,Z,a)=>[x+X*w,y+Y*h,z+Z*d,typeof c==='function'?c(X,Y,Z,a):luz(c,.91+.14*Y),p])
 }
 tallo(a,b,r,R,c,arco=[0,0,0],lados=7,pasos=5){
  const P=V(...a),D=V(...b).sub(P),A=V(...arco)
  const eje=abs(D.y)>abs(D.x)?V(1,0,0):V(0,1,0)
  this.trama(lados,pasos,(u,t)=>{
   const dir=D.clone().addScaledVector(A,4-8*t).normalize()
   const w=eje.clone().cross(dir).normalize(),v=dir.clone().cross(w)
   const radio=(r+(R-r)*t)*(1+.055*cos(4*tau*u))
   const pt=P.clone().addScaledVector(D,t).addScaledVector(A,4*t*(1-t)).addScaledVector(w,radio*cos(u*tau)).addScaledVector(v,radio*sin(u*tau))
   return [pt.x,pt.y,pt.z,luz(c,.85+.19*t+.11*sin(u*tau*3)),.68]
  },true)
  if(R>.008)this.baya(b,[R,.45*R,R],luz(c,1.12),lados,4,.55)
 }
 // Lámina nervada con pliegue central, dorso curvo y borde libre.
 hojaSimple([x,y,z],a,l,h,w,c,curva=.08,dientes=0,caida=.12){
  const U=this.d?10:4,V=this.d?15:6,f=this.e/3
  this.trama(U,V,(u,t)=>{
   const i=2*u-1,b=sin(t*pi)**.78
   const r=l*t+sin(t*pi)*.03,ancho=w*(b+.012)*i*(1+dientes*sin(t*33))
   const alto=y+t*h+curva*b+abs(i)*b*.21*w+ancho*.22*sin(a*3+t*3)-f**2*caida*t*t
   const vena=1-abs(i)**.55
   const tono=mezcla(luz(c,.69+t*.35+.1*abs(i)),0xdde676,vena*(abs(i)<.08?.53:.11))
   return [x+sin(a)*r+cos(a)*ancho,alto,z+cos(a)*r-sin(a)*ancho,mezcla(tono,0x87703e,tope(f**2*(.45+.45*t))),.32]
  })
 }
 caliz(y,l,h,w,c=0x508028,num=6){
  for(let j=0;j<num;j++){
   const a=tau*j/num+.39
   this.hojaSimple([0,y,0],a,l*(1+.13*sin(4*j)),h+.05*sin(j*4),w,c,.082,.05,.093)
  }
 }
 terminar(){
  const {e,s,xyz,rgb,marcas,angulo}=this
  const datos=[],colores=[],clr=new T.Color()
  const f=e/3,caida=[0,.012,.075,.225][e],giro=.47*s+.31*sin(this.n*1.342),hoja=this.hoja
  let suelo=Infinity,radio=0
  for(let i=0;i<rgb.length;i++){
   const j=i*3,x=xyz[j],y=xyz[j+1]
   xyz[j]=cos(angulo)*x-sin(angulo)*y
   xyz[j+1]=sin(angulo)*x+cos(angulo)*y
   radio=max(radio,Math.hypot(xyz[j],xyz[j+2]))
  }
  const escala=min(this.radio,.072/max(.01,radio))
  for(let i=0;i<rgb.length;i++){
   const j=i*3,X=xyz[j],Y=xyz[j+1],Z=xyz[j+2]
   const x=X*cos(giro)+Z*sin(giro),z=Z*cos(giro)-X*sin(giro),y=Y
   const n=oleaje(x+s*1.71,y,z),m=oleaje(3*x,3*y,3*z)
   // Mismos focos en todas las fases. El primero es visible desde arriba y
   // el segundo alcanza el flanco opuesto. No hay objetos encima de la piel.
   const a=Math.hypot((x+.38)*.88,(y-.39)*1.04,z-.57)
   const b=Math.hypot(x-.47,(y-.58)*.84,z+.54)
   const c=Math.hypot(x-.61,y+.28,z-.37)
   const d=Math.hypot(x+.61,y+.14,z+.44)
   const distancia=min(a,b+.085,c+.15,d+.20)
   const borde=hoja?.15*max(0,Math.hypot(x,z)-.4):0
   const herida=[-1,.167,.464,.935][e]-distancia+n*.155+m*.105+borde
   const dano=tope((herida+.13)*1.82)
   const surco=sin(26*x+5*y+8*z+2*n)*cos(24*z+3*x)+.53*sin(29*y+12*z)
   const factor=1-.13*dano-caida*.22+(surco*.024+m*.049)*(caida*2+dano*.7)
   xyz[j]=X*factor*escala
   xyz[j+1]=(y*factor*(1-caida*(hoja?1.3:.86))-caida*.31*dano)*escala
   xyz[j+2]=Z*factor*escala
   suelo=min(suelo,xyz[j+1])
   const tono=mezcla(rgb[i],hoja?0xa89232:0xc67a31,[0,.205,.29,.41][e]*(1+n*.44))
   const color=mezcla(tono,hoja?0x56401c:0x422719,[0,.043,.14,.49][e]*(1+.24*n))
   clr.setHex(color).multiplyScalar((1+.075*n+.05*m)*(1-.14*dano)*(.73+.27*tope(.67+y*.74)))
   colores.push(clr.r,clr.g,clr.b)
   datos.push(herida,marcas[i],e===3?(this.n>=73&&this.n<=78?1.6:hoja?.48:this.n===19?.86:1):0)
  }
  for(let i=1;i<xyz.length;i+=3)xyz[i]-=suelo
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colores,3))
  g.setAttribute('piel',new T.Float32BufferAttribute(datos,3))
  g.setIndex(this.caras);g.computeVertexNormals()
  const norm=g.attributes.normal
  for(const [i,L] of this.polos){
   const v=V(),t=V()
   for(let j=i;j<i+L;j++)v.add(t.fromBufferAttribute(norm,j))
   v.normalize()
   for(let j=i;j<i+L;j++)norm.setXYZ(j,v.x,v.y,v.z)
  }
  g.computeBoundingBox();g.computeBoundingSphere()
  const m=new T.Mesh(g,piel(this.brillo))
  m.castShadow=m.receiveShadow=true
  return m
 }
}
