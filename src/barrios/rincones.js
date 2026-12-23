import {T,group,box,cyl,ball,ring,tube,geom,sign,writing,batch,pi,iron,ivory,copper,green,clay,beam} from '../art.js'
import {figura} from '../barrio/figura.js'

const azafran=0xe9ab43,marino=0x2c5370,laguna=0x4a9490,rojo=0xb84134
function banderines(g,x,y,inicio,fin,caida,n,tam){
 const punto=t=>[x,y-caida*4*t*(1-t),inicio+t*(fin-inicio)]
 tube(g,iron,[punto(0),punto(.5),punto(1)],.008,n*2)
 for(let j=0;j<n;j++){
  const a=punto((j+.5)/n)
  const b=geom(g,new T.ConeGeometry(tam*.54,tam,4),[rojo,azafran,laguna,ivory,clay][j%5],a[0],a[1]-tam*.45,a[2])
  b.rotation.x=pi+.14*Math.cos(j);b.scale.x=.07
 }
}

function feria(g){
 // Los puestos miran hacia la vereda, fuera del recorrido de los peatones.
 const colores=[laguna,azafran,rojo,green,clay]
 for(let k=0;k<5;k++){
  const a=group(g,-10.7,-.13,-1.8+k*3.3)
  a.rotation.y=pi/2
  const c=colores[k]
  for(const x of [-1.46,1.46])for(const z of [-.79,.68])box(a,0x794c33,x,1.24,z,.058,2.48,.058)
  box(a,0x885637,0,.4,.38,2.99,.8,.78)
  box(a,c,0,.40,.782,3,.76,.038)
  box(a,ivory,0,.22,.804,3,.041,.018)
  box(a,ivory,0,.15,.804,3,.024,.018)
  for(let j=0;j<12;j++){
   const x=(j-5.5)*.266,tono=j%2?c:ivory
   for(const s of [-1,1])box(a,tono,x,2.6,s*.56,.266,.062,1.21).rotation.x=.38*s
   box(a,tono,x,2.25,1.105,.266,.292,.04)
   cyl(a,tono,x,2.115,1.105,.133,.035,.133,12).rotation.x=pi/2
  }
  box(a,green,0,1.874,.665,1.96,.296,.073)
  for(const x of [-.79,.79])box(a,copper,x,2.039,.668,.015,.22,.015)
  sign(a,0,1.874,.706,1.92,.292,0,writing(['Huerta','Del campo','La Placita','Hierbas','Fruta fresca'][k]))
  for(let i=-1;i<=1;i++){
   const x=i*.972
   box(a,0xb78047,x,.848,.385,.946,.156,.792)
   box(a,0xe1ac68,x,.887,.792,.947,.066,.027)
   for(let j=0;j<10;j++){
    const tono=[0x6c9030,0xf89529,rojo,0xacc84c,0xd4a440,0x75414e][(i+1+k)%6]
    ball(a,tono,x+((j%4)-1.5)*.212+(j>7?.196:0),.97+(j>7?.154:0),.246+Math.floor(j/4)*.29-(j>7?.432:0),.113,.128,.118,7)
   }
  }
 }
 banderines(g,-8.94,4.19,-3.6,13.2,1.2,25,.45)
 for(const z of [-3.6,13.2])cyl(g,iron,-8.94,2,z,.043,4.36)
 banderines(g,2.22,3.066,.026,9.574,.432,25,.253)
 banderines(g,5.59,3.066,.026,9.574,.391,25,.22)
}

function enredadera(g,x,y,z,t,c){
 const a=group(g,x,y,z)
 a.scale.setScalar(t)
 cyl(a,c,0,-.094,0,.141,.19,.099,11)
 ring(a,c,0,-.02,0,.14,.012,12)
 for(let j=0;j<10;j++){
  const ang=j*2.4,dx=Math.sin(ang),dz=Math.cos(ang)
  const rama=group(a,dx*.078,.06,dz*.078)
  rama.rotation.y=ang
  ball(rama,j%2?0x407148:0x8eac56,0,.002,.074,.049,.034,.124,7).rotation.x=.07*j
  if(j%3===0){
   for(let k=0;k<4;k++){
    ball(rama,k%2?0x4a7d43:0x85a447,(k%2)*.052-.026,-.053-k*.078,.155-k*.009,.054,.073,.033,7).rotation.z=k%2?.59:-.59
   }
  }
 }
}
function balcones(g){
 // Contraventanas de listones, a ras del marco. Estrechan la fachada del
 // pasaje sin alterar los límites de la vereda ni el vano de la puerta.
 for(const centro of [1.94,7.66])for(const lado of [-1,1]){
  const z=centro+lado*1.23
  box(g,marino,-.097,1.32,z,.066,1.615,.544,.015)
  for(let j=0;j<14;j++){
   box(g,laguna,-.152,.627+.106*j,z,.064,.095,.43).rotation.z=.37
  }
  for(const s of [-1,1])box(g,marino,-.147,1.32,z+.249*s,.066,1.612,.059)
 }
 for(let k=-1;k<=1;k++){
  const a=group(g,-13.55,0,4.8+7.6*k)
  a.rotation.y=pi/2
  const color=[0xeac9ae,0xe9d8b8,0xbac6ad][k+1],acento=[marino,laguna,clay][k+1]
  box(a,color,0,5.7,-1.83,7.57,11.4,3.66)
  box(a,acento,0,11.47,-1.83,7.72,.16,3.92)
  for(let nivel=0;nivel<4;nivel++){
   const y=.1+2.79*nivel
   for(const x of [-1.83,1.83]){
    box(a,acento,x,y+1.22,.017,2.57,2.09,.074)
    const abierto=(nivel+k+(x>0?1:0))%3
    box(a,abierto?0x405865:0xb4a996,x,y+1.23,.062,2.38,1.94,.03)
    if(abierto===1){
     for(let j=0;j<6;j++)box(a,0xc5bca3,x,y+2.14-j*.089,.12,2.38,.079,.027)
    }
    for(const lado of [-1,1]){
     box(a,ivory,x+lado*1.071,y+1.229,.086,.226,1.937,.036)
     box(a,ivory,x+lado*.45,y+1.229,.085,.052,1.937,.036)
    }
    box(a,acento,x,y+2.26,.19,2.78,.12,.479)
    box(a,ivory,x,y+.131,.39,2.98,.154,.96)
    if(!nivel)continue
    for(let i=-5;i<=5;i++)box(a,iron,x+i*.27,y+.635,.822,.03,.93,.03)
    box(a,iron,x,y+1.064,.822,2.78,.067,.062)
    for(const lado of [-1,1])box(a,iron,x+lado*1.35,y+1.064,.421,.046,.057,.796)
    if(nivel===1||(k+x)*nivel%2>0){
     const lado=Math.sign(Math.cos(k+x+nivel))
     enredadera(a,x+lado*.8,y+.632,.57,2.25,nivel===2?marino:clay)
    }
   }
  }
 }
 for(const x of [2.93,5.56])for(const z of [1.03,2.64,6.96,8.57]){
  const y=2.58+.083*Math.sin(x+z)
  for(let j=0;j<3;j++){
   const t=j*2*pi/3
   beam(g,0xba905b,[x,3.08,z],[x+.145*Math.cos(t),y-.017,z+.145*Math.sin(t)],.009)
  }
  enredadera(g,x,y,z,1,(x+z)%2>1?marino:clay)
 }
}

function frente(g,plaza,c){
 // El rótulo registrado y las lámparas originales quedan delante de la cenefa.
 box(g,c,-.208,2.846,4.8,.012,.64,9.61)
 for(const z of [.2,3.68,5.92,9.4]){
  box(g,c,-.202,1.28,z,.013,1.85,.165)
 }
 for(const z of plaza?[1.94,7.66]:[2.54,7.06]){
  const tono=plaza?azafran:laguna,n=plaza?14:8
  for(let i=0;i<n;i++){
   const t=z+(i-(n-1)*.5)*.23
   box(g,i%2?ivory:tono,-.448,2.418,t,.78,.021,.23).rotation.z=.245
   if(!plaza){
    cyl(g,i%2?ivory:laguna,-.827,2.091,t,.109,.02,.109,14).rotation.z=pi/2
   }
  }
  if(plaza){
   banderines(g,-.849,2.112,z-1.55,z+1.55,.058,14,.161)
   for(const lado of [-1,1]){
    // Ristras de ají en las esquinas, sin tapar el horario ni las vitrinas.
    const t=z+lado*1.409
    cyl(g,copper,-.34,1.878,t,.007,.56)
    for(let i=0;i<8;i++){
     const d=i%2?1:-1
     const p=group(g,-.34,2.079-i*.061,t+d*.042)
     p.rotation.x=-d*.62
     cyl(p,i%3?rojo:0xde6828,0,-.055,0,.035,.113,.004,8)
     ball(p,green,0,.002,0,.034,.016,.034,7)
    }
   }
  }
 }
 if(plaza){
  for(const z of [.28,9.32])cyl(g,iron,-.15,3.732,z,.021,1.02)
  banderines(g,-.15,4.199,.28,9.32,.369,25,.277)
  return
 }
 // Departamentos sobre el salón del pasaje. El invernadero queda despejado.
 box(g,0xf5ddbd,3.94,4.765,4.8,7.81,2.98,9.584)
 box(g,marino,3.91,6.28,4.8,8.26,.156,9.86)
 for(const z of [1.98,7.62]){
  const a=group(g,-.016,3.394,z)
  a.rotation.y=-pi/2
  box(a,laguna,0,1.31,0,2.37,2.327,.14)
  box(a,0x435e6d,0,1.3,.08,2.172,2.16,.062)
  for(const j of [-1,1]){
   box(a,ivory,j*.93,1.3,.129,.257,2.15,.036)
   box(a,ivory,j*.397,1.29,.131,.042,2.186,.032)
  }
  box(a,marino,0,.11,.365,2.966,.133,.777)
  for(let j=-7;j<=7;j++)box(a,iron,j*.194,.615,.697,.025,.936,.025)
  box(a,iron,0,1.082,.697,2.785,.061,.055)
  for(const lado of [-1,1])box(a,iron,lado*1.357,1.082,.36,.045,.061,.687)
  for(const t of [-.896,-.414,.908])enredadera(a,t,.542,.414,1.8,t>0?clay:marino)
 }
}

function rotulos(g,plaza){
 const c=plaza?0x9c432d:marino
 frente(g,plaza,c)
 const nombre=plaza?'La Placita':'Pasaje Claro',oficio=plaza?'Huerta y frutales':'Balcones y regalos'
 for(const [z,texto] of [[plaza?1.94:2.54,nombre],[plaza?7.66:7.06,oficio]]){
  const a=group(g,-.842,2.21,z);a.rotation.y=-pi/2
  const w=plaza?3.24:1.86
  box(a,c,0,0,0,w,.236,.043,.011)
  for(const y of [-.099,.099])box(a,azafran,0,y,.023,w-.04,.008,.005)
  sign(a,0,0,.026,w-.32,.217,0,writing(texto))
  for(const s of [-1,1])box(a,ivory,s*(w/2-.084),0,.024,.062,.062,.008).rotation.z=.78
 }
 const a=group(g,3.05,2.53,4.8)
 a.rotation.y=pi/2
 for(const x of [-.662,.662])cyl(a,iron,x,.337,0,.011,.424)
 box(a,c,0,0,0,1.75,.384,.063,.038)
 for(const s of [-1,1]){
  sign(a,0,.053,.035*s,1.59,.227,s>0?0:pi,writing(nombre))
  sign(a,0,-.094,.035*s,1.59,.135,s>0?0:pi,writing(oficio,'#ffdb87'))
 }
 // Baldosas pintadas, a ras del suelo. La tienda mantiene los pasillos transitables.
 for(let i=0;i<12;i++){
  const x=2.313+.287*(i%4),z=4.513+.287*Math.floor(i/4)
  box(g,ivory,x,.003,z,.284,.006,.284)
  box(g,c,x,.007,z,.199,.002,.199).rotation.y=pi/4
  box(g,plaza?azafran:laguna,x,.009,z,.118,.002,.118)
 }
}

// Construir los decorados al visitar un local. Liberar únicamente los recursos
// propios, sin tocar la paleta compartida de materiales del edificio.
export function ambientar(raiz,sede){
 if(sede==='hoja')return
 const g=group(raiz),plaza=sede==='placita'
 g.name=plaza?'Feria de La Placita':'Balcones del Pasaje Claro'
 if(plaza)feria(g)
 else balcones(g)
 rotulos(g,plaza)
 batch(g)
 // Los feriantes se reservan para la feria. No entran en la cola de compradores.
 const feriantes=[]
 if(plaza)for(const [id,z] of [[108,1.1],[155,5.46],[182,8.12]]){
  const f=figura(id)
  group(g,-11.025,-.13,z).add(f.raiz)
  f.raiz.parent.rotation.y=pi/2
  feriantes.push(f)
 }
 let t=0,ultimo=0
 function paso(dt){
  t+=dt
  if(!feriantes.length||t-ultimo<.10)return
  feriantes.forEach((f,j)=>{
   const saludo=(t+j*6)%18
   f.animar(t-ultimo,t,0,Math.sin(t*.72+j)*.31,saludo<1.7?saludo:-1)
  })
  ultimo=t
 }
 function retirar(){
  for(const f of feriantes)f.liberar()
  g.removeFromParent()
  g.traverse(o=>{
   if(!o.isMesh)return
   o.geometry.dispose()
   if(o.material.map||o.material.vertexColors){
    if(!o.material.map?.userData.compartido)o.material.map?.dispose()
    o.material.dispose()
   }
  })
 }
 return {paso,retirar}
}
