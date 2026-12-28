import {expresion,zancada,anclajes} from './locomocion.js'
import {modelo,V} from './modelo.js'
const {sin,cos,PI,max,min,abs}=Math,tau=PI*2
export const clamp=(x,a=0,b=1)=>min(b,max(a,x))
export const mezclar=(a,b,t)=>a+(b-a)*t
const curva=t=>t*t*(3-2*t)
const onda=t=>.5-.5*cos(tau*t)
const ciclo=t=>t-Math.floor(t)
const pulso=(t,centro,ancho)=>curva(clamp(1-abs(t-centro)/ancho))
// Cada gesto modula canales de pose. Se interpolan los objetivos de las patas
// antes de resolver las articulaciones, conservando el contacto al cambiar de estado.
export const acciones={
 olerAire:['Olfatear sentada',{olfato:1,sit:1,alerta:.22}],
 vistazo:['Mirar sin levantarse',{lie:1,sopor:1,ovillo:.19,dormir:.06}],
 mimo:['Caricia en el mesón',{lie:1,sopor:1,caricia:.81,ovillo:.26,dormir:.14}],
 quieta:['De pie',{}],atenta:['Atenta',{alerta:1}],sentada:['Sentada',{sit:1}],
 mirar:['Seguir con la mirada',{sit:1,buscar:1}],escuchar:['Orientar las orejas',{oir:1,alerta:.43}],
 oliendo:['Olfatear el aire',{olfato:1,alerta:.59}],rastro:['Seguir un olor',{bajar:.89,olfato:1,vel:.24}],
 paso:['Andar tranquila',{vel:.55}],prisa:['Paso rápido',{vel:1.04}],trote:['Trotar',{vel:1.58}],
 sigilo:['Avanzar agachada',{vel:.36,bajo:.6}],saludar:['Acercarse con la cola alta',{vel:.69,saludo:1}],
 volver:['Volver a su rincón',{vel:.82,volver:1}],frotar:['Frotar la mejilla',{frotar:1,saludo:.9}],
 caricia:['Recibir caricias',{caricia:1,sit:1}],amasar:['Amasar con las patas',{amasar:1,bajo:.43}],
 lenta:['Parpadeo lento',{sit:1,lenta:1}],siesta:['Dormir enroscada',{lie:1,dormir:1,ovillo:1}],
 echada:['Echada en alerta',{lie:1,alerta:.55}],pan:['Recoger las patas',{lie:.85,pan:1}],
 descansar:['Apoyar el mentón',{lie:1,dormir:.85}],bostezo:['Bostezar',{sit:1,bostezo:1}],
 despertar:['Despertar',{lie:.8,despertar:1}],estirar:['Estirar el pecho',{estirar:1}],
 arquear:['Arquear el lomo',{arco:1}],sacudir:['Sacudirse',{sacudir:1}],
 pata:['Lamer la pata',{sit:1,lavar:1}],cara:['Pasar la pata por la cara',{sit:1,cara:1}],
 pecho:['Asearse el pecho',{sit:1,pecho:1}],costado:['Lamer el costado',{sit:.75,costado:1}],
 bigotes:['Relamerse',{labios:1}],pedir:['Pedir comida',{sit:1,pedir:1}],maullar:['Maullar',{voz:1,alerta:.7}],
 olerPlato:['Oler el plato',{bajar:1,olfato:1}],comer:['Comer croquetas',{bajar:1,comer:1}],
 beber:['Beber agua',{bajar:1,beber:1}],tragar:['Tragar y levantar la cabeza',{tragar:1}],
 preparar:['Preparar el salto',{bajo:1}],subir:['Subir al mueble',{vuelo:1}],
 cruzar:['Saltar entre muebles',{vuelo:1}],bajar:['Bajar al suelo',{vuelo:1}],
 recibir:['Amortiguar la caída',{impacto:1}],vigilar:['Vigilar desde arriba',{sit:1,vigilar:1}],
 punta:['Mover la punta de la cola',{sit:1,punta:1}],jugar:['Dar un zarpazo suave',{bajo:.37,juego:1}],
 carrera:['Carrera',{vel:2.55,carrera:1}],acecho:['Al acecho',{bajo:.74,acecho:1}],
 toque:['Toque de pelota',{bajo:.36,toque:1}],saludo:['Saludo con la cola',{saludo:1,alerta:.28}],
 curiosa:['Inclinar la cabeza',{inclinada:1,alerta:.4}]
}
const canales=[...new Set(Object.values(acciones).flatMap(a=>Object.keys(a[1])))]
const base=V(0,28.5,19)
export const pies=[]
for(let j=0;j<4;j++){
 const s=j%2?1:-1
 pies.push(j<2?[V(4.55*s,20,11),V(4.93*s,12,8.9),V(4.7*s,3,12),V(4.7*s,1.55,13.1)]:
  [V(4.54*s,20,-12),V(5.26*s,11.5,-8.9),V(5.1*s,6.2,-14.2),V(5*s,1.55,-10.6)])
}
// Intersección de las dos longitudes óseas en el plano sagital. La rodilla
// apunta hacia delante y el codo hacia atrás, incluso al inclinar el tronco.
function flexionar(raiz,art,tob,frente,peso){
 const dz=tob.z-raiz.z,dy=tob.y-raiz.y,d=max(.01,Math.hypot(dz,dy))
 const a=frente?8.45:9.05,b=frente?9.37:7.79
 const tramo=clamp((d*d+a*a-b*b)/(2*d),0,a)
 const altura=Math.sqrt(max(0,a*a-tramo*tramo))*(frente?-1:1)
 art.z=mezclar(art.z,raiz.z+(dz*tramo-dy*altura)/d,peso)
 art.y=mezclar(art.y,raiz.y+(dy*tramo+dz*altura)/d,peso)
}
export function animadora(){
 const suelo=anclajes(),actitud=expresion(),rig=modelo(),{gato,giro,tramo,rostro}=rig
 let t=0,fase=0,antes='',dur=0,mirar=0,alto=0,porte=0
 const a=Object.fromEntries(canales.map(k=>[k,0]))
 function paso(dt,id='quieta',ctx={}){
  if(id!==antes){antes=id;dur=0}
  t+=dt;dur+=dt
  const destino=acciones[id][1]
  const ritmo=ctx.salto?21:id==='siesta'?3.3:id==='vistazo'?5.1:6.6
  const k=ctx.inmediato?1:1-Math.exp(-dt*ritmo)
  for(const c of canales)a[c]=mezclar(a[c],destino[c]||0,k)
  const mente=actitud.sentir(dt,ctx)
  const pivot=clamp(abs(ctx.giro||0)/3.3)*(1-clamp(a.sit+a.lie+a.vuelo+a.toque+a.acecho))
  const v=clamp(ctx.vel??a.vel,0,2.7)
  const marcha=zancada(fase,dt,v,ctx.giro||0,pivot)
  fase=marcha.fase
  porte=mezclar(porte,marcha.paso,ctx.inmediato?1:1-Math.exp(-dt*9))
  const walk=porte
  const {balance:vaiven,vertical:bob,galope,reune}=marcha
  const {lie,sit,dormir,ovillo,estirar,arco,bajar,caricia,frotar,amasar,juego}=a
  const bajada=ctx.descenso,subida=ctx.ascenso,poseSalto=bajada||subida,peso=poseSalto?.peso||0
  const salto=ctx.salto,air=salto?.aire??a.vuelo,progreso=salto?.fase??ciclo(dur/1.4)
  const impulso=air*sin(tau*progreso),recoger=air*sin(PI*progreso)**2
  const prep=salto?.carga??a.bajo,impacto=salto?.golpe??a.impacto*onda(dur*.9)
  const rec=salto?.recepcion??-1
  const retraso=.061+.036*clamp(salto?.altura??0)
  const zaga=rec>=0?sin(PI*clamp((rec-retraso)/.21)):impacto
  const retener=salto?curva(clamp((progreso-.74)/.26))*(1-curva(clamp(rec/retraso))):0
  const flex=prep+impacto*.74,flexionTrasera=prep+zaga*.68
  const res=.21*mezclar(sin(t*2.16),sin(t*1.56),dormir),aseo=a.lavar+a.cara,lamer=a.lavar+a.pecho+a.costado
  // Barridos separados por recuperación de cuello. El carpo espera bajo
  // el hocico al retirar la lengua, después sube para limpiar la mejilla.
  const f=ciclo(1.36*t+.072*sin(3*t)),tanda=1-pulso(ciclo(t/3.6),.84,.161)
  const lick=curva(clamp((f-.04)/.22))*(1-curva(clamp((f-.55)/.26)))*tanda
  const barrido=onda(f+.129)*tanda,lavarCara=onda(t*.76)
  const shake=a.sacudir*pulso(ciclo(dur/2.25),.43,.38)
  const yawning=a.bostezo*pulso(ciclo(dur/3.55),.46,.38)
  const nina=sin(t*3.28)*caricia,apego=sin(t*3.01)*frotar
  const caza=a.acecho*sin(t*16)*(.48+.52*onda(t*1.15))
  const pelvis=V(-.66*vaiven+1.15*apego+caza,20.3-12.55*sit-12.08*lie-8.55*flexionTrasera+1.7*estirar+arco-2.7*impulso-.42*bob+1.2*galope*sin(tau*fase),-12+4.76*sit+4*lie+2.1*flex+2.16*reune)
  const pecho=V(.48*vaiven+1.18*aseo+2*apego+shake*sin(32*t)+a.toque,20+1.42*sit-10.91*lie-11*estirar-5.45*bajar-7.6*flex+2.8*impulso+res+.52*bob+.82*amasar*sin(t*5.9),11-3.76*sit-1.78*flex+1.7*estirar-1.34*lie-1.88*reune+.38*walk)
  const puerta=ctx.puerta
  if(puerta){
   pelvis.set(0,puerta.cy,puerta.ca)
   pecho.set(-.55*puerta.alza,puerta.py+res*(1-puerta.alza),puerta.pe)
  }
  if(poseSalto){
   pelvis.lerp(V(0,poseSalto.cy,poseSalto.ca),peso)
   pecho.lerp(V(0,poseSalto.py,poseSalto.pe),peso)
  }
  const pitch=-Math.atan2(pecho.y-pelvis.y,pecho.z-pelvis.z)
  for(let i=0;i<4;i++){
   const h=i/3,p=pelvis.clone().lerp(pecho,h)
   p.y+=sin(h*PI)*(arco*5+sit*2.5+2.05*(bajada?.asoma||0)+1.67*(subida?.carga||0)+1.52*(subida?.plegar||0)+recoger*1.5+.46+res+2.16*reune)
   p.x+=sin(h*PI)*(shake*sin(30*t-2*h)*1.2-ovillo*4-.45*vaiven)
   giro(i,V(0,20,-12+i*8),p,pitch*mezclar(i===0?.46:.86,i===3?.76:.97,puerta?.alza||peso)-(arco*.38+.19*reune)*cos(PI*h),(.101*h-.047)*vaiven+ovillo*.42*(h-.5),.04*vaiven)
  }
  const social=clamp(1-lamer-a.cara-bajar-dormir-estirar-air)
  const yaw=ctx.yaw??0
  mirar=mezclar(mirar,clamp(yaw,-1.12,1.12)*social,1-Math.exp(-9*dt))
  alto=mezclar(alto,clamp(ctx.alto??0,-.36,.77)*social,1-Math.exp(-6*dt))
  const giroH=mirar*(1-.8*clamp(a.buscar+a.vigilar+a.costado+aseo))+.056*sin(t*1.9)*(1-bajar)*(.98-.85*dormir)+a.buscar*.92*sin(t*1.24)+a.vigilar*.8*sin(t*.78)-.37*aseo-2.29*a.costado+.45*apego+shake*.59*sin(33*t)-.86*ovillo-.34*a.volver*sin(3*t)
  const inclinacion=alto+.19*a.alerta+.28*caricia+.16*nina+.56*a.pedir+.51*yawning+.07*a.olfato*sin(13*t)-.67*bajar-.089*dormir-.33*a.cara-.31*estirar-.41*arco+.28*impulso+.24*a.tragar*sin(4*t)
  const inclina=clamp(inclinacion-.102*walk-.177*a.acecho-(.41+.2*barrido)*a.lavar-1.26*a.pecho -1.305*a.costado-.123*barrido*(a.pecho+a.costado),-1.43,.85)
  const roll=.22*a.inclinada+.18*aseo-.24*apego+.13*nina+shake*.44*cos(33*t)+.035*sin(t*2.21)-ovillo*.16-.17*a.costado
  const cabeza=V(pecho.x+sin(giroH)*3.69-ovillo*2.52-7.46*a.costado-.27*vaiven,
   pecho.y+8.5+sit*2.3-4.52*walk-.51*bob+.24*walk*cos(2*tau*(fase-.123))+inclina*1.81-7.91*dormir-4.98*bajar-3.25*estirar-1.73*lamer-1.15*barrido*lamer-.91*ovillo-.61*a.beber-res*a.beber-.87*a.comer+.4*a.comer*sin(t*17)+.16*a.beber*cos(t*25.13)+.5*a.despertar*sin(t*3)-2.3*a.costado,
   pecho.z+8-3.83*sit+4.89*bajar+3*estirar+3.57*walk+2.32*dormir+3.45*a.pecho-7.48*a.costado-3.94*ovillo+.76*lamer*barrido+2.74*aseo+1.29*flex)
  if(puerta){
   cabeza.z-=8*puerta.cuello
   cabeza.y+=.58*puerta.cuello
  }
  // Guarda del cuello: la cabeza orbita el pecho durante el fundido.
  // Dos envolventes adicionales protegen mentón y trufa al bajar el hocico.
  const cuello=cabeza.clone().sub(pecho),dist=cuello.length()
  const minimo=10.29-1.11*a.pecho+.41*dormir
  if(dist<minimo)cabeza.addScaledVector(cuello,minimo/max(.001,dist)-1)
  cabeza.y=max(cabeza.y,8.17-.91*dormir,7.49*cos(inclina)-8.37*sin(inclina)+.4-.82*dormir,3.61*cos(inclina)-10.44*sin(inclina)+.46)
  if(bajada){
   const caida=bajada.asoma,ver=bajada.mirada
   cabeza.lerp(V(0,Math.max(bajada.piso+11.2,pecho.y+8.5-6.9*caida-6.13*ver),
    pecho.z+8+2.88*caida),peso)
  }
  if(subida){
   const u=subida.estira
   cabeza.lerp(V(0,pecho.y+8.5+1.86*u+.8*subida.carga,
    pecho.z+8-2.89*u+2.21*subida.plegar),peso)
  }
  giro(4,base,cabeza,mezclar(-inclina,subida?-subida.alzar:bajada?.mirada||0,peso),giroH*(1-peso),roll*(1-peso))
  const cranio=rig.huesos[4].matrix
  const relamer=V(-.49,-7.72+.63*barrido,12.47-.66*barrido).add(base).applyMatrix4(cranio)
  const cepillar=V(-4.08-1.34*lavarCara,-5.5+9.27*lavarCara,10.86-3.02*lavarCara).add(base).applyMatrix4(cranio)
  const parpadeo=pulso(ciclo(t/4.19),.28,.027)+pulso(ciclo(t/6.89),.59,.02)
  const lento=a.sopor*(.63*pulso(dur,.23,.21)+.77*pulso(dur,1.82,.36))+a.lenta*(.48*pulso(ciclo(t/3),.16,.105)+pulso(ciclo(t/3),.57,.32))
  const cierre=clamp((1-(subida?.cola||0))*parpadeo+lento+dormir*1.2+.78*caricia+(.72+.28*barrido)*lamer+.97*a.cara+.93*yawning+.211*bajar+.85*shake+a.despertar*onda(t*.41)+mente.parpado)
  const maullido=(a.pedir+a.voz)*pulso(ciclo(dur/2.22),.46,.21)
  const agua=a.beber*onda(4*t),comida=a.comer*onda(t*2.71),labios=a.labios*pulso(ciclo(t/1.8),.43,.21)
  const lengua=clamp(agua+comida*.25+lamer*lick+yawning*.43+labios)
  const boca=clamp(.76*maullido+yawning+.57*comida+.47*agua+.58*lamer*lick+.48*labios)
  const orejas=[-1,1].map(s=>.057*sin(t*2+s)+.37*shake+.122*dormir+.17*a.sopor*pulso(dur,.24,.23)*(1-s*mirar)+.19*caricia+.335*pulso(ciclo((t+s*.077)/3.71),.61,.039)+a.oir*(.13+.36*sin(4*t+s))+mente.oreja-.068*s*mirar)
  const sacada=.044*Math.tanh(7*sin(1.93*t+.6*sin(2.93*t)))
  rostro(orejas,clamp((yaw-mirar)*.243,-.23,.23)*social+sacada,.19*alto+.034*cos(t*1.4)-.097*lamer,cierre,clamp(mente.pupila+.28*a.alerta+.071*sin(t*3)+.15*a.sopor),boca,lengua,a.olfato*onda(t*3.4),agua+lamer*pulso(f,.64,.22),labios)
  const huellas=[],apoyos=[]
  for(let i=0;i<4;i++){
   const frente=i<2,s=i%2?1:-1,r=pies[i],ini=7+i*4
   const paso=marcha.extremidad(i),lift=paso.levantar,avance=paso.desplazamiento
   let x=r[3].x+paso.separacion,y=1.55+paso.alto,z=r[3].z+avance
   const raiz=(frente?pecho:pelvis).clone();raiz.x+=r[0].x
   raiz.y+=lift*(frente?1.13:.81)
   raiz.z+=avance*(frente?.215:.16)+paso.escapula*(frente?.82:.56)
   const toca=i===0?a.toque*pulso(ciclo(dur/1.36)*1.36,.35,.31):0
   if(frente){
    const izq=i===0?1:0
    x+=1.33*pivot*lift*Math.sign(ctx.giro||0)+s*(.77*estirar-.89*sit+ovillo*1.2)-.11*toca
    y+=izq*(juego*7.8*onda(t*1.18)) +toca*(3.14+2.2*sin(12*(.35-dur)))
    y+=amasar*3.4*onda(t*.94+i*.5)+recoger*7+air*(1+impulso)*1.6
    z+=-3*sit+lie*7-a.pan*10.1+estirar*15.5+izq*(juego*10.7*onda(t*1.18))+amasar*3+air*8.6+10.53*toca
   }else{
    x+=s*(sit*.89+lie*1.72)+ovillo*3
    y+=retener*4.9+air*2.3+recoger*6.85-impulso*1.8
    z+=sit*10.45+lie*8.7+flex*2.15-air*3.6-impulso*6.5
   }
   if(poseSalto){
    z=mezclar(z,poseSalto.patas[i][0],peso)
    y=mezclar(y,poseSalto.patas[i][1],peso)
    if(bajada)x=mezclar(x,s*(frente?4.21:4.88),peso)
   }
   if(puerta){
    const {alza,alcance,patas}=puerta
    z=patas[i][0];y=patas[i][1]
    if(frente){
     x+=s*2.55*alza
     raiz.x+=s*1.15*alza
     if(i===1){
      // La escápula acompaña la extensión de la pata que llama.
      raiz.y+=(1.45+4.15*alcance)*alza
      raiz.z+=2*alcance*alza
     }
    }
   }
   const pie=V(x,y,z),art=V(),tob=V()
   if(!poseSalto&&ctx.suelo&&v>.095&&pie.y<14&&a.sit+a.lie+aseo+air<.12)suelo.apoyar(i,pie,paso.apoyo,ctx.suelo,dt)
   else suelo.soltar(i)
   const aseando=i===0?aseo:0
   if(frente){
    if(aseando>0){
     pie.multiplyScalar(1-aseando).addScaledVector(relamer,a.lavar).addScaledVector(cepillar,a.cara)
     pie.z+=sin(aseando*PI)*6
    }
    const carpo=paso.flex
    tob.copy(pie).add(V(0,1.55+.29*carpo-1.21*aseando,-1.1+2.18*carpo-.68*aseando))
    // Flexión posterior del codo hacia las costillas y desviación lateral en apoyo bajo.
    const d=raiz.distanceTo(tob),codo=Math.sqrt(max(0,8.92**2-.25*d*d))
    art.copy(raiz).lerp(tob,.49);art.z-=codo*clamp(1-lie*.81-estirar*.92-bajar*.66-aseando*.97)
    art.y-=min(codo*.35,1.48)+lie*3.82+estirar*3.2+aseando*5.53
    art.z+=aseando*1.56
    art.x+=s*(lie*1.3+aseando*1.65)
    art.y=max(bajada?bajada.piso+2.25:2.25,art.y)
   }else{
    tob.copy(pie).add(V(.2*s,4.65-2.62*(lie+sit)-2.27*flexionTrasera+1.28*lift,-3.6-4.12*(lie+sit)-1.76*flex+1.18*paso.flex))
    art.copy(raiz).lerp(tob,.51)
    art.z+=4.21+2.04*(lie+sit+flex)+1.1*lift
    art.y-=.97-1.3*sit-1.12*paso.flex+.75*lie
    art.x+=s*(lie+sit)*1.61
   }
   if(bajada&&!frente){
    // Elevar el corvejón sobre los dedos mientras aún empuja el canto.
    const giro=bajada.cola*(1-curva(clamp((bajada.fase-.38)/.62)))
    tob.z+=giro*7.8
    tob.y+=giro*1.1
    art.copy(raiz).lerp(tob,.5)
    art.z+=4.22*(1-giro)
    art.y+=6.1*giro-1
   }
   if(subida){
    const {carga,talon,plegar,dedos}=subida
    if(frente){
     // Deslizamiento de la escápula al estirarse para tocar la cubierta.
     const alcance=curva(clamp((subida.fase-.78)/.22))*(1-curva(clamp(subida.rec/.087)))
     raiz.z+=1.28*alcance;raiz.y-=.79*alcance
     const giro=dedos[i]
     tob.lerp(V(pie.x,pie.y+1.64*cos(giro)+1.15*sin(giro),pie.z+1.64*sin(giro)-1.15*cos(giro)),peso)
    }else{
     const amortigua=sin(PI*clamp((subida.rec-.08)/.18))
     const ang=.666+.43*carga-1.005*talon+.31*plegar+.23*amortigua
     tob.lerp(V(pie.x+.12*s,pie.y+5.91*cos(ang),pie.z-5.91*sin(ang)),peso)
     art.x+=s*(carga*.94+.85*plegar+.71*amortigua)
    }
    flexionar(raiz,art,tob,frente,peso)
   }
   if(puerta){
    if(frente){
     const a=puerta.giro
     tob.copy(pie).add(V(0,1.55*cos(a)+1.1*sin(a),1.55*sin(a)-1.1*cos(a)))
    }else{
     const a=.66-.46*puerta.alza
     tob.copy(pie).add(V(.1*s,5.9*cos(a),-5.9*sin(a)))
    }
    flexionar(raiz,art,tob,frente,puerta.peso)
   }
   huellas.push(pie);apoyos.push(poseSalto?poseSalto.apoyos[i]:paso.apoyo&&pie.y<1.65)
   tramo(ini,r[0],r[1],raiz,art);tramo(ini+1,r[1],r[2],art,tob)
   tramo(ini+2,r[2],r[3],tob,pie)
   let dedos=0
   if(puerta&&frente)dedos=puerta.giro
   else if(subida)dedos=subida.dedos[i]
   else if(bajada&&frente&&!bajada.apoyos[i])dedos=.43*bajada.asoma*(1-curva(clamp((bajada.fase-.75)*4)))
   giro(ini+3,r[3],pie,dedos+paso.angulo+(i===0?.49*a.lavar-1.11*a.cara:0)+.1*toca,s*.05)
  }
  const cola=actitud.cola(dt,ctx,a,t,pelvis,marcha,air,giro,pitch)
  return {cabeza,pelvis,pecho,pies:huellas,apoyos,cola,fase}
 }
 function reiniciar(){
  t=fase=dur=mirar=alto=porte=0;antes=''
  actitud.reiniciar();suelo.reiniciar()
  for(const c of canales)a[c]=0
  paso(0)
 }
 function guardar(){return {t,fase,dur,mirar,alto,porte,antes,canales:{...a},actitud:actitud.guardar(),suelo:suelo.guardar()}}
 function restaurar(datos){
  ;({t,fase,dur,mirar,alto,porte,antes}=datos)
  Object.assign(a,datos.canales)
  actitud.restaurar(datos.actitud);suelo.restaurar(datos.suelo)
 }
 reiniciar()
 return {...rig,paso,reiniciar,guardar,restaurar}
}
