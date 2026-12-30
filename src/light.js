import {luzReflejada} from './materiales/mapas.js'
import {circuitosTecho} from './fotones/filas.js'
import {T,geom,glass,group,v,color,rand,pi,texture} from './art.js'
import {solar} from './time.js'
import {testero} from './physics.js'
export function lighting(scene,renderer,lamps){
 const sun=new T.DirectionalLight(0xffebce,3.2), skyLight=new T.HemisphereLight(0xfff8e8,0xcead8f,1.65)
 scene.add(sun,sun.target,skyLight)
 sun.target.position.set(9,0,4.8)
 sun.castShadow=true
 // PCF suavizado filtra en texeles. Un paso mayor ensancha ligeramente la penumbra.
 sun.shadow.mapSize.set(2048,2048)
 sun.shadow.intensity=.88
 Object.assign(sun.shadow.camera,{left:-15,right:15,top:12,bottom:-12,near:1,far:75})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.013;sun.shadow.bias=-.00010
 renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap
 scene.fog=new T.FogExp2(0xc0dfdf,.017)
 const fog=scene.fog
 const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
 uniforms:{nubosidad:{value:new T.Vector4()},sun:{value:v()},day:{value:0},horizon:{value:fog.color},zenith:{value:color(0x548bc3)}},
 vertexShader:`varying vec3 p;void main(){p=position; gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 p;uniform vec3 sun,zenith,horizon; uniform float day;uniform vec4 nubosidad;
 float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){
 vec3 d=normalize(p);float s=max(dot(sun,d),0.);
 vec3 c=mix(horizon,zenith,pow(clamp(d.y*1.55,0.,1.),.65));
 vec2 u=d.xz/(.12+max(d.y,0.))*3.0;
 vec2 estrellas=u;
 u+=vec2(nubosidad.x*.23,nubosidad.x*.071);
 float f=noise(u)*.56+noise(u*2.6)*.28+noise(u*5.6)*.12+noise(u*11.)*.04;
 float capa=smoothstep(.47,.65,f)*smoothstep(.0,.24,d.y);
 float tapa=mix(capa,nubosidad.w,smoothstep(.86,.998,s));
 float cubierta=nubosidad.z;
 vec3 nube=mix(vec3(.055,.08,.12),vec3(1.,.975,.90),day)*(.64+.46*f)*(1.-cubierta*.47);
 c=mix(c,nube,min(1.,nubosidad.y*.88*tapa+cubierta));
 c+=day*(1.-cubierta)*(1.-.92*nubosidad.w)*vec3(1.,.68,.36)*(.35*pow(s,10.)+.45*pow(s,90.)+2.*smoothstep(.99948,.9996,s));
 c+=(1.-day)*(1.-cubierta)*step(.999,hash(floor(estrellas*110.)))*.48;
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`})
 const sky=geom(scene,new T.SphereGeometry(90,40,24),skyMat);sky.castShadow=false;sky.renderOrder=-2
 let lights=[]
 for(const [x,y,z,k] of [[3.8,2.17,4.7,15],[11,2.85,4.5,13],[17.5,3,5,11.5],[-1.34,2.18,4.8,12]]){
  let l=new T.PointLight(0xffcd8c,0,9,1.7);l.position.set(x,y,z);scene.add(l);lights.push([l,k])
 }
 const filas=circuitosTecho(lamps)
 function regular(fila,dia,inicio,fin){
  const izq=fila[0].nivel,der=fila[1].nivel,suma=izq+der
  for(const f of fila)f.regular(dia)
  // Mantener los mismos tres emisores interiores. Al apagar una fila
  // desplazar su centro ponderado sobre la otra y reducir el alcance.
  for(let i=inicio;i<fin;i++){
   const [l,k]=lights[i]
   if(suma>.001)l.position.z=(2.26*izq+7.34*der)/suma
   l.intensity=k*(1-dia*.91)*suma*.5
   l.distance=9+(i===2?(testero-20.4)*.5:0)-2.4*Math.abs(izq-der)
  }
 }
 const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
 let prev=-1,fondo=20.4
 return (h,camera,c)=>{
  sky.position.copy(camera.position)
  const day=smooth(h,5.6,7.2)*(1-smooth(h,20,21.6))
  const claridad=day*(1-.52*(c?.cubierto||0))
  regular(filas.tienda,claridad,0,1)
  regular(filas.invernadero,claridad,1,3)
  lamps.regular(claridad)
  if(fondo!==testero){
   fondo=testero
   const extra=(fondo-20.4)/2
   sun.target.position.x=9+extra
   Object.assign(sun.shadow.camera,{left:-15-extra,right:15+extra,top:12+extra,bottom:-12-extra})
   sun.shadow.camera.updateProjectionMatrix()
   renderer.shadowMap.needsUpdate=true
   lights[2][0].position.x=17.5+extra
  }else if(h===prev&&!c&&skyMat.uniforms.nubosidad.value.x===0)return
  prev=h
  const dir=solar(h),high=smooth(dir[1],0,.6)
  sun.position.copy(sun.target.position).addScaledVector(v(...dir),36)
  sun.intensity=3.45*smooth(dir[1],0,.24)
  sun.color.set(0xff9d56).lerp(color(0xfff2db),high)
  skyLight.intensity=.57+day*1.36
  skyLight.color.set(0x92bde8).lerp(color(0xe7f5ff),day)
  skyLight.groundColor.set(0x697387).lerp(color(0xe3bf9e),day)
  fog.color.set(0x304b68).lerp(color(0xfac096),day).lerp(color(0xc6e5ed),high)
  skyMat.uniforms.zenith.value.set(0x0a1833).lerp(color(0x428cc7),day)
  skyMat.uniforms.sun.value.set(...dir);skyMat.uniforms.day.value=day
  const gris=c?.cubierto||0
  luzReflejada(day,gris)
  skyMat.uniforms.nubosidad.value.set(c?.fase||0,c?.nubes||0,gris,c?.velo||0)
  sun.intensity*=c?.sol??1
  skyLight.intensity*=1-.22*gris
  fog.density=.017+.025*gris+.056*(c?.bruma||0)
  fog.color.lerp(color(0xbacbd1),gris*day)
  skyMat.uniforms.zenith.value.lerp(color(0x728996),gris*day)
  glass.uniforms.day.value=day
  lights[3][0].intensity=lights[3][1]*(1-claridad*.91)
 }
}
