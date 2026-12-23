import * as T from 'three';
import {group,mesh,ball,lock,shell,sample,flex,TAU,clamp,smooth,mix,max,min,pow,abs,sqrt,exp,sin,cos} from './forma.js';
import {cabello} from './cabello.js';
const gauss=(x,y,a,b)=>exp(-x*x/(a*a)-y*y/(b*b));
const ink='#12101a',gold='#ffba35',cream='#fff1cb',silver='#dde3fc';
const lados=[-1,1];
const vidrio=new T.MeshStandardMaterial({color:'#92baca',transparent:true,opacity:.116,depthWrite:false,roughness:.16,side:T.DoubleSide})
const ahumado=new T.MeshStandardMaterial({color:'#223142',transparent:true,opacity:.90,depthWrite:false,roughness:.19,side:T.DoubleSide})

// Ancho, altura, mandíbula, ojos, separación, cejas, sonrisa,
// montura, vello facial y pendientes de cada retrato.
const rasgos=[
  [ 1,    1,   .94,'punto', 82, 6, 38,'','','aro'],
  [ 1.04, 1,  1.04,'punto', 80,10, 41,'redonda','corta',''],
  [ .97, .98,  .90,'óvalo', 85, 5, 40,'','','perla'],
  [ 1.03,.98, 1.06,'seda',  82, 8, 47,'','',''],
  [ 1.06,.95, 1.08,'arco',  80, 6, 36,'','','gota'],
  [ 1.04,.96, 1.13,'óvalo', 79, 9, 40,'fina','sombra',''],
  [ .96,1.02,  .87,'ala',   80, 6, 33,'','','doble'],
  [ .95,1.04,  .96,'luna',  78, 8, 38,'','chivo','aro'],
  [ .97,.98,   .93,'ojal',  83, 6, 41,'','','aro'],
  [1.05,1.01, 1.17,'punto', 84,10, 46,'','patillas','perla'],
  [ .98,1.04,  .88,'ala',   82, 6, 36,'','','doble'],
  [1.06,1.05, 1.12,'luna',  79,10, 44,'','larga','doble'],
  [1.02, .96,  .98,'punto', 86, 7, 43,'','','grande'],
  [ .99,1.03, 1.10,'ojal',  79, 9, 42,'','sombra','perla'],
  [ .95,1.03,  .91,'óvalo', 77, 6, 34,'recta','','perla'],
  [ .97,1.02, 1.01,'punto', 81, 9, 38,'recta','chivo',''],
  [ .98, .99,  .85,'ojal',  83, 5, 33,'','','gota'],
  [ .93,1.04,  .93,'ala',   80, 6, 37,'','mosca','doble'],
  [  1,   1,   .92,'ala',   84, 7, 43,'','','gota'],
  [ .96, .98,  .94,'óvalo', 80, 8, 43,'','','doble'],
  [1.06, .95, 1.05,'punto', 81, 6, 36,'redonda','','perla'],
  [1.03, .99, 1.13,'arco',  81,10, 40,'fina','bigote',''],
  [ .96,1.01, 1.04,'seda',  80, 7, 44,'','','perla'],
  [1.04,1.04, 1.15,'óvalo', 83,10, 47,'','corta',''],
  [1.03, .98, 1.04,'óvalo', 84, 7, 38,'','','gota'],
  [1.06, .98, 1.09,'punto', 79, 9, 42,'','bigote',''],
  [  1, 1.01,  .94,'luna',  82, 6, 42,'','','aro'],
  [1.03, .95, 1.03,'arco',  80, 8, 44,'','','perla'],
  [1.05, .96,  .91,'ojal',  81, 6, 42,'mariposa','','perla'],
  [ .99,1.02, 1.10,'seda',  83,10, 41,'recta','patillas','']
];
const ojos={
  // Semiejes, curvatura, inclinación exterior.
  punto:[.021,.022,1,0], óvalo:[.018,.026,1,0], seda:[.025,.016,.95,.04],
  ala:[.025,.018,1.42,.17], ojal:[.023,.021,1.24,.07], luna:[.021,.015,1,-.08],
  arco:[.021,.021,1,0]
};

// Los tres niveles usan las mismas curvas y puntos de anclaje.
function detalle(p){
  const lejos=!!p.lejano, medio=!!p.medio&&!lejos, fino=!medio&&!lejos;
  const n=(a,b,c)=>lejos?c:medio?b:a;
  function bola(parent,c,x,y,z,rx,ry=rx,rz=rx,k=12){
    const l=k>16?n(k,Math.round(.66*k),9):n(k,max(6,Math.round(.7*k)),6);
    return ball(parent,c,x,y,z,rx,ry,rz,l)
  }
  function tira(g,c,pts,ref=[0,0,1],k=10,r=3){
    return lock(g,c,pts,ref,n(k,max(5,Math.ceil(.72*k)),k>9?6:4),n(r,max(1,r-1),1))
  }
  function hilo(g,c,pts,r=.003,k=7,s=2){return tira(g,c,pts.map(pt=>[...pt,r]),[0,0,1],k,s)}
  function aro(g,c,x,y,z,r,t,k=24){
    return mesh(g,new T.TorusGeometry(r,t,n(7,5,4),n(k,Math.ceil(.68*k),10)),c,x,y,z)
  }
  // Mezcla en sRGB para mantener las mechas cercanas al tono de base.
  function tono(base,col,t){
    return new T.Color(base).convertLinearToSRGB().lerp(new T.Color(col).convertLinearToSRGB(),t).convertSRGBToLinear()
  }
  return {n,lejos,medio,fino,bola,tira,hilo,aro,tono}
}

export function rostro(parent,b,skin,p={}){
  const id=p.base??+b, ficha=p.apariencia, variante=ficha?0:p.variante??0;
  const [ancho,alto,mandibula,mirada,separa,grosor,amplitud,lentes,barba,pendiente]=rasgos[id];
  const ceja=ficha?.ceja??grosor,boca=ficha?.boca??amplitud,joya=ficha?.joya??pendiente;
  const pivot=group(parent,'Cuello'),head=group(pivot,'Cabeza',0,.14,.004);
  head.scale.set(ancho,alto,1);
  const nivel=detalle(p),{n,lejos,fino,bola,tira,hilo,aro,tono}=nivel;
  const librera=p.oficio==='libreria';
  const hair=librera?'#ed72a4':p.pelo??(b?'#30232d':'#712f25'), accent=p.acento??(b?'#ec642f':gold);
  const metal=[6,7,8,10,11,14,16,17,19].includes(id)?silver:gold;
  const gafas=ficha?ficha.gafas:p.special?'':librera?'redonda':lentes?(variante===4?'fina':variante===7?'recta':lentes)
    :variante===7&&mirada!=='ala'?'fina':'';
  const monturaColor=gafas==='hexagonal'||gafas==='aviador'?'#e0ad60':gafas==='carey'?'#753b28':gafas==='fina'?tono(hair,metal,.42):tono('#292438',accent,[2,5,8].includes(variante)?.42:0);
  const tipo=ficha?ficha.tipo:variante===3?(mirada==='óvalo'?'punto':'óvalo')
    :variante===5?'punto':variante===8?(b?'seda':'ojal'):mirada;
  const dx=separa*.001+(variante===2?.003:variante===6?-.003:0),dy=-.012+(id%4-1.5)*.002;
  const prof=[[-.194,.001,.001,.033],[-.183,.071*mandibula,.074,.032],[-.155,.131*mandibula,.118,.019],[-.112,.17*(1+(mandibula-1)*.45),.149,.008],[-.06,.195,.172,0],[.001,.202,.182,-.003],[.063,.20,.186,-.008],[.119,.188,.18,-.011],[.171,.157,.148,-.013],[.208,.099,.1,-.014],[.225,.001,.001,-.013]];
  const filas=n(48,30,18),profiles=Array.from({length:filas+1},(_,i)=>sample(prof,i/filas));
  const swell=(x,y)=>.006*gauss(abs(x)-.105,y+.066,.054,.038)+.007*gauss(x,y+.108,.071,.039)
    +.006*gauss(x,y+.026,.022,.038)+(b?.03:.022)*gauss(x,y+.053,b?.030:.024,.021);
  function seccion(y){
    let i=1;while(i<filas&&profiles[i][0]<y)i++;
    const a=profiles[i-1],c=profiles[i],t=clamp((y-a[0])/(c[0]-a[0]));
    return [mix(a[1],c[1],t),mix(a[2],c[2],t),mix(a[3],c[3],t)]
  }
  function front(x,y){
    const [w,d,z]=seccion(y);
    return z+d*sqrt(max(0,1-(x/w)**2))+swell(x,y)
  }
  const face=shell(n(66,42,26),filas,(u,t,k,j)=>{
    // Más divisiones en torno a nariz y boca.
    const a=TAU*u-.46*sin(TAU*u),[y,w,d,z]=profiles[j],x=w*sin(a);
    return [x,y,z+d*cos(a)+(cos(a)>0?swell(x,y):0)]
  });
  const base=new T.Color(skin),rose=tono(skin,'#db3346',b?.25:.27+.19*base.r);
  mesh(head,face,(x,y,z)=>{
    const heat=gauss(abs(x)-.111,y+.06,.049,.03)+gauss(x,y+.054,.029,.022)*.49;
    return base.clone().lerp(rose,z>0?heat:0).multiplyScalar(1-.13*smooth((-y-.125)/.065))
  });
  const vello=ficha?ficha.vello:p.special?(p.special.beard||''):variante===9&&b&&!barba?'sombra'
    :variante===4&&barba==='sombra'?'corta'
    :variante===6&&barba==='chivo'?'mosca':barba;
  const dark=tono(hair,'#251925',.33);
  if(['sombra','corta','larga'].includes(vello)){
    const full=vello==='larga', fade=vello==='sombra';
    const beard=shell(n(52,34,22),n(9,6,4),(u,t)=>{
      const a=(u-.5)*3.32;
      const top=-.151+.05*smooth((abs(a)-.14)/.55)+.102*smooth((abs(a)-.65)/.78)+.011*gauss(a,0,.14,1);
      const y=mix(-.193,top,t),[w,dep,mid]=seccion(y);
      const x=w*sin(a),r=(full?.016:fade?.002:.006)+.002*t;
      return [x+sin(a)*r,y-(full?.065:.004)*(1-t)**2,mid+cos(a)*(dep+r)+swell(x,y)]
    },false);
    mesh(head,beard,fade?tono(skin,dark,.34):tono(hair,skin,.08))
  }
  if(['bigote','larga','chivo','mosca'].includes(vello)){
    if(vello==='mosca'||vello==='chivo'){
      tira(head,dark,[[-.021,-.147,.126,.001],[0,-.156,.136,.013],[.021,-.147,.126,.001]]);
      if(vello==='chivo')bola(head,hair,0,-.176,.104,.06,.032,.032,16)
    }
    if(vello!=='mosca')for(const d of lados){
      tira(head,hair,[[d*.002,-.081,.174,.006],[d*.019,-.079,.175,.012],[d*.045,-.081,.170,.011],[d*.066,-.087,.161,.007],[d*.077,-.078,.154,.0001]],[0,0,1],10,3)
    }
  }
  const eyes=[],brows=[];
  const tintCeja=librera?'#903e63':tono(hair,'#1d1320',.3);
  for(const d of lados){
    const ear=group(head,'Oreja'+d,d*.199,-.036,.005);ear.rotation.z=-.24*d;
    bola(ear,skin,0,0,0,.039,.052,.03,16);
    if(!lejos){
      bola(ear,tono(skin,'#9c3042',.45),d*.008,.002,.018,.022,.033,.014,10);
      if(fino)bola(ear,skin,-d*.002,-.004,.024,.013,.018,.009,8)
    }
    if(!p.special&&joya){
      if(joya==='aro'||joya==='doble'||joya==='grande'){
        const grande=joya==='grande';
        aro(ear,metal,d*.011,-(grande?.07:.057),.02,grande?.039:.022,.005,20).rotation.y=d*.49;
        if(joya==='doble'&&!lejos)aro(ear,metal,d*.024,-.033,.015,.012,.003,16).rotation.y=d*.61
      }
      if(joya==='gota'){
        hilo(ear,metal,[[d*.009,-.037,.023],[d*.015,-.073,.023]],.003);
        bola(ear,accent,d*.014,-.079,.022,.012,.02,.012,10)
      }
      bola(ear,joya==='perla'&&variante%3?accent:joya==='perla'?cream:metal,d*.011,-.036,.021,joya==='perla'?.012:.008,.01,.009,10)
    }
    if(vello==='patillas')tira(head,hair,[[d*.178,.116,.048,.016],[d*.194,.049,.061,.023],[d*.185,-.028,.067,.019],[d*.174,-.067,.070,.011]],[d,.3,.15]);
    // Una sola superficie oscura y un reflejo, sin esclerótica ni anillos de iris.
    const x=d*dx,y=dy,z=front(x,y);
    const root=group(head,'Órbita'+d,x,y,z+.0007);root.rotation.y=.37*d;
    const eye=group(root,'Ojo'+d),iris=group(eye,'Mirada'+d);
    const [w,h,forma,angulo]=ojos[tipo];
    // Casquete de borde fino que se adapta al perfil convexo de la cara.
    mesh(iris,shell(n(24,16,10),n(5,4,3),(u,t)=>{
      const a=-TAU*u,s=sin(a),c=cos(a),r=cos(t*1.57);
      return [r*w*s,r*h*c*(1-(forma-1)*s*s),.009*sin(t*1.57)-.0016]
    }),ink);
    bola(iris,'#ffffff',-w*.32,h*.35,.007,.0058,.0058,.002,10);
    if((tipo==='ala'||tipo==='ojal')&&!lejos)
      tira(iris,ink,[[d*.002,h*.71,.002,.001],[d*.016,h*.52,.003,.0044],[d*(w+.001),h*.42,.001,.0032],[d*(w+.009),h*.77,0,.0001]],[0,0,1],7,3);
    const blink=group(root,'Párpado'+d);
    tira(blink,ink,[[-w*1.13,-.002,.002,.0018],[-w*.72,.005,.003,.0047],[0,.01,.004,.0052],[w*.72,.005,.003,.0047],[w*1.13,-.002,.002,.0018]],[0,0,1],8,3);
    eyes.push({d,eye,iris,blink,angulo});
    const brow=group(head,'Ceja'+d,x,.046,front(x,.046)+.006);brow.rotation.y=.39*d;
    const r=.001*ceja,arch=tipo==='punto'?.009:tipo==='ala'?.004:.006;
    tira(brow,tintCeja,[[-d*.035,-.003,-.003,.001],[-d*.026,.001,-.001,r*.82],[d*.002,arch,0,r],[.024*d,arch*.65,-.002,r*.74],[.039*d,-.004,-.004,.0004]],[0,0,1],9,3);brows.push({d,brow});
    if(!lejos&&(ficha?ficha.pecas:[0,2,6,20,22,25,26].includes(id)||variante===4)){
      const pecas=tono(skin,'#703532',.6);
      for(const [xx,yy,r] of [[.101,-.055,.0026],[.118,-.063,.0023],[.134,-.054,.0021],[.087,-.064,.0018],[.061,-.055,.0017]]){
        const y1=yy+.002*d;bola(head,pecas,xx*d,y1,front(xx*d,y1)+.0003,r,r,r,6)
      }
    }
    if(gafas){
      const frame=monturaColor,mariposa=gafas==='mariposa',recta=gafas==='recta';
      const specs=group(head,'Marco'+d,d*.082,-.008,.179);specs.rotation.y=.27*d;
      const hex=gafas==='hexagonal',aviador=gafas==='aviador',carey=gafas==='carey',sol=gafas==='sol'
      const radio=carey||sol?.0078:hex||aviador||gafas==='fina'?.0038:.0056;
      const sup=(s,k)=>Math.sign(s)*pow(abs(s),k);
      function contorno(u,r){
        const a=-TAU*u,c=cos(a),s=sin(a),k=recta?.5:sol?.64:carey||mariposa?.77:1
        const f=hex?.92/cos((u*6%1-.5)*TAU/6):1
        return [(.061+r)*sup(s,k)*f,((recta||sol?.044:.053)+r)*sup(c,k)*f+
          (mariposa?.018*d*s*max(0,c+.7):aviador?.012*d*s*max(0,-c):carey?.009*d*s:0)]
      }
      const pasos=n(48,30,18)
      const montura=shell(pasos,n(8,5,4),(u,t)=>[...contorno(u,radio*cos(TAU*t)),radio*sin(TAU*t)])
      const baseMarco=new T.Color(frame)
      mesh(specs,montura,carey?(x,y)=>tono(baseMarco,'#ecad58',.75*max(0,sin(270*x+120*y))**2):frame)
      if(ficha){
        const cristal=shell(pasos,5,(u,t)=>{
          const [x,y]=contorno(u,0)
          return [x*t,y*t,.005*(1-t*t)]
        })
        const lente=new T.Mesh(cristal,sol?ahumado:vidrio)
        lente.userData.flex=true;lente.name='Cristal';specs.add(lente)
        if(!lejos)hilo(specs,sol?'#91a8aa':'#fff3dd',[[-.038,.019,.005],[-.03,.027,.005],[-.021,.032,.005]],.0019,6,2)
      }
      hilo(head,frame,[[d*.14,.003,.164],[d*.163,.005,.141],[d*.198,.004,.045],[d*.204,-.011,-.014]],.005,7,3);
      if(!lejos)bola(head,metal,d*.146,.004,.164,.006,.005,.005,8)
    }
  }
  if(gafas==='aviador')hilo(head,monturaColor,[[-.056,.039,.187],[0,.042,.195],[.056,.039,.187]],.0036,8,4)
  if(gafas)hilo(head,monturaColor,[[-.024,.002,.195],[0,.012,.199],[.024,.002,.195]],.005,8,4);
  if(!lejos&&[6,16,18,28].includes(id)){
    const x=-.107,y=-.057;
    bola(head,dark,x,y,front(x,y),.0036,.0036,.0036,8)
  }
  // El auricular se une a la cabeza de la guía y acompaña sus gestos.
  if(p.guia){
    const radio=group(head,'Auricular');
    const tinta='#152534';
    hilo(radio,tinta,[[.197,.09,-.016],[.22,.038,-.009],[.227,-.028,.024]],.011,10,4);
    bola(radio,tinta,.223,-.038,.029,.037,.058,.053,20);
    bola(radio,'#294454',.245,-.038,.04,.022,.045,.041,18);
    bola(radio,gold,.257,-.035,.051,.011,.025,.022,16);
    hilo(radio,tinta,[[.238,-.047,.068],[.214,-.088,.102],[.162,-.108,.149],[.091,-.114,.19]],.0065,9,4);
    bola(radio,tinta,.082,-.114,.193,.029,.016,.016,16).rotation.y=.3
  }
  const peinar=p.special?(p.special.head(head,p)||(()=>{})):cabello(head,ficha?.peinado??id,hair,accent,p,nivel);
  // Boca deformable. Las tres superficies siguen la misma sonrisa al hablar.
  const lips=[],cols=n(26,16,10),rows=n(4,3,2);
  for(let i=0;i<(lejos?2:3);i++){
    const shape=shell(cols,rows,(u,t)=>[u,t,0],false);
    const lip=flex(head,shape,[p.special?.lip||'#481929','#fff6e4','#ed716f'][i],'Labio'+i);lips.push(lip)
  }
  const labiosConVello=['bigote','larga','chivo'].includes(vello);
  const comisura=labiosConVello?-.113:-.104;
  let anterior=[];
  function act(time,emotion,talk,beats,syll,round,gaze){
    const [happy,mad,wow]=emotion;
    const seconds=time+(id%4)*1.07,ph=TAU*seconds/18;
    const blink=1-smooth((abs((seconds+.83)%3.6-1.8)-.012)/.075);
    const blink2=1-smooth((abs((seconds+1.42)%6-3)-.012)/.06);
    const shut=max(blink,blink2);
    const arc=tipo==='arco'?1-smooth(1.35*(mad+wow)):smooth((happy-.76)*4)*(tipo==='seda'||tipo==='luna');
    const closed=max(shut,arc);
    const eyeOpen=(1-closed)*(1-.12*happy-.28*mad+.16*wow);
    const glance=.002*sin(ph*4)+.0015*Math.tanh(6*sin(ph*7))+gaze*.006;
    for(let {d,eye,iris,blink:lid,angulo} of eyes){
      eye.scale.y=max(.001,eyeOpen);eye.scale.x=max(.001,1-closed**4);
      lid.scale.set(max(.001,closed),max(.001,closed*(1-.36*shut*arc)),1);lid.position.y=-.005;
      iris.position.x=glance;iris.position.y=.001*cos(ph*6)-.002*mad;
      eye.rotation.z=(angulo+.32*mad)*d;iris.scale.setScalar(1+.07*wow)
    }
    for(const {d,brow} of brows){
      const lift=.003*sin(6*ph+d*.6)+.005*happy-.014*mad+.022*wow+talk*(.008*beats+.004*d*sin(11*ph));
      brow.position.y=(gafas?.051:.043)+lift;brow.position.z=front(d*dx,brow.position.y)+.006;
      brow.rotation.z=d*(.52*mad-.10*happy-.12*wow+.045*sin(ph*9+d))
    }
    const o=clamp(.54*happy+.77*wow+syll*talk,0,1.2),a=clamp(wow*.8+round*talk);
    peinar(ph);
    // Reutilizar la boca en reposo mientras el resto del cuerpo sigue animado.
    if(anterior[0]===happy&&anterior[1]===mad&&anterior[2]===wow&&anterior[3]===o&&anterior[4]===a)return;
    anterior=[happy,mad,wow,o,a];
    const smile=((ficha?.sonrisa??.013)+.01*happy-.029*mad-.013*wow)*(1-.84*a);
    const w=mix(boca*.001+.014*happy-.004*mad,.015+.004*o,a);
    const h=.0074+(labiosConVello?.029:.034)*o;
    const tooth=.31*max(.0005,clamp((o-.12)*1.95)*(1-.94*a));
    const redondez=a*h*.43, apertura=smooth(o*2);
    for(let i=0;i<lips.length;i++){
      shell(cols,rows,(u,t)=>{
        const q=u*2-1,x=q*w, contour=pow(max(0,1-q*q),.35+.18*o);
        const upper=comisura+smile*q*q+o*.007*contour+redondez*(contour-1);
        const alto=h*contour,lower=upper-alto;
        const y=i===0?mix(lower,upper,t):i===1?upper-alto*(1-t)*tooth:lower+alto*t*.39*max(.0005,apertura*max(0,1-q*q*2));
        return [x,y,front(x,y)+.0023+.00045*i]
      },false,lips[i].geometry)
    }
  }
  return {pivot,head,act}
}
