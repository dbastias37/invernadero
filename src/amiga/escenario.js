import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// Misma cubierta de 78 cm, canto de 85 mm y altura de caja del salón.
function roble(){
 const c=document.createElement('canvas')
 c.width=1024;c.height=512
 const b=c.getContext('2d')
 b.fillStyle='#d39d67';b.fillRect(0,0,c.width,c.height)
 let n=31
 const azar=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<2600;i++){
  const x=azar()*1320-330,y=azar()*556-22,l=41+azar()*646
  b.beginPath()
  b.moveTo(x,y)
  b.bezierCurveTo(x+l*.24,y+4*Math.sin(y*.115),x+l*.52,y-11*Math.cos(y*.038),x+l,y+2*azar())
  b.strokeStyle=azar()<.42?'#fce7b5':'#6b321d'
  b.globalAlpha=.023+azar()*.093
  b.lineWidth=.22+azar()**6*2.9
  b.stroke()
 }
 const t=new T.CanvasTexture(c)
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 return t
}
const mat=(color,extra)=>new T.MeshStandardMaterial({color,roughness:.8,...extra})
const pieza=(g,geo,m,x,y,z)=>{
 const o=new T.Mesh(geo,m)
 o.position.set(x,y,z)
 o.castShadow=o.receiveShadow=true
 g.add(o)
 return o
}
function rama(g,x,y,z){
 const barro=mat(0xa55534),tierra=mat(0x45331f),borde=mat(0xcf8052)
 const maceta=new T.Group()
 g.add(maceta);maceta.position.set(x,y,z)
 const cilindro=(m,r1,r2,h,y)=>pieza(maceta,new T.CylinderGeometry(r1,r2,h,42),m,0,y,0)
 cilindro(barro,.078,.056,.128,.065)
 cilindro(borde,.081,.079,.018,.118)
 cilindro(tierra,.074,.074,.004,.128)
 const colores=[0x456b37,0x597e4c,0x849654,0x345943].map(c=>mat(c,{side:T.DoubleSide}))
 for(let i=0;i<16;i++){
  const a=2.399*i,radio=.08+i*.007,alto=.105+(i*7%11)*.018
  const v=new T.Vector3(Math.cos(a),0,Math.sin(a))
  const p=v.clone().multiplyScalar(radio*.38);p.y=.13+alto*.48
  const curva=new T.QuadraticBezierCurve3(new T.Vector3(0,.122,0),new T.Vector3(0,.13+alto*.41,0),p)
  pieza(maceta,new T.TubeGeometry(curva,8,.0013,4,false),colores[0],0,0,0)
  const geo=new T.PlaneGeometry(1,1,6,12),P=geo.attributes.position
  for(let j=0;j<P.count;j++){
   const w=P.getX(j)*2,t=P.getY(j)+.5
   const ancho=(.023+.016*(i%3))*Math.sin(Math.PI*t)**.68
   const d=radio*t*.85
   P.setXYZ(j,d*v.x-w*ancho*v.z,alto*.52*t+.053*Math.sin(t*Math.PI)-Math.abs(w)*ancho*.33,d*v.z+w*ancho*v.x)
  }
  geo.computeVertexNormals()
  pieza(maceta,geo,colores[i%4],p.x,p.y,p.z)
 }
}
export function mueble(altura){
 const g=new T.Group()
 const madera=mat(0xfffbf4,{map:roble()}),salvia=mat(0x446459)
 const junco=mat(0x527567),cobre=mat(0xc19a5e,{metalness:.21,roughness:.38})
 const caja=(m,w,h,d,x,y,z)=>pieza(g,new RoundedBoxGeometry(w,h,d,2,Math.min(.006,h*.33)),m,x,y,z)
 caja(madera,.78,.069,1.47,0,-.0345,-.395)
 caja(cobre,.746,.007,1.44,0,-.073,-.395)
 caja(salvia,.72,altura-.094,1.4,0,-(altura+.076)/2,-.395)
 for(let i=0;i<16;i++)for(const s of [-1,1])
  caja(junco,.014,altura-.223,.079,s*.36,-(altura+.067)/2,-1.046+i*.087)
 for(let i=0;i<8;i++)caja(junco,.079,altura-.223,.014,(i-3.5)*.087,-(altura+.067)/2,.307)
 for(const y of [-.135,-altura+.088])caja(cobre,.737,.008,1.424,0,y,-.395)
 caja(salvia,.736,.049,1.419,0,-.103,-.395)
 caja(salvia,.736,.056,1.419,0,-altura+.051,-.395)
 rama(g,.208,0,-.762)
 g.children.at(-1).name='Follaje'
 return g
}
