// Los trabajadores comparten la cinemática del catálogo. Las costuras forman
// parte de las superficies que visten, incluidas las que se doblan al cargar.
import * as T from 'three';
import {form,ball,box,cord,lock,ring,mesh,shell,sin,cos,TAU,PI,mix,clamp,smooth,max,tint} from './forma.js';

const petroleo='#103b46',oro='#ffba39',tinta='#1f3649',luz='#e0f3dc',noche='#102a36';
const crema='#fff1dc',verde='#12635c',musgo='#0b524e',bronce='#edc28b';
export function esPersonal(c){
  return c.perfil?.oficio==='operador'||c.perfil?.oficio==='libreria'
}
// Se mantiene el color institucional. Cambian el corte, los refuerzos y
// la posición de las bandas, según el uso de la prenda.
const cortes=[
  {tipo:'polo',    contraste:'#18616b', pantalon:'#2f4254', manga:'corta', banda:.219},
  {tipo:'polar',   contraste:'#247078', pantalon:'#2e4553', manga:'larga', banda:.191},
  {tipo:'cargo',   contraste:'#245565', pantalon:'#374856', manga:'corta', banda:.209},
  {tipo:'parka',   contraste:'#23585a', pantalon:'#24354a', manga:'larga', banda:.202},
  {tipo:'lluvia',  contraste:'#17616b', pantalon:'#324759', manga:'larga', banda:.154},
  {tipo:'camisa',  contraste:'#277074', pantalon:'#42525a', manga:'vuelta',banda:.207},
  {tipo:'aviador', contraste:'#295463', pantalon:'#293f4a', manga:'larga', banda:.237},
  {tipo:'chaleco', contraste:'#1b6569', pantalon:'#314051', manga:'larga', banda:.191},
  {tipo:'jardinera',contraste:'#2b6567',pantalon:'#20424c', manga:'vuelta',banda:.201},
  {tipo:'pista',   contraste:'#207783', pantalon:'#253648', manga:'larga', banda:.176}
];
const librera={tipo:'delantal',contraste:verde,pantalon:'#29374a',manga:'vuelta'};
export const corte=c=>c.perfil.oficio==='libreria'||c.perfil.variante===10?librera:cortes[c.perfil.variante]||cortes[0];

// Brote bordado en el peto. La misma marca se reconoce en la gorra.
function simbolo(g,z,x,y,tam,lado,detalle,relieve){
  for(const d of [-1,1]){
    const a=x+tam*d*.197,h=y+d*tam*.077;
    const hoja=ball(g,'#f7ecd0',a,h,lado*(z(a,h)+relieve+.009),tam*.142,tam*.32,.009,detalle?18:10);
    hoja.rotation.z=-d*.76;hoja.rotation.y=x*4;
  }
  ball(g,oro,x,y-.24*tam,lado*(z(x,y-.24*tam)+relieve+.009),tam*.09,tam*.14,.008,10);
}

export function insignia(g,z,x,y,tam,lado,detalle,relieve){
  const q=new T.Shape();
  q.moveTo(23,-3);q.lineTo(59,-3);q.quadraticCurveTo(79,-3,79,-23);
  q.lineTo(79,-59);q.quadraticCurveTo(79,-79,59,-79);q.lineTo(23,-79);
  q.quadraticCurveTo(3,-79,3,-59);q.lineTo(3,-23);q.quadraticCurveTo(3,-3,23,-3);
  const centro=new T.Path();
  centro.moveTo(27,-20);centro.quadraticCurveTo(20,-20,20,-27);
  centro.lineTo(20,-55);centro.quadraticCurveTo(20,-62,27,-62);
  centro.lineTo(55,-62);centro.quadraticCurveTo(62,-62,62,-55);
  centro.lineTo(62,-27);centro.quadraticCurveTo(62,-20,55,-20);
  centro.lineTo(48,-20);centro.lineTo(48,-37);centro.lineTo(41,-33);
  centro.lineTo(34,-37);centro.lineTo(34,-20);centro.closePath();
  q.holes.push(centro);
  const trazo=new T.Shape();
  trazo.moveTo(39,-48);trazo.lineTo(62,-48);trazo.lineTo(91,-82);trazo.lineTo(68,-82);trazo.closePath();
  for(const [parte,col,offset] of [[q,'#ffffff',.006],[trazo,oro,.0095]]){
    const geo=new T.ShapeGeometry(parte,detalle?5:2),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
      const a=x+lado*(p.getX(i)-47)*tam/88,b=y+(p.getY(i)+42)*tam/88;
      p.setXYZ(i,a,b,lado*(z(a,b)+relieve+offset))
    }
    geo.computeVertexNormals();mesh(g,geo,col)
  }
}

export function uniforme(g,b,c){
  const bordar=c.perfil.apariencia.reparto?insignia:simbolo;
  const {tipo,pantalon,banda}=corte(c);
  const petroleo=c.perfil.apariencia.tela,verde=petroleo;
  const contraste=new T.Color(petroleo).lerp(new T.Color('#ffefd9'),.18);
  const musgo=new T.Color(verde).multiplyScalar(.65),tinta=c.perfil.apariencia.guantes;
  const {medio,lejano}=c.perfil,detalle=!medio&&!lejano;
  const local=tipo==='delantal',peto=local||tipo==='jardinera';
  const acolchado=tipo==='chaleco'||tipo==='parka';
  const ancho=(b?1.09:1)*(acolchado?1.047:1),fondo=(b?1.065:1)*(acolchado?1.04:1);
  const n=lejano?12:medio?22:38;
  form(g,pantalon,[[-.089,.066,.058],[-.049,.17,.115],[-.01,.201,.145],[.091,.2,.147],[.128,.159,.119]],30,2,.88);
  form(g,c.skin,[[.42,.097,.096],[.51,.079,.074],[.593,.075,.07],[.64,.068,.063]],22,2);

  // Superficie común al cuerpo, a las bandas horizontales y a la serigrafía.
  // De esta manera los bordes no flotan al cambiar de complexión.
  const perfil=[
    [.0,.176,.138],[.014,.202,.154],[.049,.212,.161],[.077,.22,.169],[.119,.221,.171],
    [.188,.211,.164],[.243,.208,.16],[.305,.212,.163],[.359,.217,.162],
    [.401,.221,.155],[.428,.223,.144],[.452,.215,.134],[.472,.195,.12],
    [.489,.16,.107],[.501,.126,.095],[.505,.073,.072]
  ];
  function radios(y){
    let i=1;while(i<perfil.length-1&&y>perfil[i][0])i++;
    const a=perfil[i-1],b=perfil[i],t=clamp((y-a[0])/(b[0]-a[0]));
    return [ancho*mix(a[1],b[1],t),fondo*mix(a[2],b[2],t)]
  }
  function z(x,y){
    const [w,r]=radios(y);return r*Math.sqrt(max(0,1-(x/w)**2))
  }
  function franja(col,desde,hasta,offset=0,angulo=PI,giro=0){
    const ys=[desde,...perfil.map(a=>a[0]).filter(y=>y>desde&&y<hasta),hasta];
    const m=Math.ceil(n*angulo/PI);
    const geo=shell(m,ys.length-1,(u,t,k,j)=>{
      const y=ys[j],a=(2*u-1)*angulo+giro,[w,r]=radios(y);
      return [(w+offset)*sin(a),y,(r+offset)*cos(a)]
    },angulo===PI);
    return mesh(g,geo,col)
  }
  function parche(col,x,y,w,h,e=.005,lado=1){
    return mesh(g,shell(lejano?3:7,h>.06?4:1,(u,t)=>{
      const a=x+lado*(u-.5)*w,b=y+(t-.5)*h;
      return [a,b,lado*(z(a,b)+e)]
    },false),col)
  }
  function punto(col,x,y,r,e=.009){
    ball(g,col,x,y,z(x,y)+e,r,r,.004,10)
  }
  function ribete(col,pts,r,e=.005,lado=1){
    cord(g,col,pts.map(([x,y])=>[x,y,lado*(z(x,y)+e)]),r,7,2)
  }
  const base=franja(local?crema:peto?contraste:petroleo,0,.505);
  tint(base,(col,x,y)=>col.multiplyScalar(.78+.22*smooth(y/.1)-.26*smooth((y-.392)/.115)));
  // Remate de punto y cuello. El escote queda por debajo del giro de la cabeza.
  const cuello=ring(g,local?'#e9c89d':noche,0,.496,0,.089,.014,28);
  cuello.rotation.x=PI/2-.2;
  if(tipo==='polo'||tipo==='camisa'||local){
    for(const s of [-1,1]){
      lock(g,local?'#ffe4b4':contraste,[
        [.141*s,.475,.018,.015],[.102*s,.489,.078,.041,.023],[.08*s,.462,.117,.041,.013],
        [.06*s,.427,.148,.021,.009],[.049*s,.416,.152,.001]
      ],[0,0,1],12,3)
    }
  }else if(tipo==='lluvia'){
    ball(g,contraste,0,.408,-.123,.187,.105,.116,23);
    const borde=ring(g,petroleo,0,.478,-.031,.13,.034,29);
    borde.rotation.x=PI/2-.26;borde.scale.x=1.12;
    if(detalle)cord(g,oro,[[-.156,.405,-.182],[-.09,.385,-.229],[0,.375,-.235],[.09,.385,-.229],[.156,.405,-.182]],.004)
  }else if(!peto){
    form(g,contraste,[[.447,.125,.132],[.467,.135,.141],[.504,.133,.124],[.518,.118,.114],[.517,.09,.089]],28,2);
    if(detalle)form(g,noche,[[.506,.133,.125],[.513,.131,.121]],28,1)
  }
  if(peto){
    // Tirantes continuos con cruce por la espalda y broches de latón.
    const tela=local?verde:petroleo;
    franja(tela,.0,.206,.008,local?1.33:PI);
    franja(tela,.195,.412,.008,.773);
    if(!local)franja(tela,.195,.412,.008,.773,PI);
    franja(tela,.105,.145,.011);
    for(const s of [-1,1]){
      const pts=[[.113*s,.39,.139],[.121*s,.45,.123],[.135*s,.489,.079],
        [.135*s,.504,0],[.135*s,.489,-.079]];
      if(local){
        for(let i=0;i<12;i++){
          const x=mix(.123,-.124,i/11)*s,y=mix(.466,.126,i/11);
          pts.push([x,y,-z(x,y)-.009-(s===1?.008:0)])
        }
      }else pts.push([.121*s,.45,-.123],[.113*s,.39,-.139]);
      lock(g,tela,pts.map(p=>[...p,.02,.008]),[0,0,1],10,2);
      punto(oro,.113*s,.398,.012,.016)
    }
    if(local){
      parche(musgo,0,.178,.242,.099,.021);
      parche(bronce,0,.224,.234,.006,.025);
      bordar(g,z,0,.337,.111,1,detalle,.012)
      if(!lejano){
        for(const [x,col] of [[-.087,'#eb7959'],[-.065,'#edc28b']]){
          ribete(col,[[x,.223],[x-.006,.262]],.007,.016);
          punto(musgo,x-.006,.262,.006,.018)
        }
        ribete(bronce,[[.046,.134],[.046,.214]],.002,.025)
      }
      return
    }
  }else{
    franja(noche,.014,tipo==='aviador'?.077:.053,.004);
    if(tipo==='polar'||tipo==='aviador'||tipo==='pista')franja(contraste,.418,.49,.004);
    if(acolchado&&detalle){
      for(const y of [.112,.265,.401])franja(noche,y,y+.006,.003);
      for(const y of [.072,.139,.276,.417])franja(contraste,y,y+.004,.003);
    }
    if(tipo==='pista'||tipo==='lluvia'){
      for(const s of [-1,1]){
        ribete(contraste,[[.143*s,.056],[.174*s,.167],[.169*s,.252],[.176*s,.336],[.156*s,.451]],.021);
        if(detalle)ribete(luz,[[.146*s,.256],[.156*s,.337],[.14*s,.449]],.004,.009)
      }
    }
  }
  // Reflectante continuo en cintura. En la jardinera pasa por encima del peto.
  const e=peto?.015:.007,doble=tipo==='lluvia'||tipo==='cargo'||tipo==='pista';
  franja(oro,banda-.019,banda+.019,e);
  if(!lejano)franja(luz,banda-.004,banda+.004,e+.0017);
  if(doble)franja(oro,banda+.032,banda+.044,e);

  // Cierre, tapeta y bolsillos. El broche y los detalles pequeños sólo se
  // dibujan cuando pueden distinguirse a la distancia de la cámara.
  if(tipo==='camisa'||tipo==='polo'){
    const bajo=tipo==='camisa'?.055:.323;
    parche(contraste,0,(bajo+.461)*.5,.029,.461-bajo,.009);
    if(!lejano)for(let y=.418;y>bajo;y-=.07)punto('#fff0c7',0,y,.007,.013)
  }else if(!peto){
    const alto=tipo==='lluvia'?.453:.477;
    const ruta=[[0,.034],[0,.085],[0,.145],[0,.225],[0,.32],[0,.4],[0,.428],[0,alto]];
    ribete(noche,ruta,.011,.009);
    if(detalle)ribete('#669297',ruta,.0026,.019);
    if(!lejano){
      punto(oro,0,.413,.009,.024);
      box(g,oro,0,.394,z(0,.394)+.021,.013,.032,.008)
    }
  }
  if(!lejano){
    for(const s of [-1,1]){
      if(tipo==='cargo'||peto||tipo==='camisa'){
        const x=.094*s;
        parche(contraste,x,.119,.121,.112,.016);
        parche(noche,x,.146,.123,.024,.018);
        parche('#39717a',x,.151,.125,.028,.021);
        if(detalle)punto(oro,x,.147,.005,.025)
      }else{
        const ruta=[[.081*s,banda-.039],[.115*s,banda-.072],[.152*s,banda-.095]];
        ribete(noche,ruta,.011);
        if(detalle)ribete(contraste,ruta,.004,.014)
      }
    }
  }
  bordar(g,z,.098,.344,.079,1,detalle,peto?.011:0);
  bordar(g,z,0,tipo==='lluvia'?.259:.334,tipo==='lluvia'?.106:.144,-1,detalle,peto?.011:0);
  const x=peto?-.074:-.095;
  parche('#fff5db',x,.336,.075,.088,e+.006);
  parche(oro,x,.368,.076,.024,e+.009);
  if(lejano)parche('#55797e',x,.33,.047,.021,e+.009);
  if(!lejano){
    parche('#55797e',x,.387,.02,.029,e+.013);
    punto(luz,x,.391,.004,e+.017);
    parche('#86c9bc',x-.014,.332,.029,.036,e+.009);
    parche(tinta,x+.017,.343,.025,.006,e+.009);
    parche('#6c979d',x+.016,.328,.021,.005,e+.009);
    if(detalle){
      punto(c.skin,x-.014,.334,.009,e+.011);
      parche(tinta,x-.014,.319,.024,.008,e+.011);
      for(let i=0;i<9;i++)parche(tinta,x-.026+i*.0065,.304,i%3===1?.004:.002,.009,e+.009)
    }
  }
}

// El borde de cada color tiene dos anillos muy próximos. Al flexionar las
// mangas y rodillas el tejido sigue continuo y se conserva la cinta nítida.
export function anillosLaborales(arm,c,row){
  const {tipo,pantalon,manga}=corte(c);
  const petroleo=c.perfil.apariencia.tela,tinta=c.perfil.apariencia.guantes;
  const contraste='#'+new T.Color(petroleo).lerp(new T.Color('#ffefd9'),.18).getHexString();
  const local=tipo==='delantal',refuerzo=tipo==='cargo'||tipo==='parka'||tipo==='jardinera';
  if(!arm){
    const tela=pantalon,rodilla=refuerzo?tinta:tela;
    row(-.09,.066,tela,.59);row(-.053,.09,tela,.78,1.18);
    row(.024,.105,tela,.77,1.26);row(.112,.105,tela,.9,1.25);
    row(.231,.098,tela,1,1.19);row(.346,.09,tela,1,1.1);
    row(.404,.086,tela);row(.406,.086,rodilla,.88);row(.44,.085,rodilla);
    row(.482,.083,rodilla,.92);row(.523,.085,rodilla);row(.572,.084,rodilla);
    row(.604,.083,rodilla);row(.607,.083,tela,.92);row(.679,.082,tela);
    if(!local){
      row(.711,.081,tela);row(.713,.082,oro);
      row(.74,.082,oro);row(.742,.082,luz);row(.757,.081,luz);
      row(.759,.081,tela)
    }
    row(.798,.078,tela);row(.843,.08,tela);row(.868,.073,tela,.86);
    row(.877,.078,local?'#476079':tinta);row(.925,.078,local?'#476079':tinta);
    row(.932,.068,tinta,.77);row(.94,.054,tinta,.7);row(.995,.051,tinta);return
  }
  const tela=local?crema:['cargo','chaleco','jardinera','aviador','pista'].includes(tipo)?contraste:petroleo;
  const banda=local?'#e7bf93':oro;
  row(-.17,.001,tela,.9);row(-.156,.039,tela);row(-.127,.066,tela);
  row(-.083,.085,tela);row(-.034,.093,tela);row(.012,.096,tela);row(.07,.095,tela);
  row(.138,.089,tela);row(.188,.086,tela);
  if(!local){
    row(.19,.086,banda);row(.235,.085,banda);
    row(.237,.085,luz);row(.252,.085,luz);row(.254,.085,tela)
  }
  row(.282,.084,tela);
  if(manga==='corta'){
    row(.302,.085,tela);row(.306,.085,contraste);
    row(.348,.085,contraste);row(.351,.069,contraste,.69);
    row(.354,.066,c.skin,.7);row(.396,.062,c.skin)
  }else{
    row(.367,.077,tela);row(.425,.081,tela);row(.463,.074,tela,.89);
    if(manga==='vuelta'){
      row(.469,.081,banda);row(.493,.082,banda);row(.496,.082,local?'#ffe4b7':contraste);
      row(.535,.08,local?'#ffe4b7':contraste);row(.54,.067,tela,.76);
      row(.544,.066,c.skin,.72)
    }
  }
  if(manga==='larga'){
    row(.503,.073,tela,.94);row(.56,.078,tela);row(.596,.075,tela);
    row(.636,.079,tela);row(.715,.077,tela);row(.795,.073,tela);row(.837,.077,tela);
    row(.856,.068,tela,.84)
  }else{
    if(manga==='corta')row(.5,.061,c.skin);
    row(.596,.066,c.skin);row(.66,.064,c.skin);row(.77,.053,c.skin);
    row(.856,.047,c.skin);
    if(local){row(.91,.044,c.skin);row(.974,.044,c.skin);return}
  }
  row(.859,.059,tinta,.79);row(.878,.061,tinta);row(.891,.06,tinta);
  row(.893,.06,oro);row(.91,.059,oro);row(.912,.059,tinta);
  row(.946,.055,tinta);row(.967,.05,tinta);row(.987,.041,tinta,.83)
}

export function calzadoLaboral(g,d,b,c){
  const {medio,lejano}=c.perfil,{tipo}=corte(c);
  const local=tipo==='delantal',cuero=local?'#9c5d46':tipo==='cargo'||tipo==='jardinera'?'#78513c':'#293b49';
  const goma=local?'#613c38':'#162733',borde=local?'#ffc999':'#49616c';
  const detalle=!medio&&!lejano,s=b?1.08:1;
  // El botín mantiene la misma superficie de apoyo y pivote que la zapatilla.
  const curvar=(x,y,z)=>[s*x*(.977+.05*sin((z+.049)*19)),y+max(0,z-.117)**2*2.81,z*s];
  for(const [col,perfil] of [
    [goma,[[-.096,.001,.001,.045],[-.096,.069,.13,.045],[-.093,.078,.146,.046],[-.073,.082,.151,.047]]],
    [borde,[[-.075,.082,.151,.047],[-.061,.084,.152,.047],[-.055,.081,.147,.047]]],
    [cuero,[[-.058,.082,.15,.047],[-.029,.081,.148,.047],[-.007,.078,.121,.022],[.018,.074,.097,.004],[.051,.072,.082,-.004],[.071,.07,.079,-.003]]],
    [goma,[[.043,.074,.085,-.004],[.064,.076,.084,-.005],[.073,.073,.081,-.006],[.078,.047,.059,0]]]
  ])form(g,col,perfil,26,2,.78,curvar);
  if(lejano)return;
  ball(g,local?'#b16e51':goma,0,-.036,.149*s,.076*s,.03,.055*s,18);
  box(g,local?bronce:oro,0,.05,-.092*s,.029,.049,.011);
  if(!detalle)return;
  for(let i=0;i<4;i++){
    const z=(.074+i*.016)*s,y=.042-i*.014;
    cord(g,local?'#ffe2b4':i===0?oro:'#8b9c9f',[[-.04*s,y-.006,z],[0,y,z+.009],[.04*s,y-.006,z]],.0045,6,3)
  }
  lock(g,local?bronce:oro,[[.072*s*d,.026,-.038,.003],[.076*s*d,.013,-.011,.01,.005],
    [.079*s*d,-.016,.037,.01,.005],[.08*s*d,-.034,.096,.001]],[d,0,0],8,3);
  for(let j=0;j<5;j++)box(g,goma,0,-.085,-.045+.039*j,.159*s,.019,.016)
}
