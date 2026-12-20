import {group,ball,lock} from './forma.js'

export function mano(parent,d,c,glove=false){
  const wrist=group(parent,'Mano'+d);
  ball(wrist,c,0,0,-.012,.044,.044,.059,16);
  ball(wrist,c,0,0,.035,.038,.057,.064,18);
  const digits=[],tips=[];
  for(let j=0;j<4;j++){
    const finger=group(wrist,'Dedo'+d+'_'+j,0,.038-j*.025,.062);
    const len=[.084,.091,.084,.066][j],r=.0148-j*.0007;
    if(glove){
      // La falange distal se pliega hacia la palma sin acortar el dedo.
      const tip=group(finger,'Punta'+d+'_'+j,0,0,len*.49);
      lock(finger,c,[[0,0,-.013,r*.8],[.002*d,0,.002,r*1.08],[.002*d,0,len*.38,r],[0,0,len*.52,r*.9]],[0,1,0],10,2);
      lock(tip,c,[[0,0,-.007,r*.92],[0,0,.004,r],[0,0,len*.3,r*.96],[-.005*d,0,len*.46,r*.78],[-.009*d,0,len*.51,.0001]],[0,1,0],10,2);
      tips.push(tip)
    }else{
      lock(finger,c,[[0,0,-.013,r*.8],[.002*d,0,.002,r*1.08],[.004*d,0,.033,r],[0,0,len*.72,r*.96],[-.009*d,0,len-.007,r*.8],[-.013*d,0,len,.0001]],[0,1,0],10,2);
    }
    digits.push(finger)
  }
  const thumb=group(wrist,'Pulgar'+d,-d*.009,.026,.008);
  lock(thumb,c,[[0,-.013,-.017,.016],[-.009*d,.012,.003,.024],[-.013*d,.038,.025,.02],[-.016*d,.052,.051,.017],[-.016*d,.056,.067,.00005]],[1,0,0],12,3);
  return {wrist,grip(rest,cradle,pose,w=0){
    const point=pose?.point||0,spread=pose?.spread||0;
    digits.forEach((dig,i)=>{
      const bend=.067+.72*rest+i*.043*rest-.027*cradle;
      const close=i&&point?1.16:pose?.curl||.035;
      dig.rotation.y=-d*(bend+(close-bend)*w);
      dig.rotation.x=(i-1.5)*spread*w;
      if(tips[i])tips[i].rotation.y=-d*(i&&point?1.32:pose?.curl||.035)*w
    });
    thumb.rotation.z=d*((.4*rest-.22*cradle-.16)*(1-w)+(.62*point-.36)*w);
    thumb.rotation.y=-d*.59*point*w
  }}
}
