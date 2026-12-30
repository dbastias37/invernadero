import * as T from 'three'

const {sin,cos,exp,max,min,abs,sqrt,PI}=Math
const sat=x=>min(1,max(0,x))
const perfil=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)}
const atributo=(a)=>new T.Float32BufferAttribute(a,3)
const cambiar=(m,g)=>{m.geometry.dispose();m.geometry=g;m.updateMorphTargets()}

// El dorso se hunde dentro del puente. Las aletas y los orificios se
// modelan sobre una misma cúpula continua para que no se despeguen.
export function rinario(nariz){
 const g=new T.SphereGeometry(1,60,32),p=g.attributes.position,c=[]
 const base=new T.Color('#a44445'),luz=new T.Color('#ff9f90'),tono=new T.Color()
 for(let i=0;i<p.count;i++){
  const a=p.getX(i),b=p.getY(i),d=p.getZ(i)
  const x=1.047*a*(.957+.23*b),y=b*(.566-.098*b)+.24*a*a-.022*exp(-5*x*x)*max(0,b)
  const f=(abs(x)-.587)/.183,h=(y-.29*(abs(x)-.587)-.006)/.102
  const surco=.059*exp(-47*x*x)*perfil(.41,-.38,y)
  const z=.554*d-.114*x*x+.066*y-surco-.066*exp(-.78*(f*f+h*h))
  p.setXYZ(i,x,y,z)
  tono.copy(base).lerp(luz,.038+.893*perfil(-.67,.53,y)).multiplyScalar(1-.28*surco)
  c.push(tono.r,tono.g,tono.b)
 }
 g.setAttribute('color',atributo(c));g.computeVertexNormals()
 cambiar(nariz,g)
 for(const ala of nariz.children)ala.visible=false
 nariz.material.roughness=.385
 nariz.material.onBeforeCompile=sh=>{
  sh.vertexShader='varying vec3 planoNasal;\n'+sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n planoNasal=position;')
  sh.fragmentShader='varying vec3 planoNasal;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  float x=abs(planoNasal.x)-.587;
  float y=planoNasal.y-.29*x-.006;
  float d=length(vec2(x/.162,(y+.67*x*x)/.091));
  float b=.12+min(.35,fwidth(d)*.38);
  diffuseColor.rgb=mix(vec3(.081,.012,.015),diffuseColor.rgb,smoothstep(.93-b,1.+b,d));
  `)
 }
}

// Cortes de la superficie a una abscisa fija. Se toman una sola vez,
// en reposo. La misma interpolación baricéntrica transporta la mandíbula.
function corte(geo,x){
 const p=geo.attributes.position,m=geo.morphAttributes.position[0],I=geo.index.array
 const lineas=[]
 for(let i=0;i<I.length;i+=3){
  if(p.getZ(I[i])<21.8||p.getY(I[i])>32.3||p.getY(I[i])<22)continue
  const x0=p.getX(I[i]),x1=p.getX(I[i+1]),x2=p.getX(I[i+2])
  if(x<min(x0,x1,x2)||x>=max(x0,x1,x2))continue
  const puntos=[]
  for(let k=0;k<3;k++){
   const j=I[i+k],l=I[i+(k+1)%3],a=p.getX(j),b=p.getX(l)
   if((x<a)===(x<b))continue
   const t=(x-a)/(b-a)
   const mezcla=(q,f)=>q[f](j)*(1-t)+q[f](l)*t
   puntos.push([mezcla(p,'getY'),mezcla(p,'getZ'),mezcla(m,'getY'),mezcla(m,'getZ')])
  }
  if(puntos.length===2)lineas.push(puntos)
 }
 return (y,apertura)=>{
  let z=-Infinity
  for(const [a,b] of lineas){
   const u=a[0]+apertura*a[2],v=b[0]+apertura*b[2]
   if((y<u)===(y<v))continue
   const t=(y-u)/(v-u)
   z=max(z,(a[1]+apertura*a[3])*(1-t)+(b[1]+apertura*b[3])*t)
  }
  return z
 }
}

export function labiosFelinos(geo,boca,hueco){
 const g=new T.BufferGeometry(),I=[],color=[],formas=Array.from({length:6},()=>[])
 const centro=corte(geo,0)
 const pigmento=new T.Color(0x8b5340),interior=new T.Color(0x360e19),tinte=new T.Color()
 const mucosa=new T.Color(0xbc5b61)
 const celda=(a,n)=>I.push(a,a+n,a+1,a+1,a+n,a+n+1)
 const n=14,w=44
 for(let i=0;i<=w;i++){
  const x=1.88*(2*i/w-1),f=abs(x)/1.88,frente=corte(geo,x)
  const linea=24.826-.301*sin(f*2.81)+.042*f
  const grosor=.046*(1-f*f)+.003
  for(let j=0;j<=n;j++){
   const u=j/n
   for(let k=0;k<formas.length;k++){
    const apertura=k/(formas.length-1)
    const labio=linea+grosor*(1-2*u)
    const ancho=max(0,1-(x/1.456)**2)
    const y=labio-apertura*u*ancho**.78*(1.696+linea-24.828)
    formas[k].push(x,y,frente(y,apertura)+.018+.011*apertura)
   }
   tinte.copy(pigmento).lerp(interior,(1-f*f)*(.44+.56*sin(PI*u)))
   const lengua=perfil(.096,-.035,(u-1.134)**2+(x/3.21)**2-.085)
   tinte.lerp(mucosa,.71*lengua)
   color.push(tinte.r,tinte.g,tinte.b)
   if(i<w&&j<n)celda(i*(n+1)+j,n+1)
  }
 }
 const offset=color.length/3
 for(let j=0;j<=13;j++){
  const t=j/13,y=24.805+1.052*t,z=centro(y,0)
  for(let s of [-1,1]){
   for(const forma of formas)forma.push(s*(.029+.017*t),y,z+.021)
   color.push(pigmento.r,pigmento.g,pigmento.b)
  }
  if(j<13)celda(offset+j*2,2)
 }
 g.setIndex(I);g.setAttribute('position',atributo(formas[0]));g.setAttribute('color',atributo(color))
 g.morphAttributes.position=formas.slice(1).map(atributo)
 cambiar(hueco,g)
 hueco.material.vertexColors=true;hueco.material.color.setHex(0xffffff);hueco.material.side=T.DoubleSide
 boca.visible=false
 return abertura=>{
  hueco.visible=true;hueco.position.set(0,0,0);hueco.scale.setScalar(1)
  const influencia=hueco.morphTargetInfluences
  for(let i=0;i<influencia.length;i++)influencia[i]=max(0,1-abs(abertura*influencia.length-(i+1)))
 }
}

// Banda muscular con sección redondeada y surco medio. El extremo se
// curva al tomar contacto y se recoge al pasar sobre el labio superior.
export function lenguaCurva(lengua){
 const p=[],c=[],cazo=[],arriba=[],presion=[],I=[],w=24,h=23
 const base=new T.Color(0xbb414b),punta=new T.Color(0xff9da1),tono=new T.Color()
 for(let j=0;j<=h;j++)for(let i=0;i<w;i++){
  const t=sin(j/h*PI*.5),a=i*2*PI/w,r=sqrt(max(0,1-max(0,(t-.723)/.277)**2))
  const x=cos(a)*(.604+.33*t)*r
  const surco=exp(-15*x*x)*r
  const espesor=(.273-.087*t)*sin(a)*r-.106*surco
  const ang=.18+1.23*t*t
  const y=espesor*cos(ang)-.397*t-1.133*t*t
  const z=espesor*sin(ang)+3.13*t-.795*t**4
  p.push(x,y,z)
  cazo.push(-.047*t,-.357*t*t+.153*t**7,-.432*t**4)
  arriba.push(.244*t,3.953*t*t,-1.086*t**3)
  presion.push(.53*x*t*t,1.02*t**3,-.29*t**4)
  tono.copy(base).lerp(punta,.16+.79*t).multiplyScalar((1-.22*surco)*(.929+.118*sin(a)))
  c.push(tono.r,tono.g,tono.b)
  const a0=j*w+i,b=j*w+(i+1)%w
  if(j<h)I.push(a0,b,a0+w,b,b+w,a0+w)
 }
 const g=new T.BufferGeometry()
 g.setIndex(I);g.setAttribute('position',atributo(p));g.setAttribute('color',atributo(c))
 g.morphTargetsRelative=true;g.morphAttributes.position=[cazo,arriba,presion].map(atributo)
 g.computeVertexNormals();cambiar(lengua,g)
 lengua.material.color.setHex(0xffffff);lengua.material.vertexColors=true;lengua.material.roughness=.39
}

// La sección inicial de cada vibrisa tiene su centro bajo la piel.
// Se conserva su curva original y la respuesta al olfato y al parpadeo.
export function vibrisas(geo,bigotes){
 const p=bigotes.geometry.attributes.position
 const lados=5,tramos=16,salto=lados*(tramos+1)
 for(let raiz=0;raiz<p.count;raiz+=salto){
  let x=0,y=0,z=0
  for(let j=raiz;j<raiz+lados;j++){x+=p.getX(j);y+=p.getY(j);z+=p.getZ(j)}
  x/=lados;y/=lados;z/=lados
  const ceja=y>29
  const dx=ceja?0:.152*x,dy=ceja?0:.042*(y-25.62)
  const d=corte(geo,x+dx)(y+dy,0)-z-.073
  for(let j=0;j<salto;j++){
   const k=raiz+j,u=Math.floor(j/lados)/tramos
   p.setXYZ(k,p.getX(k)+dx,p.getY(k)+dy-u*.118,p.getZ(k)+d)
  }
 }
 bigotes.material.opacity=.74
}
