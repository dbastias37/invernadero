import * as T from 'three'
import {ejemplaresFoto,laminasFoto} from './detalle.js'

// En un limbo ancho los pliegues pueden coincidir justo con cada segunda
// fila de la vista normal. Una spline aproxima los bordes y pasa exactamente
// por las inserciones de la nervadura central. Los extremos siguen unidos.
function limbo(x,y,{b,n,m,h,N,M},posicion){
 const centro=(m-1)/2
 for(let j=0;j<=N;j++){
  const u=n*j/N,i=Math.min(n-1,Math.floor(u)),t=u-i,s=1-t
  const a=b+i*m,sube=j>N/2,extremo=sube?b+n*m:b
  const d=Math.min(u,n-u),fila=h+j*M
  for(let k=0;k<m;k++){
   const borde=Math.abs(k/centro-1)**3*Math.min(1,d)*.85
   for(let l=0;l<3;l++){
    const A=x[(i?a-m+k:a+k)*3+l],B=x[(a+k)*3+l]
    const C=x[(a+m+k)*3+l],D=x[(i+1<n?a+2*m+k:a+m+k)*3+l]
    const curva=B+s*t*(s*(C-A)-t*(D-B))*.5+(C-B)*t*t*(3-2*t)
    const suave=(s*s*s*A+(4-6*t*t+3*t*t*t)*B+(4-6*s*s+3*s*s*s)*C+t*t*t*D)/6
    y[(fila+2*k)*3+l]=curva+(suave-curva)*borde
   }
  }
  // Perfil redondeado de la punta cuando los dos márgenes convergen.
  if(posicion&&d>0&&d<1){
   let ancho=0
   for(let k=0;k<3;k++)ancho+=(x[3*extremo+k]-x[3*(extremo+m-1)+k])**2
   if(ancho<1e-10)for(let k=0;k<m;k++)for(let l=0;l<3;l++){
    const p=3*(fila+k*2)+l,c=y[3*(fila+m-1)+l]
    y[p]=c+(y[p]-c)*d**(-.52)
   }
  }
  for(let k=1;k<M;k+=2)for(let l=0;l<3;l++){
   const p=3*(fila+k)+l
   y[p]=(9*(y[p-3]+y[p+3])-y[k===1?p-3:p-9]-y[k===M-2?p+3:p+9])/16
  }
 }
}

// Las curvas se subdividen sobre la malla que está creciendo en este instante.
// Se conservan las inserciones y los cortes, incluso en ejemplares podados.
function tejido(geo){
 const ix=geo.index.array,total=geo.userData.indicesCerca??ix.length
 const hojas=laminasFoto.get(geo)||[],filas=[],anchas=[]
 let cantidad=geo.attributes.position.count,i=0
 const indices=[]
 for(const {b,n,m,cerrar,manual} of hojas){
  // Solo refinar cuadrículas completas. Una lámina recortada por la
  // tierra o una perforación natural conserva su triangulación exacta.
  if(n>18||m>14||cantidad>45000)continue
  while(i<total&&ix[i]<b)indices.push(ix[i++],ix[i++],ix[i++])
  const columnas=cerrar?m:m-1,fin=i+6*n*columnas
  if(fin>total||ix[i]!==b||ix[fin-1]!==b+n*m-(cerrar?1:2))continue
  if(!cerrar&&m>=5&&m%2===1&&n>=8&&cantidad<24000){
   const h=cantidad,N=4*n,M=m*2-1
   anchas.push({b,n,m,h,N,M})
   cantidad+=(N+1)*M
   for(let j=0;j<N;j++)for(let k=0;k<M-1;k++){
    const a=h+j*M+k,d=a+M
    if(manual)indices.push(a,a+1,d+1,d+1,d,a)
    else indices.push(a,d,d+1,d+1,a+1,a)
   }
   i=fin
   continue
  }
  for(let j=0;j<n;j++){
   const a=b+j*m,d=a+m,h=cantidad
   filas.push({a,h,m,antes:j?a-m:a,despues:j+1<n?d+m:d})
   cantidad+=m
   for(let k=0;k<columnas;k++){
    const l=(k+1)%m
    if(manual)indices.push(a+k,a+l,h+l,h+l,h+k,a+k,h+k,h+l,d+l,d+l,d+k,h+k)
    else indices.push(a+k,h+k,h+l,h+l,a+l,a+k,h+k,d+k,d+l,d+l,h+l,h+k)
   }
  }
  i=fin
 }
 while(i<total)indices.push(ix[i++])
 const g=new T.BufferGeometry(),actualizar=[]
 g.setIndex(indices)
 function ampliar(original,curva){
  const destino=new T.BufferAttribute(new Float32Array(3*cantidad),3)
  let version=-1
  const copiar=()=>{
   if(version===original.version)return
   // Las guías colgantes interpolan su posición en el atributo original.
   if(original===geo.attributes.position)g.boundingBox=g.boundingSphere=null
   version=original.version
   const x=original.array,y=destino.array
   y.set(x)
   for(const {a,h,m,antes,despues} of filas)for(let k=0;k<3*m;k++){
    const suma=x[3*a+k]+x[3*(a+m)+k]
    y[3*h+k]=curva?(9*suma-x[3*antes+k]-x[3*despues+k])/16:suma*.5
   }
   for(const hoja of anchas)limbo(x,y,hoja,curva)
   destino.needsUpdate=true
  }
  copiar()
  actualizar.push(copiar)
  return destino
 }
 for(const k of ['position','normal','color']){
  g.setAttribute(k,ampliar(geo.attributes[k],k==='position'))
  if(geo.morphAttributes[k])g.morphAttributes[k]=geo.morphAttributes[k].map(a=>ampliar(a,k==='position'))
 }
 if(geo.attributes.foliar){
  const uvHoja=ampliar(geo.attributes.foliar,false)
  for(let i=0;i<uvHoja.array.length;i++)uvHoja.array[i]/=255
  g.setAttribute('foliar',uvHoja)
 }
 if(geo.attributes.flexibilidad){
  const pesos=ampliar(geo.attributes.flexibilidad,false)
  for(let i=0;i<pesos.array.length;i++)pesos.array[i]/=127
  g.setAttribute('flexibilidad',pesos)
 }
 const uv=new T.BufferAttribute(new Uint8Array(2*cantidad),2,true)
 for(const {b,n,m,cerrar} of hojas)if(!cerrar)for(let j=0;j<=n;j++)for(let k=0;k<m;k++)
  uv.setXY(b+j*m+k,j/n,.1+.9*k/(m-1))
 for(const {a,h,m} of filas)for(let k=0;k<m;k++)uv.setXY(h+k,(uv.getX(a+k)+uv.getX(a+m+k))*.5,uv.getY(a+k))
 for(const {h,N,M} of anchas)for(let j=0;j<=N;j++)for(let k=0;k<M;k++)
  uv.setXY(h+j*M+k,j/N,.1+.9*k/(M-1))
 g.setAttribute('uv',uv)
 return {g,actualizar}
}

// Respetar la greda, el esmalte y los mapas de relieve de la maceta real.
// Las piezas facetadas a propósito (Pliegue) no se redondean.
function torno(geo){
 const {points,segments,phiStart,phiLength}=geo.parameters
 const g=new T.LatheGeometry(points,segments*2,phiStart,phiLength)
 const color=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
 for(let i=0;i<color.count;i++){
  const j=i%points.length
  color.copyAt(i,geo.attributes.color,j)
  g.attributes.uv.setY(i,geo.attributes.uv.getY(j))
 }
 g.setAttribute('color',color)
 return {g,actualizar:[]}
}

// Acabado sobre el material estándar para conservar luces, sombras y sanidad.
// Atenuar las nervaduras antes de que sean más finas que un píxel.
function acabado(shader){
 const cabecera='varying vec2 hojaFoto; varying vec3 posicionFoto;\n'
 shader.vertexShader=cabecera+shader.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  hojaFoto=uv; posicionFoto=position;`)
 shader.fragmentShader=cabecera+`
  float motaFoto(vec2 p){
   vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
   a+=dot(a,a.yzx+33.33);
   return fract((a.x+a.y)*a.z);
  }
  float granoFoto(vec2 p){
   vec2 q=floor(p),f=fract(p);
   f=f*f*(3.-2.*f);
   float a=mix(motaFoto(q),motaFoto(q+vec2(1.,0.)),f.x);
   float b=mix(motaFoto(q+vec2(0.,1.)),motaFoto(q+1.),f.x);
   return (mix(a,b,f.y)-.5)*(1.-smoothstep(.37,1.65,length(fwidth(p))));
  }
  `+shader.fragmentShader
  .replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 xy=(posicionFoto.xz+vec2(.781,.463)*posicionFoto.y)*920.;
   float grano=granoFoto(xy)+.61*granoFoto(xy*2.7);
   float parches=granoFoto(xy*.17);
   float u=hojaFoto.x,k=abs((hojaFoto.y-.55)/.45);
   float fase=(u-.145*k-.027*k*k+.008*sin(u*21.+k*8.)+.007*parches)*7.;
   float costilla=1.-smoothstep(.009,.03+fwidth(k),k);
   float ramal=1.-smoothstep(.007,.022+fwidth(fase),abs(fract(fase+.5)-.5));
   float subfase=7.*(k-.56*abs(fract(fase+.5)-.5)+.029*sin(31.*u)+.032*parches);
   float red=(1.-smoothstep(.008,.024+fwidth(subfase),abs(fract(subfase+.5)-.5)))*(1.-smoothstep(.07,.45,fwidth(subfase)));
   float hoja=step(.05,hojaFoto.y)*smoothstep(.84,1.16,diffuseColor.g/(.0001+diffuseColor.r));
   float vena=hoja*(1.-smoothstep(.62,.98,k))*(1.-smoothstep(.04,.29,fwidth(fase)))*
     (.29*costilla*(1.-.8*u)+.15*ramal+.075*red);
   diffuseColor.rgb*=1.+.102*grano+.091*parches+vena;
   diffuseColor.rgb+=vec3(.048,.045,.013)*vena;`)
  .replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   float relieve=.114*grano+.12*parches+.7*vena;
   normal=normalize(normal-vec3(dFdx(relieve),dFdy(relieve),0.));`)
  // Una fracción de la luz atraviesa el limbo a contraluz. El mismo
  // sol de la escena fija su color e intensidad y la copa la atenúa.
  .replace('#include <lights_fragment_end>',`
   #include <lights_fragment_end>
   #if NUM_DIR_LIGHTS > 0
    float dorso=max(0.,-dot(normal,directionalLights[0].direction));
    vec3 paso=diffuseColor.rgb*directionalLights[0].color*vec3(.057,.067,.03);
    reflectedLight.indirectDiffuse+=paso*hoja*(.21+.79*dorso)*(1.-vena);
   #endif`)
}

// El encuadre puede contener un bancal, dos ejemplares en el mismo tiesto,
// plantas de la vitrina o ningún cultivo. No se sustituye la escena.
export function detalleFotografico(){
 const cache=new Map(),frustum=new T.Frustum(),proyeccion=new T.Matrix4()
 const caja=new T.Box3()
 let turno=0
 function retirar(m,v){
  v.g.dispose()
  v.acabado?.dispose()
  cache.delete(m)
 }
 function dibujar(scene,cam,render){
  cam.updateMatrixWorld()
  frustum.setFromProjectionMatrix(proyeccion.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  const plantas=[],cambios=[]
  turno++
  function mejorar(m,maceta=false){
   const geo=m.geometry,material=m.material
   if(!m.isMesh||m.isInstancedMesh||!geo.attributes.color||!material.isMeshStandardMaterial)return
   if(maceta?geo.type!=='LatheGeometry'||material.flatShading||!material.normalMap:!geo.userData.bandas||!geo.index)return
   let v=cache.get(m)
   if(v&&v.turno===turno)return
   if(v&&v.original!==geo){retirar(m,v);v=null}
   if(!v){
    v=maceta?torno(geo):tejido(geo)
    if(!maceta){
     v.acabado=material.clone()
     // clone() no copia el receptor de sombra de copa.
     v.acabado.onBeforeCompile=(shader,renderer)=>{
      material.onBeforeCompile(shader,renderer)
      // Un reemplazo del material puede conservar la geometría sin el shader foliar.
      if(!shader.uniforms.vasos)acabado(shader)
     }
     v.acabado.customProgramCacheKey=()=>material.customProgramCacheKey()+'-foto'
     v.acabado.roughness=.68
    }
    v.original=geo
    cache.set(m,v)
   }
   v.turno=turno
   for(const f of v.actualizar)f()
   cambios.push({m,geo,material})
   m.geometry=v.g
   if(v.acabado)m.material=v.acabado
  }
  try{
   scene.traverseVisible(raiz=>{
    if(!raiz.isGroup)return
    const datos=ejemplaresFoto.get(raiz)
    if(!datos)return
    raiz.updateWorldMatrix(true,false)
    caja.setFromObject(raiz)
    if(caja.isEmpty()||!frustum.intersectsBox(caja))return
    plantas.push({...datos,raiz,centro:caja.getCenter(new T.Vector3()),tamano:caja.getSize(new T.Vector3())})
    raiz.traverseVisible(m=>mejorar(m))
    if(!datos.bancal)for(const m of raiz.parent.parent?.children||[])mejorar(m,true)
   })
   return render(plantas)
  }finally{
   for(const {m,geo,material} of cambios){m.geometry=geo;m.material=material}
   for(const [m,v] of cache)if(v.turno!==turno)retirar(m,v)
  }
 }
 function soltar(){for(const [m,v] of cache)retirar(m,v)}
 return {dibujar,soltar}
}
