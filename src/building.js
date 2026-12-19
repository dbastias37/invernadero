import {T,pi,geom,group,box,cyl,ring,tube,ball,beam,contact,batch,glass,pane,wood,lime,green,pine,ivory,copper,iron,clay,rand,sign,writing,standard} from './art.js'
import {shop,house,panes,doors,end} from './level.js'
// Letras de canal dibujadas con perfiles de latón esmaltado.
function lettering(g){
 const glyphs={
 S:'9,9 7,10 2,10 0,8 1,6 8,4 9,2 7,0 2,0 0,1',
 E:'9,10 0,10 0,0 9,0|0,5 7,5',G:'9,8 7,10 2,10 0,8 0,2 2,0 7,0 9,2 9,5 5,5',
 U:'0,10 0,2 2,0 7,0 9,2 9,10',N:'0,0 0,10 9,0 9,10',D:'0,0 0,10 6,10 9,7 9,3 6,0 0,0',
 A:'0,0 4.5,10 9,0|2,4 7,4',H:'0,0 0,10|9,0 9,10|0,5 9,5',
 O:'0,2 0,8 2,10 7,10 9,8 9,2 7,0 2,0 0,2',J:'2,10 9,10|7,10 7,2 5,0 2,0 0,2'}
 let title=group(g,-.235,2.65,4.8);title.rotation.y=-pi/2
 for(let [i,ch] of [...'SEGUNDA HOJA'].entries()){
  if(ch===' ')continue
  let ox=(i-5.5)*.416-.137
  for(let s of glyphs[ch].split('|')){
   let p=s.split(' ').map(q=>q.split(',').map(Number)).map(([x,y])=>[ox+x*.0305,y*.034,0])
   for(let j=1;j<p.length;j++)beam(title,ivory,p[j-1],p[j],.041,.043)
   for(let a of p)ball(title,ivory,...a,.022,.022,.023,8)
  }
  if(ch==='H'){
   for(let k of [1,-1])ball(title,k>0?0xb0cd88:0xe2b967,ox+.28+k*.055,.388,.02,.039,k>0?.093:.063,.018).rotation.z=-.87*k
  }
 }
 for(let s of [-1,1]){
  box(title,0xeac07f,s*3.05,.165,0,1.02,.012,.016)
  box(title,0xeac07f,s*2.49,.165,0,.059,.059,.025).rotation.z=.785
 }
}
// Filete y ramas de esmalte restauradas en los paños de la vitrina.
function botanical(g,z0,z1){
 const gold=0xf7db9c
 for(let z of [z0+.145,z1-.145]){
  const s=z>(z0+z1)/2?-1:1
  box(g,gold,-.009,1.313,z,.007,1.396,.009)
  const a=group(g,-.014,.663,z+.056*s)
  tube(a,gold,[[0,0,0],[0,.07,.12*s],[0,.257,.18*s],[0,.426,.25*s]],.0046)
  for(let k=0;k<7;k++){
   const f=k%2?1:-1,y=.091+k*.049
   const l=ball(a,gold,0,y,(.098+k*.022+.043*f)*s,.005,.021,.058,10)
   l.rotation.x=-f*s*(.58+.08*k)
  }
  for(let j=0;j<3;j++)ball(a,gold,0,.448+.012*j,(.22+j*.032)*s,.007,.016,.014)
 }
 for(let y of [.615,2.011])box(g,gold,-.009,y,(z0+z1)/2,.007,.009,z1-z0-.29)
 sign(g,-.012,1.573,(z0+z1)/2,1.43,.116,-pi/2,writing(z0<2?'F L O R E R Í A':'V I V E R O','#fff0c3','bold Georgia'))
}
function entry(g,x,z0,z1,front){
 let mid=(z0+z1)/2,w=z1-z0,c=front?green:pine
 const low=front?.41:.53,top=front?2.48:2.77
 box(g,front?green:ivory,x,low/2,mid,.13,low,w)
 pane(g,x,(low+top)/2,mid,w,top-low,pi/2)
 for(let y of [low,top,top-.46])box(g,c,x,y,mid,.148,.067,w)
 for(let z of [z0,z1])box(g,c,x,(low+top)/2,z,.155,top-low,.078)
 for(let j=1;j<4;j++)box(g,c,x,top-.23,z0+j*w/4,.084,.46,.034)
 box(g,wood(0xc09467),x,low+.01,mid,.24,.055,w+.06,.012)
 if(front){
  botanical(g,z0,z1)
  box(g,0x446958,-.071,.213,mid,.024,.246,w-.19,.012)
  box(g,green,-.089,.213,mid,.026,.205,w-.24)
 }
}
function greenhouse(g){
 let {x:start,alero:e,cumbreraY:ridge,cumbreraZ:mid,largoModuloX:step,modulosIniciales:count,panosTestero:n,fondoZ:d}=house
 let len=step*count,cx=start+len/2,metal=0x466960,light=0xacc5af
 const angle=Math.atan2(ridge-e,mid),span=Math.hypot(ridge-e,mid)
 box(g,0xbdb8a8,cx,-.075,mid,len,.13,d)
 for(let i=0;i<count*2;i++)for(let j=0;j<8;j++)
  box(g,lime([0xdbd6c8,0xd8d4c8,0xe2dcce,0xd5d2c7][Math.floor(rand()*4)]),start+.6+1.2*i,-.022,.6+j*1.2,1.197,.044,1.197,.004)
 for(let s of [-1,1]){
  let z=mid+s*mid
  box(g,lime(0xb6ab96),cx,.16,z,len,.32,.14)
  for(let y of [.32,2.34,e])box(g,metal,cx,y,z,len+.08,.066,.085)
  box(g,light,cx,e-.042,z+s*.087,len+.16,.114,.092)
  for(let i=0;i<=count;i++){
   let x=start+step*i
   box(g,metal,x,e/2,z,.079,e,.079)
   if(i<count){
    pane(g,x+step/2,(e+.32)/2,z,step,e-.32)
    pane(g,x+step/2,(e+ridge)/2,z-s*mid/2,step,span,0,-pi/2+s*angle)
    box(g,metal,x+step/2,2.67,z,.031,.68,.062)
   }
   let r=box(g,metal,x,(e+ridge)/2,z-s*mid/2,.085,.105,span+.12)
   r.rotation.x=s*angle
   beam(g,metal,[x,e-.51,z],[x,e+.31,z-s*.83],.052,.048)
   box(g,light,x,e-.5,z-s*.046,.115,.145,.023)
   for(let a of [-1,1])ball(g,iron,x,e-.5+a*.043,z-s*.061,.013)
  }
  for(let j=1;j<4;j++)box(g,metal,cx,e+(ridge-e)*j/4,z-s*mid*j/4,len,.048,.048)
  for(let x of [start+.13,end-.16])tube(g,metal,[[x,e,z+s*.09],[x,e-.26,z+s*.15],[x,.25,z+s*.15],[x,.05,z+s*.33]],.047)
 }
 for(let i=0;i<=count;i++){
  const x=start+i*step
  box(g,metal,x,e,mid,.065,.072,d)
  box(g,metal,x,(ridge+e)/2,mid,.043,ridge-e,.05)
  for(let s of [-1,1])beam(g,metal,[x,e,mid],[x,e+(ridge-e)/2,mid+s*mid/2],.041,.04)
 }
 box(g,metal,cx,ridge+.04,mid,len+.18,.135,.148)
 for(let x of [start,end]){
  const tri=new T.BufferGeometry()
  tri.setAttribute('position',new T.Float32BufferAttribute([x,e,0,x,ridge,mid,x,e,d],3))
  tri.setAttribute('uv',new T.Float32BufferAttribute([0,0,.5,1,1,0],2));tri.computeVertexNormals()
  geom(g,tri,glass)
  for(let j of [1,3])box(g,metal,x,e+(ridge-e)/4,j*d/n,.08,(ridge-e)/2,.06)
 }
 box(g,lime(0xb6ab96),end,.16,mid,.14,.32,d)
 for(let j=0;j<n;j++){
  pane(g,end,(e+.32)/2,(j+.5)*d/n,d/n,e-.32,pi/2)
  if(j)box(g,metal,end,e/2,j*d/n,.075,e,.083)
 }
 for(let y of [.32,2.34])box(g,metal,end,y,mid,.072,.066,d)
}
function salon(g){
 const white=lime(0xf3e4cd),base=wood(0xab805d)
 box(g,0x85634c,4.2,-.065,4.8,8.4,.112,9.6)
 for(let j=0;j<48;j++){
  let x=0
  while(x<8.399){
   let len=Math.min(8.4-x,(x===0?.65:2.2)+rand()*2)
   if(8.4-x-len<.24)len=8.4-x
   box(g,wood([0xd9a679,0xd3a679,0xe3b78d,0xd6a173,0xdcb083][j%3===1?1:Math.floor(rand()*5)]),x+len/2,-.02,.1+j*.2,len-.003,.04,.198)
   x+=len
  }
 }
 box(g,white,4.2,3.18,4.8,8.53,.16,9.72)
 for(let x of [1.55,4.2,6.85])box(g,base,x,3.046,4.8,.144,.13,9.6,.009)
 for(let s of [-1,1]){
  let z=4.8+s*4.8
  box(g,white,4.2,1.55,z+s*.06,8.4,3.1,.12)
  for(let [y,h] of [[.12,.24],[2.99,.12],[1,.065]])box(g,green,4.2,y,z-s*.04,8.4,h,.09)
  for(let i=0;i<24;i++)box(g,i%2?0x709181:0x759484,.173+.35*i,.57,z-s*.02,.342,.78,.046)
  for(let [x,w] of s===1?[[2.1,1.1],[5.63,1.62]]:[[3.77,.98]]){
   box(g,0xfff2db,x,1.96,z-s*.004,w,.85,.008)
   for(let k of [-1,1])ball(g,0x7f715f,x+k*.24,2.25,z-s*.012,.013)
  }
 }
 for(let front of [true,false]){
  let x=front?0:shop.anchoX,c=front?green:white,top=front?2.48:2.77
  for(let [a,b] of front?[[0,.42],[3.46,3.9],[5.7,6.14],[9.18,9.6]]:[[0,.6],[3.95,4.45],[7.6,7.95],[9.25,9.6]])
   box(g,c,x,1.55,(a+b)/2,.157,3.1,b-a)
  box(g,c,x,(top+3.1)/2,4.8,.19,3.1-top,9.6)
  for(let p of panes.filter(p=>p.x===x))entry(g,x,p.desdeZ,p.hastaZ,front)
  const door=doors[front?0:1]
  for(let z of [door.zInicio,door.zFin])box(g,green,x,1.23,z,.19,2.46,.079)
  box(g,green,x,2.43,(door.zInicio+door.zFin)/2,.19,.087,door.zFin-door.zInicio)
  if(!front)box(g,white,x,2.61,8.6,.14,.34,1.3)
 }
 for(let z of [.2,3.68,5.92,9.4]){
  box(g,pine,-.1,1.25,z,.18,2.5,.29,.014)
  box(g,green,-.193,1.28,z,.03,1.9,.19,.008)
  for(let [y,h] of [[.15,.3],[.36,.07],[2.38,.14],[2.47,.08]])box(g,green,-.125,y,z,.24,h,.4,.009)
 }
 // Tablillas junto al zócalo, ganchos vacíos y vetas de humedad.
 for(let x of [1.77,2.18,2.58,5.15,5.55,5.95]){
  tube(g,copper,[[x,1.12,9.57],[x,1.085,9.52],[x,1.14,9.484]],.008,7)
 }
 for(let i=0;i<64;i++){
  let x=.25+rand()*7.9,h=.012+rand()**4*.125
  box(g,0xd5c2a2,x,1.032+h/2,9.597,.008+rand()*.035,h,.003)
 }
 box(g,green,-.097,2.847,4.8,.20,.777,9.67)
 for(let y of [2.51,3.18])box(g,0xe0ba75,-.20,y,4.8,.018,.017,9.53)
 for(let y of [2.46,3.25,3.34])box(g,pine,-.119,y,4.8,.38,.088,9.75,.012)
 lettering(g)
 // Tapajuntas con moldura a ambos lados.
 for(let z of [1.94,7.66]){
  for(let j=0;j<14;j++){
   const c=j%2?0xf5dfb7:0xb96548,t=z+(j-6.5)*.23
   box(g,c,-.434,2.39,t,.77,.037,.23).rotation.z=.245
   box(g,c,-.8,2.237,t,.03,.137,.23)
   cyl(g,c,-.8,2.17,t,.112,.029,.112,18).rotation.z=pi/2
  }
  for(let s of [-1,1])beam(g,iron,[-.78,2.25,z+s*1.54],[-.14,1.95,z+s*1.54],.023)
 }
 sign(g,-.216,1.75,3.68,.216,.137,-pi/2,writing('147','#efd299','bold Georgia'))
}
export function makeBuilding(scene){
 let g=group(scene),lamps=standard(0xffeed4,{emissive:0xffda93})
 salon(g);greenhouse(g)
 for(let x of [1.8,4.48,7.1,10.8,15.6,18])for(let z of [2.26,7.34]){
  let h=x<8.4?3.09:3.0
  cyl(g,iron,x,h-.19,z,.011,.38)
  cyl(g,green,x,h-.38,z,.055,.108)
  cyl(g,pine,x,h-.49,z,.067,.153,.247,32)
  ring(g,copper,x,h-.567,z,.245,.011)
  ball(g,lamps,x,h-.578,z,.19,.058,.19)
 }
 batch(g)
 let leaves=[]
 for(let d of doors)for(let [j,z] of d.bisagrasZ.entries()){
  let pivot=group(scene,d.x,0,z),s=j?-1:1,w=(d.zFin-d.zInicio)/d.hojas
  let leaf=group(pivot,0,0,s*w/2),c=d.id==='calle'?green:pine
  for(let a of [-1,1]){
   box(leaf,c,0,1.2,a*(w/2-.04),.081,2.4,.08,.009)
   if(a===1)for(let y of [.32,1.15,1.98])cyl(leaf,copper,.043,y,-s*w/2,.023,.13)
   let u=s*(w/2-.145)
   tube(leaf,0xd89d54,[[a*.037,.94,u],[a*.107,.96,u],[a*.107,1.38,u],[a*.037,1.4,u]],.019)
   box(leaf,copper,a*.041,1.15,u,.009,.39,.071,.004)
  }
  for(let [y,h] of [[.16,.32],[2.344,.112],[1.92,.049]])box(leaf,c,0,y,0,.083,h,w-.15,.006)
  pane(leaf,0,1.304,0,w-.15,1.984,pi/2).name='Vidrio de la hoja'
  box(leaf,copper,0,.075,0,.088,.054,w-.2)
  batch(leaf);leaves.push({pivot,leaf,x:d.x,z,s,w,door:d.id})
 }
 return {g,leaves,lamps}
}
