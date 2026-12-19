import * as T from 'three'

// Los encargos guardan el nombre del vecino. Ni el turno ni el objeto que
// ocupa el mostrador determinan su cara al volver por una planta.
const reparto = [
 // nombre, estatura, ancho, piel, pelo, tejido, pantalón, acento, corte, accesorios
 ['Paula', .99,1,0xf2ab7c,0x553128,0xda7751,0x344d59,0xf7cb69,'moño','flor aro'],
 ['Mateo',1.04,1.04,0xb86c48,0x312428,0x32776b,0x3b4052,0xe9ad58,'ondas','lentes camisa'],
 ['Elena',.95,1.05,0xf5b689,0xc7b7a7,0x9f5466,0x46354c,0xf8c988,'corto','lentes pañuelo aro'],
 ['Bruno',1.07,1.09,0xda8a62,0x4b2a1d,0x547c98,0x353c46,0xd18849,'corto','barba camisa'],
 ['Rosario',1.01,.97,0x995e43,0x271e29,0xb77c32,0x3d5359,0xc34743,'rizos','flor aro'],
 ['Diego',1.02,1,0xe5a67a,0x2c232a,0xac5142,0x34364a,0xffdb91,'ondas','barba lentes'],
 ['Lucía',.96,.95,0xf0ab7c,0x853e2d,0x659585,0x6b433b,0xf99e57,'melena','pañuelo'],
 ['Jorge',1.01,1.1,0xc38460,0xb2a398,0x4b6756,0x43373e,0xcf6952,'corto','bigote lentes camisa'],
 ['Antonia',1.02,.98,0xc17d5b,0x412537,0x6f618d,0x324a52,0xf9af63,'cola','aro camisa'],
 ['Martín',1.06,.95,0x955336,0x30242c,0xb88247,0x433744,0x346455,'rizos','pañuelo'],
 ['Olivia',.97,1.06,0xffc899,0xaa5b3b,0xcc5e58,0x56425a,0x89bfaf,'melena','lentes aro'],
 ['Felipe',1.03,1.02,0xe19c71,0x603b33,0x466377,0x51413d,0xdba03e,'ondas','camisa'],
 // Los transeúntes no repiten la cara del visitante que está en la caja.
 ['Victoria',.97,1.03,0xd49871,0x422333,0x765e90,0x375261,0xeba956,'cola','aro camisa'],
 ['Nicolás',1.06,1.07,0xcd855a,0x341f1c,0x5c8298,0x393f4b,0xd69852,'corto','barba camisa'],
 ['Rita',.96,.96,0xeab083,0xc4b2a2,0x497369,0x344051,0xe0a036,'moño','lentes pañuelo'],
 ['Lautaro',1.02,.97,0xac6c4a,0x372528,0xc76149,0x3b4859,0xf4c878,'rizos','lentes']
]
const {sin,cos,PI,max,min}=Math, vuelta=2*PI
const marfil=0xffefcc,tinta=0x2e2229,oro=0xf4bc57
export function tipo(nombre){
 const i=reparto.findIndex(f=>f[0]===nombre)
 return i<0?Array.from(String(nombre)).reduce((s,c)=>(s*31+c.codePointAt(0))%reparto.length,0):i
}
const sombra=(c,k)=>new T.Color(c).multiplyScalar(k).getHex()

// Un esqueleto y una sola malla indexada por persona. Se funden el
// vestuario, el calzado y los rasgos conservando los pivotes de animación.
function molde(){
 const huesos=[],pos=[],col=[],ind=[],indices=[],pesos=[]
 let base,tono
 function hueso(padre,x=0,y=0,z=0){
  const b=new T.Bone()
  b.position.set(x,y,z)
  if(padre)padre.add(b)
  b.userData.origen=b.position.clone()
  if(padre)b.userData.origen.add(padre.userData.origen)
  b.userData.i=huesos.length
  huesos.push(b)
  return b
 }
 function punto(x,y,z,k=1){
  const p=base.userData.origen
  pos.push(x+p.x,y+p.y,z+p.z)
  col.push(tono.r*k,tono.g*k,tono.b*k)
  indices.push(base.userData.i,0,0,0)
  pesos.push(1,0,0,0)
 }
 function manto(b,c,n,filas,fn){
  base=b;tono=new T.Color(c)
  for(let i=0;i<=filas;i++){
   const ini=pos.length/3
   for(let j=0;j<n;j++){
    fn(i/filas,j*vuelta/n,i)
    const a=ini+j,d=ini+(j+1)%n
    if(i)ind.push(a-n,a,d,d,d-n,a-n)
   }
  }
 }
 function perfil(b,c,p,n=14){
  // De abajo arriba, radios en X y Z y desplazamientos para la silueta.
  manto(b,c,n,p.length-1,(u,a,i)=>{
   const [y,w,d,z=0,x=0]=p[i]
   punto(x+w*cos(a),y,z+d*sin(a),.85+.15*u)
  })
 }
 function ovo(b,c,x,y,z,w,h=w,d=w,giro=0,n=9,ejeY=0){
  const ca=cos(giro),sa=sin(giro),cy=cos(ejeY),sy=sin(ejeY)
  manto(b,c,n,max(4,Math.round(n*.53)),(u,a)=>{
   const l=sin(u*PI),dx=w*cos(a)*l,dy=-h*cos(u*PI)
   const local=ca*dx-sa*dy,dz=d*l*sin(a)
   punto(x+cy*local+sy*dz,y+sa*dx+ca*dy,z+cy*dz-sy*local,.8+.2*u)
  })
 }
 function arco(b,c,pts,radio=.005,n=6){
  const ps=pts.map(p=>new T.Vector3(...p))
  let e,f
  manto(b,c,n,ps.length-1,(u,a,i)=>{
   if(!a){
    const t=ps[min(i+1,ps.length-1)].clone().sub(ps[max(0,i-1)]).normalize()
    const lado=i?f:Math.abs(t.z)<.85?new T.Vector3(0,0,1):new T.Vector3(1,0,0)
    e=t.clone().cross(lado).normalize()
    f=e.clone().cross(t).normalize()
   }
   const p=ps[i].clone().addScaledVector(e,radio*cos(a)).addScaledVector(f,radio*sin(a))
   punto(p.x,p.y,p.z)
  })
 }
 function terminar(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4))
  g.setAttribute('skinWeight',new T.Uint8BufferAttribute(pesos,4))
  g.setIndex(ind)
  g.computeVertexNormals()
  const m=new T.SkinnedMesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.87}))
  m.add(huesos[0])
  m.bind(new T.Skeleton(huesos))
  m.boundingSphere=new T.Sphere(new T.Vector3(0,.94,0),1.2)
  m.castShadow=m.receiveShadow=true
  return m
 }
 return {hueso,ovo,perfil,arco,terminar}
}

function retrato(m,padre,id){
 const {hueso,ovo,perfil,arco}=m
 const [,,,piel,pelo,,,acento,corte,accesorios]=reparto[id]
 const extra=s=>accesorios.includes(s)
 const cabeza=hueso(padre,0,.661,.011)
 const ojos=hueso(cabeza,0,-.017,.159),boca=hueso(cabeza,0,-.106,.157)
 const rubor=new T.Color(piel).lerp(new T.Color(0xe25a49),.39).getHex()
 const brillos=sombra(pelo,1.28)
 perfil(cabeza,piel,[
  [-.184,.001,.001,.03],[-.178,.072,.065,.029],[-.149,.133,.117,.016],
  [-.105,.174,.15,.007],[-.052,.197,.173],[-.003,.2,.18,-.003],
  [.069,.196,.177,-.008],[.146,.17,.149,-.01],[.201,.118,.102,-.018],[.217,.001,.001,-.018]
 ],28)
 ovo(cabeza,piel,0,-.059,.173,.019,.016,.018)
 const gafas=extra('lentes')
 for(const s of [-1,1]){
  ovo(cabeza,piel,.194*s,-.041,-.004,.032,.042,.024)
  ovo(cabeza,rubor,.206*s,-.042,.014,.011,.023,.005)
  ovo(cabeza,rubor,.116*s,-.062,.141,.026,.009,.004,0,10,.58*s)
  if(extra('aro'))ovo(cabeza,oro,.206*s,-.081,.007,.011,.016,.01)
  const dx=s*(.077+id%3*.003)
  const alto=[.025,.02,.021,.018][id%4]
  ovo(ojos,tinta,dx,0,.005,.017,alto,.009,s*-.09,12)
  ovo(ojos,marfil,dx-.004,.008,.013,.005,.005,.002,0,6)
  arco(cabeza,sombra(pelo,.54),Array.from({length:7},(_,k)=>{
   const t=k/3-1
   return [dx+.026*t,.047-.008*t*t-.004*s*t,.159-.012*t*s]
  }),.0057)
  if(gafas){
   const montura=extra('camisa')?0x492d23:0x433545
   arco(cabeza,montura,Array.from({length:25},(_,k)=>{
    const a=vuelta*k/24
    return [dx+.058*cos(a),-.016+.051*sin(a),.192-.016*cos(a)*s]
   }),.0047)
   arco(cabeza,montura,[[s*.137,-.01,.176],[s*.193,.003,.095],[s*.206,-.002,.002]],.0047)
  }
 }
 if(gafas)arco(cabeza,0x68412a,[[-.023,-.01,.204],[0,-.005,.207],[.023,-.01,.204]],.004)
 arco(boca,0x7c3a2e,Array.from({length:9},(_,k)=>{
  const t=k/4-1
  return [.036*t,.011*t*t-.002,.004-.004*t*t]
 }),.0047)
 ovo(boca,0x7b3732,0,0,.002,.025,.004,.003)
 if(extra('barba')){
  perfil(cabeza,pelo,[[-.21,.001,.001,.016],[-.189,.1,.094,.016],[-.152,.147,.128,.01],[-.132,.158,.14,.009]],18)
  for(const s of [-1,1])ovo(cabeza,pelo,s*.18,-.076,.017,.025,.085,.074,s*-.39)
 }
 if(extra('bigote')||extra('barba'))for(const s of [-1,1])ovo(cabeza,pelo,s*.028,-.084,.17,.03,.01,.01,s*-.24)
 // Nuca, raya y flequillo se superponen al casquete en vez de atravesar los ojos.
 ovo(cabeza,pelo,0,.09,-.053,.216,.161,.197,0,20)
 ovo(cabeza,pelo,0,.008,-.124,.2,.173,.116,0,16)
 for(const s of [-1,1]){
  ovo(cabeza,pelo,.186*s,.061,.005,.031,.103,.106,s*.07)
  if(corte==='melena'||corte==='moño'){
   ovo(cabeza,pelo,.188*s,.014,.038,.03,.119,.079,s*.16)
   if(corte==='melena')ovo(cabeza,pelo,.178*s,-.097,-.056,.057,.175,.128,s*.14,12)
  }
 }
 if(corte==='rizos'){
  for(let i=0;i<18;i++){
   const a=i*vuelta/18
   ovo(cabeza,i%4?pelo:brillos,.185*cos(a),.084+.041*sin(a)+.018*sin(i*5),-.016+.162*sin(a),.071,.075,.068)
  }
  for(let j=-2;j<=2;j++)ovo(cabeza,pelo,j*.071,.223-.008*j*j,-.03,.096,.072,.127)
 }else{
  ovo(cabeza,pelo,-.067,.151,.109,.132,.065,.067,.37,14)
  ovo(cabeza,pelo,.124,.138,.093,.084,.063,.066,-.63,12)
  if(corte==='ondas'||corte==='melena'){
   ovo(cabeza,pelo,-.035,.192,.09,.15,.083,.086,.21,12)
   ovo(cabeza,brillos,-.083,.162,.158,.074,.015,.01,.46)
  }
  if(corte==='melena')ovo(cabeza,pelo,0,-.114,-.152,.196,.172,.088)
  if(corte==='moño'||corte==='cola'){
   const moño=corte==='moño'
   ovo(cabeza,acento,0,moño?.209:.099,moño?-.094:-.213,.105,.054,.066)
   ovo(cabeza,pelo,0,moño?.248:.009,moño?-.138:-.262,.117,moño?.105:.2,.099,-.12,14)
  }
 }
 if(extra('flor')){
  for(let i=0;i<5;i++){
   const a=i*vuelta/5
   ovo(cabeza,marfil,.173+.025*cos(a),.105+.025*sin(a),.143,.02,.014,.011,a)
  }
  ovo(cabeza,acento,.173,.105,.155,.016)
 }
 return {cabeza,ojos,boca}
}

function vestir(m,cuerpo,id){
 const {perfil,ovo,arco}=m
 const [,,,piel,,tela,jean,acento,,extras]=reparto[id]
 const camisa=extras.includes('camisa')
 ovo(cuerpo,jean,0,.001,0,.181,.095,.122)
 perfil(cuerpo,piel,[[.38,.086,.077],[.541,.074,.071]],12)
 perfil(cuerpo,tela,[
  [-.008,.001,.001],[.001,.186,.132],[.042,.197,.135],[.122,.178,.122],
  [.262,.19,.137],[.356,.211,.129],[.394,.198,.111],[.425,.142,.085],[.432,.074,.066]
 ],20)
 perfil(cuerpo,sombra(tela,.75),[[.018,.195,.137],[.042,.2,.138]],20)
 if(camisa){
  for(let s of [-1,1]){
   ovo(cuerpo,marfil,s*.057,.401,.089,.034,.068,.018,s*.55)
   arco(cuerpo,sombra(tela,.72),[[s*.048,.282,.138],[s*.084,.262,.129],[s*.118,.28,.11]],.004)
  }
  for(let i=0;i<5;i++)ovo(cuerpo,marfil,0,.071+i*.069,.137-.007*cos(i*1.51),.008)
 }else{
  perfil(cuerpo,acento,[[.417,.136,.097],[.438,.114,.09],[.449,.073,.074]],18)
  if(extras.includes('pañuelo')){
   ovo(cuerpo,acento,0,.425,.009,.166,.051,.126,0,15)
   ovo(cuerpo,acento,.063,.338,.131,.037,.109,.019,.22)
  }else{
   for(const y of [.175,.217])perfil(cuerpo,marfil,[[y,.189,.135],[y+.018,.196,.14]],20)
   for(let i=0;i<3;i++)ovo(cuerpo,acento,-.065+.015*i,.316+.009*i,.126,.011,.016,.006,i*.56)
  }
 }
}

function lado(m,cuerpo,id,s){
 const {hueso,ovo,perfil}=m
 const [,,,piel,,tela,jean,acento]=reparto[id]
 const cuero=sombra(jean,.61)
 const muslo=hueso(cuerpo,s*.096,0,0)
 const rodilla=hueso(muslo,0,-.367,0)
 const pie=hueso(rodilla,0,-.367,0)
 perfil(muslo,jean,[[-.375,.073,.084],[-.244,.076,.089],[-.065,.09,.114],[.025,.082,.09]])
 ovo(rodilla,jean,0,0,0,.073,.075,.085)
 perfil(rodilla,jean,[[-.321,.061,.065],[-.243,.064,.07],[-.12,.076,.084],[0,.071,.081]])
 perfil(rodilla,sombra(jean,1.35),[[-.317,.064,.066],[-.273,.067,.076]])
 perfil(pie,marfil,[[-.09,.001,.001,.031],[-.089,.077,.134,.031],[-.064,.079,.135,.031]])
 perfil(pie,cuero,[[-.065,.079,.135,.031],[-.025,.074,.128,.028],[.027,.067,.082,-.006],[.054,.057,.069,-.01]])
 ovo(pie,acento,0,-.013,.119,.041,.007,.009)
 const hombro=hueso(cuerpo,s*.206,.362,0)
 const codo=hueso(hombro,0,-.231,0)
 const mano=hueso(codo,0,-.218,0)
 perfil(hombro,tela,[[-.244,.056,.058],[-.189,.058,.066],[-.042,.075,.084],[.004,.074,.081],[.033,.063,.072],[.054,.043,.048],[.063,.001,.001]],12)
 ovo(codo,tela,0,0,0,.056,.06,.061)
 perfil(codo,tela,[[-.195,.048,.048],[-.09,.059,.065],[0,.055,.06]],12)
 perfil(codo,acento,[[-.211,.046,.049],[-.175,.054,.055]],12)
 ovo(mano,piel,0,-.032,0,.039,.073,.046)
 ovo(mano,piel,-s*.018,-.021,.042,.02,.033,.022,s*-.25)
 for(let j=0;j<4;j++)ovo(mano,piel,0,-.08,.03-j*.02,.028,.032+.005*sin(j*1.1),.013,0,6)
 return {s,muslo,rodilla,pie,hombro,codo,mano}
}

export function figura(id){
 const m=molde(),cuerpo=m.hueso(null,0,.765)
 const [nombre,altura,ancho]=reparto[id]
 const {cabeza,boca,ojos}=retrato(m,cuerpo,id)
 vestir(m,cuerpo,id)
 const lados=[-1,1].map(s=>lado(m,cuerpo,id,s))
 const raiz=m.terminar()
 raiz.name=nombre
 raiz.scale.set(ancho,altura,ancho)
 const carga=new T.Group()
 cuerpo.add(carga)
 let fase=0,ritmo=0
 function animar(dt,t,distancia,mirada,espera=-1,lleva=0){
  fase=(fase+distancia/(1.04*ancho))%1
  ritmo+=(min(1,distancia/max(.00001,dt*1.02))-ritmo)*(1-Math.exp(-dt*14))
  const ciclo=vuelta*fase,vaiven=sin(ciclo)*ritmo,lento=t*1.73+id
  cuerpo.position.set(.016*vaiven,.766+.004*sin(lento)-.015*ritmo*cos(2*ciclo),0)
  cuerpo.rotation.y=.061*vaiven
  cuerpo.rotation.z=.018*vaiven+.012*cos(lento)*(1-ritmo)
  // Un saludo breve, luego escucha y mueve la boca con pausas naturales.
  const saludo=espera<0?0:sin(PI*min(1,espera/1.7))**2
  const habla=espera<0?0:max(0,min(1,sin(espera*1.7)*3))
  cabeza.rotation.y=mirada-.04*vaiven+.06*sin(.72*lento)
  cabeza.rotation.x=.026*sin(lento)+.04*habla*sin(espera*5)+.13*lleva
  cabeza.rotation.z=.041*cos(lento*.88)+.07*saludo
  ojos.scale.y=1-.93*max(0,cos(t*(1.77+.027*id)+id*3.31))**130
  boca.scale.y=1+habla*(0.55+.48*sin(espera*23))
  carga.position.set(0,.098+.061*lleva,.315)
  for(const {s,muslo,rodilla,pie,hombro,codo,mano} of lados){
   // Apoyo a velocidad constante y retorno mediante arco. El pie sólo
   // gana altura al avanzar, con flexión calculada a partir del tobillo.
   const q=(fase+(s>0?.5:0))%1,u=max(0,(q-.54)/.46)
   const z=ritmo*(q<.54?.281-1.04*q:-.281*cos(PI*u))
   const alto=cuerpo.position.y-.09-ritmo*.103*sin(PI*u)
   const mitad=Math.acos(min(1,Math.hypot(z,alto)/.734))
   muslo.rotation.x=Math.atan2(-z,alto)-mitad
   rodilla.rotation.x=mitad*2
   pie.rotation.x=-muslo.rotation.x-rodilla.rotation.x+.23*ritmo*sin(PI*2*u)
   const saludoLado=s>0?saludo:0
   hombro.rotation.z=s*(.126+1.32*saludoLado-.084*lleva)
   hombro.rotation.x=.12+.34*cos(ciclo)*s*ritmo*(1-lleva)-.39*saludoLado-.675*lleva
   codo.rotation.set(-.23-.22*ritmo*(1-lleva)-1.083*lleva-.26*saludoLado,0,
    s*((1.26+.23*sin(espera*13))*saludoLado-.475*lleva))
   mano.rotation.z=s*(saludoLado*.36*sin(espera*13)+.05*lleva)
  }
 }
 return {raiz,carga,animar}
}
