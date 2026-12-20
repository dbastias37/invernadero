import * as T from 'three';
import {form,shell,sample,group,mesh,cord,lock,ring,ball,box,tint,TAU,PI,cos,sin,sp,abs,smooth,mix} from './forma.js';
import {patron} from './cortes.js';

// El estampado se posa sobre el tejido. Los motivos también tienen relieve en
// los modelos exportados y no dependen de una textura ni del visor.
function insignia(g,estilo,acento,claro,fondo,simple){
  const linea=(col,pts,r=.005)=>cord(g,col,pts.map(([x,y])=>[x,y,-2*x*x]),r,6,2);
  const disco=(col,x,y,r,z=0)=>ball(g,col,x,y,z-2*x*x,r,r,.004,simple?10:18);
  const figura=(col,pts,z=0)=>{
    const s=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)));
    mesh(g,new T.ShapeGeometry(s),col,0,0,z)
  };
  if(estilo==='Casual'||estilo==='Verano'){
    if(estilo==='Verano'){
      disco(acento,0,.02,.048);
      for(let i=0;i<3;i++){
        const y=-.015-i*.018;
        linea(i===1?fondo:claro,[[-.078,y],[-.04,y+.009],[0,y],[.04,y+.009],[.078,y]],.007);
      }
    }else{
      for(let i=0;i<7;i++){
        const a=i*TAU/7;
        ball(g,claro,.039*sin(a),.039*cos(a),0,.017,.032,.006,simple?8:12).rotation.z=-a
      }
      disco(acento,0,0,.025,.005)
    }
  }else if(estilo==='Chill'){
    disco(acento,0,0,.067);
    for(const d of [-1,1])ball(g,fondo,d*.022,.019,.006,.007,.014,.003,9);
    cord(g,fondo,[[-.034,-.009,.005],[-.02,-.024,.006],[0,-.029,.007],[.02,-.024,.006],[.034,-.009,.005]],.005,6,2)
  }else if(estilo==='Gótico'){
    const luna=[];
    for(let i=0;i<=18;i++)luna.push([.068*cos(.79+i*(TAU-1.58)/18),.068*sin(.79+i*(TAU-1.58)/18)]);
    for(let i=0;i<=14;i++)luna.push([.044-.048*sin(i*PI/14),-.048*cos(i*PI/14)]);
    figura(claro,luna);
    figura(acento,[[.048,.032],[.057,.009],[.078,0],[.057,-.008],[.048,-.033],[.04,-.008],[.017,0],[.04,.009]])
  }else if(estilo==='Escenario'){
    const pts=Array.from({length:10},(_,k)=>[sin(k*PI/5)*(k%2?.035:.084),cos(k*PI/5)*(k%2?.035:.084)]);
    figura(acento,pts);figura(claro,pts.map(([x,y])=>[x*.49,y*.49]),.002)
  }else if(estilo==='Metal'){
    figura(claro,[[-.066,.02],[-.054,.052],[-.025,.069],[.024,.069],[.055,.052],[.067,.019],[.055,-.022],[.035,-.03],[.03,-.057],[-.03,-.057],[-.035,-.03],[-.055,-.022]]);
    for(const d of [-1,1]){
      ball(g,fondo,.026*d,.006,.003,.021,.016,.004,12).rotation.z=d*.42;
      box(g,fondo,.012*d,-.052,.003,.006,.022,.004);
      linea(acento,[[d*.049,.053],[d*.076,.061],[d*.087,.081]],.006)
    }
    figura(fondo,[[0,-.012],[-.011,-.028],[.011,-.028]],.003)
  }else if(estilo==='Urbano'){
    // Silueta de ciudad y sol bajo.
    disco(acento,.011,.022,.047);
    for(const [x,alto] of [[-.059,.057],[-.032,.096],[-.004,.038],[.025,.066],[.053,.049]]){
      box(g,claro,x,-.041+alto/2,.007,.021,alto,.005)
    }
    linea(acento,[[-.088,-.056],[.083,-.056]],.006)
  }else if(estilo==='Grunge'){
    // Disco de vinilo con etiqueta central.
    disco('#262937',0,.005,.069);
    if(!simple)for(const r of [.049,.058])ring(g,'#8b7380',0,.005,.003,r,.0019,26);
    disco(acento,0,.005,.031,.005);
    disco('#262937',0,.005,.008,.01);
    linea(claro,[[-.066,-.063],[.028,-.068]],.005)
  }else if(estilo==='Rock'){
    const rayo=[[-.012,.077],[.055,.077],[.011,.014],[.058,.014],[-.038,-.083],[-.011,-.016],[-.054,-.016]];
    figura(claro,rayo.map(([x,y])=>[x-.011,y-.006]));figura(acento,rayo,.002)
  }else if(estilo==='Retro'){
    for(let j=0;j<3;j++){
      const r=.075-j*.025;
      linea([claro,acento,fondo][j],Array.from({length:13},(_,i)=>[r*cos(i*PI/12),r*sin(i*PI/12)-.023]),.011)
    }
    linea(claro,[[-.082,-.05],[.082,-.05]])
  }else if(estilo==='Lector'){
    for(const d of [-1,1]){
      figura(claro,[[0,.038],[d*.035,.05],[d*.078,.052],[d*.078,-.03],[d*.042,-.035],[0,-.053]]);
      linea(acento,[[0,-.061],[d*.051,-.044],[d*.088,-.041]]);
      box(g,fondo,d*.031,.01,.003,.033,.004,.003)
    }
  }else if(estilo==='Skater'){
    linea(claro,[[-.078,.007],[-.056,-.008],[.057,-.008],[.079,.007]],.009);
    for(const d of [-1,1]){
      disco(acento,.044*d,-.035,.017);
      linea(acento,[[.003*d,.055],[.029*d,.055],[.041*d,.028]],.007);
      linea(claro,[[.044*d,.053],[.058*d,.029]],.006)
    }
  }else if(estilo==='Deportivo'){
    const pts=[[-.078,.037],[-.049,.065],[-.028,.065],[-.028,-.063],[-.053,-.063],[-.053,.031],[-.067,.02]];
    figura(claro,pts);
    figura(acento,[[0,.065],[.078,.065],[.078,.041],[.029,-.063],[0,-.063],[.05,.041],[0,.041]])
  }else{
    disco(acento,.045,.043,.022);
    linea(claro,[[-.085,-.03],[-.024,.056],[.03,-.027]],.01);
    linea(acento,[[-.001,-.029],[.036,.017],[.085,-.029]],.009);
    linea(claro,[[-.065,-.05],[.066,-.05]],.006)
  }
}

// Un mismo mapa (ángulo, altura) guía cortes, vivos, patrones y bolsillos.
// La parte central de la prenda y las bandas comparten el contorno del cuerpo.
export function vestir(g,b,c){
  const {skin,pants,coat,rib,seam,perfil:{acento,lejano,medio}}=c;
  const {prenda,estilo,ancho,oscura,detalle,i,metal,forro,adorno}=patron(c);
  const es=(...n)=>n.includes(prenda);
  const abierto=es('chaqueta','camisa','chaleco','sastre','motera','peto');
  const cierre=es('parka','buzo'),holgado=es('parka','capucha','ancha','suéter');
  const tartan=estilo==='Grunge',montaña=estilo==='Andino',retro=estilo==='Retro',peto=prenda==='jardinera';
  const bufanda=(['Lector','Chill','Andino','Casual','Cotelé'].includes(estilo)&&es('suéter','chaleco','parka','capucha')&&
    (i>=2||estilo==='Chill'&&b||estilo==='Andino'&&b));
  const bolso=['Urbano','Técnico','Skater'].includes(estilo)&&!peto&&adorno!==1;
  const deportivo=estilo==='Deportivo',claro=oscura?'#e1d8c9':'#fff2d7';
  const n=lejano?12:medio?20:40,m=lejano?9:medio?14:30;
  const anchoBase=(b?1.062:1)*ancho;
  const ajuste=es('musculosa','deportiva','polo','buzo','sastre','motera')?-.014:holgado?.014:0;
  const talle=es('ancha','sastre','parka')?-.033:es('musculosa','motera','jardinera','deportiva')?.061:.012;
  const chaqueta=group(g,'Prenda_'+prenda);
  form(chaqueta,pants,[[-.092,.075,.06],[-.057,.165,.112],[-.006,.205,.144],[.092,.199,.148],[.161,.163,.116]],n,detalle?3:1,.88);
  form(chaqueta,skin,[[.418,.101,.097],[.505,.077,.072],[.593,.075,.069]],n,1);
  const perfil=[
    [talle,.211,.157],[talle+.03,.217,.165],[.13,.22,.167],[.204,.209,.156],
    [.284,.212,.165],[.351,.217,.163],[.411,.224,.15],[.449,.222,.139],
    [.48,.197,.117],[.5,.132,.094],[.502,.068,.064]
  ].map(([y,w,z],j)=>{
    const borde=1-smooth((y-.051)/.119);
    const cintura=.218+(abierto?.007:0)+(b?.005:0);
    const fondo=.164+(abierto?.009:0);
    return [y,Math.max(cintura*borde,w*anchoBase+(j<8?ajuste:0)),Math.max(fondo*borde,z+(b?.006:0)+(j<8?ajuste*.42:0))]
  });
  const medidas=new Map();
  function punto(a,t,h=0){
    let fila=medidas.get(t);
    if(!fila){fila=sample(perfil,t);medidas.set(t,fila)}
    const [y,w,z]=fila;
    const pliegue=.0024*sin(7*a+4*t)*sin(t*PI)+(prenda==='parka'?.004*sin(t*PI*10):0);
    return [(w+h+pliegue)*sp(sin(a),.945),y+.003*sin(4*a+3*i)*sin(t*PI),(z+h+pliegue)*sp(cos(a),.945)]
  }
  function apertura(t){
    if(!abierto)return 0;
    if(es('sastre','chaleco'))return .11+.4*smooth((t-.34)/.44);
    if(prenda==='motera')return .24+.38*smooth((t-.34)/.41);
    return .32+.065*sin(PI*t)+.11*smooth((t-.6)/.3)
  }
  const tejido=peto?forro:coat;
  const cara=(u,t)=>mix(apertura(t),TAU-apertura(t),u);
  const tela=mesh(chaqueta,shell(n,m,(u,t)=>punto(cara(u,t),t),!abierto),tejido);
  const oscuro=new T.Color(rib),luz=new T.Color(seam);
  tint(tela,(color,x,y,z,j)=>{
    const paso=abierto?n+1:n,k=j%paso,altura=Math.floor(j/paso);
    if(tartan){
      const franja=(k%5<2)+(altura%5<2);
      color.lerp(oscuro,.46*franja);
      if(k%10===3||altura%10===3)color.lerp(luz,.24)
    }
    if(estilo==='Cotelé'||prenda==='suéter')color.multiplyScalar(k%2?.93:1);
    return color.multiplyScalar(.82+.18*smooth((y-talle)/.104)-.31*smooth((y-.378)/.11))
  });
  mesh(chaqueta,shell(n,1,(u,v)=>punto(cara(u,0),0,mix(-.08,.001,v)),!abierto),rib);
  if(abierto){
    const interior=mesh(chaqueta,shell(detalle?n:6,m,(u,t)=>{
      const a=detalle?TAU*u:(2*u-1)*(apertura(t)+.114);
      return punto(a,t,-.012)
    },detalle),forro);
    tint(interior,(col,x,y,z)=>col.multiplyScalar(.89-.28*smooth((y-.38)/.106)))
  }
  // Las costuras son tiras curvas bidimensionales, nunca planos tangentes.
  function panel(col,a,b,t1,t2,h=.004,nx=6,ny=3){
    return mesh(chaqueta,shell(nx,ny,(u,v)=>punto(mix(a,b,u),mix(t1,t2,v),h),false),col)
  }
  function franja(col,t,ancho,onda=0,reps=12,h=.004){
    const pasos=onda?Math.max(n,reps*4,lejano?20:40):n;
    mesh(chaqueta,shell(pasos,1,(u,v)=>{
      const y=t+v*ancho+onda*Math.asin(sin(u*TAU*reps))/(PI/2);
      return punto(cara(u,y),y,h)
    },!abierto),col)
  }
  function vivo(col,f,grueso=.005,steps=14){
    return cord(chaqueta,col,Array.from({length:steps+1},(_,j)=>f(j/steps)),grueso,detalle?7:5,1)
  }
  function broche(col,a,t,r=.009,h=.012){
    const p=ball(chaqueta,col,...punto(a,t,h),r,r,r*.52,detalle?11:7);
    p.rotation.y=a
  }
  function logo(a,t,tam,fondo=rib,posterior=false){
    const centro=group(chaqueta,'Bordado',...punto(a,t,posterior?.011:abierto?.002:.011));
    centro.rotation.y=a;
    centro.scale.setScalar(tam);
    insignia(centro,estilo,acento,claro,fondo,!detalle)
  }
  if(lejano){
    // En la fila se distinguen el volumen, la abertura y los bloques de color.
    if(montaña){
      franja(rib,.332,.175);
      franja(acento,.392,.05,.046,8,.011)
    }else if(deportivo||retro||prenda==='suéter'){
      franja(claro,.508,.065);franja(acento,.445,.04)
    }
    if(peto){
      panel(pants,-.73,.73,.021,.466,.01,5,4);
      for(const d of [-1,1])panel(pants,.41*d-.11,.41*d+.11,.405,.901,.014,2,4);
    }
    if(cierre)panel(rib,-.064,.064,.012,.758,.012,2,7);
    if(prenda==='capucha')ball(chaqueta,rib,0,.407,-.147,.19,.117,.104,9);
    if(bufanda)ball(chaqueta,acento,0,.453,.02,.185,.064,.163,10);
    if(bolso){
      mesh(chaqueta,shell(8,1,(u,v)=>punto(-.97+1.85*u+.178*(v-.5),.73-.57*u+.051*(v-.5),.033),false),pants)
    }
    return
  }
  franja(peto?pants:rib,.012,holgado?.09:.051);
  if(es('capucha','buzo','chaqueta','suéter'))franja(acento,.044,.018,0,12,.006);
  if(montaña){
    franja(rib,.315,.22);
    franja(claro,.336,.023,0,12,.008);franja(claro,.492,.023,0,12,.008);
    franja(acento,.404,.045,.043,12,.009);
    if(detalle)franja(claro,.417,.014,.043,12,.012)
  }else if(retro||deportivo||estilo==='Skater'&&i%2===1){
    const y=retro?.524:.548,arco=deportivo?.07:0;
    franja(claro,y,.058,arco,2);franja(acento,y-.047,.034,arco,2);
    if(detalle)franja(rib,y+.076,.018,arco,2);
  }else if(prenda==='parka'){
    for(let j=0;j<4;j++)franja(rib,.168+j*.17,.014)
  }else if(prenda==='suéter'||estilo==='Chill'&&prenda==='ancha'){
    for(let j=0;j<4;j++)franja(j%2?seam:rib,.168+j*.103,.037)
  }else if(estilo==='Técnico'){
    franja(acento,.534,.024);
    if(detalle)franja(claro,.572,.014)
  }

  if(abierto||cierre){
    for(const d of [-1,1]){
      const a=t=>d*(apertura(t)+(abierto?.01:.028));
      vivo(es('motera','sastre')?metal:rib,t=>punto(a(t),t,.004),.009,20);
      if(detalle)vivo(es('parka','buzo')?acento:seam,t=>punto(a(t)+.05*d,t,.008),.003,20);
      if(d===1&&abierto)for(let j=0;j<4;j++){
        const t=.138+j*.116;
        broche(metal,a(t)+.077,t,.009,.011)
      }
    }
    if(estilo==='Escenario'&&abierto){
      for(const d of [-1,1])for(let j=0;j<5;j++){
        const t=.162+.092*j;
        broche(j%2?acento:claro,d*(apertura(t)+.163),t,.011,.011)
      }
    }
    if(cierre){
      const deslizador=box(chaqueta,metal,...punto(0,.61,.013),.019,.04,.009,.003);
      deslizador.rotation.z=.14
    }
    if(estilo==='Gótico'&&es('sastre','chaleco','peto')){
      for(let j=0;j<3;j++){
        const t=.141+.067*j;
        for(const d of [-1,1])vivo(metal,u=>punto(d*(u-.5)*.43,t+.054*u,.012),.0035,6);
      }
    }
    if(es('camisa','motera','sastre','chaqueta')){
      for(const d of [-1,1]){
        const col=es('motera','sastre')?rib:prenda==='chaqueta'?forro:seam;
        const pts=es('motera','sastre')
          ?[[.18*d,.473,.028,.02],[.118*d,.477,.101,.053,.023],[.135*d,.401,.134,.05,.018],[.099*d,.355,.164,.044,.015],[.064*d,.268,.178,.001]]
          :[[.158*d,.466,.027,.024],[.114*d,.478,.093,.05,.027],[.124*d,.436,.129,.045,.015],[.093*d,.378,.167,.003]];
        lock(chaqueta,col,pts,[0,0,1],detalle?14:8,detalle?3:2);
        if(es('sastre','motera'))ball(chaqueta,metal,d*.136,.397,.154,.01,.01,.006,9);
      }
    }
  }else if(prenda==='capucha'){
    ball(chaqueta,rib,0,.407,-.147,.19,.117,.104,detalle?26:12);
    const cuello=ring(chaqueta,coat,0,.466,-.016,.14,.033,n);cuello.scale.x=1.2;cuello.rotation.x=PI/2-.21;
    for(const d of [-1,1]){
      vivo(claro,t=>punto(d*(.274+.024*sin(t*TAU)),.665-t*(d===1?.26:.293),.015),.005,9);
      broche(acento,d*.269,d===1?.405:.372,.012,.016)
    }
  }else if(prenda==='polo'){
    for(const d of [-1,1]){
      lock(chaqueta,rib,[[d*.138,.477,.009,.015],[d*.102,.479,.094,.047,.025],[d*.079,.426,.148,.04,.015],[d*.068,.39,.166,.002]],[0,0,1],10,3)
    }
    panel(rib,-.064,.064,.491,.765,.004,3,6);
    broche(claro,0,.57);broche(claro,0,.629)
  }else{
    const cuello=ring(chaqueta,peto?forro:rib,0,.477,-.004,.106,prenda==='suéter'?.029:.014,n);
    cuello.rotation.x=PI/2-.19;cuello.scale.x=1.28
  }
  if(peto){
    panel(pants,-.73,.73,.049,.473,.007,14,10);
    panel(pants,PI-.7,PI+.7,.049,.446,.007,14,10);
    for(const d of [-1,1]){
      panel(pants,.41*d-.114,.41*d+.114,.401,.925,.01,4,10);
      panel(pants,PI+.41*d-.114,PI+.41*d+.114,.412,.925,.01,4,10);
      broche(metal,d*.414,.439,.014,.018);
    }
    panel(c.jeans,-.34,.34,.176,.352,.014,8,5);
    if(detalle)panel(acento,-.21,.013,.29,.316,.019);
  }else if(abierto||cierre||prenda==='capucha'){
    for(const d of [-1,1]){
      if(['Técnico','Urbano'].includes(estilo)||es('peto','parka','chaqueta')){
        const a=d*.753;
        panel(rib,a-.214,a+.214,.295,.486,.011,7,6);
        panel(seam,a-.232,a+.232,.427,.49,.016);
        broche(metal,a,.449,.009,.024);
      }
      vivo(es('motera','sastre')?metal:rib,t=>punto(d*(.466+t*.45),.272-t*.098,.011),.008,7)
    }
  }else if(!montaña){
    const pequeño=prenda==='polo'||prenda==='suéter'||tartan||bolso;
    logo(pequeño?.596:0,pequeño?.426:retro||deportivo?.337:.373,pequeño?.437:.917,rib)
  }
  if(!peto&&abierto&&!bolso&&es('camisa','peto','chaqueta','motera'))logo(0,.419,.54,rib);

  // Los complementos siguen la superficie tanto en la espalda como en el pecho.
  if(['Rock','Metal','Gótico'].includes(estilo)&&!peto){
    const plata=estilo==='Gótico'?acento:metal;
    vivo(plata,t=>punto((t-.5)*1.26,.526+.178*abs(2*t-1),.02),.0055,16);
    if(detalle&&estilo==='Metal'){
      vivo(metal,t=>punto((t-.5)*1.46,.474+.237*(2*t-1)**2,.021),.0038,17)
    }
    const aro=ring(chaqueta,plata,...punto(0,.497,.023),.02,.0055,16);
    aro.scale.y=1.18
  }
  if(bolso){
    const cruce=(u,v)=>mix(-1.02,.863,u)+.104*(v-.5)*2;
    const tira=(atras)=>mesh(chaqueta,shell(24,2,(u,v)=>{
      const w=atras?1-v:v,a=cruce(u,w),t=.754-.57*u+.026*(w-.5)*2;
      return punto(atras?PI-a:a,t,atras?.019:.026)
    },false),pants);
    tira(false);tira(true);
    for(const d of [-1,1]){
      const a=d<0?-.975:.834,t=d<0?.747:.184;
      vivo(pants,u=>punto(mix(a,d*PI-a,u),t+(d<0?.089:0)*sin(u*PI),.024),.022,13)
    }
    const presilla=box(chaqueta,metal,...punto(-.979,.739,.034),.056,.023,.012,.003);
    presilla.rotation.set(.12,-.966,-.598,'YXZ');
    // El bolsillo se coloca al costado para dejar libre la caja.
    const bolsa=group(chaqueta,'Bananero',...punto(.884,.191,.039));bolsa.rotation.y=.886;bolsa.rotation.z=-.19;
    box(bolsa,pants,0,0,0,.144,.103,.059,.023);
    box(bolsa,c.jeans,0,-.009,.029,.118,.062,.019,.009);
    box(bolsa,acento,0,.012,.039,.102,.009,.004);
    if(detalle)box(bolsa,metal,.034,.003,.046,.009,.025,.006,.002)
  }
  if(bufanda){
    // El tejido cae desde la nuca a los dos extremos que se cruzan delante.
    for(const lado of [-1,1]){
      const vueltas=Array.from({length:19},(_,k)=>{
        const a=k*TAU/18+PI;
        return [.168*sin(a),.475+.013*lado-.047*cos(a),.158*cos(a),.043-.005*lado,.036]
      });
      lock(chaqueta,acento,vueltas,[0,1,0],detalle?11:7,detalle?2:1)
    }
    // Dos extremos de largo diferente y un borde en otro color.
    for(const d of [-1,1]){
      const largo=d===1?.175:.243;
      function tira(color,desde,hasta,h){
        mesh(chaqueta,shell(4,detalle?8:4,(u,t)=>{
          const f=mix(desde,hasta,t),a=.421+d*(.113+.146*f)+(u-.5)*.306;
          return punto(a,.694-largo*1.58*f,h+d*.003+.002*sin(PI*u))
        },false),color)
      }
      tira(acento,1,0,.027);tira(rib,.921,.867,.029);
      if(detalle)tira(claro,.84,.806,.029)
    }
  }
  if(!bufanda&&estilo==='Lector'&&['chaleco','sastre','camisa'].includes(prenda)){
    const nudo=group(chaqueta,'Corbatín',0,.391,.177);
    for(const d of [-1,1])ball(nudo,acento,.037*d,0,0,.034,.031,.014,12);
    box(nudo,rib,0,0,.009,.036,.031,.031,.009)
  }
  if(detalle&&!peto&&!montaña&&!bolso)logo(PI,.349,abierto||cierre?.816:.46,rib,true)
}
