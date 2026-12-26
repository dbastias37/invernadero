import * as T from 'three'

// La cúpula se hunde bajo el arco de la órbita. Dos párpados recorren
// la misma superficie, también al verla de perfil. El reflejo no sigue la pupila.
export function ojo(s,f){
 const g=new T.PlaneGeometry(4.14,3.5,36,28),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i)*s,y=p.getY(i)
  p.setXYZ(i,s*x,y+.16*x,-.45*x-.268*x*x-.424*y*y-.018*x*x*y*y)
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
  vec2 a=p*vec2(1.25,1.22);
  float k=pow(max(.0,1.-a.x*a.x),.72);
  float pliegue=-.18*k+.018*a.x*lado;
  float sup=mix(.859*k,pliegue,f.z)+.041;
  float inf=mix(-.74*k,pliegue,f.z)-.035;
  float hueco=min(min(sup-a.y,a.y-inf),1.012-abs(a.x));
  vec2 q=(a-f.xy)*vec2(1.,.867);
  float d=length(q),b=atan(q.y,q.x);
  float fibra=sin(137.*b+3.*sin(45.*b)+6.*d)+.58*sin(71.*b+8.*d)+.72*sin(b*233.-10.*d);
  vec3 col=mix(vec3(.38,.267,.098),vec3(.595,.333,.066),smoothstep(.31,.67,d+.049*fibra));
  col=mix(col,vec3(.09,.071,.029),smoothstep(.54,.99,d));
  col*=1.+(.095*fibra+.085*sin(31.*b-3.*d))*(1.-smoothstep(.025,.095,fwidth(d)));
  col*=1.-.51*q.y;
  float pup=length(q*vec2(1./(.16+.58*f.w),1./(.592+.218*f.w)));
  col=mix(vec3(.004,.0055,.0065),col,smoothstep(.962,1.015,pup));
  col=mix(col,vec3(.008,.006,.005),smoothstep(.813,.985,d));
  col*=.38+.62*smoothstep(.0,.39,sup-a.y);
  vec2 r=a+vec2(.165*vista.x,.12*vista.y);
  col+=vec3(.022,.032,.053)*smoothstep(-.07,.56,r.y)*(1.-smoothstep(.63,.91,d));
  float ventana=length((r-vec2(-.224,.286))*vec2(.88,1.35));
  col+=vec3(.89,.89,.837)*(1.-smoothstep(.055,.114,ventana));
  col+=vec3(.43,.55,.57)*(1.-smoothstep(.018,.045,length(r-vec2(-.053,.35))));
  col+=vec3(.17,.118,.042)*smoothstep(.48,.762,-q.y)*(1.-smoothstep(.56,.85,d));
  vec3 borde=vec3(.008,.0045,.005)+vec3(.029,.022,.018)*smoothstep(.05,.62,-a.y);
  float grano=ruido(floor(p.x*331.)+floor((p.y-.19*p.x*lado)*215.)*153.);
  vec3 pelo=vec3(.035,.026,.023)*(.79+.37*grano)*(.86+.25*a.y);
  pelo+=vec3(.054,.033,.015)*exp(-abs(a.y-inf+.14)*8.)*.47;
  col=mix(borde,col,smoothstep(.035,.107,hueco));
  col=mix(pelo,col,smoothstep(-.053,-.011,hueco));
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`})
 const o=new T.Mesh(g,m)
 o.position.set(s*3.16,28.72,26.343)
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
  const z=alto(x,y),r=ceja?.014:.019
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
   pelo(s*(1.41+.58*i+.21*j+.142*u),25.96-.34*j-.131*i+.102*u,s,
    8.15+1.1*i-.65*j+.86*u,1.75-j*1.36-i*.42+.67*u,-1.27-i*1.15+.64*u,1.61+.86*u,false)
  }
  for(let i=0;i<3;i++)pelo(s*(2.49+i*.55),31.08+i*.14,s,1.12+i*.83,3.36-.63*i,.42-i*.16,1.05,true)
  for(let i=0;i<23;i++)for(const t of [i/23,(i+1)/23])surco(s*2.19*t,24.65-.42*Math.sin(t*2.58)-.042*t)
 }
 for(let i=0;i<11;i++)for(const t of [i/11,(i+1)/11])surco(0,25.69-1.04*t)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(indices)
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.morphTargetsRelative=true
 g.morphAttributes.position=[atento,suelto].map(a=>new T.Float32BufferAttribute(a,3))
 const bigotes=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.8,depthWrite:false}))
 bigotes.name='Vibrisas'
 const surcos=new T.BufferGeometry()
 surcos.setAttribute('position',new T.Float32BufferAttribute(labio,3))
 const labios=new T.LineSegments(surcos,new T.LineBasicMaterial({color:0x341e1a,transparent:true,opacity:.83}))
 return {labios,bigotes}
}
