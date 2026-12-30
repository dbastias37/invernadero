import * as T from 'three'
import {suave} from './escultura.js'
const {sqrt,sin,cos,max,min,abs,floor,PI}=Math
// Cada pelo nace en coordenadas baricéntricas de una cara real. Su tangente
// se transporta en las dos aristas de esa cara, incluyendo las correcciones de
// forma y las rotaciones de las muñecas. La punta cede con la inercia.
export function fibras(rig,cuerpo,densidad=1){
 const g=rig.m.geometry,{position:p,color,normal:n}=g.attributes,I=g.index.array
 let sem=1459846
 const rnd=()=>((sem=Math.imul(sem,1664525)+1013904223>>>0)/4294967296)
 const V=()=>new T.Vector3(),a=V(),b=V(),c=V(),dir=V(),norm=V(),tmp=V(),base=V(),u=V(),v=V()
 // Reservar una sola vez para el manto habitual de Amiga. Si la escultura
 // o densidad requiere más fibra se amplían las vistas sin volver a sembrar.
 const TipoIndice=p.count<=65536?Uint16Array:Float32Array
 let capacidad=Math.max(0,Math.ceil(I.length*.6*densidad)),total=0
 let raices=new TipoIndice(3*capacidad),pesos=new Float32Array(4*capacidad)
 let estilo=new Float32Array(4*capacidad),tonos=new Float32Array(3*capacidad)
 function ampliar(arr,tam){
  const copia=new arr.constructor(tam*capacidad);copia.set(arr);return copia
 }
 for(let j=0;j<I.length;j+=3){
  const ia=I[j],ib=I[j+1],ic=I[j+2]
  a.fromBufferAttribute(p,ia);b.fromBufferAttribute(p,ib);c.fromBufferAttribute(p,ic)
  u.subVectors(b,a);v.subVectors(c,a)
  norm.crossVectors(u,v);const area=norm.length()*.5
  if(area<.00001)continue
  norm.normalize()
  const e11=u.dot(u),e12=u.dot(v),e22=v.dot(v),det=e11*e22-e12*e12
  const zona=a.z>15&&a.y>20?1.65:a.y<6?2.3:a.z< -19?1.22:1
  const cuantos=floor(area*13.5*zona*densidad+rnd())
  for(let l=0;l<cuantos;l++){
   const al=sqrt(rnd()),w1=al*rnd(),w2=al-w1,w0=1-al
   base.copy(a).addScaledVector(u,w1).addScaledVector(v,w2)
   const {x,y,z}=base,s=Math.sign(x),dx=abs(x)
   const oreja=y>32.1&&dx>3.08&&z>15,rostro=z>13&&y>21,orejaInt=oreja&&norm.z>.22&&z>19&&y<37.9
   const pata=y<11.6,mano=y<4.25,cola=z< -19.62
   const pecho=z>6&&y>13&&y<24.4
   if(y<.39||z>27.52&&dx<1.52||z>23&&Math.hypot((dx-3.16)*.91,y-28.72)<1.91)continue
   let largo=.651,alto=.37,mov=.39
   if(orejaInt){
    dir.set(-.8*s,.94,.25);largo=.63;alto=.77;mov=.077
   }else if(oreja){
    dir.set(.21*s,1,-.51);largo=.24;alto=.53;mov=.096
   }else if(rostro){
    const menton=y<25&&dx<3.8
    const mejilla=y<28.4&&dx>2.6
    dir.set(.158*x,mejilla?-.47:(y-27.27)*.227,-.87)
    largo=z>25.8?.182:menton?.29:mejilla?.57:.37;alto=.42;mov=.057
   }else if(cola){
    dir.set(.015*x,.02*(y-22),-1);largo=.62;alto=.47;mov=.83
   }else if(pata){
    const u=suave(5,1.51,y)
    dir.set(.29*(x-s*(z>0?4.7:5)),-1+.72*u,.11+1.27*u)
    largo=mano?.355:.47;alto=mano?.67:.49;mov=.2
   }else if(pecho){
    dir.set(.08*x,-1,-.38);largo=.897;alto=.47;mov=.94
   }else{
    dir.set(x*.047,-.91+.92*suave(17,27,y),-.95);largo=.741;alto=.37;mov=.65
   }
   dir.addScaledVector(norm,-norm.dot(dir))
   if(dir.lengthSq()<1e-6)dir.copy(u)
   dir.normalize()
   tmp.crossVectors(norm,dir)
   dir.addScaledVector(tmp,(rnd()-.5)*.51+.097*sin(x*1.45+y*.94+z*.73)).normalize()
   const h=dir.dot(u),k=dir.dot(v)
   const ancho=(.012+.018*rnd())*(rostro?.72:1)*(mano?.86:1)
   const l0=largo*(.49+.76*rnd())*(1+.108*sin(4.27*x+1.36*y))
   const brillo=(.73+.62*rnd())*(orejaInt?1.39:1)
   if(total===capacidad){
    capacidad=Math.max(64,Math.ceil(capacidad*1.25))
    raices=ampliar(raices,3);pesos=ampliar(pesos,4)
    estilo=ampliar(estilo,4);tonos=ampliar(tonos,3)
   }
   const t=3*total,q=4*total
   raices[t]=ia;raices[t+1]=ib;raices[t+2]=ic
   pesos[q]=w1;pesos[q+1]=w2;pesos[q+2]=(e22*h-e12*k)/det;pesos[q+3]=(e11*k-e12*h)/det
   estilo[q]=l0;estilo[q+1]=alto*(.74+.51*rnd());estilo[q+2]=ancho;estilo[q+3]=mov
   for(let k=0;k<3;k++)tonos[t+k]=brillo*(color.array[ia*3+k]*w0+color.array[ib*3+k]*w1+color.array[ic*3+k]*w2)
   // Excluir el labio al abrir la mandíbula sin cambiar la semilla
   // ni el reparto de fibras sobre el resto del cuerpo.
   if(z>26.72&&y>23.54&&y<24.96&&dx<1.52)continue
   total++
  }
 }
 // Orden uniforme para reducir instancias sin dejar calvas al alejarse.
 for(let i=total-1;i>0;i--){
  const j=floor(rnd()*(i+1))
  for(const datos of [raices,pesos,estilo,tonos]){
   const n=datos===raices||datos===tonos?3:4
   for(let k=0;k<n;k++){
    const v=datos[n*i+k];datos[n*i+k]=datos[n*j+k];datos[n*j+k]=v
   }
  }
 }
 const ancho=256,filas=Math.ceil(p.count/ancho),texels=new Float32Array(ancho*filas*6)
 const mapa=new T.DataTexture(texels,ancho,filas*2,T.RGBFormat,T.FloatType)
 // RGB32F admite las mismas ternas xyz del cuerpo sin rellenar el canal alfa.
 mapa.internalFormat='RGB32F'
 mapa.needsUpdate=true
 const pelo=new T.InstancedBufferGeometry()
 pelo.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-.62,.49,0,.62,.49,0,0,1,0],3))
 pelo.setIndex([0,1,2,1,3,2,2,3,4])
 for(const [clave,arr,tam] of [['raiz',raices,3],['bar',pesos,4],['estilo',estilo,4],['tinte',tonos,3]]){
  pelo.setAttribute(clave,new T.InstancedBufferAttribute(arr.subarray(0,tam*total),tam))
 }
 pelo.instanceCount=total
 const impulso=new T.Vector4(),suelo={value:0}
 const mat=new T.MeshLambertMaterial({vertexColors:false,side:T.DoubleSide})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.nivelPelo=suelo;shader.uniforms.mapa={value:mapa};shader.uniforms.impulso={value:impulso}
  shader.vertexShader=`
   attribute vec3 raiz;
   attribute vec4 bar,estilo;
   attribute vec3 tinte;
   varying vec3 fibraColor;
   uniform sampler2D mapa;
   uniform float nivelPelo;
   uniform vec4 impulso;
   vec3 busca(float i,int despl){
    return texelFetch(mapa,ivec2(int(i)%256,int(i)/256+despl),0).xyz;
   }
   `+shader.vertexShader.replace('#include <beginnormal_vertex>',`
    vec3 a=busca(raiz.x,0),db=busca(raiz.y,0)-a,dc=busca(raiz.z,0)-a;
    vec3 brote=a+bar.x*db+bar.y*dc;
    vec3 na=busca(raiz.x,${filas}),nb=busca(raiz.y,${filas}),nc=busca(raiz.z,${filas});
    vec3 objectNormal=normalize(na+(nb-na)*bar.x+(nc-na)*bar.y);
    vec3 d=normalize(bar.z*db+bar.w*dc+vec3(.00001));
    d=normalize(d-dot(d,objectNormal)*objectNormal+vec3(.00001));
    vec3 lado=cross(objectNormal,d);
    float t=position.y,t2=t*t;
    float fase=.138*brote.z+.087*brote.y;
    float elasticidad=estilo.w*(.082*sin(impulso.x*2.1+fase)+.227*impulso.y*sin(impulso.z*6.283185+fase)+impulso.w*.2);
    vec3 curva=d+lado*(elasticidad*t);
    float alto=estilo.y*(1.23-.4*t)+elasticidad*.25;
    vec3 punta=brote+estilo.x*t*(curva+objectNormal*alto)-objectNormal*.015*(1.-t);
    vec3 ancho=normalize(cross(d+objectNormal*alto,normalize(cameraPosition-(modelMatrix*vec4(brote,1.)).xyz))+lado*.2);
    punta+=ancho*estilo.z*position.x;
    punta.y=max(nivelPelo+.001,punta.y);
    fibraColor=tinte*(.843+.316*t);
    objectNormal=normalize(objectNormal+.059*lado*position.x);
    `).replace('#include <begin_vertex>','vec3 transformed=punta;')
  shader.fragmentShader='varying vec3 fibraColor;\n'+shader.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=fibraColor;')
   .replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;',''))
   .replace('#include <opaque_fragment>',`outgoingLight+=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.)*(.032+.21*fibraColor);
    #include <opaque_fragment>`)
 }
 const o=new T.Mesh(pelo,mat)
 o.frustumCulled=false;o.name='Pelaje · fibras';o.receiveShadow=true
 rig.gato.add(o)
 function peinar(post){
  suelo.value=post.piso
  impulso.set(post.t,post.walk,post.fase,post.res)
  if(!o.visible)return
  const {position,normal}=cuerpo.geometry.attributes
  texels.set(position.array)
  texels.set(normal.array,ancho*filas*3)
  mapa.needsUpdate=true
 }
 return {fibras:o,peinar}
}
