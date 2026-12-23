import {sombrero} from '../personas/sombreros.js'
import {group,mesh,box,form,shell,TAU,PI,smooth,mix,max,min,abs,sin,cos} from './forma.js';

import {gorraEmpresa} from './gorra.js';

const lados=[-1,1],oro='#ffbd39',crema='#fff1d7';
export function cabello(g,id,pelo,acento,p,nivel){
  const {n,lejos,fino,bola,tira,hilo,aro,tono}=nivel;
  const ficha=p.apariencia, v=ficha?.detalle??p.variante??0, lado=v%2?-1:1;
  const operador=p.oficio==='operador'&&(!ficha||ficha.reparto||!!ficha.gorro);
  const sinPelo=ficha&&id===31;
  const cambio=[2,5,8].includes(v);
  const detalle=v%3===1?p.colores?.coat??acento:v%3===2?p.colores?.shoe??acento:acento;
  const luz=tono(pelo,'#ffb67d',.14),reflejo=tono(pelo,'#ffd0a0',.29);
  const oscuro=tono(pelo,'#171222',.42),mecha=v===6||v===9?detalle:luz;
  const dosTonos=[6,8,10,16,17,18,19].includes(id);
  const tejido=tono(detalle,'#1f1830',.3);
  const sueltos=[];
  function movil(padre,nombre,x,y,z,m=.04){
    const o=group(padre,nombre,x,y,z);sueltos.push([o,m]);return o
  }
  const perfil=(padre,c,lista,k=36,deform=null)=>form(padre,c,lista,n(k,Math.ceil(.66*k),16),n(2,2,1),1,deform);
  function reflejar(d,c,pts,ref=[0,0,1],k=12,s=3){
    return tira(g,c,pts.map(([x,...resto])=>[x*d,...resto]),[d*ref[0],ref[1],ref[2]],k,s)
  }
  // Casquete que se cierra dentro de la cabeza, con surcos suaves de raíz a punta.
  const corto=[3,9,13,15,19,23,32,33].includes(id);
  const r=corto?.224:.227,altura=corto?.24:.244;
  const rim=sin(1.3*id);
  const cupula=shell(n(58,36,22),operador?n(9,6,5):n(18,12,8),(u,t)=>{
    const a=TAU*u,f=cos(a),s=sin(a);
    const linea=1.76-.7*f+([22,24,29].includes(id)?.39:-.19)*max(0,f)**4-.08*(+corto)+.04*rim*s;
    const theta=(1-t)*linea+(operador?t*(1.14-.18*f):0)+.002;
    const onda=1+.014*cos(a*14+.9*t)*sin(theta)-.16*(1-smooth(t*8))
      +(ficha?.008*cos(23*a-1.9*t)*sin(theta):0);
    return [r*onda*sin(theta)*s,.019+altura*cos(theta)*onda,-.013+.213*onda*sin(theta)*f+.034*max(0,-f)*(1-smooth(t*7))]
  });
  if(!sinPelo){
    const raiz=corto?oscuro:pelo
    if(!ficha)mesh(g,cupula,raiz)
    else mesh(g,cupula,(x,y,z)=>{
      const a=Math.atan2(x,z+.013),brillo=.064+.043*sin(a*21+y*9)
      const tonoRaiz=tono(raiz,luz,brillo+.12*smooth((y-.05)*6))
      return id===32?tono(tonoRaiz,ficha.piel,.28*(1-smooth((y+.072)*6))):tonoRaiz
    })
  }
  function patillas(longitud=.003){
    for(const d of lados)reflejar(d,pelo,[[.136,.14,.079,.02],[.175,.087,.086,.033],[.19,.033,.069,.024],[.184,-longitud,.057,.006]],[.6,0,1])
  }
  function mechones(largo=1){
    for(const d of lados){
      const o=movil(g,'Mechón'+d,d*(operador?.164:.181),operador?.072:.1,operador?.096:.11,.042);
      tira(o,d<0?pelo:luz,[[0,.026,0,.01],[.013*d,-.028,.003,.021,.024],[.004*d,-.103*largo,.003,.014],[.014*d,-.151*largo,.001,.009],[.002*d,-.19*largo,.003,.0001]],[0,0,1],10,3)
    }
  }
  // Dos grandes mechones con la raya ligeramente desplazada.
  function lateral(d=lado,caida=0){
    reflejar(d,pelo,[[.086,.203,.068,.023],[.025,.191,.13,.083,.059],[-.065,.15-caida,.171,.071,.055],[-.149,.098-caida,.133,.051,.041],[-.191,.033-caida,.089,.01]],[0,.36,1],16,4);
    reflejar(d,mecha,[[.077,.213,.073,.005],[-.018,.197,.161,.039,.026],[-.108,.147-caida,.176,.042,.026],[-.175,.084-caida,.136,.019,.015],[-.198,.068-caida,.104,.001]],[0,.4,1],12,4);
    reflejar(d,pelo,[[.058,.211,.067,.008],[.101,.161,.146,.059,.046],[.16,.109,.137,.052,.036],[.193,.071,.086,.026],[.198,.029,.064,.005]],[0,0,1],14,4);
    if(fino){
      reflejar(d,reflejo,[[.056,.208,.12,.001],[-.022,.183,.20,.005],[-.109,.136-caida,.201,.004],[-.161,.093-caida,.169,.001]],[0,0,1],7,4);
      reflejar(d,reflejo,[[.112,.203,.131,.001],[.152,.155,.157,.004],[.191,.096,.135,.001]],[0,0,1],7,4)
    }
  }
  function pinzas(d=lado){
    for(let j=0;j<2;j++)hilo(g,j?crema:detalle,[[d*(.126+j*.014),.126-j*.018,.198-j*.007],[d*(.153+j*.012),.134-j*.018,.185-j*.008],[d*(.178+j*.009),.141-j*.018,.156-j*.009]],.0055,8)
  }
  function flor(d=lado,x=.172,y=.14,z=.179){
    const fl=group(g,'Flor',d*x,y,z);fl.rotation.y=d*.58;
    for(let i=0;i<6;i++){
      const a=TAU*i/6;bola(fl,crema,.028*sin(a),.028*cos(a),0,.014,.024,.009,9).rotation.z=-a
    }
    bola(fl,detalle,0,0,.009,.021,.021,.01,12)
  }
  function lazo(d,x,y,z){
    const la=group(g,"Lazo",x,y,z); la.rotation.y=d*.42;
    for(const j of lados){
      bola(la,detalle,j*.036,j*d*.014,-.004,.039,.029,.016,12).rotation.z=j*.2+d*.21;
      if(!lejos)bola(la,tejido,j*.025,j*d*.009,.008,.019,.011,.005,8).rotation.z=d*.35
    }
    bola(la,detalle,0,0,.009,.019,.021,.013,12)
  }
  function centro(abierto=.005){
    for(const d of lados){
      reflejar(d,pelo,[[-.012,.205,.068,.025],[.041,.202,.132,.058,.051],[.105,.159+abierto,.148,.069,.056],[.175,.087,.112,.045,.034],[.19,.007,.093,.002]],[.45,.15,1],14,4);
      if(!lejos)reflejar(d,dosTonos&&d===lado?detalle:luz,[[0,.211,.121,.001],[.073,.183,.195,.012,.006],[.146,.126,.176,.009,.005],[.19,.051,.135,.001]],[.3,.1,1],9,3)
    }
  }
  function recto(h=.071){
    // Flequillo de longitud uniforme peinado hacia el rostro.
    const geo=shell(n(34,22,12),n(14,10,6),(u,t)=>{
      const a=2.18*(u-.5),s=sin(a),f=cos(a),t0=min(1,t*1.12);
      const elev=h-.017*a*a+.004*cos(a*14)-.004*sin(a*7);
      const theta=(1-t0)*Math.acos((elev-.018)/.241)+.01;
      const onda=1-.2*(1-smooth(12*t))+.012*cos(14*a);
      return [.231*s*sin(theta)*onda,mix(elev,.018+.241*cos(theta),smooth(t*10)),-.006+.23*f*sin(theta)*onda]
    },false);
    mesh(g,geo,pelo)
  }
  function cresta(d=lado,alto=0){
    reflejar(d,pelo,[[-.148,.117,.09,.014],[-.078,.183,.124,.063],[.009,.207+alto,.122,.083],[.119,.179+alto,.094,.083],[.169,.102,.097,.027],[.193,.053,.071,.003]],[0,.35,1],15,4);
    reflejar(d,pelo,[[.091,.186,.097,.028],[.047,.173+alto,.167,.067,.055],[-.064,.148,.181,.069,.046],[-.15,.119,.13,.042],[-.19,.078,.079,.003]],[0,.33,1],14,4);
    reflejar(d,mecha,[[.098,.21,.14,.001],[.019,.208+alto,.199,.024,.018],[-.086,.165,.211,.024,.015],[-.148,.13,.169,.007],[-.171,.104,.118,.0001]],[.1,.5,1],11,4)
  }
  function onda(d=lado){
    cresta(d,.021);
    reflejar(d,pelo,[[.047,.235,.063,.035],[.071,.239,.142,.068],[.001,.189,.197,.067,.047],[-.092,.17,.181,.066,.044],[-.163,.187,.12,.044],[-.179,.212,.094,.001]],[.1,.6,1],14,4);
    reflejar(d,mecha,[[.071,.243,.15,.001],[.013,.215,.241,.018,.009],[-.069,.191,.228,.014,.01],[-.14,.18,.17,.001]],[.1,.5,1],9,4)
  }
  function cortina(d=lado){
    reflejar(d,pelo,[[.135,.174,.077,.034],[.054,.19,.139,.063,.055],[-.025,.154,.177,.084,.055],[-.119,.083,.16,.056,.04],[-.166,.014,.129,.024],[-.161,-.055,.127,.001]],[.1,.3,1],16,4);
    reflejar(d,pelo,[[.126,.178,.069,.009],[.153,.143,.129,.049],[.175,.08,.121,.036],[.196,.019,.099,.006]],[.4,0,1],14,4);
    reflejar(d,detalle,[[.069,.205,.149,.001],[.016,.182,.227,.018,.009],[-.084,.124,.215,.015,.009],[-.15,.056,.174,.01,.006],[-.182,-.006,.12,.001]],[.2,.5,1],10,4)
  }
  // Volumen de nuca y mechones laterales. Dejar libre el cuello al girar la cabeza.
  function melena(largo,ondula=0){
    const h=largo*(1+.045*(v%4-1)),gorra=[7,26].includes(id);
    perfil(g,oscuro,[[-h-.018,.11,.011,-.13],[-h-.013,.164,.055,-.126],[-h,.223,.088,-.127],[-h*.54,.235,.131,-.119],[-.012,.231,.167,-.097],[.097,gorra?.198:.222,gorra?.144:.17,gorra?-.045:-.071],[.192,.164,.122,-.064],[.236,.084,.07,-.061],[.25,.001,.001,-.058]],42,
      (x,y,z,a,t)=>[x+.009*ondula*cos(24*y),y-.009*(1-t)*cos(8*a),z+.005*sin(11*a)]);
    for(const d of lados){
      const q=ondula*d;
      reflejar(d,pelo,[[.126,.151,.061,.022],[gorra?.151:.179,.114,.049,gorra?.032:.063,.07],[.202,0,.041,.057,.075],[.206+.017*q,-.47*h,.031,.053,.067],[.205-.014*q,-.85*h,.053,.042,.055],[.179+.037*abs(ondula),-h-.016,.063,.001]],[.65,0,1],14,4);
      if(!lejos)reflejar(d,dosTonos&&d===lado?detalle:luz,[[gorra?.167:.182,gorra?.065:.108,.082,.001],[.197,.03,.115,.015,.007],[.213+.017*q,-.47*h,.097,.013,.008],[.202-.014*q,-.86*h,.108,.01,.005],[.188+.036*abs(ondula),-h,.075,.001]],[.2,0,1],9,3)
    }
  }
  function rizos(padre,x,y,z,w,h,f,nrizos){
    bola(padre,pelo,x,y,z,w,h,f,20);
    const count=lejos?Math.ceil(nrizos*.55):nrizos;
    for(let i=0;i<count;i++){
      const a=TAU*i/count,rr=.36+.042*sin(i*12.3),b=.88+.07*cos(i*5.4);
      bola(padre,i%5===1?tono(pelo,luz,.34):pelo,x+w*b*sin(a),y+h*b*cos(a),z+f*.12*sin(i*1.5),rr*w,rr*h,rr*f,12)
    }
    if(!lejos)for(const j of lados)for(let i=0;i<6;i++){
      const a=TAU*(i+.12)/6;
      bola(padre,pelo,x+w*.53*sin(a),y+h*.53*cos(a),z+j*f*.72,.36*w,.37*h,.32*f,10)
    }
  }
  function bucles(altura=.153,radio=.059){
    const m=n(14,12,9)+(v%3);
    altura+=.003*(v%4);
    for(let i=0;i<m;i++){
      const a=TAU*i/m,o=radio*(1+.12*cos(i*4));
      bola(g,i%4===1?luz:pelo,.169*sin(a),altura-.028*cos(a)+.012*sin(a*4),.153*cos(a)-.016,o,o*1.16,o,13)
    }
    bola(g,pelo,0,altura+.043,-.015,.187,.108,.17,20)
  }
  function moño(){
    bola(g,pelo,0,.063,-.079,.216,.211,.18,26);
    if(!lejos)for(const d of lados)for(let j=0;j<4;j++){
      const a=.35*j+.17;
      reflejar(d,j%2?pelo:luz,[[.095,-.103,-.108,.017],[.167-.035*j,-.012,-.156-.028*j,.061,.033],[.172-.043*j,.14,-.147-.023*j,.072,.039],[.05,.266,-.075,.018]],[sin(a),0,-1],11,3)
    }
    const bun=movil(g,'Moño',-.025*lado,.256,-.096);
    aro(bun,detalle,0,-.016,.003,.099,.019,26).rotation.x=PI/2-.24;
    bola(bun,pelo,0,.063,-.016,.134,.121,.119,20);
    const m=lejos?6:8;
    for(let i=0;i<m;i++){
      let a=TAU*i/m,d=sin(a),f=cos(a);
      tira(bun,i%3===0?mecha:pelo,[[.055*d,-.019,.055*f,.026],[.099*d,.033,.103*f,.053,.042],[.106*sin(a+.33),.102,.098*cos(a+.33),.06,.048],[.062*sin(a+.85),.158,.051*cos(a+.85),.052,.038],[.008,.166,0,.004]],[d,0,f],11,3)
    }
    for(const d of lados)reflejar(d,pelo,[[.078,.202,.069,.039],[.174,.132,.074,.069,.069],[.191,.053,.076,.034],[.187,.002,.067,.017],[.171,-.053,.081,.002]],[.7,0,1],12,4)
  }
  function coleta(d,alta=false){
    const x=alta?.116:.028,y=alta?.207:.167,z=alta?-.113:-.198;
    const o=movil(g,'Coleta',d*x,y,z,.061);
    bola(o,detalle,0,0,0,.063,.061,.06,16);
    tira(o,pelo,[[0,0,0,.038],[d*.031,.023,-.047,.058],[d*.1,-.008,-.097,.086],[d*.141,-.115,-.125,.082],[d*.127,-.259,-.136,.063],[d*.167,-.329,-.14,.038],[d*.193,-.332,-.143,.0001]],[0,0,1],15,4);
    if(!lejos)tira(o,mecha,[[0,0,0,.002],[d*.072,.004,-.015,.024],[d*.144,-.046,-.036,.028],[d*.168,-.176,-.054,.024],[d*.146,-.259,-.076,.013],[d*.176,-.33,-.111,.002]],[0,0,1],10,4)
  }
  function trenzas(d,alta){
    const o=movil(g,'Trenza'+d,d*(alta?.173:.194),alta?.105:.008,alta?-.073:.031,.038*d);
    const m=(alta?7:6)-(cambio?1:0);
    for(let j=0;j<m;j++){
      const r=.046-j*.002,y=-.048*j;
      const x=d*(.021+.011*sin(j*.8)+(alta?.022:0)),z=.012*j;
      for(const dir of lados){
        bola(o,dir===1?pelo:tono(pelo,luz,.41),x+.013*dir,y+.008*dir,z,r*.78,r*1.23,r*.86,11).rotation.z=dir*.47;
      }
      if((j===2&&alta)||j===m-1)aro(o,detalle,x,y-.019,z,.035,.008,16).rotation.x=PI/2-.21
    }
    bola(o,pelo,.02*d,-.048*m-.009,.012*m,.03,.045,.028,12)
  }
  function banda(c,ancho=.041,centro=.095){
    const o=group(g,'Cinta',0,centro,-.011);o.rotation.z=lado*.035;
    perfil(o,c,[[-ancho*.5,.22,.212],[-ancho*.41,.232,.22],[ancho*.36,.226,.21],[ancho*.5,.21,.193]],46);
    if(!lejos)perfil(o,crema,[[-ancho*.22,.233,.221],[-ancho*.12,.233,.22]],44)
  }
  function gorro(tipo){
    const bruno=tipo==='lana',andino=tipo==='andino';
    const hat=group(g,'Gorro',0,bruno?.107:.119,-.013);hat.rotation.z=-lado*(andino?.026:.078);hat.rotation.x=-.09;
    const rib=bruno?detalle:andino?tejido:tono(pelo,detalle,v%2?.28:.14),knit=tono(rib,'#271934',.14);
    perfil(hat,knit,[[-.016,.217,.207],[.05,.228,.216],[.10,.216,.203,-.004],[.156,.18,.171,bruno?-.014:-.034],[.191,.127,.122,bruno?-.025:-.073],[.206,.072,.077,bruno?-.026:-.106],[.21,.005,.006,bruno?-.026:-.114]],54,(x,y,z,a)=>[x*(1+.008*cos(22*a)),y,z*(1+.008*cos(22*a))]);
    perfil(hat,rib,[[-.036,.217,.203],[-.032,.234,.218],[-.019,.24,.224],[.031,.238,.222],[.046,.231,.216],[.049,.218,.205]],92,(x,y,z,a)=>[x*(1+.006*cos(a*40)),y,z*(1+.006*cos(a*40))]);
    if(cambio&&!andino){
      perfil(hat,crema,[[-.022,.242,.226],[-.015,.243,.227]],44);
      perfil(hat,tejido,[[.009,.243,.227],[.021,.242,.226]],44)
    }
    if(bruno&&(v===3||v===7))bola(hat,crema,0,.214,-.027,.054,.05,.054,14);
    if(fino&&bruno)for(let i=0;i<10;i++){
      const a=i*TAU/10;
      hilo(hat,tono(rib,'#2d1920',.22),[[.224*sin(a),.049,.213*cos(a)],[.212*sin(a),.111,.201*cos(a)-.007],[.164*sin(a),.169,.155*cos(a)-.018],[.093*sin(a),.202,.1*cos(a)-.025],[.005*sin(a),.211,.006*cos(a)-.026]],.002,5,2)
    }
    if(andino){
      bola(hat,detalle,0,.216,-.086,.059,.055,.058,14);
      perfil(hat,detalle,[[-.023,.241,.226],[-.016,.242,.227],[.015,.242,.227],[.023,.24,.225]],42);
      for(const d of lados){
        bola(hat,rib,d*.217,-.091,.021,.039,.113,.092,14);
        const borla=movil(hat,'Borla'+d,d*.233,-.169,.025,.088);
        hilo(borla,crema,[[0,0,0],[d*.015,-.072,.003],[d*.009,-.116,.03]],.008);
        bola(borla,detalle,d*.009,-.116,.03,.028,.033,.028,11)
      }
      if(!lejos)for(let i=0;i<20;i++){
        const a=i*TAU/20;
        const patch=box(hat,crema,.242*sin(a),0,.226*cos(a),.019,.019,.004);
        patch.rotation.order='YXZ';patch.rotation.y=a;patch.rotation.z=PI/4
      }
    }else{
      const tag=group(hat,'Etiqueta',lado*.121,.004,.195);tag.rotation.y=lado*.54;
      box(tag,bruno?crema:detalle,0,0,0,.056,.068,.007,lejos?0:.004);
      if(!lejos){
        hilo(tag,'#7c382e',[[-.019,-.01,.004],[.001,.013,.004],[.019,-.01,.004]],.003,6,1);
        bola(tag,oro,.013,.012,.005,.005,.005,.002,8)
      }
    }
    // El personal usa su propio pelo debajo del tejido.
    if(ficha)return;
    patillas(.046);
    if(!lejos)for(const d of lados){
      for(let k=0;k<4;k++)bola(g,k%2?oscuro:pelo,d*(.169-.042*k),-.027-.009*k,-.093-.035*k,.044,.068,.043,11)
    }
    for(let i=0;i<4;i++){
      const x=-.126+i*.055;
      reflejar(lado,i%2?luz:pelo,[[x+.016,.125,.13,.01],[x+.017,.087,.151,.044,.026],[x-.01,.064+.006*i,.163,.028,.021],[x-.03,.073+.006*i,.163,.001]])
    }
  }
  function gorra(invertida){
    const o=group(g,'Gorra',0,.114,-.009);o.rotation.y=(invertida?PI:0)+lado*(.14+.04*(v%3));o.rotation.x=-.075;
    const color=tono(p.colores?.coat??pelo,'#232137',v>5?.19:.4);
    perfil(o,color,[[-.043,.22,.209],[-.035,.241,.226],[.033,.233,.215],[.086,.224,.2],[.155,.169,.157],[.185,.095,.11],[.2,.003,.004]],48);
    bola(o,detalle,0,.201,0,.023,.013,.022,12);
    bola(o,detalle,0,-.038,.196,.211,.015,.153,24);
    if(!lejos)for(let i=0;i<6;i++){
      const a=TAU*i/6+PI/6;
      hilo(o,tono(color,crema,.21),[[.239*sin(a),-.034,.225*cos(a)],[.232*sin(a),.055,.212*cos(a)],[.184*sin(a),.14,.172*cos(a)],[.088*sin(a),.19,.102*cos(a)],[0,.2,0]],.0026,6,4)
    }
    if(invertida){
      if(!sinPelo)bola(o,pelo,0,-.015,-.212,.087,.071,.018,16);
      box(o,detalle,0,-.026,-.229,.184,.028,.014,lejos?0:.006);
      if(!lejos)for(let j=-2;j<=2;j++)bola(o,color,.018*j,-.026,-.238,.004,.004,.003,8)
    }else{
      bola(o,crema,0,.035,.214,.047,.047,.007,16);
      box(o,detalle,0,.035,.222,.04,.04,.004).rotation.z=PI*.25
    }
  }
  function librera(){
    // Lía mantiene la raya al centro, el doble moño y las horquillas doradas.
    centro(.008);
    for(const d of lados){
      const bun=movil(g,'Rodete'+d,d*.164,.209,-.065,.021*d);
      bola(bun,pelo,0,.018,0,.106,.103,.1,22);
      aro(bun,acento,0,-.044,0,.081,.011,24).rotation.x=PI/2;
      if(!lejos)for(let j=0;j<4;j++){
        const a=-.95+j*.59;
        tira(bun,j===2?'#ff98ba':pelo,[
          [.056*sin(a),-.048,.053*cos(a),.013],
          [.09*sin(a),.013,.087*cos(a),.023,.019],
          [.075*sin(a+.44),.076,.07*cos(a+.44),.026,.019],
          [0,.116,0,.005]],[sin(a),0,cos(a)],10,4)
      }
      reflejar(d,pelo,[[.145,.159,.063,.021],[.185,.076,.088,.029],[.194,-.043,.097,.026],[.177,-.151,.082,.021],[.195,-.203,.082,.001]]);
      if(!lejos)reflejar(d,'#ffc3d8',[[.176,.11,.108,.001],[.189,.028,.124,.005],[.186,-.078,.119,.005],[.183,-.157,.1,.001]]);
    }
    for(const h of [0,.022])hilo(g,'#ffcd68',[[-.17,.09+h,.166],[-.139,.11+h,.187],[-.107,.13+h,.202]],.0055,8,3)
  }
  // Para el uniforme los recogidos nacen en la nuca y las melenas se
  // estrechan a la altura de las sienes, bajo la banda de la gorra.
  function peinadoTrabajo(){
    const tocado=ficha?.reparto?'empresa':ficha?.gorro??'empresa';
    if(tocado==='empresa')gorraEmpresa(g,nivel,ficha?.reparto);
    else if(['paja','pescador','canotier','boina'].includes(tocado))sombrero(g,tocado,ficha.tela);
    else if(tocado==='visera'||tocado==='invertida')gorra(tocado==='invertida');
    else gorro(tocado);
    if(sinPelo)return;
    const rizado=[1,5,13,23,25,29].includes(id);
    const largo=({6:.18,7:.12,8:.22,10:.30,11:.269,20:.15,26:.21,28:.18})[id];
    const onda=([7,8,11,28].includes(id)?.016:.005)*lado;
    if(largo){
      const h=largo*(1+.034*(v%4-1));
      perfil(g,oscuro,[[-h-.01,.055,.022,-.127],[-h,.18,.064,-.131],[-.88*h,.213,.093,-.128],[-.48*h,.222,.128,-.112],[-.018,.226,.143,-.081],[.036,.208,.117,-.057],[.088,.154,.086,-.048]],36,
        (x,y,z,a,t)=>[x+onda*sin(24*y)*(1-t),y-.009*(1-t)*cos(8*a),z+.004*sin(11*a)]);
      for(const d of lados){
        reflejar(d,pelo,[[.156,.092,.061,.017],[.182,.043,.069,.034,.041],[.205,-.04,.056,.049,.055],[.204+onda,-.55*h,.057,.054,.062],[.199-onda,-.89*h,.065,.041,.051],[.171+2*abs(onda),-h-.023,.063,.001]],[.5,0,1],13,4);
        if(!lejos)reflejar(d,dosTonos&&d===lado?detalle:mecha,[[.181,.054,.093,.001],[.205,-.039,.112,.012,.005],[.21+onda,-.55*h,.119,.016,.008],[.196-onda,-.89*h,.115,.009,.005],[.174+2*abs(onda),-h-.015,.077,.001]],[.25,0,1],9,3)
      }
    }else if(rizado){
      const m=n(13,10,8)+(v%3);
      for(let j=0;j<m;j++){
        const a=1.25+3.78*j/(m-1),r=(id===29?.068:id===5?.052:.042)*(1+.13*sin(j*3.4));
        bola(g,j%4===1?luz:pelo,.186*sin(a),.021+.043*cos(a)-.68*r+.008*sin(j*5),.177*cos(a)-.01,r,1.1*r,r,12)
      }
    }else if(id===4||id===30){
      for(const d of lados)rizos(g,.195*d,-.073,-.135,.092,.085,.098,10)
    }else if(id===12||id===24||id===34){
      for(const d of lados)trenzas(d,false)
    }else if(id===0||id===35){
      bola(g,pelo,0,-.052,-.227,.116,.1,.096,18);
      if(!lejos)for(let j=-2;j<=2;j++){
        const a=.52*j;
        tira(g,j===1?mecha:pelo,[[.056*sin(a),-.11,-.229,.021],[.105*sin(a),-.067,-.219-.092*cos(a),.037,.023],[.079*sin(a+.3),-.003,-.219-.064*cos(a+.3),.032],[0,.011,-.198,.013]],[sin(a),0,-cos(a)],10,3)
      }
    }else if([2,16,18,22].includes(id)){
      for(const d of id===16?lados:[id===18?-lado:lado]){
        const o=movil(g,'Coleta'+d,d*(id===16?.163:.11),-.015,-.156,.064);
        bola(o,detalle,0,0,0,.046,.047,.042,12);
        tira(o,pelo,[[0,0,0,.027],[.042*d,-.018,-.049,.052],[.089*d,-.083,-.065,.075],[.083*d,-.182,-.074,.061],[.121*d,-.254,-.076,.033],[.159*d,-.257,-.069,.001]],[0,0,1],14,4);
        if(!lejos)tira(o,dosTonos?detalle:luz,[[.032*d,-.018,-.009,.001],[.082*d,-.077,.006,.017,.008],[.099*d,-.169,-.012,.014,.007],[.12*d,-.238,-.044,.001]],[0,0,1],9,3)
      }
    }
    const suelto=[0,2,4,12,16,18,22,30].includes(id);
    if(suelto)mechones(id===16?1.18:.95);
    else if(!largo)patillas([14,17,21,27].includes(id)?.046:.015);
    if([4,10,16,20].includes(id)&&!cambio){
      for(let j=-3;j<=3;j++){
        const x=j*.041,z=.185-.0025*j*j;
        tira(g,j===lado&&dosTonos?detalle:pelo,[[x*.82,.132,z-.04,.015],[x,.103,z-.012,.03,.022],[x,.081,z-.007,.025,.016],[x+.005*lado,.074-.002*abs(j),z-.018,.001]],[0,0,1],10,3)
      }
    }else if(![5,9,13,15,23,24,27,29].includes(id)||cambio){
      const d=(id%3===2?-1:1)*lado;
      const largo=[6,8,17,19].includes(id);
      reflejar(d,pelo,[[.054,.127,.143,.017],[.002,.111,.164,.028,.022],[-.064,.096,.164,.027,.021],[-.132,.074,.135,.025,.024],[-.17,.04,.104,.013],[-.175,largo?-.036:.012,.096,.001]],[.24,.4,1],12,3);
      if(!lejos)reflejar(d,dosTonos?detalle:mecha,[[.015,.109,.176,.001],[-.061,.091,.184,.008,.005],[-.129,.067,.156,.008,.005],[-.171,.035,.116,.001]],[.2,.4,1],8,3)
    }
    if(id===18)flor(lado,.216,.011,.095);
    if(id===28)lazo(lado,lado*.219,.008,.096);
    if(!lejos&&[0,6,14,20].includes(id))for(const h of [0,.014])
      hilo(g,h?detalle:crema,[[.148*lado,.043+h,.129],[.17*lado,.033+h,.121],[.187*lado,.023+h,.109]],.004,7,2)
  }
  function degradado(atras){
    // Mechas solapadas desde el nacimiento hasta la coronilla.
    patillas(atras?.026:.013)
    // La franja empieza y termina bajo el casquete. Las ondas siguen la
    // dirección del peine hasta la nuca sin dejar mechones cilíndricos.
    function ondaPeine(u,t){
      const a=(u-.5)*PI,frente=cos(a),arco=PI*(t-.5)
      const surco=sin(46*u+1.3*sin(PI*t)+t*3)
      const peso=smooth((.5-Math.abs(u-.5))/.17)*smooth(t*7)*smooth((1-t)*4)
      const h=(atras?.022:.041)*peso+.008*peso*surco
      const x=.205*sin(a)+frente*(atras?.01:.033)*lado*sin(PI*t)
      const y=.057+frente*((.222+h)*cos(arco)+.026*sin(2*PI*t))
      const z=-.018-frente*(.161+.049*sin(PI*t)+h)*sin(arco)
      return [x,y,z]
    }
    mesh(g,shell(72,36,ondaPeine,false),(x,y,z)=>tono(oscuro,pelo,.18+.82*smooth((y-.084)/.124)))
    for(let i=-2;i<=2;i++){
      const u=.5+i*.117
      const puntos=Array.from({length:12},(_,j)=>{
        const t=.16+j*.055,[x,y,z]=ondaPeine(u+.024*sin(t*PI)*lado,t)
        const radio=.012*sin(PI*j/11)
        return [x,y-.002,z,radio+.0001,radio*.46+.0001]
      })
      tira(g,tono(pelo,luz,i%2?.5:.3),puntos,[0,1,0],9,2)
    }
    if(!atras){
      reflejar(lado,pelo,[[.149,.161,.098,.005],[.091,.205,.166,.049,.039],
       [-.014,.193,.198,.061,.041],[-.095,.149,.174,.045,.03],[-.153,.101,.118,.023,.018],[-.174,.083,.092,.001]],[0,.6,1],18,5)
      reflejar(lado,tono(pelo,luz,.7),[[.135,.205,.145,.001],[.078,.234,.197,.008,.005],
       [-.006,.22,.231,.011,.006],[-.106,.155,.202,.005,.004],[-.143,.123,.164,.001]],[0,.6,1],10,4)
    }else cresta(lado,.01)
  }
  function corona(){
    centro(.013)
    for(const d of lados)for(let j=0;j<2;j++){
      const pts=[]
      for(let i=0;i<=32;i++){
        const t=i/32,a=t*2.31,onda=.012*sin(t*39+j*PI)
        pts.push([d*(.206+onda)*sin(a),.028+(.239+onda)*cos(a),.062-.168*t+.018*cos(t*39+j*PI),.021,.022])
      }
      tira(g,j?luz:pelo,pts,[0,0,1],10,2)
    }
    mechones(.8);flor(lado,.204,.056,.012)
  }
  function bajo(){
    lateral(lado)
    const bun=movil(g,'Rodete bajo',0,-.046,-.184,.032)
    bola(bun,pelo,0,0,-.044,.131,.112,.104,26)
    for(let i=-3;i<=3;i++){
      const t=i*.31
      tira(bun,i%3?pelo:luz,[[-.089,.056*sin(t),-.061,.016],
        [-.045+.06*sin(t),.096*sin(t+.56),-.124,.024,.016],
        [.065*sin(t),.097*sin(t),-.154+.053*t*t,.027,.018],
        [.082,.08*sin(t-.61),-.093,.013]],[0,0,-1],12,4)
    }
    lazo(lado,lado*.104,-.066,-.211);mechones(.94)
  }
  if(operador)peinadoTrabajo();
  else if(p.oficio==='libreria'||id===30)librera();
  else switch(id){
    case 32: degradado(false);break;
    case 33: degradado(true);break;
    case 34: corona();break;
    case 35: bajo();break;
    case 0: moño(); lateral(); if(v===4||v===7)flor(lado);else pinzas(); mechones(); break;
    case 1: if(ficha){bucles(.131,.043);patillas(.04)}else gorro('lana'); break;
    case 2: coleta(lado,true); if(cambio){lateral(-lado);pinzas(-lado)}else{centro(.018);flor(-lado)} mechones(1.13);break;
    case 3: patillas(.01); if(cambio){onda(-lado);break} cresta(-lado,.014);
      for(let j=0;j<3;j++)reflejar(lado,j===1?luz:pelo,[[.071-.053*j,.186,.097,.022],[.107-.06*j,.17,.171,.045],[.157-.068*j,.112,.154+.021*j,.034],[.202-.072*j,.097-.011*j,.13+.025*j,.001]]);break;
    case 4:
      if(cambio)centro();else recto(.085);
      for(const d of lados)rizos(g,.181*d,cambio?.116:.185,-.085,.113,.12,.106,12);
      mechones(.92);break;
    case 5: bucles(.158,.071);patillas(.03);break;
    case 6: melena(.188,.26);cortina(-lado);pinzas(lado);break;
    case 7: melena(.121,.56);if(ficha)centro();else gorro('caído');break;
    case 8: melena(.239,.92);cresta(lado,.024);
      reflejar(lado,detalle,[[.092,.179,.07,.002],[.082,.14,.206,.02],[-.011,.103,.201,.016],[-.092,.061,.177,.001]]);break;
    case 9: if(cambio)cresta();else onda();break;
    case 10: melena(.328,.19);if(cambio)recto(.067);else centro(.019);break;
    case 11: melena(.289,.61);if(cambio)lateral();else centro();break;
    case 12:
      for(const d of lados){
        trenzas(d,true);
        for(let k=0;k<3;k++)reflejar(d,k===2?luz:pelo,[[.022+k*.039,.148-.02*k,.129-.016*k,.021],[.039+k*.047,.205-.018*k,.125-.024*k,.034],[.082+.03*k,.225-.02*k,.034,.046],[.162,.117,-.11,.018]],[1,0,0],11,4)
      }
      break;
    case 13: bucles(.188,cambio?.068:.05);patillas(.003);break;
    case 14: lateral(-lado,.014);patillas(.055);pinzas(-lado);break;
    case 15: cresta();patillas(.015);break;
    case 16:
      recto(.065);
      for(const d of lados){coleta(d,true);lazo(d,d*.188,.161,.101)}
      mechones(1.32);break;
    case 17: cortina(lado);patillas(.045);break;
    case 18: coleta(-lado,true);onda(-lado);mechones();flor(lado,.202,.113,.142);break;
    case 19: cresta(-lado,.024);patillas(.018);
      for(let k=0;k<3;k++)reflejar(lado,k===1?detalle:pelo,[[-.112+k*.072,.171,.102,.036],[-.098+k*.072,.224,.16,.044],[-.077+k*.073,.272,.133,.036],[-.044+k*.078,.315-.016*k,.097,.0002]],[0,.6,1],12,3);
      break;
    case 20: melena(.167);if(cambio){lateral();flor()}else{recto(.088);pinzas()}break;
    case 21: if(cambio)lateral();else centro(.013);patillas(.044);break;
    case 22: coleta(lado,true);banda(detalle,.072,.111);mechones(.91);break;
    case 23: bucles(.163,.053);banda(detalle,.048);break;
    case 24:
      for(const d of lados)trenzas(d,false);
      banda(detalle,.057,.109);
      if(!lejos)for(let i=-6;i<=6;i++){
        const a=i*.233;
        const rombo=box(g,tejido,.23*sin(a),.115+lado*.008*sin(a),-.011+.218*cos(a),.015,.015,.006);
        rombo.rotation.order='YXZ';rombo.rotation.y=a;rombo.rotation.z=PI/4
      }
      break;
    case 25: if(ficha){bucles(.105,.054);lateral()}else gorro('andino');break;
    case 26: melena(.237,.32);if(ficha)lateral();else gorra(false);break;
    case 27: patillas(.029);if(ficha)centro();else gorra(true);break;
    case 28: melena(.184,-.9);onda(-lado);lazo(lado,lado*.178,.207,.174);break;
    case 29: rizos(g,0,.132,-.051,cambio?.242:.259,cambio?.185:.219,.207,20);break;
  }
  return ph=>{
    for(let i=0;i<sueltos.length;i++){
      const [o,m]=sueltos[i];
      o.rotation.z=m*sin(17*ph+i);o.rotation.x=m*(.61*sin(29*ph)+.43*sin(11*ph+i))
    }
  }
}
