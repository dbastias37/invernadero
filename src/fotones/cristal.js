import * as T from 'three'

// Las vitrinas se sugieren con paños de luz en la dirección reflejada.
// El espesor es visible de perfil sin tener que copiar la escena por cada vidrio.
export function cristal(claridad,encendido){
 return new T.ShaderMaterial({
  name:'Vidrio soplado',transparent:true,depthWrite:false,
  uniforms:{claridad,encendido},
  vertexShader:`
   varying vec3 N,V,local;
   void main(){
    vec4 p=vec4(position,1.);
    vec3 n=normal;
    #ifdef USE_INSTANCING
     p=instanceMatrix*p;
     n=mat3(instanceMatrix)*n;
    #endif
    vec4 mundo=modelMatrix*p;
    local=position;
    N=mat3(modelMatrix)*n;
    V=cameraPosition-mundo.xyz;
    gl_Position=projectionMatrix*viewMatrix*mundo;
   }`,
  fragmentShader:`
   varying vec3 N,V,local;
   uniform float claridad,encendido;
   float franja(float x,float ancho,float borde){
    return 1.-smoothstep(ancho,ancho+borde,abs(x));
   }
   void main(){
    vec3 n=normalize(N),v=normalize(V),r=reflect(-v,n);
    float canto=pow(1.-clamp(dot(n,v),0.,1.),1.9);
    float u=dot(r.xz,vec2(.84,.54))+.04*r.y;
    float ventana=franja(u+.34,.135,.042)*franja(r.y-.23,.36,.065)
                 *(1.-.93*franja(u+.30,.012,.009))*(1.-.89*franja(r.y-.35,.02,.015));
    float brillo=ventana*.78+franja(u-.72,.034,.036)*franja(r.y-.16,.45,.07);
    float cielo=.27+.73*claridad;
    vec3 frio=mix(vec3(.12,.21,.19),vec3(.74,.91,1.),smoothstep(-.35,.19,r.y))*cielo;
    vec3 miel=vec3(1.,.44,.085);
    #ifdef USE_INSTANCING
     float borde=franja(local.y+.97,.015,.08);
     float retorno=franja(r.y+.62,.04,.13);
     float calor=encendido*(.11+.73*canto+.52*retorno+.32*borde);
     float reflejo=brillo*(.69+.31*cielo);
     vec3 tinte=mix(frio*.26,miel,calor)+reflejo*vec3(1.15,1.1,1.)+calor*miel*.63;
     float alpha=.115+.62*canto+.15*borde+.64*reflejo+calor*.21;
    #else
     vec3 tinte=frio+brillo*.54*cielo+miel*.23;
     float alpha=.073+.39*canto+.135*brillo*cielo;
     #ifdef OPALINA
      tinte=mix(tinte,vec3(1.,.81,.54),.49);
      alpha+=.052+.31*smoothstep(.12,.98,abs(local.y));
     #endif
    #endif
    gl_FragColor=vec4(tinte,min(.92,alpha));
    #include <colorspace_fragment>
   }`
 })
}

// Brillo de la fuente, en el plano del filamento. La prueba de profundidad
// lo oculta tras el armazón, los muros y la propia pantalla de la lámpara.
export function resplandor(claridad,encendido){
 return new T.ShaderMaterial({
  name:'Resplandor del filamento',blending:T.AdditiveBlending,transparent:true,depthWrite:false,
  uniforms:{claridad,encendido},
  vertexShader:`
   varying vec2 q;
   varying float lejos;
   void main(){
    vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
    float radio=length(instanceMatrix[0].xyz);
    q=position.xy;
    lejos=smoothstep(28.,130.,-p.z/radio);
    p.xy+=q*(3.2+.6*lejos)*radio;
    p.z+=.48*radio;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec2 q;
   varying float lejos;
   uniform float claridad,encendido;
   void main(){
    float d=dot(q,q);
    float halo=.18*exp(-5.8*d)+.26*exp(-25.*d);
    float centro=(.18+.57*lejos)*exp(-65.*d);
    vec3 luz=mix(vec3(1.,.32,.048),vec3(1.,.54,.148),lejos);
    gl_FragColor=vec4(luz,encendido*(1.-.24*claridad)*(halo+centro)*(1.-smoothstep(.65,1.,d)));
    #include <colorspace_fragment>
   }`
 })
}
