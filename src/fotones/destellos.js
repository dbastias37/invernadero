import {AdditiveBlending,BufferAttribute,BufferGeometry,Color,DynamicDrawUsage,Points,ShaderMaterial,Vector3} from 'three'

// Un único lote para las luminarias próximas. Las motas no proyectan sombras,
// no participan en la selección y no necesitan una pasada de desenfoque.
const maxLuces=4,porLuz=16,capacidad=maxLuces*porLuz
const vector=()=>new Vector3()
const suave=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const blanco=new Color(0xffffff)
function nube(){
 const geo=new BufferGeometry()
 for(const [nombre,n] of [['position',3],['tinte',3],['forma',2]])
  geo.setAttribute(nombre,new BufferAttribute(new Float32Array(capacidad*n),n).setUsage(DynamicDrawUsage))
 const mat=new ShaderMaterial({
  transparent:true,depthWrite:false,blending:AdditiveBlending,
  uniforms:{alto:{value:720}},
  vertexShader:`
   attribute vec3 tinte;
   attribute vec2 forma;
   varying vec4 luz;
   uniform float alto;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*p;
    gl_PointSize=clamp(forma.x*alto*projectionMatrix[1][1]*.5/max(.1,-p.z),2.,26.);
    luz=vec4(tinte,forma.y);
   }`,
  fragmentShader:`
   varying vec4 luz;
   void main(){
    vec2 uv=gl_PointCoord*2.-1.;
    float r=dot(uv,uv);
    float halo=exp(-4.8*r)*.57+exp(-22.*r)*.43;
    gl_FragColor=vec4(luz.rgb,luz.a*halo*(1.-smoothstep(.65,1.,r)));
    #include <colorspace_fragment>
   }`
 })
 const puntos=new Points(geo,mat)
 puntos.name='Luz sobre el follaje'
 puntos.onBeforeRender=renderer=>{mat.uniforms.alto.value=renderer.domElement.height}
 puntos.visible=false
 puntos.frustumCulled=false
 puntos.raycast=()=>{}
 return puntos
}

export function crearDestellos(ctx,root){
 const puntos=nube(),geo=puntos.geometry,{position,tinte,forma}=geo.attributes
 root.add(puntos)
 const cultivos=ctx.vivero.mundo.vistos
 const haces=Array.from({length:maxLuces},()=>({
  id:null,f:null,siguiente:0,
  motas:Array.from({length:porLuz},()=>({m:null,inicio:vector(),pos:vector()}))
 }))
 const mallas=new WeakMap(),a=vector(),b=vector(),c=vector(),meta=vector(),color=new Color()
 function tejido(v){
  let lista=mallas.get(v)
  if(!lista){
   lista=[]
   // Únicamente la planta. Excluye tierra, etiquetas, tutores y tallos retirados.
   for(const planta of v.ejemplares.values())planta.traverse(m=>{
    if(m.isMesh&&!m.userData.retirar&&m.geometry.index&&m.geometry.attributes.color)lista.push(m)
   })
   mallas.set(v,lista)
  }
  return lista
 }
 function visible(m){
  for(let n=m;n;n=n.parent)if(!n.visible)return false
  return true
 }
 function centro(m,i){
  const ix=m.geometry.index.array
  // Incluye la interpolación de la hoja en crecimiento, también tras aterrizar.
  m.getVertexPosition(ix[i],a)
  m.getVertexPosition(ix[i+1],b)
  m.getVertexPosition(ix[i+2],c)
  meta.copy(a).add(b).add(c).multiplyScalar(1/3).applyMatrix4(m.matrixWorld)
  meta.y+=.0015
 }
 function emitir(d,f){
  const celdas=f.l.celdas
  const k=celdas[Math.floor(Math.random()*celdas.length)],v=cultivos.get(k)
  if(!v)return
  const lista=tejido(v)
  if(!lista.length)return
  const m=lista[Math.floor(Math.random()*lista.length)]
  if(!visible(m))return
  const g=m.geometry,{start,count}=g.drawRange
  const ix=g.index.array,pigmento=g.attributes.color,n=Math.floor(Math.min(count,ix.length-start)/3)
  if(!n)return
  // Una muestra estratificada y acotada evita trazar rayos por todo el follaje.
  // Preferir caras verdes, altas y con superficie expuesta al foco.
  let mejor=-Infinity,tri=-1
  for(let j=0;j<18;j++){
   const i=start+3*Math.floor((j+Math.random())*n/18),p=ix[i]
   if(pigmento.getY(p)<Math.max(.018,pigmento.getX(p)*1.02,pigmento.getZ(p)*.92))continue
   centro(m,i)
   if(meta.y>=f.p.y-.08||meta.y<v.g.matrixWorld.elements[13]||f.p.distanceToSquared(meta)>3.3)continue
   const area=Math.abs((b.z-a.z)*(c.x-a.x)-(c.z-a.z)*(b.x-a.x))
   if(area<1e-9)continue
   const preferencia=.35*meta.y+Math.min(.16,Math.sqrt(area)*16)+Math.random()*.065
   if(preferencia>mejor){mejor=preferencia;tri=i}
  }
  if(tri<0)return
  d.m=m;d.k=k;d.v=v;d.i=tri;d.rango=start
  d.t=0;d.retirada=0;d.vuelo=1.25+Math.random()*.78;d.deriva=(Math.random()-.5)*.094
  d.diametro=.024+Math.random()*.021
  const pinza=f.l.equipo==='pinza',ampolleta=f.l.equipo==='hps',panel=f.l.equipo==='panel'
  const x=(Math.random()-.5)*(pinza?.25:ampolleta?.36:.55)
  const z=pinza?(Math.floor(Math.random()*3)-1)*.069:panel?(Math.floor(Math.random()*5)-2)*.054:(Math.random()-.5)*(ampolleta?.024:.2)
  const giro=f.giro||0,co=Math.cos(giro),si=Math.sin(giro)
  d.inicio.set(f.p.x+co*x+si*z,f.p.y-(pinza?.025:ampolleta?.059:panel?.055:.044),f.p.z+co*z-si*x)
 }
 function soltar(d){d.m=d.v=null}
 function apagar(h){
  if(h.id==null)return
  for(const d of h.motas)soltar(d)
  h.id=h.f=null
 }
 function limpiar(){
  for(const h of haces)apagar(h)
  puntos.visible=false
  geo.setDrawRange(0,0)
 }
 function actualizar(fuentes,dt){
  if(!fuentes.length||ctx.prefs?.quieto){limpiar();return}
  dt=Math.max(0,Math.min(dt,.09))
  const ojo=ctx.camera.position
  for(const h of haces)h.f=null
  // El orden de cercanía puede variar al caminar. Conservar el lote por id.
  let usados=0
  for(const f of fuentes){
   if(!(f.fuerza>0)||f.p.distanceToSquared(ojo)>=25)continue
   for(const h of haces)if(h.id===f.id)h.f=f
   if(++usados===maxLuces)break
  }
  for(const h of haces)if(!h.f)apagar(h)
  if(!usados){limpiar();return}
  let n=0
  for(const f of fuentes){
   if(!(f.fuerza>0)||f.p.distanceToSquared(ojo)>=25)continue
   const h=haces.find(x=>x.f===f)||haces.find(x=>!x.f)
   if(!h)break
   if(!h.f){h.id=f.id;h.f=f;h.siguiente=0}
   const intensidad=suave((25-f.p.distanceToSquared(ojo))/12)*Math.min(1,Math.sqrt(f.fuerza))
   color.set(f.tono).lerp(blanco,.08)
   h.siguiente-=dt
   for(const d of h.motas){
    if(!d.m&&h.siguiente<=0){
     emitir(d,f)
     h.siguiente=.13+Math.random()*.09
    }
    if(!d.m)continue
    d.t+=dt
    const actual=cultivos.get(d.k)
    if(d.t>=d.vuelo+.63||!actual||actual.identidad!==d.v.identidad||!visible(d.m)){
     soltar(d);continue
    }
    const u=Math.min(1,d.t/d.vuelo),llegada=suave((u-.8)*5),avance=u*(2-u)
    if(d.retirada||actual!==d.v||d.rango!==d.m.geometry.drawRange.start){
     // Al cambiar la topología, un índice puede corresponder a otra hoja.
     // Desvanecer en el último punto válido, sin saltar al triángulo nuevo.
     d.retirada+=dt/.17
     if(d.retirada>=1){soltar(d);continue}
    }else{
     centro(d.m,d.i)
     d.pos.lerpVectors(d.inicio,meta,avance)
     d.pos.x+=Math.sin(avance*Math.PI)*d.deriva
     d.pos.z+=Math.sin(avance*2*Math.PI)*.012
    }
    const brillo=suave(u*6)*(1-suave((d.t-d.vuelo)/.63))*(.53+.34*llegada)*intensidad*(1-suave(d.retirada))
    position.setXYZ(n,d.pos.x,d.pos.y,d.pos.z)
    tinte.setXYZ(n,color.r,color.g,color.b)
    forma.setXY(n,d.diametro*(1+.26*llegada),brillo)
    n++
   }
  }
  puntos.visible=n>0
  geo.setDrawRange(0,n)
  if(n)position.needsUpdate=tinte.needsUpdate=forma.needsUpdate=true
 }
 return {actualizar,limpiar}
}
