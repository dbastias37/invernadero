import * as T from 'three'
import {metal,esmaltado} from '../materiales/herrajes.js'
import {agarre,anguloRoseta,baseTubo,interiorRegadera,largoTubo,roseta,salidaRegadera} from './cotas-regadera.js'

const v=(...p)=>new T.Vector3(...p)
function pieza(g,nombre,geo,material){
 const m=new T.Mesh(geo,material)
 m.castShadow=m.receiveShadow=true
 m.name=nombre;g.add(m)
 return m
}
function torno(g,nombre,mat,perfil,n=32){
 return pieza(g,nombre,new T.LatheGeometry(perfil.map(p=>new T.Vector2(...p)),n),mat)
}

// Plato de acero con agujeros pasantes. En el plano de Shape el segundo
// eje equivale a -Z tras levantar la placa. Cada hilo nace en su agujero.
function plato(){
 const circulo=(x,z,r,n)=>Array.from({length:n},(_,i)=>{
  const a=i*2*Math.PI/n
  return new T.Vector2(x+r*Math.cos(a),-z+r*Math.sin(a))
 })
 const disco=new T.Shape(circulo(0,0,.0401,64))
 for(const [x,z] of roseta)disco.holes.push(new T.Path(circulo(x,z,.00195,12).reverse()))
 const m=new T.ExtrudeGeometry(disco,{depth:.001,bevelSegments:1,bevelSize:.00016,bevelThickness:.00015})
 m.rotateX(-Math.PI/2).translate(0,-.00115,0)
 const {position:p,uv}=m.attributes
 for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)*12,.5+p.getZ(i)*12)
 return m
}
export const fondoRoseta=.061
export function cabezal(g){
 const acero=metal(0xbcc6c4,.64,.32)
 const grafito=metal(0x282e30,.24,.36)
 // La espiga del caño entra 18 mm en el casquillo. El interior queda
 // abierto hasta el fondo de la campana, incluso en el repuesto suelto.
 torno(g,'Casquillo y campana',grafito,[
  [.0131,-fondoRoseta],[.015,-fondoRoseta],[.0158,-.060],[.0158,-.057],
  [.0155,-.056],[.0155,-.042],[.0162,-.039],[.018,-.036],[.024,-.029],
  [.034,-.019],[.040,-.011],[.041,-.008],[.041,-.004],[.038,-.004],
  [.037,-.01],[.030,-.019],[.018,-.031],[.0127,-.039],[.0131,-fondoRoseta]
 ],48)
 torno(g,'Borde de acero',acero,[
  [.040,-.0075],[.042,-.0075],[.043,-.006],[.043,-.003],[.0424,-.0012],
  [.0408,0],[.0397,0],[.039,-.0008],[.039,-.0018],[.040,-.0024],[.040,-.0075]
 ],64)
 pieza(g,'Plato perforado',plato(),acero)
}

function montarTubo(g,verde,laton){
 const eje=new T.Group()
 eje.position.fromArray(salidaRegadera)
 eje.rotation.z=anguloRoseta
 eje.name='Eje de riego';g.add(eje)
 const l=largoTubo
 // Ajustar el corte oblicuo a la pared curva del depósito en vez de
 // introducir un cilindro recto en la cavidad del agua.
 const tubo=torno(eje,'Caño cónico',verde,[
  [.023,-l],[.023,-l+.003],[.022,-l+.005],[.019,-l+.008],[.018,-l+.012],
  [.0175,-l+.038],[.014,-.075],[.0138,-.062],[.0127,-.061],[.0124,-.044],[.012,-.043],[.011,-.043],[.011,-.075],[.013,-.132],[.015,-l+.003]
 ],36)
 const p=tubo.geometry.attributes.position
 for(let i=0;i<p.count;i++){
  const y=p.getY(i)+l
  if(y>=.038)continue
  const pared=Math.sqrt(baseTubo[0]**2-p.getZ(i)**2)
  const corte=(pared-baseTubo[0]-.0007-p.getX(i)*Math.cos(anguloRoseta))/-Math.sin(anguloRoseta)
  p.setY(i,y-l+corte*Math.max(0,1-y/.038))
 }
 tubo.geometry.computeVertexNormals()
 torno(eje,'Virola',laton,[[.0138,-.065],[.0148,-.065],[.015,-.064],[.015,-.061],[.0127,-.061]])
 const punta=new T.Group()
 punta.name='Roseta';eje.add(punta)
 cabezal(punta)
 const soporte=torno(g,'Tirante',verde,[[.013,0],[.013,.006],[.012,.008],[.008,.011],[.007,.081],[.008,.087],[.008,.091]])
 soporte.position.set(.107,.154,0)
 soporte.rotation.z=-Math.PI/2-.3
}

function montarAsa(g,verde,laton){
 const [x,y]=agarre
 // Una curva tangente a la sección recta de la mano, sin travesaños
 // dentro del puño. El tramo trasero también hace de asa de apoyo.
 const a=v(x-.061,y,0),b=v(x+.061,y,0)
 const curva=new T.CurvePath()
 curva.add(new T.CubicBezierCurve3(v(-.106,.056,0),v(-.158,.056,0),v(-.16,.082,0),v(-.16,.146,0)))
 curva.add(new T.CubicBezierCurve3(v(-.16,.146,0),v(-.16,.271,0),v(-.152,y,0),a))
 curva.add(new T.LineCurve3(a,b))
 curva.add(new T.CubicBezierCurve3(b,v(.087,y,0),v(.088,.287,0),v(.088,.217,0)))
 pieza(g,'Asa continua',new T.TubeGeometry(curva,60,.0128,18,false),verde)
 const pie=[[.018,0],[.018,.005],[.017,.007],[.014,.009],[.0126,.016]]
 const arriba=torno(g,'Apoyo superior',verde,pie)
 arriba.position.set(.088,.214,0)
 const atras=torno(g,'Apoyo trasero',verde,pie)
 atras.position.set(-.106,.056,0);atras.rotation.z=Math.PI/2
 const mango=torno(g,'Empuñadura',verde,[
  [.0126,-.062],[.016,-.06],[.018,-.057],[.0185,-.053],[.0194,-.049],
  [.0194,.049],[.0185,.053],[.018,.057],[.016,.06],[.0126,.062]
 ])
 mango.position.fromArray(agarre);mango.rotation.z=-Math.PI/2
 for(const s of [-1,1]){
  const aro=torno(g,'Anillo del asa',laton,[[.018,-.0017],[.019,-.0014],[.019,.0014],[.018,.0017]])
  aro.position.set(x+s*.054,y,0);aro.rotation.z=-Math.PI/2
 }
}

function sello(g,laton,verde,s){
 const placa=new T.Group()
 placa.rotation.y=s<0?Math.PI:0
 placa.position.set(0,.103,s*.11);g.add(placa)
 torno(placa,'Medallón',verde,[[.031,-.006],[.031,.0005],[.030,.0018],[0,.0018]],40).rotation.x=Math.PI/2
 torno(placa,'Filete',laton,[[.031,-.001],[.0315,.0004],[.0308,.0018],[.030,.0024],[.028,.0024],[.027,.0016]],40).rotation.x=Math.PI/2
 const rama=new T.QuadraticBezierCurve3(v(-.007,-.019,.002),v(.004,0,.002),v(.004,.016,.002))
 pieza(placa,'Tallo',new T.TubeGeometry(rama,9,.0011,6),laton)
 for(const [x,y,a] of [[-.006,.002,.86],[.008,-.005,-.93],[.006,.013,-.43]]){
  const hoja=pieza(placa,'Hoja',new T.SphereGeometry(1,12,8),laton)
  hoja.position.set(x,y,.002);hoja.scale.set(.0046,.0095,.0015);hoja.rotation.z=a
 }
}
export function regadera(g){
 const verde=esmaltado(0x206559),laton=metal(0xe9b975,.52,.33)
 const perfil=[
  [0,.003],[.091,.003],[.097,0],[.106,0],[.11,.002],[.113,.006],[.113,.013],
  [.112,.015],[.11,.017],[.11,.021],[.111,.022],[.111,.024],[.11,.025],
  [.11,.175],[.112,.177],[.112,.18],[.11,.182],[.11,.188],[.112,.19],[.112,.193],
  [.11,.195],[.11,.205],[.109,.21],[.107,.214],[.102,.217],[.096,.218],
  [.072,.218],[.071,.219],[.070,.222],[.068,.223],[.066,.223],
  ...interiorRegadera.slice().reverse().map(([h,r])=>[r+.0003,h]),[0,.014]
 ]
 const cuerpo=torno(g,'Depósito de 4 L',verde,perfil,64)
 // Oscuridad de la cavidad y de las juntas bajo el borde enrollado.
 const p=cuerpo.geometry.attributes.position,tono=[]
 for(let i=0;i<p.count;i++){
  const fila=i%perfil.length
  const k=fila>=30?.29:[8,12,16,20].includes(fila)?.73:1
  tono.push(k,k,k)
 }
 cuerpo.geometry.setAttribute('color',new T.Float32BufferAttribute(tono,3))
 cuerpo.material=verde.clone();cuerpo.material.vertexColors=true
 montarTubo(g,verde,laton)
 montarAsa(g,verde,laton)
 for(const s of [-1,1])sello(g,laton,verde,s)
}
