import * as T from 'three'

// Una sola textura repetible para todas las piezas. R: grano de la piel.
// G: poros y lenticelas. B: variación de escala media. A: polvo fino.
let ruido
function grano(){
 if(ruido)return ruido
 const N=256, datos=new Uint8Array(N*N*4)
 let seed=72041
 function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 const campos=[8,16,32,64,128].map(n=>{
  const v=Float32Array.from({length:n*n},rand)
  return (x,y)=>{
   const i=x*n/N,j=y*n/N,a=i|0,b=j|0,c=(a+1)%n,d=(b+1)%n
   const f=i-a,g=j-b
   return ((1-f)*v[a+b*n]+f*v[c+b*n])*(1-g)+((1-f)*v[a+d*n]+f*v[c+d*n])*g
  }
 })
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const i=(y*N+x)*4,[a,b,c,d,e]=campos.map(fun=>fun(x,y)),f=rand()
  datos[i]=255*(c*.24+d*.25+e*.24+f*.27)
  datos[i+1]=0
  datos[i+2]=255*(a*.56+b*.29+c*.15)
  datos[i+3]=255*rand()
 }
 for(let i=0;i<870;i++){
  const x=rand()*256,y=rand()*256,r=.58+rand()**4*2.65,q=.6+.4*rand()
  for(let a=-4;a<5;a++)for(let b=-4;b<5;b++){
   const u=Math.floor(x)+a,v=Math.floor(y)+b,k=((u&255)+256*(v&255))*4+1
   const t=Math.max(0,Math.min(1,r-Math.hypot((u-x)*.84,(v-y)*1.18)))
   datos[k]=Math.max(datos[k],255*t*q)
  }
 }
 ruido=new T.DataTexture(datos,N,N)
 ruido.wrapS=ruido.wrapT=T.RepeatWrapping
 ruido.magFilter=T.LinearFilter;ruido.minFilter=T.LinearMipmapLinearFilter
 ruido.generateMipmaps=true;ruido.needsUpdate=true;ruido.userData.compartido=true
 return ruido
}

const materiales=new Map()
export function piel(acabado){
 if(materiales.has(acabado))return materiales.get(acabado)
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:acabado,side:T.DoubleSide})
 m.name='Cosecha · epidermis'
 m.userData.compartido=true
 m.onBeforeCompile=shader=>{
  shader.uniforms.granoFruta={value:grano()}
  const vars='varying vec3 vPiel, vLocal, vOrient;\n'
  shader.vertexShader=vars+'attribute vec3 piel;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vLocal=position*13.8; vOrient=normal;
   vPiel=piel;
  `)
  shader.fragmentShader=vars+'uniform sampler2D granoFruta;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec4 a=texture2D(granoFruta,vLocal.xy+vLocal.z*vec2(.37,-.17));
   vec4 b=texture2D(granoFruta,vLocal.yz*1.46+vLocal.x*vec2(.15,.36));
   float detalle=vPiel.y;
   float ruido=(a.r-.5)*1.2+(b.r-.5)*.8+(a.a-.5)*.31;
   float nube=a.b+b.b-1.;
   vec3 eje=vOrient*vOrient;
   float arriba=texture2D(granoFruta,vLocal.xz*1.16).g;
   float pecas=max(a.g*eje.z,max(b.g*eje.x,arriba*eje.y));
   diffuseColor.rgb*=1.+(ruido*.47+nube*.38)*abs(detalle);
   if(detalle>0.)diffuseColor.rgb*=1.-vec3(.55,.69,.74)*pecas*detalle;
   else diffuseColor.rgb+=vec3(.39,.248,.135)*pecas*abs(detalle);
   // Cada mancha comparte coordenadas con la deformación de la pulpa.
   float lesion=vPiel.x+ruido*.18+nube*.17;
   float cerco=smoothstep(-.14,.12,lesion);
   float centro=smoothstep(.04,.33,lesion);
   float moho=smoothstep(.45,.73,lesion+ruido*.4+nube*.28)*min(1.,vPiel.z);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.235,.102,.025)*(1.+ruido*.5),cerco*.68);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.047,.022,.012)*(1.+ruido*.94+nube*.75),centro*.94);
   vec3 colonia=mix(vec3(.095,.16,.099),vec3(.72,.727,.51),smoothstep(.32,.7,a.b+ruido*.75));
   if(vPiel.z>1.3)colonia*=vec3(.49,.95,.97);
   diffuseColor.rgb=mix(diffuseColor.rgb,colonia,moho*.94);
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=clamp(roughnessFactor+ruido*.17+moho*.35-centro*.21,.27,1.);
  `)
 }
 materiales.set(acabado,m)
 return m
}
