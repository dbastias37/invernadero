import {deVivero,anillosVivero,tejidoExtremidad} from '../personas/ropa.js'
import {zapato} from '../personas/calzado.js'
import {esPersonal,anillosLaborales,calzadoLaboral} from './uniforme.js';
import {anillos,remates} from './cortes.js';
import {vestir} from './prendas.js';
import {calzar} from './calzado.js';
import * as T from 'three';
import {v,group,form,cord,lock,ring,ball,box,shell,flex,mesh,sample,tint,TAU,PI,cos,sin,abs,clamp,max,min,mix,smooth,sp} from './forma.js';
export const cream='#fff2d3',sun='#ffbc38',sole='#f9ecce',teal='#147e7c',jean='#344a68',ink='#242b42',rust='#d45732';
export const palettes=[
  {skin:'#ffb383',coat:'#138c88',rib:'#0e696b',pants:jean,jeans:'#48607a',shoe:'#f5a429',seam:'#267775'},
  {skin:'#bd704c',coat:'#e78c2e',rib:'#9d4924',pants:'#263745',jeans:'#344551',shoe:'#13797a',seam:'#a85528'}
];
// Se preservan malla, topología y orden de los dos originales para su oclusión horneada.
function personalizado(c){
  const p=c.perfil;
  return !!p&&(p.base>=2||p.variante>0||p.lejano||p.medio)
}
function flor(g,x,y,z,s){
  const fl=group(g,'Margarita',x,y,z);fl.scale.setScalar(s);
  for(let j=0;j<7;j++){
    const a=TAU*j/7;
    ball(fl,cream,.022*sin(a),.022*cos(a),0,.009,.016,.005,10).rotation.z=-a
  }
  ball(fl,sun,0,0,.004,.014,.014,.006,14);return fl
}
export function jacket(g,b,c){
  if(personalizado(c))return vestir(g,b,c);
  const {skin,coat,rib,pants,jeans,shoe,seam}=c;
  // Cuello, cintura y canesú.
  form(g,pants,[[-.089,.075,.061],[-.051,.167,.113],[-.009,.201,.143],[.09,.198,.144],[.135,.16,.11]],32,3,.88);
  form(g,skin,[[.42,.102,.095],[.505,.078,.072],[.589,.075,.07],[.65,.07,.06]],24,2);
  let over=group(g,'Chaqueta');
  if(!b){
    const coatBody=form(over,coat,[[.013,.168,.129],[.038,.205,.16],[.079,.221,.174],[.12,.216,.171],[.214,.205,.154],[.311,.21,.166,.007],[.389,.218,.15],[.429,.224,.142],[.473,.203,.116],[.498,.133,.102],[.5,.073,.073]],44,3,.95,
      (x,y,z,a)=>[x+.004*sin(5*a+y*17)*sin(y*7),y+.006*cos(4*a+y*2),z+.005*sin(8*a+2*y)*sin(6*y)]);
    tint(coatBody,(c,x,y,z)=>c.multiplyScalar(.76+.24*smooth((y-.025)/.118)-.27*smooth((y-.38)/.12)));
    form(over,rib,[[.004,.197,.15],[.008,.206,.159],[.043,.207,.161],[.05,.203,.158]],38,2,.94);
    form(over,'#40b4a5',[[.013,.207,.161],[.018,.207,.161]],38,1,.94);
    // Capucha de doble pliegue y forro en contraste.
    const hood=group(over,'Capucha',0,.44,-.105);hood.rotation.x=.34;
    ball(hood,rib,0,-.026,-.002,.193,.116,.136,30);
    cord(hood,coat,[[-.165,.011,-.069],[-.106,.014,-.111],[0,.011,-.133],[.106,.014,-.111],[.165,.011,-.069]],.008,8,3);
    const collar=ring(over,coat,0,.48,-.024,.124,.041,40);collar.scale.set(1.21,1,1);collar.rotation.x=PI*.5-.27;
    const lining=ring(over,'#074e56',0,.497,-.024,.111,.025,36);lining.scale.x=1.17;lining.rotation.x=PI*.5-.27;
    const stitch=ring(over,'#30a69b',0,.477,-.028,.162,.004,38);stitch.scale.x=1.17;stitch.rotation.x=PI*.5-.27;
    for(const d of [-1,1]){
      const x=.053*d;
      ball(over,'#133f4c',x,.45,.138,.011,.011,.004);
      const length=.276+(d===1?.022:0);
      cord(over,cream,[[x,.45,.141],[.053*d,.422,.17],[.047*d,.362,.183],[.057*d,length,.182]],.0053,7,4);
      box(over,sun,.057*d,length,.182,.013,.026,.014,.005);
      cord(over,rib,[[.092*d,.201,.149],[.116*d,.165,.143],[.16*d,.136,.125]],.007,8,4);
      cord(over,'#29a49a',[[.097*d,.202,.147],[.121*d,.166,.14],[.163*d,.14,.122]],.004,7,3)
    }
    cord(over,rib,[[-.151,.082,.136],[-.079,.078,.17],[0,.078,.175],[.079,.078,.17],[.151,.082,.136]],.002,6,4);
    flor(over,.129,.349,.143,.87).rotation.y=.5
  }else{
    // Chaqueta abierta de cotele sobre polera marfil.
    form(over,rib,[[-.004,.197,.151],[.008,.21,.165],[.044,.221,.17],[.049,.208,.165]],40,2,.93);
    const profile=[[.018,.197,.154],[.04,.23,.178],[.09,.242,.188],[.198,.235,.184],[.298,.233,.175],[.396,.249,.165],[.44,.243,.152],[.477,.211,.138],[.502,.151,.106],[.503,.076,.075]];
    const knit=form(over,cream,profile.map(([y,w,z])=>[y,w*.95,z*.955]),38,3,.94);
    tint(knit,(c,x,y,z)=>c.multiplyScalar(.88-.32*smooth((y-.422)/.08)));
    const neck=ring(over,'#f4dabb',0,.496,0,.086,.01);neck.rotation.x=PI/2-.14;
    const point=(u,t,delta=0)=>{
      const [y,w,d]=sample(profile,t),open=.26+.085*sin(PI*t)+.12*smooth((t-.65)/.32);
      const a=mix(open,TAU-open,u);
      return [(w+delta)*sp(sin(a),.94),y,(d+delta)*sp(cos(a),.94)]
    };
    const surface=mesh(over,shell(60,36,(u,t)=>point(u,t),false),coat);
    tint(surface,(col,x,y,z)=>col.multiplyScalar(.94-.22*smooth((y-.395)/.096)-.12*smooth((.09-y)/.08)+.022*sin(x*347)));
    for(const d of [-1,1]){
      const pts=Array.from({length:29},(_,i)=>point(d===1?0:1,i/28));
      cord(over,rib,pts,.0085,7,1);
      cord(over,'#ffcc73',pts.map(([x,y,z])=>[x+.006*d,y,z+.005]),.0035,6,1);
      lock(over,'#f6dbb1',[[.17*d,.469,.012,.035],[.111*d,.49,.08,.058,.035],[.112*d,.454,.126,.053,.029],[.098*d,.39,.174,.028,.015],[.078*d,.365,.171,.001]],[0,0,1],18,4);
      cord(over,seam,[[.1*d,.11,.176],[.15*d,.165,.143],[.187*d,.211,.113]],.009,7,3);
      cord(over,'#ffb85a',[[.105*d,.109,.176],[.155*d,.164,.143],[.194*d,.21,.111]],.004,7,3);
      const patch=group(over,'Bolsillo'+d,.149*d,.31,.143);patch.rotation.y=.55*d;
      box(patch,'#cc7022',0,0,0,.102,.043,.012,.006);
      box(patch,'#f89c3d',0,.005,.003,.104,.037,.013,.006);
      ball(patch,'#6d3a2b',0,0,.012,.009,.009,.004,11)
    }
    for(let j=0;j<5;j++){
      const [x,y,z]=point(0,.15+j*.14);
      ball(over,'#fbd28a',x+.014,y,z,.008,.008,.004,10)
    }
    box(over,'#913c23',-.151,.36,.14,.055,.026,.007,.003).rotation.y=-.57;
    box(over,cream,-.151,.36,.144,.036,.007,.006,.002).rotation.y=-.57
  }
}
export function sneaker(g,d,b,c){
  if(deVivero(c.perfil))return zapato(g,d,b,c.perfil);
  if(esPersonal(c))return calzadoLaboral(g,d,b,c);
  if(personalizado(c))return calzar(g,d,b,c);
  const {shoe}=c;
  const size=b?1.08:1;
  const shoeModel=group(g,'Zapatilla'+d);shoeModel.scale.set(size,1,size);
  const warp=(x,y,z)=>[x*(.977+.05*sin((z+.049)*19)),y+max(0,z-.117)**2*2.81,z];
  for(const [col,prof] of [
    ['#533c36',[[-.096,.001,.001,.048],[-.096,.063,.125,.048],[-.094,.075,.144,.049],[-.085,.077,.147,.05]]],
    [sole,[[-.087,.077,.147,.05],[-.08,.081,.15,.05],[-.058,.082,.15,.05],[-.051,.078,.147,.049]]],
    [shoe,[[-.059,.079,.147,.049],[-.027,.077,.144,.047],[-.008,.074,.111,.019],[.026,.069,.087,0],[.042,.068,.081,-.006],[.046,.064,.078,-.006]]],
    [cream,[[.025,.071,.082,-.006],[.042,.071,.08,-.006],[.048,.069,.078,-.006],[.049,.047,.054,0]]]
  ])form(shoeModel,col,prof,28,2,.79,warp);
  ball(shoeModel,cream,0,-.04,.149,.073,.027,.056,22);
  for(let k=0;k<4;k++){
    const z=.066+k*.017,y=.034-k*.012;
    cord(shoeModel,cream,[[-.04,y-.008,z],[0,y,z+.004],[.04,y-.008,z]],.005,7,3);
  }
  for(const side of [-1,1]){
    lock(shoeModel,cream,[[side*.067,.011,-.038,.001],[side*.072,.007,-.014,.01,.005],[side*.076,-.018,.024,.014,.006],[side*.079,-.035,.103,.001]],[side,0,0],8,3);
    box(shoeModel,'#e5c998',side*.078,-.067,.014,.003,.01,.076,.001)
  }
  box(shoeModel,b?rust:teal,0,.033,-.089,.036,.045,.012,.005);
  ball(g,cream,0,.027,0,.059,.034,.063,16);
  for(let i=0;i<6;i++)box(shoeModel,'#75503b',0,-.096,-.045+.036*i,.128,.003,.011,.001);
}
// Segmentos enlazados con anillos comunes. La bisectriz gira gradualmente en el pliegue.
export function extremidad(parent,arm,d,b,c){
  let rows=[];
  const fabric=arm?c.coat:c.pants,cuff=arm?c.rib:c.jeans;
  function row(t,w,col=fabric,ao=1,ratio=1){rows.push({t,w,col,ao,ratio})}
  const trabajo=esPersonal(c),aMedida=!c.perfil?.special&&!trabajo&&personalizado(c);
  if(c.perfil?.special)rows=c.perfil.special.limb(arm,d,c.perfil);
  else if(deVivero(c.perfil))anillosVivero(arm,c,row);
  else if(trabajo)anillosLaborales(arm,c,row);
  else if(aMedida)anillos(arm,d,c,row);
  else if(arm){
    row(-.169,.001,fabric,.9);row(-.158,.038);row(-.128,.066);row(-.082,.084);row(-.034,.093);row(.012,.096);row(.07,.095);
    row(.137,.089);row(.234,.081);row(.327,.077);row(.382,.075,fabric,.96);
    row(.425,.081);row(.457,.074,fabric,.89);row(.489,.073,fabric,.94);row(.526,.075);row(.568,.078);
    row(.596,.075);row(.636,.079);row(.71,.078);row(.795,.075);row(.836,.077);
    row(.865,.07,fabric,.9);row(.878,.058,fabric,.77);row(.881,.059,cuff);row(.906,.058,cuff);
    row(.908,.058,b?cream:'#3eafa3');row(.924,.057,b?cream:'#3eafa3');row(.926,.057,cuff);row(.95,.055,cuff);row(.967,.051,cuff);row(.97,.04,cuff,.76)
  }else{
    row(-.09,.065,fabric,.59);row(-.053,.09,fabric,.78,1.18);row(.024,.105,fabric,.77,1.26);row(.112,.105,fabric,.9,1.25);
    row(.231,.094,fabric,1,1.17);row(.346,.085,fabric,1,1.1);
    row(.405,.081);row(.459,.081);row(.489,.079,fabric,.92);row(.521,.082);row(.56,.082);row(.665,.082);
    row(.741,.079);row(.794,.074);row(.845,.076);row(.866,.071,fabric,.89);row(.875,.077,cuff);row(.881,.078,cuff);row(.925,.078,cuff);row(.93,.072,cuff,.8);row(.93,.055,cuff,.57);row(.932,.053,cream,.7);row(.96,.052,cream);row(.995,.051,cream)
  }
  // El exportador conserva su retícula de 20 vértices por anillo. Solo los
  // personajes secundarios del juego reciben contornos simplificados.
  // Pliegues, flecos y franjas leen las filas originales de la extremidad.
  const n=c.perfil?.special?.reticula?20:c.perfil?.lejano?7:c.perfil?.medio?10:20;
  if(n===7){
    let ultimo=-1;
    rows=rows.filter(({t,col,w},j)=>{
      const sig=rows[j+1],ant=rows[j-1];
      const borde=(sig&&Math.abs(sig.w-w)>.012)||(ant&&Math.abs(ant.w-w)>.012);
      if(trabajo&&sig&&sig.col!==col){ultimo=t;return true}
      if(sig&&ant&&!borde&&t-ultimo<.114&&!(ant.col!==col&&sig.col===col))return false;
      ultimo=t;
      return true
    });
  }
  const m=rows.length-1;
  const costura=aMedida?remates(arm,d,c,rows,n):null;
  const acabados=costura&&rows.map((_,j)=>Array.from({length:n},(_,k)=>costura(k,j)));
  const geo=shell(n,m,(u,t,k,j)=>[sin(u*TAU),t,cos(u*TAU)]);
  const obj=flex(parent,geo,(x,y,z,i)=>{
    const {col,ao}=rows[Math.floor(i/n)];
    const tono=acabados?acabados[Math.floor(i/n)][i%n][1]:col;
    return new T.Color(tono).multiplyScalar(ao*(1+(x*d>.98?.045:0)))
  },(arm?'Manga':'Pantalón')+d);
  if(deVivero(c.perfil))tejidoExtremidad(obj,c.perfil,arm,rows,n);
  const cs=rows.map(({w,ratio,t},j)=>Array.from({length:n},(_,k)=>{
    const a=k/n*TAU,r=w*(b&&arm?1.055:1)*(1+.018*sin(5*a+j*.38));
    const anillo=acabados?r*acabados[j][k][0]:r;
    return [sin(a)*anillo,cos(a)*anillo*ratio]
  }));
  return function fit(start,mid,end){
    const A=mid.clone().sub(start).normalize(),B=end.clone().sub(mid).normalize();

    const pos=geo.attributes.position.array;
    const axis=v(1,0,0);
    for(let j=0,p=0;j<rows.length;j++){
      const t=rows[j].t;
      const radius=arm?.235:.165;
      const blend=clamp((t-.5+radius)/(radius*2));
      const D=A.clone().lerp(B,blend).normalize();
      const X=axis.clone().addScaledVector(D,-axis.dot(D)).normalize(),Z=v().crossVectors(X,D);
      const q=t<.5?start.clone().lerp(mid,t*2):mid.clone().lerp(end,(t-.5)*2);
      if(abs(t-.5)<radius){
        let q1=start.clone().lerp(mid,1-radius*2),q2=mid.clone().lerp(end,radius*2);
        let s=blend;
        q.copy(q1).lerp(mid,s).lerp(mid.clone().lerp(q2,s),s)
      }
      for(let k=0;k<n;k++){
        if(k===0&&obj.captureFrame)obj.captureFrame(j,q,X,D,Z);
        const [x,z]=cs[j][k];
        pos[p++]=q.x+X.x*x+Z.x*z;
        pos[p++]=q.y+X.y*x+Z.y*z;
        pos[p++]=q.z+X.z*x+Z.z*z
      }
    }
    // La malla se recorre desde el hombro o la cadera hacia abajo.
    geo.attributes.position.needsUpdate=true;geo.computeVertexNormals()
  }
}
