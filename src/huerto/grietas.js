import {BufferAttribute} from 'three'
import {azar} from '../estudio/malla.js'

// Coordenadas continuas sobre el relieve. El peso cero excluye la perlita,
// los terrones y las fibras. La misma semilla conserva el patrón al regar.
export function superficieSeca(geo,r,semilla){
 const pos=geo.attributes.position,base=geo.userData.bandas[1]
 const uv=new BufferAttribute(new Float32Array(pos.count*3),3)
 const x=azar(semilla,'arcilla')*15,z=azar(semilla,'limo')*15
 for(let i=0;i<base;i++)uv.setXYZ(i,x+pos.getX(i)/r,z+pos.getZ(i)/r,1)
 geo.setAttribute('arcilla',uv)
}

// La distancia a los dos centros vecinos delimita una red de fisuras.
// El ruido modula el ancho y corta los ramales finos al recuperar humedad.
export const grietas=`
 varying vec3 capaArcilla;
 vec2 grumo(vec2 p){
  vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.xx+a.yz)*a.zy);
 }
 float surco(float agua){
  if(agua>=.31||capaArcilla.z<.5)return 0.;
  float seco=1.-smoothstep(.03,.31,agua);
  vec2 p=capaArcilla.xy*3.8;
  p+=.058*sin(p.yx*5.+p*.8)+.018*sin(18.*p.yx)+.009*cos(37.*p);
  vec2 celda=floor(p),f=fract(p);
  float a=5.,b=5.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
   vec2 paso=vec2(float(i),float(j));
   vec2 d=paso+.14+.72*grumo(celda+paso)-f;
   float r=dot(d,d);
   b=min(b,max(a,r));a=min(a,r);
  }
  float ancho=.017+.034*seco+.016*sin(p.x*3.+p.y*4.)+.009*sin(p.y*11.);
  float h=(sqrt(b)-sqrt(a))/ancho;
  return seco*(.67*(1.-smoothstep(.08,1.,h))+.24*(1.-smoothstep(.7,2.5,h)));
 }`

export function secado(material){
 const humedad={value:1}
 material.onBeforeCompile=shader=>{
  shader.uniforms.humedadSuelo=humedad
  shader.vertexShader='attribute vec3 arcilla; varying vec3 capaArcilla;\n'+shader.vertexShader
   .replace('#include <begin_vertex>','#include <begin_vertex>\n capaArcilla=arcilla;')
  shader.fragmentShader='uniform float humedadSuelo;\n'+grietas+'\n'+shader.fragmentShader
   .replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=1.-surco(humedadSuelo);')
 }
 return humedad
}
