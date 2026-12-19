// Medidas en centímetros. Origen fijo en el objeto. Cuatro nudillos,
// tres centros por dedo y primera articulación del pulgar en la palma.
const {sin,cos,PI,exp,max,min,sqrt}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
const S=x=>{x=max(0,min(1,x));return x*x*(3-2*x)};
const add=(a,b)=>a.map((v,i)=>v+b[i]);
const lerp=(a,b,u)=>a.map((v,i)=>mix(v,b[i],u));
const arc=(p,dy,rad)=>[p[0],dy+cos(rad)*(p[1]-dy)-sin(rad)*p[2],sin(rad)*(p[1]-dy)+cos(rad)*p[2]];
function pose(wrist,digits,arm){return {wrist,digits,arm}}
function offset({wrist,digits,arm},v){return pose(add(wrist,v),digits.map(c=>c.map(p=>add(p,v))),arm)}
// Girar alrededor de una articulación mantiene la longitud de las falanges.
function openAround(chain,joint,radians,x=0,z=2){
 const a=chain[joint],co=cos(radians),si=sin(radians);
 for(let j=joint+1;j<chain.length;j++){
  const p=chain[j],dx=p[x]-a[x],dz=p[z]-a[z];
  p[x]=a[x]+co*dx-si*dz;p[z]=a[z]+si*dx+co*dz
 }
}
export function pinza20(u,wood=false,reach=[0,0,0]){
 // Forma A. La yema del pulgar mira hacia el cilindro desde el frente,
 // el índice lo recoge por el lateral y los otros dedos descansan detrás.
 const i=[[4.79,3.12,6.22],[5.38,3.85,2.66],[5.22,1.96,.39],[3.068,.66,-.29]];
 const t=[[4.97,-3.82,9.04],[1.48,-4.16,7.59],[-.97,-2.73,4.95],[-1.86,-1.22,2.54]];
 if(wood){
  i[1]=[5.11,3.59,3.0];i[2]=[4.55,1.47,1.92];i[3]=[2.446,.11,1.81];
  t[1]=[1.27,-3.94,7.52];t[2]=[-2.51,-2.15,4.29];t[3]=[-2.59,-.17,2.39]
 }
 openAround(i,0,(wood?.152:.222)*u);openAround(i,1,.070*u);
 openAround(i,0,.105*u,1,2);
 openAround(t,0,-.154*u);openAround(t,1,-.087*u);openAround(t,0,-.07*u,1,2);
 const ds=[i,
  [[7.29,2.13,5.19],[6.62,-.51,1.33],[4.23,-2.18,1.13],[3.23,-2.32,3.01]],
  [[9.62,.97,4.82],[8.76,-1.99,1.62],[6.69,-3.70,.94],[5.84,-4.41,2.70]],
  [[11.57,-.89,4.76],[11.24,-3.20,1.48],[9.05,-4.90,.92],[8.13,-5.51,2.67]],t];
 for(let j=1;j<4;j++)openAround(ds[j],0,.045*u,1,2)
 return {...pose([7.54,-6.45,11.68],ds,[.54-reach[0]*.006,-.78-reach[1]*.006,.88-reach[2]*.006]),radii:[1.265,1.225,1.15,1.034]}
}
export function palanca20(u,angle=0,reach=[0,0,0]){
 const a=angle/1.91,ds=[];
 // Las puntas se distribuyen en arco. Hay más alcance en los dos
 // dedos centrales y un espacio menor en el borde del meñique.
 for(let j=0;j<4;j++){
  const x=[-3.63,-1.12,1.37,3.67][j];
  const k=[.45,-.28,-.06,.91][j];
  ds.push([[x+.23,1.25-.19*j,3.89+.13*j],
   [x,3.99-.26*k,1.54+.27*k],
   [x-.08,3.22+.17*k,-1.83+.28*k],
   [x-.11,.42+1.02*k,[-2.976,-3.184,-3.11,-2.475][j]]]);
  openAround(ds[j],0,.268*u,1,2);openAround(ds[j],1,.475*u,1,2);openAround(ds[j],2,.32*u,1,2)
 }
 ds.push([[-.72,-2.91,8.2],[-2.95,-3.49,5.62],[-3.62,-3.71,2.71],[-2.77,-3.24,-.085]]);
 openAround(ds[4],0,-.19*u,1,2);openAround(ds[4],1,-.11*u,1,2);
 const rot=.15-.41*a;
 const wrist=arc([1.53,-4.68,10.47],0,rot);
 const p=pose(wrist,ds.map(c=>c.map(p=>arc(p,0,rot))),[.39-.005*reach[0],-.67+.26*a,1-.006*reach[2]]);
 p.cilindro=0;
 p.radii=[1.179,1.194,1.135,1.013];
 return p
}
export function papel20(u=0,x=7.75,h=.15,y=-4.7){
 // El origen es el canto del papel, incluido cuando se inclina al entregarlo.
 const ds=[];
 for(let j=0;j<4;j++){
  const k=[4.17,1.23,-1.61,-4.23][j],z=-h;
  ds.push([[2.80-.19*j,k-1.17,z-2.16],[.35,k-.044,z-1.69-.51*u],
   [-1.75+.19*j,k+.42,z-1.53-.8*u],[-3.71+.36*j,k+.41-.18*j,z-[1.102,1.131,1.067,.935][j]-1.53*u]])
 }
 ds.push([[5.86,-2.62,-h+.01],[5.57,-.90,h+2.74+1.23*max(0,1-h)+.31*u],[1.92,.65,h+1.93+1.57*max(0,1-h)+.85*u],[-1.49+.63*u,2.14+.25*u,h+1.24+1.87*u]]);
 return offset(pose([10.14,-3.11,-h-.85],ds,[.45,-.94,.59]),[x,y,0])
}
export function caja20(){
 // Cada guante envuelve una esquina. La misma geometría se refleja
 // respecto al centro del paquete para la mano izquierda.
 const fingers=[];
 for(let j=0;j<4;j++){
  const y=3.78-j*2.59,t=[1,1.07,.991,.842][j];
  fingers.push([[2.58,y,-3.25+.08*j],[1.47,y+.405-.24*j,-6.46*t],[1.28,y+.74-.40*j,-8.97*t],[[1.117,1.147,1.079,.949][j],y+1.15-.67*j,-10.54*t]]);
 }
 fingers.push([[2.01,-1.75,2.83],[-.06,-.01,3.98],[-2.59,1.88,2.05],[-4.76,3.31,1.29]]);
 return {...offset(pose([3.18,-3.21,5.08],fingers,[.275,-.76,1.19]),[-4,0,6.5]),esquina:true}
}
export function juguete20(f,s,broken=false,desc=null){
 const time=s.time??2,ds=[],v=sin((s.age||0)*2.1)*exp(-time*3);
 if(f===0){
  // Eje del spinner entre las yemas. El dedo medio impulsa y se retira
  // por detrás del plano de giro antes de recuperar su postura.
  const flick=S(time/.09),back=S((time-.10)/.15);
  const reach=flick*(1-back);
  const touch=S((time-.025)/.036)*(1-S((time-.097)/.049));
  const angle=-2.63-.64*reach,r=5.368+.34*(1-touch);
  ds.push([[2.74,1.22,-6.27],[-.45,2.29,-5.78],[-1.51,1.22,-3.59],[.06,.02,-1.99]]);
  ds.push([[1.61,-1.17,-6.37],[-1.9,-1.84+.45*reach,-5.44],
    [-4.43-.53*reach,-2.44+2.12*reach,-3.59+.96*touch],[r*cos(angle),r*sin(angle),-2.21+1.98*touch]]);
  for(let i=0;i<2;i++){
   const y=-5.91-2.56*i;
   ds.push([[.77+.42*i,y+2.08,-5.69+.23*i],[-1.48+.68*i,y+.73,-4.70],
    [-2.16+.95*i,y,-2.15],[-.65+.81*i,y+.03,.07-.17*i]]);
  }
  ds.push([[6.02,-4.4,-3.11],[6.94,-2.37,1.72],[3.67,-.82,3.17],[.46,.013,2.10]]);
  return pose([8.28,-7.11,-4.27],ds,[.64,-1,.53])
 }
 if(f===2){
  // Teclado en vertical, encajado en la base de los dedos. La oposición
  // del pulgar mantiene el apoyo en el canto durante todas las pulsaciones.
  const pressure=s.spring||[0,0,0,0],peak=max(...pressure);
  for(let j=0;j<4;j++){
   const y=3.225-j*2.15,k=1.5-j,t=pressure[j]+(broken&&j===1?1.07:0);
   const lift=(peak-pressure[j])*(.41+.062*j),last=j===3;
   const z=2.77-.56*t-(last?.112:0)+lift;
   ds.push([[.32+.09*j,2.53*k-.06,-4.16+.37*Number(last)],
    [-2.66+.21*Number(last),2.54*k,-2.37-.23*t+.37*lift],
    [-2.85+.21*Number(last)-.21*lift,2.46*k,1.12-.475*t+.87*lift],
    [-.28+.07*t-.83*lift,y+.068*k,z]]);
  }
  ds.push([[5.01,-1.23,-2.66],[4.22,-.63,.68],[2.99,1.44,1.24],[2.42,3.55,.51]]);
  const result=pose([8.42,-4.27,-3.22],ds,[.74,-.96,.61]);
  result.keys=pressure.map((v,j)=>1.58-.56*v-(broken&&j===1?.6:0));
  result.radii=[1.18,1.195,1.129,1.024];
  return result
 }
 const u=max(0,min(1,s.pinch||0)),pig=desc?.variant===0,square=desc?.variant===1||desc?.square;
 const r=desc?.radius??(square?3.7:pig?3.72:3.75),depth=desc?.depth??(pig?3.4:r);
 if(!pig&&!square&&!desc?.radius){
  // Gel. Las cuatro yemas avanzan por arcos distintos. La punta del pulgar
  // pasa del cuadrante superior al centro sin perder su contacto lateral.
  for(let j=0;j<4;j++){
   const k=1.5-j,y=k*2.39+.07*v,outer=Math.abs(k)>1;
   const x=outer?-3.76-.58*u:-5.04+.94*u;
   ds.push([[-.48-.24*k,2.77*k,-5.94+.36*k*k],
    [x+.16,2.78*k,-2.51+.25*k*k+.99*u],
    [x,2.44*k,.51+.78*u-.16*k*k],
    [-(outer?2.65+.26*u:4.03-1.84*u),y,(outer?1.61+1.57*u:2.44+1.17*u)]]);
  }
  ds.push([[5.09,-1.5,-4.13],[5.89-.58*u,.34,-.03],[5.08-1.01*u,.97,2.44],
   [3.19-1.27*u,1.97-1.56*u,2.74+.86*u]]);
  const result=pose([8.26,-4.64,-4.53],ds,[.76,-.99,.45]);
  result.gel=u;
  return result
 }
 // Los demás tamaños mantienen sus propias secciones de apoyo.
 const radii=y=>{
  const t=y/(1+.36*u),c=exp(-((t*.57)**2));
  const a=square||desc?.radius?1:Math.pow(max(.015,1-Math.pow(Math.abs(t+.2)/3.4,2.59)),.386);
  return [r*a*(1+u*(.196-.676*c)),depth*a*(1+u*(.195-.306*c))]
 };
 for(let j=0;j<4;j++){
  const q=1.5-j,y=2.3*q+.04*v+.07*q*u;
  const [rx,rz]=radii(y),x=-rx-1.32+.041*j;
  ds.push([[-.68-.21*q,2.51*q,-depth-2.07+.18*q*q],[min(x,-r-.36),q*2.55,-depth*(square?.76:.4)],
   [min(x,-r-.26),2.49*q,depth*(square?.71:.425)],[-(square?rx-.32:rx*.755+.80)+.05*j,y,(square?rz+1.07:rz*.67+.74)-.05*j]]);
 }
 const [rx,rz]=radii(.22);
 ds.push([[r+1.09,-1.17,-depth-.41],[r+2.29-.74*u,.02,-.23],[r+1.64-.92*u,.49,depth*.743],[square?rx-.33:rx*.743+.92,(pig?.76:.22)+.08*v,square?rz+1.28:rz*.673+.91]]);
 return pose([r+4.92,-4.12,-depth-.77],ds,[.7,-.98,.56])
}

// La flexión de los gestos conserva la longitud de cada falange.
export function libre20(rest=0,point=0,spread=.08){
 const ds=[];
 for(let j=0;j<4;j++){
  let x=[-4.03,-1.27,1.50,4.00][j],y=[7.99,8.21,7.88,7.00][j],z=[-.23,0,-.08,-.46][j];
  const f=[[x,y,z]],bend=mix(rest,j===0?.016:1,point);
  const a=(j-1.5)*spread;
  let theta=0;
  for(let k=0;k<3;k++){
   theta+=[.083,.101,.075][k]+[.936,1.105,.757][k]*bend;
   const l=.86*[[3.38,2.31,1.65],[3.72,2.58,1.79],[3.54,2.45,1.68],[2.92,1.94,1.28]][j][k];
   x+=l*cos(theta)*sin(a);y+=l*cos(theta)*cos(a);z-=l*sin(theta);
   f.push([x,y,z])
  }
  ds.push(f)
 }
 const u=max(point,rest);
 ds.push([[-1.92,1.98,-1.35],lerp([-6.53,3.18,-1.55],[-6.09,3.08,-4.80],u),lerp([-7.94,5.64,-1.87],[-3.98,4.92,-6.57],u),lerp([-8.66,6.97,-2.03],[-1.04,5.54,-6.81],u)]);
 return {...pose([0,0,0],ds,[.02,-1,.19]),abierta:1-S(u*2),radii:lerp([1.44,1.402,1.34,1.21],[1.28,1.306,1.22,1.08],u)}
}

// Apoyo de la mano en un palito con la cubierta ya retirada.
export function palito20(){
 const fingers=[[[3.17,.04,-4.82],[.39,.12,-4.49],[-.40,.07,-2.53],[-.13,-.61,-1.28]]];
 for(let j=1;j<4;j++){
  const y=-.56-j*2.84,k=j-1;
  fingers.push([[2.68+.16*k,y-.66,-4.22],[-.19+.35*k,y,-3.23],[-2.08+.32*k,y,-.62],[-.63+.26*k,y-.36,1.26]])
 }
 fingers.push([[5.14,-3.84,-2.42],[5.88,-1.81,1.23],[3.27,-.41,2.02],[.20,-.52,1.45]]);
 return pose([8.86,-6.8,-2.32],fingers,[.74,-1,.57])
}

// El punto de origen de la herramienta es el centro real de la empuñadura.
// El rollo gira dentro del portacinta. La muñeca permanece en su bastidor.
export function embalaje21(a){
 if(a.tipo==='caja')return caja20();
 if(a.tipo==='pala'||a.tipo==='cinta'){
  const pala=a.tipo==='pala',p=palanca20(0);
  // La pala se toma desde arriba. El dorso mira hacia +Y y el índice
  // queda del lado de la muñeca, con el meñique junto al recogedor.
  // El giro en Y lleva el eje X del agarre transversal a -Z sin reflejarlo.
  const align=q=>{
   const [x,y,z]=arc(q,0,-.95);
   return pala?[z,y,-x]:[x,y,z]
  };
  p.digits=p.digits.map(row=>row.map(align));
  p.wrist=pala?[10.52,4.58,2.34]:align(p.wrist);p.cilindro=pala?2:0;
  p.arm=a.brazo;
  return p
 }
 // Los dedos descansan planos sobre el cartón. El origen se desplaza
 // con el punto de apoyo en la solapa mientras gira la bisagra.
 const ds=[];
 for(let j=0;j<4;j++){
  const x=[-3.78,-1.17,1.48,3.9][j],z=[.32,-.13,.27,1.65][j];
  ds.push([[x,2.16,7.94+.21*j],[1.045*x,1.66,4.29+.53*z],
   [x*1.072,1.31,1.67+.82*z],[x*1.086,[1.084,1.108,1.045,.92][j],z]]);
 }
 ds.push([[-1.83,2.47,12.13],[-7.19,1.78,9.94],[-7.89,1.73,7.39],[-7.47,1.27,4.97]]);
 return {...pose([.27,4.48,16.58],ds,a.brazo),plano:a.normal}
}
