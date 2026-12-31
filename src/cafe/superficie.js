import * as T from 'three'

// La superficie media la resuelve el volumen. Las oscilaciones son locales,
// en metros, y se apagan al tocar la pared. El mismo campo da altura y pendiente.
const ondas=`
 uniform vec3 ejeU, ejeV;
 uniform float reloj, agitacion, caudal;
 uniform vec2 impacto;
 float olas(vec2 p) {
  float t = reloj;
  float vaiven = sin(dot(p,vec2(65.,39.))-t*8.3)
               + .63*sin(dot(p,vec2(-37.,107.))+t*11.1)
               + .21*cos(dot(p,vec2(130.,-92.))-t*15.)
               + .074*sin(dot(p,vec2(-272.,136.))+t*22.);
  float d = length(p-impacto);
  float anillos = sin(d*448.-t*38.) * exp(-d*24.) * smoothstep(.002,.009,d);
  float hueco = exp(-d*d*18500.);
  return agitacion*.00165*vaiven + caudal*(.0017*anillos-.0032*hueco);
 }
`
const relieve=`
 vec2 pCafe=vec2(dot(position,ejeU),dot(position,ejeV));
 float radio=length(uv-.5)*2.;
 float amplitud=1.-smoothstep(.74,1.,radio);
 float alturaCafe=amplitud*olas(pCafe);
 vec2 paso=vec2(.0004,0.);
 vec2 gradiente=vec2(olas(pCafe+paso.xy)-olas(pCafe-paso.xy),
                     olas(pCafe+paso.yx)-olas(pCafe-paso.yx))/.0008;
 vec2 borde=2.*(uv-.5)*smoothstep(.89,1.,radio);
 vec2 pendiente=amplitud*gradiente+.19*borde;
 objectNormal=normalize(normal-ejeU*pendiente.x-ejeV*pendiente.y);
`
// El brillo depende del vector reflejado y de la luz que recibe el café.
// Dos fuentes difusas, una fría y otra cálida, sin estampar formas sobre la taza.
const reflejo=`
 vec3 haciaOjo=normalize(vViewPosition);
 vec3 reflejada=reflect(-haciaOjo,normal);
 float fresnel=.023+.977*pow(1.-clamp(dot(haciaOjo,normal),0.,1.),5.);
 vec2 cielo=(reflejada.xy-vec2(.24,.55))*vec2(4.8,2.8);
 float suave=exp(-dot(cielo,cielo))*smoothstep(.0,.55,-reflejada.z);
 float brillo=pow(max(dot(reflejada,normalize(vec3(-.23,.37,-.9))),0.),85.);
 vec2 foco=(reflejada.xy-vec2(-.085,.52))*vec2(26.,7.);
 vec2 alto=(reflejada.xy-vec2(.29,.84))*vec2(7.,32.);
 float destello=(exp(-dot(foco,foco))+.83*exp(-dot(alto,alto)))*smoothstep(.0,.32,-reflejada.z);
 float luz=clamp(10.*length(totalDiffuse),.12,1.);
 vec3 rebote=vec3(.075,.095,.13)+suave*vec3(1.08,1.38,1.68)+brillo*vec3(2.1,1.8,1.38);
 outgoingLight+=luz*(min(fresnel,.26)*rebote+.31*destello*vec3(1.,.95,.87));
`
export function superficie(espuma,u,v){
 const material=new T.MeshStandardMaterial({map:espuma,roughness:.21,side:T.DoubleSide})
 const uniforms={ejeU:{value:u},ejeV:{value:v},reloj:{value:0},agitacion:{value:0},caudal:{value:0},impacto:{value:new T.Vector2()}}
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms)
  shader.vertexShader=ondas+shader.vertexShader
   .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+relieve)
   .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=normal*alturaCafe;')
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',reflejo+'\n#include <opaque_fragment>')
 }
 function mover(t,fuerza,flujo,x,z){
  uniforms.reloj.value=t
  uniforms.agitacion.value=fuerza
  uniforms.caudal.value=flujo
  uniforms.impacto.value.set(x,-z)
 }
 return {material,mover}
}
