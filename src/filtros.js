import {BufferGeometry,Float32BufferAttribute,FramebufferTexture,LinearFilter,
 LinearMipmapLinearFilter,Mesh,OrthographicCamera,ShaderMaterial,Vector2,WebGLRenderTarget} from 'three'

// Se conserva el color sRGB y el antialias del lienzo original. La copia se
// queda en la GPU. No se vuelven a dibujar las plantas, sombras ni manos.
const vertice=`
 varying vec2 coord;
 void main(){
  coord=position.xy*.5+.5;
  gl_Position=vec4(position.xy,0.,1.);
 }`
const altasLuces=`
 varying vec2 coord;
 uniform sampler2D escena;
 uniform vec2 paso;
 vec3 altas(vec2 uv){
  vec3 c=texture2D(escena,uv).rgb;
  float luz=dot(c,vec3(.28,.61,.11));
  return c*c*smoothstep(.79,.99,luz);
 }
 void main(){
  vec2 d=paso*vec2(1.,-1.);
  vec3 suma=altas(coord-paso)+altas(coord+paso)+altas(coord-d)+altas(coord+d);
  gl_FragColor=vec4(suma*.25,1.);
 }`
// Grano y viñeta se pueden mezclar directamente sobre el lienzo con alfa
// premultiplicado. Usar la misma función al combinarlos con otros ajustes.
const pelicula=`
 varying vec2 coord;
 uniform float vineta,grano,semilla;
 float ruido(vec2 p){
  vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z)-.5;
 }
 vec4 capa(){
  vec2 eje=2.*coord-1.;
  float f=1.-vineta*.44*smoothstep(.23,2.,dot(eje,eje));
  float n=grano>0.?ruido(gl_FragCoord.xy+semilla)*grano*.28:0.;
  return vec4(vec3(max(n,0.)),1.-f*(1.-abs(n)));
 }`
const revelar=pelicula+`
 uniform sampler2D escena,luces;
 uniform vec2 pixel;
 uniform float bloom,colorido,nitidez;
 void main(){
  vec3 c=texture2D(escena,coord).rgb;
  if(nitidez>0.){
   vec2 x=vec2(pixel.x,0.),y=vec2(0.,pixel.y);
   vec3 media=.25*(texture2D(escena,coord+x).rgb+texture2D(escena,coord-x).rgb+
                    texture2D(escena,coord+y).rgb+texture2D(escena,coord-y).rgb);
   // Limitar el contraste local para no dibujar contornos claros en las hojas.
   vec3 detalle=c-media;
   c+=nitidez*detalle/(1.+12.*abs(detalle));
  }
  float luma=dot(c,vec3(.2126,.7152,.0722));
  if(colorido>0.){
   float croma=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));
   c+=(c-luma)*colorido*.63*(1.-croma);
  }
  if(bloom>0.){
   vec3 halo=textureLod(luces,coord,1.).rgb*.35+textureLod(luces,coord,2.).rgb*.4+
             textureLod(luces,coord,3.).rgb*.25;
   c+=(1.-c)*halo*vec3(1.,.936,.85)*bloom*.92;
  }
  vec4 velo=capa();
  gl_FragColor=vec4(c*(1.-velo.a)+velo.rgb,1.);
 }`

function crearPasadas(renderer){
 const cam=new OrthographicCamera(-1,1,1,-1,0,1)
 const geo=new BufferGeometry()
 geo.setAttribute('position',new Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
 const u={escena:{value:null},luces:{value:null},pixel:{value:new Vector2()},paso:{value:new Vector2()},
  grano:{value:0},nitidez:{value:0},bloom:{value:0},colorido:{value:0},vineta:{value:0},semilla:{value:0}}
 function triangulo(fragmentShader){
  const m=new Mesh(geo,new ShaderMaterial({vertexShader:vertice,fragmentShader,uniforms:u,depthWrite:false,depthTest:false}))
  m.frustumCulled=false
  return m
 }
 const mascara=triangulo(altasLuces),salida=triangulo(revelar)
 const velo=triangulo(pelicula+'void main(){gl_FragColor=capa();}')
 velo.material.transparent=true;velo.material.premultipliedAlpha=true
 let foto,halo
 function soltarLuces(){
  halo?.dispose();halo=null;u.luces.value=null
 }
 function soltar(){
  soltarLuces()
  foto?.dispose();foto=null;u.escena.value=null
 }
 function dibujar(prefs,ms,previa,reusar){
  const {width:w,height:h}=renderer.domElement
  if(!w||!h)return
  u.grano.value=prefs.grano/100;u.vineta.value=prefs.vineta/100
  u.semilla.value=prefs.quieto?0:Math.floor(ms*.024)%1024
  if(!previa&&!prefs.colorido&&!prefs.nitidez&&!prefs.bloom){
   if(foto)soltar()
   const limpiar=renderer.autoClear
   renderer.autoClear=false
   try{renderer.render(velo,cam)}finally{renderer.autoClear=limpiar}
   return
  }
  if(!foto||foto.image.width!==w||foto.image.height!==h){
   soltar()
   foto=new FramebufferTexture(w,h)
   foto.minFilter=foto.magFilter=LinearFilter
   u.escena.value=foto
   u.pixel.value.set(1/w,1/h)
   reusar=false
  }
  if(!reusar){
   // Al reutilizar una textura ya enlazada, Three r175 puede conservar
   // activa la unidad del halo. La copia siempre escribe en la unidad 0.
   renderer.state.activeTexture(renderer.getContext().TEXTURE0)
   renderer.copyFramebufferToTexture(foto)
  }
  if(prefs.bloom){
   if(!halo){
    // Máscara de altas luces a 1/4 de lado como máximo. Los mipmaps de la
    // máscara difunden la luz a tres radios sin encadenar desenfoques.
    const k=Math.min(.25,480/Math.max(w,h))
    const x=Math.max(1,Math.round(w*k)),y=Math.max(1,Math.round(h*k))
    halo=new WebGLRenderTarget(x,y,{depthBuffer:false,generateMipmaps:true,minFilter:LinearMipmapLinearFilter})
    u.luces.value=halo.texture
    u.paso.value.set(.25/x,.25/y)
    reusar=false
   }
   if(!reusar){
    renderer.setRenderTarget(halo)
    try{renderer.render(mascara,cam)}finally{renderer.setRenderTarget(null)}
   }
  }else if(halo)soltarLuces()
  u.bloom.value=prefs.bloom/100
  u.colorido.value=prefs.colorido/100;u.nitidez.value=prefs.nitidez/100
  renderer.render(salida,cam)
 }
 return {dibujar,soltar}
}

export function crearFiltros(renderer,prefs){
 let pasadas,activos=false
 function ajustar(){
  activos=!!(prefs.grano||prefs.bloom||prefs.colorido||prefs.nitidez||prefs.vineta)
  if(!activos)pasadas?.soltar()
 }
 ajustar()
 return {ajustar,get activos(){return activos},
  aplicar(ms,previa=false,reusar=false){
   if(!activos)return
   pasadas??=crearPasadas(renderer)
   pasadas.dibujar(prefs,ms,previa,reusar)
  }}
}
