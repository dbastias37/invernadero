import * as T from 'three'

// Misma deformación en el pase de luz y en el de profundidad. El campo es
// continuo a lo largo de tallos, ramas y pétalos y vale cero en la raíz.
export function brisa(){
 const tiempo={value:0},fuerza={value:0},flores=[]
 function programa(shader){
  Object.assign(shader.uniforms,{relojPatio:tiempo,brisaPatio:fuerza})
  shader.vertexShader='uniform float relojPatio, brisaPatio;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   float t=relojPatio;
   float altura=max(0.,transformed.y);
   float fase=transformed.x*.93+transformed.z*1.31;
   float oleada=sin(1.8*t+fase)+.4*sin(t*3.74-fase*1.7)+.13*sin(6.6*t+fase*4.);
   float flexion=altura/(1.+altura*.28);
   float amplitud=flexion*brisaPatio*(.047+.044*oleada);
   transformed.x+=amplitud*.64;
   transformed.z+=amplitud+.025*flexion*brisaPatio*sin(fase+t*2.6);
   transformed.y-=amplitud*amplitud*.42;
   #include <project_vertex>`)
 }
 const sombra=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
 sombra.onBeforeCompile=programa
 function animar(malla){
  malla.material.onBeforeCompile=programa
  malla.customDepthMaterial=sombra
  malla.raycast=()=>{}
  if(malla.morphTargetInfluences)flores.push(malla)
 }
 function paso(dt,clima,quieto){
  if(!quieto)tiempo.value+=dt
  fuerza.value=quieto?0:clima.viento*(.76+.21*Math.sin(tiempo.value*.61))
  for(const flor of flores)flor.morphTargetInfluences[0]=1-clima.apertura
 }
 return {animar,paso}
}

export function lluviaExterior(raiz,azar){
 const posiciones=[],semillas=[],trasero=[]
 function zona(x,z,w,d,n){
  for(let i=0;i<n;i++){
   const a=x+w*azar(),b=z+d*azar(),h=azar(),v=azar()
   posiciones.push(a,.01,b,a+.028,.11+.075*v,b+.034)
   semillas.push(h,v,h,v)
   const fondo=Number(x>20)
   trasero.push(fondo,fondo)
  }
 }
 zona(20.62,-2.45,4.6,14.5,520)
 // Las demás caras están fuera del contorno de cualquier ampliación.
 zona(-4.6,-2,4.34,14,440)

 for(const z of [-2.88,9.84])zona(8.5,z,21.6,2.65,460)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(posiciones,3))
 geo.setAttribute('gota',new T.Float32BufferAttribute(semillas,2))
 geo.setAttribute('trasero',new T.Float32BufferAttribute(trasero,1))
 const uniforms={t:{value:0},opacidad:{value:0},extra:{value:0}}
 const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
  vertexShader:`attribute vec2 gota;attribute float trasero;uniform float t,extra;
   void main(){
    vec3 p=position;
    p.y+=5.8*fract(gota.x-t*(1.06+gota.y*.44));
    p.x+=extra*trasero;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`uniform float opacidad;void main(){
    gl_FragColor=vec4(.61,.8,.9,opacidad);
    #include <colorspace_fragment>
   }`})
 const m=new T.LineSegments(geo,mat)
 m.name='Lluvia exterior';m.frustumCulled=false;m.raycast=()=>{};m.visible=false
 raiz.add(m)
 return (dt,lluvia,extra,quieto)=>{
  m.visible=lluvia>.02
  uniforms.extra.value=extra
  uniforms.opacidad.value=lluvia*(quieto?.095:.35)
  if(m.visible)uniforms.t.value=(uniforms.t.value+dt*(quieto?.35:1))
 }
}
