import {ascenso} from '../src/amiga/ascenso.js'
// Exportación de intercambio. La tienda usa el rig en tiempo real para poder
// combinar miradas, patas y saltos de longitudes distintas sin almacenar los clips.
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {writeFile,mkdir} from 'node:fs/promises'
import {animadora,acciones,clamp,pies} from '../src/amiga/animar.js'
import {frecuencia} from '../src/amiga/locomocion.js'
import {descenso} from '../src/amiga/descenso.js'
import {vuelo} from '../src/amiga/rutas.js'
globalThis.FileReader=class{async readAsArrayBuffer(b){this.result=await b.arrayBuffer();this.onloadend()}}
const V=(...p)=>new T.Vector3(...p),rig=animadora(),{m,cara,gato}=rig
// El detalle fino del pelaje y el brillo dependiente de la cámara
// se reservan para el visor en tiempo real.
gato.remove(rig.pelo)
gato.userData.referencia='An Animated Cat, Evil_Katz, CC BY 4.0. https://sketchfab.com/3d-models/an-animated-cat-aec25699660043a29595f9572149d1e8'
const root=new T.Bone(),huesos=m.skeleton.bones.slice()
root.name='Origen';gato.add(root);root.add(...huesos)
const names=['Cadera','Lumbar','Dorsal','Pecho','Cabeza','Oreja_D','Oreja_I']
for(const grupo of [['Brazo','Codo','Carpo','Mano'],['Muslo','Rodilla','Tarso','Pie']])for(const lado of ['D','I'])for(const p of grupo)names.push(p+'_'+lado)
for(let j=0;j<11;j++)names.push('Cola_'+j)
// Ejes longitudinales en la pose de enlace. Permiten expresar la escala
// axial en TRS sin cizallamiento al pasar a glTF.
const rest=huesos.map((b,i)=>{
 b.name=names[i]
 const M=new T.Matrix4(),Y=V(0,1,0)
 let pos
 if(i<4)pos=V(0,20,-12+i*8)
 else if(i===4)pos=V(0,28.5,19)
 else if(i<7)pos=V(i===5?-5:5,32,19)
 else if(i<23){
  const k=(i-7)%4,r=pies[Math.floor((i-7)/4)]
  pos=r[k]
  if(k<3)M.makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(Y,r[k+1].clone().sub(pos).normalize()))
 }else pos=V(0,22.4,-17-(i-23)*3.4)
 return M.setPosition(pos)
})
const idx=m.geometry.attributes.skinIndex
for(let i=0;i<idx.array.length;i++)idx.array[i]++
m.name='Piel';m.bind(new T.Skeleton([root,...huesos],[new T.Matrix4(),...rest.map(M=>M.clone().invert())]),new T.Matrix4())
m.geometry.attributes.skinIndex=new T.Uint16BufferAttribute(idx.array,4)
cara.name='Expresion'
const [ojoD,ojoI,labio,bigotes,nariz,boca,lengua]=cara.children
const mirada=ojoD.material.uniforms.f
// glTF no incluye el shader de la pupila. Conservar la curvatura y el parpadeo.
function iris(s){
 const g=new T.BufferGeometry(),v=[],c=[],indices=[],w=56
 for(let j=0;j<=w;j++)for(let i=0;i<=w;i++){
  const x=2*i/w-1,u=2*j/w-1,y=(u*(u>0?.86:.78))*Math.pow(Math.max(0,1-x*x),.71)
  const a=x*1.726,b=y*1.55
  v.push(a,b+.097*a*s,-.427*s*a-.263*a*a-.388*b*b-.018*a*a*b*b+.012)
  const col=new T.Color(0x281f21)
  if(Math.hypot(x,y)<.91&&Math.abs(u)<.91)col.setHex(0xd6be6d).multiplyScalar(1.21-.49*y-.57*Math.hypot(x,y)+.11*Math.sin(44*Math.atan2(y,x)))
  if(Math.hypot(1.24*x,.931*y)<.693)col.setHex(0x17141a)
  if(Math.hypot(x+.21,y-.32)<.136||Math.hypot(x-.23,y-.12)<.069)col.setHex(0xffffff)
  c.push(...col.toArray())
  const k=j*(w+1)+i
  if(i<w&&j<w)indices.push(k,k+1,k+w+1,k+1,k+w+2,k+w+1)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(indices);g.computeVertexNormals()
 return g
}
ojoD.geometry=iris(-1);ojoI.geometry=iris(1)
ojoD.material=ojoI.material=new T.MeshBasicMaterial({vertexColors:true})
cara.children.forEach((o,i)=>o.name=['Ojo_D','Ojo_I','Labio','Bigotes','Nariz','Boca','Lengua'][i])
nariz.children.forEach((o,i)=>o.name='Narina_'+i)
bigotes.morphTargetDictionary={Atenta:0,Relajada:1}
bigotes.geometry.computeVertexNormals()
lengua.morphTargetDictionary={Cuchara:0,Relamer:1}
m.morphTargetDictionary={Mandibula:0}
gato.name='Amiga'
const parametros={pata:3.6,cara:2.63,pecho:3.1,costado:3.1,beber:3,comer:3.32,pedir:4.44,maullar:2.22,toque:1.36,sacudir:2.25,bostezo:3.55,siesta:4.12,caricia:3.7}
const animaciones=[]
function hornear(id){
 rig.reiniciar()
 const records=[],salto=['subir','cruzar','bajar'].includes(id),vel=acciones[id][1].vel
 const a={x:0,z:0,y:id==='subir'?0:id==='bajar'?1.04:.67},b={x:0,z:id==='cruzar'?1.68:1.18,y:id==='bajar'?0:id==='subir'?1.04:.79}
 const saltoVertical=id==='bajar'?descenso(a,b,.34):id==='subir'?ascenso(a,b,.34):null
 const arco=vuelo(a,b),duracion=saltoVertical?saltoVertical.duracion+.8:salto?arco.duracion+1.53:vel?Math.round(3*frecuencia(vel))/frecuencia(vel):parametros[id]||3
 const n=Math.round(duracion*60),tiempos=Array.from({length:n+1},(_,i)=>i/60)
 function add(o,k,leer){records.push({o,k,leer,datos:[]})}
 for(const o of [gato,...huesos,cara,ojoD,ojoI,nariz,boca,lengua,bigotes]){
  for(const propiedad of ['position','quaternion','scale'])add(o,propiedad,()=>o[propiedad].toArray())
 }
 for(const o of [m,lengua,bigotes])add(o,'morphTargetInfluences',()=>o.morphTargetInfluences)
 const m4=new T.Matrix4()
 // Margen continuo para casar la posición y la velocidad en los bucles.
 const margen=salto?0:Math.min(20,Math.floor(n/4))
 for(let j=0;j<=n+margen;j++){
  const ctx={inmediato:true},t=j/60
  let accion=id
  if(saltoVertical){
   const q=saltoVertical.paso(Math.max(0,t-.31))
   accion=q.id
   ctx.vel=q.vel;ctx.canto=q.canto;ctx.descenso=q.descenso;ctx.ascenso=q.ascenso
   ctx.salto={aire:0,carga:0,golpe:0,fase:0}
   gato.position.set(0,q.pos.y-a.y,q.pos.z)
  }else if(salto){
   const u=t-.71,rec=u-arco.duracion,f=clamp(u/arco.duracion),p=arco.pos(u)
   ctx.salto={fase:f,recepcion:rec,altura:Math.max(0,a.y-b.y),aire:clamp(f*8)*clamp((1-f)*9),carga:clamp((u+.36)/.21)*clamp(-u/.15),golpe:rec>0?Math.sin(Math.PI*clamp(rec/.26)):0}
   gato.position.set(0,p.y-a.y,p.z)
  }else gato.position.set(0,0,0)
  rig.paso(j?(salto?1/60:duracion/n):0,accion,ctx)
  for(let i=0;i<huesos.length;i++){
   const o=huesos[i]
   m4.multiplyMatrices(o.matrix,rest[i]).decompose(o.position,o.quaternion,o.scale)
   o.quaternion.normalize()
  }
  cara.matrix.decompose(cara.position,cara.quaternion,cara.scale)
  for(const o of [ojoD,ojoI])o.scale.y=1-.946*mirada.value.z
  if(!boca.visible)boca.scale.setScalar(.001)
  if(!lengua.visible)lengua.scale.setScalar(.001)
  for(const r of records)r.datos.push(r.leer().slice())
 }
 const tracks=[]
 for(const {o,k,datos:serie} of records){
  const datos=serie.slice(margen)
  const q=k==='quaternion'
  // Unir el último tramo del bucle. Los saltos conservan desplazamiento de raíz.
  if(!salto)for(let i=n-margen;i<=n;i++){
   const w=T.MathUtils.smootherstep(i,n-margen,n),par=serie[i-n+margen]
   if(q)datos[i]=new T.Quaternion(...datos[i]).slerp(new T.Quaternion(...par),w).toArray()
   else datos[i]=datos[i].map((x,j)=>T.MathUtils.lerp(x,par[j],w))
  }
  if(q)for(let j=1;j<=n;j++)if(datos[j].reduce((s,x,i)=>s+x*datos[j-1][i],0)<0)datos[j]=datos[j].map(x=>-x)
  const constante=datos.every(f=>f.every((x,i)=>Math.abs(x-datos[0][i])<1e-6))
  const Track=q?T.QuaternionKeyframeTrack:k==='morphTargetInfluences'?T.NumberKeyframeTrack:T.VectorKeyframeTrack
  tracks.push(new Track(o.name+'.'+k,constante?[0,n/60]:tiempos,constante?[...datos[0],...datos[0]]:datos.flat()))
 }
 animaciones.push(new T.AnimationClip(id,n/60,tracks))
}
for(const id in acciones)hornear(id)
for(const o of [...huesos,cara])o.matrixAutoUpdate=true
gato.position.set(0,0,0)
const mixer=new T.AnimationMixer(gato)
mixer.clipAction(animaciones[0]).play();mixer.update(0)
gato.updateMatrixWorld(true)
const exportador=new GLTFExporter()
const buffer=await exportador.parseAsync(gato,{binary:true,animations:animaciones,trs:true,onlyVisible:false})
// Compartir pistas y tiempos binarios idénticos de las acciones sin
// reducir la frecuencia ni eliminar claves. Los accesores de la malla van primero.
function compartir(buffer){
 const fuente=Buffer.from(buffer),largo=fuente.readUInt32LE(12)
 const json=JSON.parse(fuente.subarray(20,20+largo)),bin=fuente.subarray(28+largo)
 const nuevos=[],vistas=[],partes=[],cache=new Map(),mapa=[]
 let offset=0
 const animados=new Set(json.animations.flatMap(a=>a.samplers.flatMap(s=>[s.input,s.output])))
 for(const [i,acc] of json.accessors.entries()){
  const vista=json.bufferViews[acc.bufferView],inicio=vista.byteOffset||0
  const datos=bin.subarray(inicio,inicio+vista.byteLength)
  const clave=animados.has(i)?JSON.stringify([{...acc,bufferView:0},{...vista,byteOffset:0}])+datos.toString('base64'):null
  if(clave&&cache.has(clave)){mapa.push(cache.get(clave));continue}
  if(!clave&&i!==nuevos.length)throw Error('Orden de malla inesperado')
  if(clave)cache.set(clave,nuevos.length)
  mapa.push(nuevos.length)
  nuevos.push({...acc,bufferView:vistas.length})
  vistas.push({...vista,byteOffset:offset})
  const relleno=(4-datos.length%4)%4
  partes.push(datos,Buffer.alloc(relleno));offset+=datos.length+relleno
 }
 for(const a of json.animations)for(const s of a.samplers){
  s.input=mapa[s.input];s.output=mapa[s.output]
 }
 json.accessors=nuevos;json.bufferViews=vistas;json.buffers[0].byteLength=offset
 const texto=Buffer.from(JSON.stringify(json)),n=Math.ceil(texto.length/4)*4
 const header=Buffer.alloc(20+n+8,32)
 fuente.copy(header,0,0,20);texto.copy(header,20)
 header.writeUInt32LE(header.length+offset,8);header.writeUInt32LE(n,12)
 header.writeUInt32LE(offset,n+20);header.write('BIN\0',n+24)
 return Buffer.concat([header,...partes])
}
const salida=compartir(buffer)
await mkdir('dist',{recursive:true})
for(const carpeta of ['dist','assets/amiga'])await writeFile(carpeta+'/Amiga_3.0.glb',salida)
console.log(animaciones.length,'clips',salida.byteLength)
