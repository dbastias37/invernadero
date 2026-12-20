// Cada columna es un conjunto completo. La manga y la silueta dependen del
// corte superior. El bajo y el calzado se ajustan a la misma articulación.
const guardarropa={
  Casual:    ['capucha camisa polera peto chaqueta chaleco jardinera suéter buzo polo','JSLTJAPJCL','VVLTRMVLTV'],
  Cotelé:    ['chaqueta chaleco camisa parka polera peto jardinera suéter capucha polo','JTLPSCPJAL','VMVBRBMVTV'],
  Verano:    ['camisa musculosa polera jardinera polo peto ancha deportiva buzo chaleco','SCISLSCIAL','SVRSVSLRTV'],
  Chill:     ['suéter capucha ancha chaleco peto polera buzo jardinera polo camisa','APLJCTALPS','LVLMVVRLMS'],
  Grunge:    ['camisa ancha peto capucha chaqueta polera chaleco jardinera motera suéter','JLCATJSPTL','BVVBHVBMBV'],
  Rock:      ['motera polera peto camisa chaqueta ancha sastre musculosa suéter capucha','TTJSLCTIRT','BHVBHVMBHB'],
  Metal:     ['peto motera ancha musculosa polera chaqueta capucha camisa buzo sastre','PTCITPALJT','BBHVBBHVBH'],
  Urbano:    ['capucha ancha buzo peto chaqueta polera deportiva camisa parka jardinera','LACPSLJCPA','HRVHVRHVBR'],
  Técnico:   ['parka peto buzo chaqueta polo deportiva capucha camisa ancha polera','PACPSIATCL','BRRBLRHMRV'],
  Gótico:    ['sastre chaleco motera suéter camisa peto polera chaqueta ancha capucha','TRJRTLTART','BMBHMBMBHV'],
  Escenario: ['chaqueta sastre musculosa motera deportiva polera camisa chaleco buzo peto','RLTJISTRAP','HMBHVRMHVB'],
  Lector:    ['chaleco suéter sastre camisa jardinera polo peto capucha chaqueta polera','JTRLPJSPAL','MMMVMMMLVV'],
  Deportivo: ['deportiva buzo musculosa polera polo capucha parka peto ancha chaqueta','IASCITPASJ','RRVRHRBRVH'],
  Andino:    ['suéter chaleco parka peto polo jardinera buzo camisa capucha chaqueta','JLPTSJAPAR','BMBBVBRVHB'],
  Skater:    ['ancha polera capucha camisa jardinera deportiva peto chaqueta buzo musculosa','LCASPLCJAI','VHVVHRVVHR'],
  Retro:     ['polo chaqueta chaleco buzo suéter camisa polera jardinera ancha sastre','RJLATRSPCT','VMMRVLVHVM']
};
const mangas={
  musculosa:0,deportiva:.16,polera:.26,ancha:.43,polo:.31,jardinera:.24,
  camisa:.63,capucha:.92,chaleco:.86,suéter:.96,parka:.98,chaqueta:.9,
  peto:.36,motera:.94,buzo:.91,sastre:.82
};
export function patron(c){
  const {estilo,variante:i,hombre,base}=c.perfil;
  const [superior,bajos,calzado]=guardarropa[estilo];
  // Cada pareja comparte una estética, con combinaciones y siluetas propias.
  const orden=hombre&&base>1?[1,3,0,2,6,4,8,9,5,7][i]:i;
  const prenda=superior.split(' ')[orden],pierna=bajos[i],pie=calzado[i];
  const oscura=['Metal','Gótico','Rock'].includes(estilo),metal=oscura?'#bbc2d2':'#f6c778';
  const forro=oscura?['#373442','#554252','#a9a0a1'][i%3]:['#fff1d2','#f6d394','#ffefd9'][i%3];
  return {prenda,pierna,pie,estilo,i,hombre,oscura,metal,forro,
    largo:mangas[prenda],ancho:1+((base*13+i*3)%7-3)*.009,
    adorno:(base+i)%3,detalle:!(c.perfil.lejano||c.perfil.medio)};
}

// J vaquero remangado, T pitillo, L ancho, A jogger, P cargo, R acampanado.
// S short, C bermuda, I short de deporte. Las transiciones de color se
// duplican a ambos lados de la costura para separar la tela de la piel.
export function anillos(arm,d,c,row){
  const {prenda,pierna,pie,largo,estilo,oscura,ancho,i,adorno,forro}=patron(c);
  const {coat,rib,pants,jeans,skin,perfil:{acento}}=c;
  const blanco=oscura?'#3d384b':'#fff4db',raya=oscura?'#c5bccd':acento;
  if(arm){
    const arremangada=['camisa','chaqueta','sastre'].includes(prenda);
    const globo=['capucha','ancha','parka','suéter'].includes(prenda);
    const tela=prenda==='jardinera'||prenda==='peto'?forro:
      (prenda==='chaqueta'&&['Retro','Urbano','Escenario','Skater'].includes(estilo))?blanco:coat;
    const f=ancho*(globo?1.08:arremangada?1:.95);
    const puño=arremangada?c.seam:rib;
    if(largo===0){
      row(-.146,.012,skin,.8);row(-.117,.05,skin,.92);row(-.045,.072,skin);
      row(.04,.073,skin);row(.105,.07,skin)
    }else{
      row(-.17,.002,tela,.82);row(-.147,.058*f,tela);
      row(-.08,.084*f,tela);row(.023,.094*f,tela);
      const fin=largo>.7?largo-.078:largo-.043;
      for(const [t,w] of [[.109,.093],[.19,.089],[.273,.084],[.39,.078],[.465,.072],[.498,.073],[.55,.079],[.617,.077],[.699,.076],[.787,.071],[.85,.069]]){
        if(t<fin-.014)row(t,w*f,tela,t===.465?.88:1)
      }
      const w=(fin<.4?.091:fin<.6?.084:globo?.078:.07)*f;
      const h=arremangada?w+.003:largo>.7?.058:w+.002;
      row(fin,w,tela,.85);row(fin+.002,h,puño);
      if(['buzo','suéter','capucha','polo','deportiva','chaqueta'].includes(prenda)){
        const a=fin+(largo-fin)*.38;
        row(a,h,puño);row(a+.002,h+.001,raya);row(a+.014,h+.001,raya);row(a+.016,h,puño)
      }
      row(largo,h*.98,puño);row(largo+.002,(largo<.4?.067:largo>.75?.046:.057),puño,.68)
    }
    if(largo>.8){
      row(largo+.004,.045,skin,.68);row(.991,.043,skin);return
    }
    if(largo)row(largo+.004,largo<.4?.065:.056,skin,.69);
    for(const [t,w] of [[.175,.066],[.278,.065],[.38,.06],[.451,.055],[.488,.054],[.54,.057],[.62,.06],[.706,.057],[.8,.051]]){
      if(t>largo+.012)row(t,w,skin)
    }
    if(adorno!==2||oscura){
      const a=d===1?.876:.821,l=d===1?.042:.073;
      row(a,.049,skin);row(a+.002,.054,rib);row(a+.01,.055,rib);
      row(a+.012,.055,raya);row(a+l-.01,.055,raya);row(a+l-.008,.055,rib);
      row(a+l,.054,rib);row(a+l+.002,.045,skin,.75)
    }
    row(.954,.044,skin);row(.995,.043,skin);
    return
  }
  const short='SCI'.includes(pierna),ancha='LPR'.includes(pierna);
  const botin='BH'.includes(pie),fit=pierna==='T';
  const altura=short?({S:.315,C:.464,I:.226})[pierna]:
    botin?.837:pierna==='R'?.962:pierna==='L'?.941:.897;
  const end=altura+(short?(i%3-1)*.016:0);
  const medio=fit?.073:ancha?.09:.082;
  const dobladillo=pierna==='R'?.1:ancha?.093:fit?.063:pierna==='A'?.062:.08;
  row(-.091,.066,pants,.57);row(-.052,.09,pants,.78,1.18);
  row(.024,.104,pants,.78,1.28);row(.109,.105,pants,.92,1.23);
  if(short){
    row(end-.043,.102,pants,1,1.12);
    row(end-.042,.103,pierna==='I'?acento:jeans,1,1.12);
    row(end,.104,pierna==='I'?acento:jeans,1,1.13);row(end+.001,.08,jeans,.69);
    row(end+.003,.078,skin,.67);
    if(end<.33)row(.346,.075,skin);
    if(end<.4)row(.423,.068,skin);
    row(.492,.065,skin);row(.54,.064,skin);row(.62,.07,skin);
    const calceta=pie==='S'?1:pierna==='C'?.712:pierna==='I'?.766:.866;
    if(calceta>.76)row(.739,.061,skin);
    if(calceta>.86)row(.822,.053,skin);
    if(calceta<1){
      const w=calceta>.86?.055:.063;
      row(calceta,.95*w,skin);row(calceta+.003,w,blanco);
      row(calceta+.015,w,blanco);row(calceta+.017,w,acento);
      row(calceta+.037,w,acento);row(calceta+.039,w,blanco);
      row(.937,.052,blanco)
    }
    row(1,.049,calceta<1?blanco:skin);
    return
  }
  row(.214,fit?.091:.098,pants,1,1.17);row(.328,medio+.006,pants,1,1.12);
  row(.409,medio);row(.471,medio-.001,pants,.93);row(.504,medio,pants,.95);
  row(.556,medio+.002);row(.661,medio);
  row(.742,(medio+dobladillo)*.51);
  row(end-.048,dobladillo*(pierna==='A'?1.22:.995),pants,.94);
  const banda=fit?pants:jeans;
  row(end-.046,dobladillo,banda);row(end-.04,dobladillo+.002,banda);
  row(end-.005,dobladillo+.001,banda);row(end,dobladillo,banda,.82);
  row(end+.001,.055,banda,.7);row(end+.003,.052,blanco,.72);
  row(.997,.051,blanco)
}

// Las presillas, bandas y bolsillos cosidos en las perneras comparten los
// vértices de cada anillo con la malla articulada. No hay piezas flotantes.
export function remates(arm,d,c,rows,n){
  const {estilo,prenda,pierna,largo}=patron(c);
  const lateral=['Deportivo','Retro','Técnico','Escenario'].includes(estilo);
  const cuadros=estilo==='Grunge'&&['camisa','chaqueta','chaleco','suéter'].includes(prenda);
  return (k,j)=>{
    const r=rows[j],dif=Math.abs(k-Math.round(n*(d===1?.25:.75)));
    if(lateral&&n>=10&&dif<=1&&(arm?r.t<largo-.065&&!['peto','jardinera'].includes(prenda):r.col===c.pants)){
      return [1.022,dif===0?c.perfil.acento:r.col]
    }
    if(arm&&cuadros&&r.t<largo-.049&&((j%4<2)!==(Math.round(k*20/n)%5<3)))return [1,c.rib];
    if(!arm&&pierna==='P'&&r.t>=.214&&r.t<=.409&&dif<=Math.ceil(n/10)){
      const borde=r.t===.214||r.t===.409||dif===Math.ceil(n/10);
      return [borde?1.036:1.21,borde?c.pants:c.jeans]
    }
    return [1,r.col]
  }
}
