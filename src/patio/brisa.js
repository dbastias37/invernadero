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
