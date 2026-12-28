import {active,branchRadius} from './tree.js'
export const species=[
 ['Arce japonés',"Acer palmatum ‘Deshōjō’",'Exterior · Sol suave','Protege las hojas del sol fuerte de la tarde. Despunta a uno o dos pares de hojas. Reserva los cortes grandes para el verano o la caída de hojas. Su brote es rojo, madura en verde y en otoño vuelve a encenderse.','maple',1.16,0,0,0],
 ['Pino negro','Pinus thunbergii','Exterior · Pleno sol','Conserva acículas en cada rama. En ejemplares vigorosos y con verano largo, el corte de velas a comienzos de verano puede inducir otra brotación. Evita lavar las raíces.','pines',.73,1,1,1],
 ['Junípero chino','Juniperus chinensis','Exterior · Pleno sol','Aclara brotes enteros y conserva follaje verde en cada rama. Cortar hasta la madera desnuda compromete el rebrote. Deja entrar luz en el interior de la copa.','juniper',.78,1,2,5],
 ['Olmo chino','Ulmus parvifolia','Exterior · Sol o semisombra','Deja crecer tres o cuatro nudos y acorta a una o dos hojas. Brota bien de la madera vieja. Aquí se cultiva al exterior con reposo invernal.','chinese-elm',1.26,0,1,2],
 ['Ficus','Ficus microcarpa','Mucha luz · Sin heladas','Deja desarrollar seis a ocho hojas antes de reducir a dos. Las ramas jóvenes se curvan bien. Protege del frío y vigila el alambre en época de crecimiento.','ficus',1.28,0,0,4],
 ['Azalea satsuki','Rhododendron indicum','Exterior · Semisombra','Mantén la humedad con un sustrato ácido de kanuma. Aclara las ramas bajas más fuertes después de la floración. Una poda tardía puede quitar las yemas florales.','azalea',.9,2,0,7],
 ['Olivo','Olea europaea','Exterior · Pleno sol','Usa una mezcla drenante. Trabaja las ramas grandes al final del invierno. Las ramas viejas son quebradizas, así que curva los brotes jóvenes poco a poco.','olive',.83,1,2,8],
 ['Cerezo japonés','Prunus serrulata','Exterior · Reposo frío','Disfruta la floración corta de septiembre. Acorta después de florecer y conserva yemas de hoja. Deja que los brotes nuevos se alarguen antes de intervenir.','cherry-prunus',1.03,0,0,13]
]
export const styles=[['Moyogi','Vertical informal'],['Chokkan','Vertical formal'],['Shakan','Inclinado']]
export const mixes=[['Equilibrada','50 % akadama, 25 % pómez y 25 % lava.'],['Drenante','Akadama, pómez y lava a partes iguales.'],['Ácida','Kanuma para azaleas. Retiene humedad sin compactarse.']]
export const months='Enero Febrero Marzo Abril Mayo Junio Julio Agosto Septiembre Octubre Noviembre Diciembre'.split(' ')
export const seasons=['Verano','Otoño','Invierno','Primavera']
export const month=S=>((S.start??9)+S.time)%12,season=S=>Math.floor(((month(S)+1)%12)/3),age=S=>S.initial+Math.floor(S.time/12)
export const clamp=(v,lo=0,hi=100)=>Math.max(lo,Math.min(hi,v))
export const available=S=>S.cut.map((q,i)=>active(S,i)?i:-1).filter(i=>i>=0)
export const wired=S=>available(S).filter(i=>S.cut[i].wire)
export const gauge=S=>i=>[1,1.5,2.5,4].reduce((best,m)=>Math.abs(m-branchRadius(S,i)*200/3)<Math.abs(best-branchRadius(S,i)*200/3)?m:best)
export const conifer=S=>[1,2].includes(S.sp)
export const maxAngle=S=>S.sp===6?24:conifer(S)?48:40
export function specimen(sp=0,young=false,style=species[sp][7]){
 const p=species[sp],initial=young?2:[12,16,15,9,10,11,18,12][sp];
 return {sp,initial,style,time:0,start:sp===7?8:sp===5?10:9,growth:young?2:9,mass:young?1.65:9,vigor:92,water:67,food:74,roots:young?19:56,
  care:true,training:young,stress:0,rest:0,lastRoot:-100,lastMajor:-100,repots:0,
  pot:young?10:p[8],mix:p[6],stone:young?0:1,moss:!young,x:.84,z:.17,
  cut:Array.from({length:10},()=>({len:young?.74:1,bend:0,turn:0,tip:0,trimmed:{}})),log:[],tasks:{},front:.107}
}
export function note(S,msg){
 S.log.unshift([S.time,msg]);S.log.length=Math.min(S.log.length,40)
}
export function prune(S,i,kind,value){
 let q=S.cut[i],cost=0,late=S.sp===5&&month(S)!==11;
 if(kind==='pinch'){q.pinched=1;q.len*=.92;cost=2}
 if(kind==='fork'){q.trimmed[value]=true;cost=3}
 if(kind==='shorten'){
 q.len=Math.max(.23,q.len*value);q.scar=1;q.pinched=0;q.newbuds=0;cost=5+Math.round((1-value)*8)
 }
 if(kind==='remove'){q.gone=true;q.sac=false;cost=i===9?14:12;q.wire=null}
 if(cost>=8){S.lastMajor=S.time;S.rest=Math.max(2,S.rest)}
 if(late)q.noBloom=S.time+((10-month(S)+12)%12)+1;
 S.vigor=clamp(S.vigor-cost-(S.stress>15?5:0));S.stress+=cost;S.tasks.prune=true
}
export function train(S,i,color,metal,mm){
 let q=S.cut[i],ideal=gauge(S)(i);
 q.wire={color,metal,mm,start:S.time,baseB:q.bend,baseT:q.turn,baseTip:q.tip||0,
 strength:Math.min(1,mm/ideal*(metal==='Cobre'?1.22:1)),months:(conifer(S)?3:2)+(i===0?1:0),tight:mm>ideal*1.5}
 S.tasks.wire=true
}
export function release(S,i){
 let q=S.cut[i],a=q.wire;if(!a)return '';
 let elapsed=S.time-a.start,keep=Math.min(1,elapsed/a.months)*a.strength
 q.bend=Math.round(a.baseB+(q.bend-a.baseB)*keep);q.turn=Math.round(a.baseT+(q.turn-a.baseT)*keep)
 q.tip=Math.round((a.baseTip||0)+((q.tip||0)-(a.baseTip||0))*keep)
 q.wire=null
 if(keep===1&&a.moved)S.tasks.shape=true
 return keep<1?'Al retirar el alambre, la rama recuperó parte de su posición.':a.moved?'Curva fijada. Retiraste el alambre espira por espira.':'Alambre retirado sin cambiar la orientación.'
}
export const due=(S,i)=>S.time-S.cut[i].wire.start-S.cut[i].wire.months
export function pass(S,steps){
 let warnings=[],n=0
 for(;n<steps;){
 const seasonId=season(S),p=species[S.sp],resting=seasonId===2&&[0,3,7].includes(S.sp),activeCount=available(S).length
 let waterLoss=[41,27,16,32][seasonId]+[0,9,-4][S.mix]-(S.moss?4:0)
 S.water=clamp(S.water-waterLoss)
 if(S.care&&S.water<48)S.water=74
 let dry=S.water<20, hungry=S.food<16, crowded=S.roots>=92,match=p[6]===S.mix,
  rate=(resting?0:[.84,.55,.15,1][seasonId])*p[5]*(S.vigor/95)*(match?1:.78)*(dry?.12:1)*(hungry?.5:1)*(crowded?.43:1)*(S.rest?.48:1)
 S.food=clamp(S.food-(resting?1:3.4))
 let recovery=(resting?2:4)+(S.food>55?1:0)
 S.vigor=clamp(S.vigor+(dry?-15:hungry?-3:crowded?-4:recovery)-(match?0:2)-(activeCount<3?3:0))
 if(S.care&&S.food<25&&S.rest===0&&!resting)S.food=60
 if(S.vigor<8){S.vigor=8;warnings.push('Vigor crítico. Revisa agua, raíces y nutrientes antes de intervenir.')}
 let sac=S.cut.some(q=>q.sac)
 S.growth=Math.min(12,S.growth+rate*(S.training?.18:.108));S.mass=Math.min(13,S.mass+rate*(S.training?.151:.076)*(sac?1.72:1)*(1-S.stress*.011>0?1-S.stress*.011:0))
 S.roots=clamp(S.roots+rate*(S.training?1.61:2.18))
 S.time++;n++
 S.stress=Math.max(0,S.stress-9);S.rest=Math.max(0,S.rest-1)
 for(let i of available(S)){
 let q=S.cut[i]
 q.len=Math.min(q.sac?1.62:Math.max(1.2,q.len),q.len+rate*(q.sac?.076:(q.scar?.04:.019))*(i===9?1.2:1))
 if(q.pinched){q.pinched+=rate;if(q.pinched>=3)q.pinched=0}
 if(q.scar){q.newbuds+=rate;if(q.newbuds>6)q.scar=0}
 if(q.wire){
 let d=due(S,i)
 if(d===0){warnings.push('Rama '+(i+1)+' lista. Revisa y retira el alambre en Poda.')}
 if(d>0&&!q.wire.damaged){q.wire.damaged=true;q.mark=true;S.vigor=Math.max(8,S.vigor-8);warnings.push('El alambre dejó una marca en la rama '+(i+1)+'.')}
 }
 }
 if(dry)warnings.push('La tierra está seca. Riega antes de seguir.')
 if(crowded)warnings.push('El cepellón está apretado. Inspecciona las raíces en Macetas.')
 if(warnings.length)break
 }
 S.tasks.grow=true
 return {n,msg:warnings[0]||''}
}
