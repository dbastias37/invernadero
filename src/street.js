import {T,pi,geom,group,box,cyl,ring,tube,ball,beam,contact,batch,wood,lime,green,pine,ivory,copper,iron,clay,rand,sign,writing,standard} from './art.js'
const grassy=[0x95ae60,0x527846,0x6a8a4c,0x8aa752,0xacc371]
function tuft(g,x,y,z,r,c){
 const geo=r>.56?new T.DodecahedronGeometry(1,0):new T.IcosahedronGeometry(1,0)
 const o=geom(g,geo,c,x,y,z);o.castShadow=r>.24;o.scale.set(r,r*(.68+rand()*.4),r*.91);o.rotation.set(rand()*.4,rand()*3,rand()*.4)
}
function flowers(g,x,y,z,k){
 const ink=[0xf9b156,0xf6ded0,0xdc826d,0xfaeadb][k%4]
 for(let j=0;j<6;j++){
  let fx=x+rand()*.43-.21,fz=z+rand()*.36-.18,fy=y+rand()*.29
  beam(g,0x55753e,[fx-.04,fy-.31,fz+.02],[fx,fy,fz],.008)
  for(let a=0;a<5;a++){
   const t=a*1.257
   tuft(g,fx+.036*Math.cos(t),fy+.035*Math.sin(t),fz,.041,ink)
  }
  tuft(g,fx,fy,fz,.035,0xf6bd52)
 }
}
function tree(g,x,z,h){
 const brown=0x75503b
 cyl(g,brown,x,h*.33,z,h*.017,h*.66,h*.046,9)
 for(let j=0;j<8;j++){
  let a=2.4*j,t=h*(.11+rand()*.15),dx=t*Math.cos(a),dz=t*Math.sin(a),y=h*(.59+j*.049)
  beam(g,brown,[x,h*(.32+j*.036),z],[x+dx,y,z+dz],h*.029)
  tuft(g,x+dx,y,z+dz,h*(.15+rand()*.103),grassy[j<3?1:j<5?2:3])
  for(let k=0;k<7;k++)tuft(g,x+dx+h*(rand()-.5)*.38,y+h*.16,z+dz+(rand()-.5)*h*.38,h*(.066+rand()*.107),grassy[Math.floor(rand()*5)])
 }
}
function neighbor(g,x,z,w,h,c,angle){
 const a=group(g,x,0,z);a.rotation.y=angle
 box(a,lime(c),0,h*.5,-2,w,h,4)
 box(a,0x97563d,0,h+.06,-2,w+.31,.18,4.4)
 for(let y of [.21,h-.24,h-.11])box(a,ivory,0,y,.03,w,.11,.19)
 for(let j=-1;j<=1;j++){
  let t=j*w*.292,door=j===0
  box(a,ivory,t,1.25,.058,1.52,door?2.5:1.65,.13)
  box(a,door?green:0x415657,t,1.25,.135,1.29,door?2.48:1.4,.042)
  if(door){
   for(let k of [0,1])box(a,pine,t,.64+k*1.13,.164,1.04,.92,.036)
   ball(a,copper,t+.39,1.1,.197,.065)
  }else{
   for(let s of [-1,1])box(a,0x678284,t+s*.296,1.24,.16,.538,1.28,.024)
   for(let y of [.59,1.44,1.92])box(a,ivory,t,y,.19,1.37,.052,.079)
   box(a,ivory,t,.48,.181,1.58,.107,.34)
  }
 }
}
export function street(scene,lights){
 const g=group(scene)
 box(g,0x9fab63,7,-.32,4.8,95,.3,86)
 box(g,lime(0x686a6a),-8.3,-.19,4,6.7,.12,84)
 for(let j=-5;j<9;j++)box(g,ivory,-8.3,-.126,4*j,.092,.005,1.52)
 for(let j=-12;j<=22;j++){
  for(let i=0;i<4;i++)box(g,lime([0xddcdb6,0xd6c9b6,0xd9cbb7][Math.floor(rand()*3)]),-.6-i*1.2,-.085,1.2*j+.6,1.195,.17,1.196,.009)
  box(g,0xb7ae9d,-4.909,-.09,1.2*j+.6,.218,.186,1.19,.014)
 }
 box(g,0xd7c7ac,-12.97,-.089,4,2.77,.173,75)
 for(let j=-2;j<4;j++){
  const z=8*j+1
  neighbor(g,-14.4,z,7.94,3.44+rand()*2.21,[0xb46c46,0xe7bb77,0x96b7aa][(j+3)%3],pi/2)
  tree(g,-12.21,z+2,4.4+rand())
 }
 for(let j of [-2,-1,1,2])neighbor(g,.06,4.8+j*9.76,9.65,3.6+rand()*2,j===1?0xe9ba7c:0xd59b86,-pi/2)
 for(let z of [-2,11.6]){
  tree(g,-3.26,z,5.7)
  box(g,0x716651,-3.26,.031,z,1.35,.063,1.38,.023)
  for(let s of [-1,1]){
   box(g,iron,-3.26+s*.7,.074,z,.07,.14,1.48)
   box(g,iron,-3.26,.074,z+s*.7,1.46,.14,.07)
  }
  cyl(g,iron,-4.54,3.7,z,.051,7.4,.096)
  box(g,iron,-4.54,6.86,z,1.7,.08,.08)
  tube(g,iron,[[-4.54,4,z],[-4.54,5.1,z],[-4.37,5.47,z],[-3.74,5.49,z]],.047)
  cyl(g,green,-3.74,5.37,z,.061,.22,.34)
  ball(g,lights,-3.74,5.255,z,.22,.082,.22)
  for(let j=-1;j<=1;j++)box(g,iron,-4.78,.008,z+2+j*.069,.294,.017,.037)
 }
 for(let s of [-1,0,1])for(let z of [-15.6,-2,11.6]){
  let x=-4.54+s*.67
  tube(g,0x373638,[[x,6.92,z],[x,6.53,z+6.8],[x,6.92,z+13.6]],.014)
 }
 for(let z of [-.8,10.4]){
  box(g,clay,-1.83,.34,z,3.59,.68,.58,.06)
  box(g,0x915637,-1.83,.65,z,3.68,.117,.67,.023)
  for(let k=0;k<6;k++)flowers(g,-.36-k*.49,1.04,z,k)
  for(let i=0;i<16;i++)tuft(g,-.19-i*.21,.76,z,.295+rand()*.16,grassy[i%4])
 }
 for(let z of [1.47,8.13]){
  cyl(g,green,-4.65,.39,z,.065,.78,.083);ring(g,copper,-4.65,.66,z,.07,.016)
  ball(g,green,-4.65,.79,z,.092)
 }
 for(let j=0;j<70;j++){
  let leaf=ball(g,j%2?0xa46838:0xd6a34e,-rand()*4.4,.008,rand()*10,.073,.006,.031,7)
  leaf.rotation.y=rand()*pi
 }
 for(let side of [-1,1]){
  const z=4.8+side*8
  box(g,lime(0xe3c599),19,.72,z,30,1.69,.13)
  box(g,clay,19,1.6,z,30,.138,.25)
  for(let i=0;i<7;i++){
   tree(g,4+i*3.51,z+side*(1.1+rand()*1.8),3.7+rand()*4)
   neighbor(g,6+i*5,z+side*5,4.95,3+rand()*2,i%2?0xd4b289:0xc3cbba,side>0?pi:0)
  }
  for(let i=0;i<40;i++){
   let x=8+i*.38,r=.37+rand()*.69
   tuft(g,x,.25,z-side*.73,r,grassy[i%5])
   for(let j=0;j<5;j++)tuft(g,x+rand()*.5,.36+rand()*.47,z-side*(1+rand()*.4),.13+rand()*.25,grassy[(i+j)%5])
   if(i%3===0)flowers(g,x,.84,z-side*1.55,i)
  }
 }
 // La cerca y la arboleda del patio siguen al testero. Se compactan
 // por separado para no mover la vereda ni los edificios vecinos.
 const patio=new T.Group()
 patio.name='Patio del invernadero'
 box(patio,0xb78355,24,.64,4.8,.15,1.55,16)
 for(let i=0;i<72;i++)box(patio,wood(0xaf7652),23.86,.66,-3.2+i*.226,.091,1.62+rand()*.085,.21)
 for(let i=0;i<7;i++)tree(patio,25+rand()*4,-4+i*3.8,4.6+rand()*4)
 for(let i=0;i<42;i++)tuft(patio,22.7+rand()*.75,.32,-3+i*.37,.58+rand()*.65,grassy[i%5])
 for(let i=0;i<12;i++)flowers(patio,22,1.03,i*.92,i)
 for(let i=0;i<32;i++){
  const a=i*pi/16
  let h=10+rand()*14,x=12+Math.sin(a)*49,z=4.8+Math.cos(a)*49
  cyl(g,i%2?0x738ca0:0x899aa9,x,h/2-1,z,.01,h,15,7)
  if(h>16)cyl(g,0xeaf0ed,x,h*.87-1,z,.02,h*.26,4.02,7)
 }
 batch(g);batch(patio);g.add(patio)
 return g
}
