import {tramos,fisura,cobertura,vacia} from './techo/fisura.js'
import {T,glass,group,ring,ball,tube,geom} from './art.js'
import {testero,footprint,huellaMueble} from './physics.js'
import {buscarPunto,nuevoTecho,vidrio,pendiente,frente,recoger,escurrir} from './techo/motor.js'
import {depositos} from './huerto/medio.js'
import {deposito} from './agua/volumen.js'
import {clima} from './meteorologia.js'

// Tanto el testero móvil como los faldones usan coordenadas de mundo. Una
// ampliación no estira las gotas ni deja una ventana de lluvia en mitad del local.
export function precipitacion(scene,objects,clock){
 const semilla=String(Math.random())
 const raiz=group(scene),fuga=group(raiz)
 fuga.name='Gotera'
 const reflejo=new T.MeshPhongMaterial({color:0xb2e2f2,specular:0xffffff,shininess:95,transparent:true,depthWrite:false})
 const halo=ring(fuga,reflejo,0,.006,0,.16,.006)
 const gota=ball(fuga,reflejo,0,0,0,.006,.014,.006)
 const agua=new T.MeshPhongMaterial({color:0x83c7d6,specular:0xc7f1f7,shininess:68,transparent:true,depthWrite:false})
 const piso=group(raiz),junta=group(raiz),rebose=group(piso)
 const charco=ball(piso,agua,0,.003,0,.24,.003,.18,22)
 const cauce=new T.PlaneGeometry(1,1,1,48),orilla=cauce.attributes.position
 for(let i=0;i<orilla.count;i++){
  const u=.5-orilla.getY(i)
  const centro=.057*Math.sin(u*22)+.016*Math.sin(u*47)
  const ancho=.046+.016*Math.cos(u*36)+.007*Math.sin(u*137)
  orilla.setX(i,centro+ancho*orilla.getX(i))
 }
 const reguero=new T.Mesh(cauce,agua)
 reguero.rotation.x=-Math.PI/2;reguero.position.y=.003;piso.add(reguero)
 const ondas=Array.from({length:4},()=>ball(piso,reflejo,0,.005,0,.012,.001,.071))
 const borde=ball(piso,agua,0,.003,0,.15,.002,.09)
 for(let i=0;i<3;i++){
  const x=.105-i*.035,z=Math.sqrt(.155**2-x**2)
  tube(rebose,agua,[[x,.237,z*.74],[x,.272,z],[x,.245,z+.012],[x,.011,z+.045]],.006)
 }
 const grieta=geom(junta,new T.TubeGeometry(fisura,tramos,.0055,8),new T.MeshBasicMaterial({color:0x172b33}))
 grieta.name='Fisura del vidrio'
 const bordeLuz=geom(junta,new T.TubeGeometry(fisura,tramos,.007,8),new T.MeshBasicMaterial({color:0xcbe2e9}))
 bordeLuz.position.y=.003
 const cordon=new T.TubeGeometry(fisura,tramos,.009,8)
 const parche=geom(junta,cordon,new T.MeshPhongMaterial({color:0xfff9ea,emissive:0x727976,specular:0xffffff,shininess:48}))
 parche.name='Cordón de silicona';parche.position.y=-.003
 const indices=cordon.index.array.slice(),salto=indices.length/tramos
 const oro=new T.MeshBasicMaterial({color:0xffc860})
 const marca=ring(junta,oro,0,-.018,0,.241,.005)
 const extremos=[0,1].map(u=>{
  const p=fisura.getPointAt(u)
  return ring(junta,oro,p.x,-.008,p.z,.014,.002,24)
 })
 let anterior
 function dibujarSello(){
  const trazo=cobertura(techo)
  const cerca=equipo?.ctrl.ajustes.sellando
  marca.visible=!cerca&&!techo.sello&&(fuga.visible||equipo?.buscando())
  extremos[0].visible=!!cerca&&trazo[0]==='0'
  extremos[1].visible=!!cerca&&trazo.at(-1)==='0'
  if(trazo===anterior)return
  anterior=trazo;parche.visible=trazo!==vacia
  let n=0
  for(let i=0;i<tramos;i++)if(trazo[i]==='1'){
   cordon.index.array.set(indices.subarray(i*salto,(i+1)*salto),n)
   n+=salto
  }
  cordon.index.needsUpdate=true;cordon.setDrawRange(0,n)
 }
 const balde=objects.get('balde'),recipiente=deposito('balde')
 const bultos=()=>[...objects.values()].filter(o=>!o.parent&&!o.prologoInactivo&&o.node.visible&&o!==balde).map(huellaMueble)
 let techo=nuevoTecho(),equipo=null
 function conectar(datos,interfaz){
  techo=datos;equipo=interfaz
  fuga.visible=piso.visible=junta.visible=false
 }
 function entorno(){
  const disponible=balde.node.visible&&!balde.prologoInactivo&&!balde.parent&&balde.node.parent===scene&&equipo?.ctrl.moving!==balde
  const {x,z}=balde.node.position
  return {balde:disponible?{x,z}:null,bultos:bultos(),lavadero:footprint(objects.get('agua'))}
 }
 function recoge(){
  const p=techo.punto
  return !!p&&balde.node.visible&&!balde.prologoInactivo&&!balde.parent&&balde.node.parent===scene&&
   equipo?.ctrl.moving!==balde&&Math.hypot(balde.node.position.x-p.x,balde.node.position.z-p.z)<=.13
 }
 const n=1050,p=new Float32Array(6*n),datos=[]
 for(let j=0;j<n;j++){
  const a=Math.random(),b=Math.random()
  datos.push([a,b,Math.random(),.75+Math.random()*.5])
 }
 const geo=new T.BufferGeometry(),attr=new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',attr)
 const trazos=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xc8edfc,transparent:true,depthWrite:false}))
 trazos.frustumCulled=false;trazos.name='Precipitación exterior';raiz.add(trazos)
 let t=0
 function paso(e,dt,portada=false){
  raiz.visible=!portada
  if(portada){glass.uniforms.lluvia.value=0;return null}
  const id=e?.id||semilla,dia=e?.dia||1,h=clock.hour
  const c=clima(id,dia,h,clock.ensayoClima)
  clock.clima=c
  t+=dt;glass.uniforms.tiempo.value=t;glass.uniforms.lluvia.value=c.agua
  trazos.visible=c.agua>.001
  if(trazos.visible){
   const cant=Math.ceil(n*c.agua),v=c.tormenta?1.25:.85
   trazos.material.opacity=.17+.24*c.agua
   geo.setDrawRange(0,cant*2)
   for(let i=0;i<cant;i++){
    const [a,b,f,r]=datos[i]
    const y=8*(1-((f+t*r*v)%1)),x=-9+a*(testero+17),z=-6+b*21
    // No dibujar líneas bajo el techo ni dentro del salón.
    const dentro=x>-.13&&x<testero+.14&&z>-.18&&z<9.78
    const base=dentro?5.05:0
    const j=i*6
    p[j]=x;p[j+1]=base+y;p[j+2]=z
    p[j+3]=x+.024*c.agua;p[j+4]=base+y+r*(.055+.14*c.agua);p[j+5]=z+.02
   }
   attr.needsUpdate=true
  }
  if(c.gotea&&!techo.punto&&(!techo.lloviendo||Math.floor(t)!==Math.floor(t-dt))){
   techo.punto=buscarPunto(id+'/'+dia+'/'+Math.floor(h),bultos(),footprint(objects.get('agua')))
  }
  const activa=frente(techo,c.gotea),punto=techo.punto
  fuga.visible=activa
  junta.visible=!!punto
  piso.visible=false
  if(!punto)return c
  const {x,z}=punto,y=vidrio(z)-.023
  junta.position.set(x,y,z)
  junta.rotation.x=Math.atan(pendiente)*Math.sign(z-4.8)
  dibujarSello()
  const atrapa=recoge()
  let derrame=0
  if(activa){
   fuga.position.set(x,0,z)
   const tiempo=techo.fase+dt*(c.tormenta?1.52:1)
   const gotas=Math.floor(tiempo)
   techo.fase=tiempo-gotas
   if(gotas){
    const ml=gotas*(c.tormenta?165:125)
    const {captado,suelo}=recoger(ml,equipo?.nivel()||0,atrapa)
    derrame=suelo
    if(captado&&!equipo.llenar(captado))derrame+=captado
   }
   const u=techo.fase,h=atrapa?recipiente.nivel(1,equipo.nivel()/depositos.balde):.006
   const f=Math.max(0,(u-.13)/.87)
   gota.position.y=y-(y-h)*f*f
   gota.scale.y=.008+.014*f
   halo.position.y=h+.005;halo.scale.setScalar((.06+u)*(atrapa?.56:1))
   reflejo.opacity=.9-u*.56
  }
  escurrir(techo,derrame,dt)
  piso.visible=techo.charco>0
  if(piso.visible){
   piso.position.set(x,0,z)
   const ancho=Math.min(1,Math.sqrt(techo.charco/2100))
   agua.opacity=.20+.24*ancho
   charco.scale.set(.52*ancho,.003,.39*ancho)
   const largo=(9.344-z)*Math.min(1,techo.charco/1450)
   reguero.position.z=largo/2;reguero.scale.set(.32+ancho,largo,1)
   ondas.forEach((o,i)=>{
    const u=(i*.25+t*.21)%1
    o.visible=activa&&largo>.6&&(!atrapa||equipo.nivel()===depositos.balde)
    o.position.set((.057*Math.sin(u*22)+.016*Math.sin(u*47))*(.32+ancho),.005,u*largo)
   })
   borde.position.z=largo;borde.scale.set(.14*ancho,.002,.09*ancho)
   rebose.visible=activa&&atrapa&&equipo.nivel()===depositos.balde
   if(rebose.visible){
    rebose.position.set(balde.node.position.x-x,0,balde.node.position.z-z)
    rebose.scale.y=.99+.02*Math.sin(22*t)
   }
  }
  return c
 }
 return {entorno,paso,fuga,trazos,piso,junta,conectar,recoge,bultos,get techo(){return techo}}
}
