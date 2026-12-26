import * as T from 'three'

// La cúpula se hunde bajo el arco de la órbita. Dos párpados recorren
// la misma superficie, también al verla de perfil. El reflejo no sigue la pupila.
export function ojo(s,f){
 const g=new T.PlaneGeometry(4.24,3.75,44,32),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i)*s,y=p.getY(i)
  p.setXYZ(i,s*x,y+.097*x,-.427*x-.263*x*x-.388*y*y-.018*x*x*y*y)
 }
 g.computeVertexNormals()
 const m=new T.ShaderMaterial({uniforms:{f,lado:{value:s}},vertexShader:`
 varying vec2 p;
 varying vec3 vista;
 void main(){
  p=uv*2.-1.;
  vec4 mv=modelViewMatrix*vec4(position,1.);
  vista=normalize(normalMatrix*normal);
  gl_Position=projectionMatrix*mv;
 }`,fragmentShader:`
 varying vec2 p;
 varying vec3 vista;
 uniform vec4 f;
 uniform float lado;
 float ruido(float v){return fract(sin(v)*1364.381);}
 void main(){
  vec2 a=p*vec2(1.22,1.2);
  float ladoX=a.x*lado;
  float k=pow(max(.0,1.-a.x*a.x),.682);
  // Los dos arcos llegan juntos al lagrimal y se juntan en el parpadeo.
  float pliegue=-.15*k+.023*ladoX;
  float sup=mix((.848-.041*ladoX)*k,pliegue,f.z)+.022;
  float inf=mix(-.773*k,pliegue,f.z)-.024;
  float hueco=min(min(sup-a.y,a.y-inf),1.003-abs(a.x));
  vec2 q=(a-f.xy)*vec2(1.,.921);
  float d=length(q),b=atan(q.y,q.x);
  float fibra=sin(137.*b+3.*sin(45.*b)+6.*d)+.58*sin(71.*b+8.*d)+.72*sin(b*233.-10.*d);
  // Anillo miel alrededor de la pupila, con periferia verde oliva y limbo.
  vec3 col=mix(vec3(.45,.237,.05),vec3(.439,.363,.109),smoothstep(.45,.773,d+.044*fibra));
  col=mix(col,vec3(.043,.055,.034),smoothstep(.665,1.,d));
  col*=1.+(.126*fibra+.09*sin(31.*b-3.*d))*(1.-smoothstep(.025,.095,fwidth(d)));
  col*=1.-.65*q.y;
  float pup=length(q*vec2(1./(.255+.55*f.w),1./(.663+.226*f.w)));
  col=mix(vec3(.004,.0055,.009),col,smoothstep(.969,1.023,pup));
  col=mix(col,vec3(.012,.009,.007),smoothstep(.84,1.,d));
  col*=.41+.59*smoothstep(.0,.44,sup-a.y);
  vec2 r=a+vec2(.135*vista.x,.14*vista.y);
  float luz=smoothstep(-.14,.4,r.y+.04*r.x)*(1.-smoothstep(.22,.985,d));
  col+=vec3(.027,.05,.081)*luz*(.56+.44*smoothstep(-.02,.28,r.y));
  vec2 foco=r-vec2(-.257,.317);
  float ventana=length(foco*vec2(.91,1.29));
  col+=vec3(.35,.41,.48)*exp(-45.*ventana*ventana);
  col+=vec3(.86,.87,.83)*(1.-smoothstep(.067,.11,ventana));
  col+=vec3(.65,.74,.75)*(1.-smoothstep(.023,.052,length(r-vec2(-.064,.382))));
  col+=vec3(.166,.14,.082)*smoothstep(.48,.73,-q.y)*(1.-smoothstep(.6,.93,d));
  float humedo=exp(-abs(a.y-inf-.044)*64.)*smoothstep(-.11,.41,sup-inf);
  vec3 borde=vec3(.007,.0045,.006)+vec3(.035,.022,.019)*smoothstep(.12,.78,-a.y);
  borde+=vec3(.24,.18,.163)*humedo*max(.06,.6-.59*sin(4.*a.x));
  float grano=ruido(floor(p.x*331.)+floor((p.y-.19*ladoX)*215.)*153.);
  vec3 pelo=vec3(.034,.025,.022)*(.79+.37*grano)*(.86+.25*a.y);
  pelo+=vec3(.082,.053,.03)*exp(-abs(a.y-inf+.164)*8.)*.52;
  // El párpado comparte la mancha canela con la frente al dormirse.
  float capa=smoothstep(.12,.78,a.y+.13*ladoX)*max(0.,lado);
  pelo+=vec3(.279,.112,.023)*capa*(.27+.73*f.z)*(.88+.24*grano);
  col=mix(borde,col,smoothstep(.048,.115,hueco));
  col=mix(pelo,col,smoothstep(-.04,-.001,hueco));
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`})
 const o=new T.Mesh(g,m)
 o.position.set(s*3.16,28.72,26.287)
 return o
}

// Proyección local sobre el hocico en reposo. No hay raycasts por fotograma.
function superficie(piel){
 const v=piel.attributes.position,I=piel.index.array,caras=[]
 for(let i=0;i<I.length;i+=3){
  const j=I[i]
  if(v.getZ(j)<20||v.getY(j)<22||v.getY(j)>34)continue
  const [a,b,c]=[j,I[i+1],I[i+2]].map(k=>new T.Vector3().fromBufferAttribute(v,k))
  b.sub(a);c.sub(a)
  const d=b.x*c.y-b.y*c.x
  if(d>.00001)caras.push({a,b,c,d})
 }
 return (x,y)=>{
  let z=-Infinity
  for(const {a,b,c,d} of caras){
   const u=((x-a.x)*c.y-(y-a.y)*c.x)/d
   if(u<0||u>1)continue
   const w=((y-a.y)*b.x-(x-a.x)*b.y)/d
   if(w>=0&&u+w<=1)z=Math.max(z,a.z+b.z*u+c.z*w)
  }
  return z
 }
}

export function morro(piel){
 const alto=superficie(piel),V=(...n)=>new T.Vector3(...n)
 const pos=[],indices=[],color=[],atento=[],suelto=[],labio=[]
 // Sección cónica con una pequeña base pigmentada en el folículo.
 function pelo(x,y,s,l,dy,dz,arco,ceja){
  const z=alto(x,y),r=ceja?.011:.017
  const inicio=pos.length/3,n=16,lados=5
  const linea=new T.CubicBezierCurve3(V(x,y,z-.058),V(x+s*l*.24,y+arco*.48,z+.96),
   V(x+s*l*.73,y+arco+dy*.71,z+dz*.23+.52),V(x+s*l,y+dy,z+dz))
  const ejes=linea.computeFrenetFrames(n,false)
  for(let i=0;i<=n;i++){
   const t=i===1?.016:i===2?.037:i/n,p=linea.getPoint(t)
   const radio=i===0?.068:i===1?.038:r*(1-.89*t)
   const tono=i<=1?new T.Color(ceja?0x382f27:0x976f55):new T.Color(ceja?0xe6d8b9:0xfff5e1)
   for(let j=0;j<lados;j++){
    const a=j*Math.PI*2/lados
    const q=p.clone().addScaledVector(ejes.normals[i],radio*Math.cos(a)).addScaledVector(ejes.binormals[i],radio*Math.sin(a))
    pos.push(...q.toArray());color.push(...tono.toArray())
    const w=t*t*(ceja?.18:1)
    atento.push(-.12*s*w,.76*w,2.42*w)
    suelto.push(-.52*s*w,-.78*w,-1.67*w)
    const h=inicio+i*lados+j,k=inicio+i*lados+(j+1)%lados
    if(i<n)indices.push(h,k,h+lados,k,k+lados,h+lados)
   }
  }
 }
 function surco(x,y){
  labio.push(x,y,alto(x,y)+.029)
 }
 for(const s of [-1,1]){
  for(let j=0;j<4;j++)for(let i=0;i<3;i++){
   const k=i+j*3,u=Math.sin(k*43.73+s*.48)
   pelo(s*(1.23+.54*i+.204*j+.112*u),25.92-.307*j-.107*i+.085*u,s,
    7.94+1.06*i-.62*j+.78*u,1.62-j*1.28-i*.35+.57*u,-1.27-i*1.15+.64*u,1.61+.86*u,false)
  }
  for(let i=0;i<3;i++)pelo(s*(2.49+i*.55),31.08+i*.14,s,1.12+i*.83,3.36-.63*i,.42-i*.16,1.05,true)
  for(let i=0;i<23;i++)for(const t of [i/23,(i+1)/23])surco(s*1.78*t,24.78-.323*Math.sin(t*2.79)-.039*t)
 }
 for(let i=0;i<11;i++)for(const t of [i/11,(i+1)/11])surco(0,25.85-1.07*t)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(indices)
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.morphTargetsRelative=true
 g.morphAttributes.position=[atento,suelto].map(a=>new T.Float32BufferAttribute(a,3))
 const bigotes=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.8,depthWrite:false}))
 bigotes.name='Vibrisas'
 const surcos=new T.BufferGeometry()
 surcos.setAttribute('position',new T.Float32BufferAttribute(labio,3))
 const labios=new T.LineSegments(surcos,new T.LineBasicMaterial({color:0x563328,transparent:true,opacity:.72}))
 return {labios,bigotes}
}
