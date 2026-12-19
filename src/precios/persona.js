// Visitantes de Segunda Hoja. Unidades en metros, frente local +Z.
// El índice solo elige la apariencia. La decisión de compra se toma fuera del modelo.
import {group, ball, form, ring, box, cord, lock, pack, v, clamp, mix, TAU} from '../qx/forma.js'

const crema=0xffedcf, tinta=0x2b1d25, oro=0xe9aa4b
const prendas=[
  [0x287465,0x38485a,0xc16c41], [0xba503d,0x324761,0xe8af52],
  [0xe1a24a,0x44534a,0x9c512f], [0x526e8c,0x55403c,0xc78640],
  [0x97628a,0x3e4552,0xde945d], [0x88a174,0x47373e,0x654439]
]
const pieles=[0xe3a376,0x9d593b,0xf3bc8f,0xc77c50,0x75402e,0xf8c299]
const cabellos=[0x40281f,0x29232a,0x9c4728,0x2f2020,0x735346,0xa19b92]
const lados=[-1,1]

function rostro(tronco, i, piel, pelo, acento){
  const cuello=group(tronco,'Cuello',0,.57,.008)
  const cabeza=group(cuello,'Cabeza',0,-.065,0)
  form(cabeza,piel,[
    [.018,0,0,.03],[.031,.069,.081,.027],[.072,.122,.129,.012],
    [.137,.146,.147],[.209,.148,.148,-.004],[.284,.12,.119,-.006],[.335,0,0]
  ],32,3,.92)
  const ojos=group(cabeza,'Mirada',0,.142,.137)
  const cejas=[], lentes=i%5===1||i%5===4
  for(const s of lados){
    ball(cabeza,piel,s*.144,.128,-.002,.024,.036,.029)
    if(i%3===0)ball(cabeza,oro,s*.156,.096,.008,.01)
    const x=s*(i%2?.052:.057), alto=i%3===2?.019:.024
    ball(ojos,tinta,x,0,.002,.012,alto,.008)
    ball(ojos,0xfff8e8,x-.003,alto*.39,.009,.0042)
    const ceja=group(cabeza,'Ceja',x,.186,.14)
    cejas.push(ceja)
    lock(ceja,pelo,[[-.026*s,0,.007,.003],[0,.005,.002,.006],[.022*s,-.002,-.009,.001]], [0,0,1])
    if(lentes){
      ring(cabeza,tinta,x,.14,.161,.043,.0038)
      cord(cabeza,tinta,[[s*.095,.141,.16],[s*.14,.145,.099],[s*.151,.142,-.004]],.003)
    }
    const rubor=ball(cabeza,piel===pieles[4]?0x874035:piel===pieles[1]?0xac5743:0xe28465,s*.079,.102,.119,.023,.01,.004)
    rubor.rotation.set(.1,s*.54,0)
  }
  if(lentes)cord(cabeza,tinta,[[-.014,.142,.161],[0,.148,.162],[.014,.142,.161]],.0035)
  ball(cabeza,piel,0,.118,.149,.011,.012,.011)
  const boca=group(cabeza,'Sonrisa',0,.08,.144)
  cord(boca,tinta,[[-.023,.006,-.001],[-.013,0,.0005],[0,-.002,.001],[.013,0,.0005],[.023,.006,-.001]],.0035)
  // Peinados con contorno propio, independientes del color de ropa.
  const estilo=i%6
  ball(cabeza,pelo,0,.193,-.049,.164,.172,.139,24)
  if(estilo===1||estilo===4){
    ball(cabeza,pelo,0,.101,-.104,.167,.18,.104,20)
    for(const s of lados)ball(cabeza,pelo,s*.147,.113,-.011,.029,.156,.086,16).rotation.z=s*.05
  }
  for(const s of lados){
    ball(cabeza,pelo,s*.135,.214,.026,.029,.086,.056,18)
    if(estilo!==3)ball(cabeza,pelo,s*.066,.276,.052,.098,.082,.093,20).rotation.z=-s*.29
  }
  if(estilo===3){
    form(cabeza,acento,[[.203,.152,.154,-.006],[.229,.174,.177,-.008],[.3,.166,.183,-.017],[.368,.103,.107,-.029],[.398,0,0,-.04]],28)
    form(cabeza,crema,[[.206,.166,.168,-.008],[.213,.181,.182,-.008],[.247,.18,.183,-.008],[.252,.163,.171,-.008]],28)
    ball(cabeza,crema,0,.398,-.044,.041)
  }else if(estilo===2){
    for(let j=0;j<11;j++){
      const a=j*TAU/11
      ball(cabeza,pelo,Math.sin(a)*.128,.249+.012*Math.cos(a*3),Math.cos(a)*.128-.015,.056,.072,.056,14)
    }
  }else{
    lock(cabeza,pelo,[[-.14,.173,.054,.008],[-.119,.233,.092,.034],[-.056,.269,.118,.051],[.051,.3,.087,.045],[.093,.31,.028,.014]], [0,0,1],16,4)
    if(estilo===0||estilo===4){
      ball(cabeza,acento,0,.281,-.143,.075,.041,.046)
      ball(cabeza,pelo,0,.322,-.154,.099,.096,.092,20)
    }
  }
  return {cabeza:cuello,ojos,cejas,boca}
}

function vestir(tronco,i,piel,camisa,pantalon,acento){
  ball(tronco,pantalon,0,.015,0,.17,.112,.126)
  form(tronco,piel,[[.42,.068],[.52,.069],[.58,.068],[.61,.035],[.62,.001]],16)
  form(tronco,camisa,[
    [-.014,.152,.108],[0,.185,.144],[.055,.189,.145],[.202,.169,.133],
    [.364,.199,.146],[.424,.187,.118],[.46,.119,.092],[.478,.063,.068]
  ],24,3,.89)
  form(tronco,crema,[[.455,.119,.096],[.467,.112,.092],[.479,.084,.081],[.481,.069,.072]],24)
  if(i%3===1){
    for(let j=0;j<3;j++)form(tronco,j===1?acento:crema,[[.239+j*.032,.182+j*.006,.141+j*.003],[.258+j*.032,.186+j*.006,.143+j*.003]],24,2,.89)
  }else{
    cord(tronco,acento,[[0,.005,.146],[0,.2,.136],[0,.362,.15],[0,.42,.124],[0,.461,.097]],.006)
    for(let y of [.068,.166,.262,.357])ball(tronco,oro,0,y,y>.35?.154:y<.1?.15:.143,.009)
    box(tronco,acento,-.084,.307,.133,.074,.065,.01,.005).rotation.y=-.32
    box(tronco,crema,-.084,.335,.139,.076,.011,.009,.003).rotation.y=-.32
  }
}

// Cada segmento se dibuja desde su articulación superior hacia -Y.
const abajo=v(0,-1,0)
function cadena(raiz,nombre,largo,polo){
  const superior=group(raiz,nombre), inferior=group(raiz,nombre+' distal'), extremo=group(raiz,nombre+' extremo')
  const eje=v(),normal=v(),centro=v(),dir=v()
  function segmento(nodo,a,b){
    nodo.position.copy(a)
    dir.subVectors(b,a)
    nodo.scale.y=dir.length()/largo
    nodo.quaternion.setFromUnitVectors(abajo,dir.normalize())
  }
  // El polo orienta la rodilla hacia delante y el codo hacia atrás y afuera.
  function resolver(inicio){
    const fin=extremo.position
    eje.subVectors(fin,inicio)
    const mitad=eje.length()*.5
    eje.normalize()
    normal.copy(polo).addScaledVector(eje,-eje.dot(polo)).normalize()
    centro.lerpVectors(inicio,fin,.5).addScaledVector(normal,Math.sqrt(Math.max(0,largo*largo-mitad*mitad)))
    segmento(superior,inicio,centro)
    segmento(inferior,centro,fin)
  }
  return {superior,inferior,extremo,resolver}
}

function costado(raiz,s,l,piel,camisa,pantalon,acento){
  const pierna=cadena(raiz,'Pierna',l,v(0,0,1))
  form(pierna.superior,pantalon,[[-l-.043,.036],[-l,.078],[-.18,.089],[-.025,.092],[.061,.064]],16)
  form(pierna.inferior,pantalon,[[-l,.058],[-l+.026,.064],[-.18,.07],[0,.078],[.034,.05]],16)
  form(pierna.inferior,crema,[[-l-.025,.051],[-l,.063],[-l+.022,.066]],16)
  const pie=pierna.extremo
  box(pie,crema,0,-.066,.043,.142,.032,.251,.016)
  box(pie,acento,0,-.025,.04,.139,.081,.242,.04)
  for(let j=0;j<3;j++)box(pie,crema,0,.016,.06+j*.021,.067,.006,.008,.003)

  const brazo=cadena(raiz,'Brazo',.283,v(s*.48,-.55,-1))
  form(brazo.superior,camisa,[[-.315,.028],[-.283,.061],[-.132,.074],[0,.076],[.054,.047],[.067,0]],16)
  form(brazo.inferior,camisa,[[-.264,.043],[-.22,.052],[-.108,.061],[0,.062],[.041,.033]],16)
  form(brazo.inferior,acento,[[-.272,.041],[-.265,.049],[-.226,.053],[-.222,.044]],16)
  const mano=brazo.extremo
  ball(mano,piel,0,0,0,.039,.041,.041)
  ball(mano,piel,0,0,.029,.031,.053,.066)
  for(let j=0;j<4;j++){
    const y=.035-j*.023
    lock(mano,piel,[[0,y,.057,.015],[-s*.008,y,.099,.013],[-s*.027,y+.002,.137-.008*Math.abs(1-j),.011],[-s*.032,y,.144-.008*Math.abs(1-j),.001]], [0,1,0],8,2)
  }
  lock(mano,piel,[[0,.022,.008,.019],[-s*.013,.052,.038,.018],[-s*.024,.065,.064,.013],[-s*.025,.064,.071,.001]])
  return {s,pierna,brazo,cadera:v(),hombro:v()}
}

export function crearPersona(indice=0){
  const i=Math.abs(Math.trunc(indice))||0
  const [camisa,pantalon,acento]=prendas[(i*5+Math.floor(i/6))%6]
  const piel=pieles[(i+Math.floor(i/4))%6], pelo=cabellos[(i+Math.floor(i/5))%6]
  const raiz=group(null,'Visitante'), tronco=group(raiz,'Torso')
  const manos=group(raiz,'Apoyo del macetero')
  const l=.348+.018*Math.sin(i*2.7)
  vestir(tronco,i,piel,camisa,pantalon,acento)
  const {cabeza,ojos,cejas,boca}=rostro(tronco,i,piel,pelo,acento)
  const miembros=lados.map(s=>costado(raiz,s,l,piel,camisa,pantalon,acento))
  pack(raiz)
  raiz.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true})
  let anterior=0,fase=0,duda=0,caro=0,gusto=0
  function animar({tiempo=0,velocidad=0,inclinacion=0,emocion='neutral',cargando=false}={}){
    const dt=clamp(tiempo-anterior,0,.15), paso=clamp(velocidad/1.24)
    anterior=tiempo
    fase+=dt*5.5
    const suavizar=1-Math.exp(-dt*10)
    duda=mix(duda,+(emocion==='duda'),suavizar)
    caro=mix(caro,+(emocion==='caro'),suavizar)
    gusto=mix(gusto,+(emocion==='gusto'),suavizar)
    const aire=Math.sin(tiempo*2.25+i), osc=Math.sin(fase)*paso
    const y=.074+2*l-.033*osc*osc
    const mirar=clamp(inclinacion,0,.8), flex=mirar*(cargando?.04:.17)
    tronco.position.set(0,y+.003*aire,0)
    tronco.rotation.set(flex,.066*osc,-.024*osc)
    cabeza.rotation.set(mirar-flex+.021*aire+.065*gusto*Math.sin(tiempo*6),caro*.113*Math.sin(tiempo*7),.116*duda-.035*caro)
    ojos.scale.y=(1-.97*Math.max(0,1-Math.abs(((tiempo+i*1.17)%3.9)-1.8)/.103))*(1-.22*duda+.18*caro)
    for(let j=0;j<2;j++){
      cejas[j].position.y=.186+.014*caro+(j?.012:-.002)*duda
      cejas[j].rotation.z=lados[j]*(-.36*caro+.14*gusto-.08)+.18*duda
    }
    boca.scale.set(.77+.45*gusto-.14*caro,.57+gusto-1.46*caro-.7*duda,1)
    boca.rotation.z=.22*duda
    manos.position.set(.01*osc,y+.165,.34)
    for(const {s,pierna,brazo,cadera,hombro} of miembros){
      cadera.set(s*.086,y,0)
      pierna.extremo.position.set(s*.092,.082+.078*paso*Math.max(0,s*Math.cos(fase)),.213*s*osc)
      pierna.extremo.rotation.y=s*.082
      pierna.resolver(cadera)
      hombro.set(s*.186,.387,0).applyQuaternion(tronco.quaternion).add(tronco.position)
      const mano=brazo.extremo
      if(cargando){
        mano.position.copy(manos.position)
        mano.position.x+=s*.131
        mano.position.y+=.073
        mano.position.z-=.069
        mano.rotation.set(0,0,0)
      }else{
        const gesto=s===-1?duda*(1-paso):0
        mano.position.set(s*(.237+.06*caro-.18*gesto),y-.158+.054*osc*osc+.554*gesto+.12*caro,.065-.176*s*osc+.142*gesto+.165*caro)
        mano.rotation.set(1.31+.29*s*osc-2.55*gesto-.96*caro,.36*gesto,-s*.22*caro)
      }
      brazo.resolver(hombro)
    }
  }
  animar()
  function destruir(){
    // La maceta pertenece al inventario y el material a forma.js.
    manos.clear()
    raiz.removeFromParent()
    raiz.traverse(m=>{if(m.isMesh)m.geometry.dispose()})
  }
  return {raiz,animar,destruir,manos}
}
