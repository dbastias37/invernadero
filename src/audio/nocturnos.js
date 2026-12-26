// Las dos manos y el solo comparten un piano. Cada línea ocupa su propia pista MIDI.
export function pistasTrio(){
 const lineas=[
  ['Melodía',.085,102],['Voz interior',-.04,79],['Acordes',-.16,82],
  ['Mano izquierda',-.23,83],['Contrabajo',.035,95],['Solo de piano',.12,101],
  ['Respuestas',.19,82],['Bombo suave',0,55],['Escobillas',-.15,74],
  ['Plato',.26,57],['Charles de pie',-.27,61]
 ]
 return lineas.map(([rol,pan,vol],i)=>({
  rol,pan,vol,canal:i>=7?9:i,notas:[],programa:i===4?32:0,
  instrumento:i>=7?'Percusión':i===4?'Contrabajo':'Piano de fieltro',
  voz:i>=7?'kit':i===4?'madera':'piano',barrido:i===8
 }))
}

// Piano rubato sobre el pulso del contrabajo. Las llegadas de cada frase se
// cuadran con el compás escrito para mantener sincronizados los MIDI separados.
export function tocarTrio(c,pistas,compases,id,ppq,variar){
 const b=compases[id],{k,letra,i,vuelta,metro,armonia,melodia}=b
 const vals=c.aire==='lluvia',desnudo=c.aire==='amanece',solo=letra==='c'
 const entrada=k==='I',coda=k==='Z',interludio=k==='D',ultimo=id===compases.length-1
 const sinBajo=entrada&&i<(vals?2:4)||interludio||coda&&i>0||desnudo&&k==='A'&&id<8
 const libre=sinBajo||entrada||coda||k==='A'&&!vuelta&&i<4||k==='C'&&!solo&&i<2
 const nivel=entrada?.86:coda?1-i*.10:interludio?.84:solo?1.06:k==='B'?.995:letra==='a'?.895:.96
 const respiracion=Math.sin(id*.81)*6+(i%4===3?6:0)
 const pulso=j=>Math.round(j*ppq/2+(j%2===1?c.swing*ppq/2:0))
 function nota(p,j,t,d,v,retraso=0){
  if(j<0||j>=metro||d<=0)return
  const piano=p<7&&p!==4
  const gesto=piano?respiracion+(p===0||p===5?12:0)+Math.sin(j*.94)*7:p===4?-3:3
  const inicio=Math.max(0,b.tick+pulso(j)+Math.round(gesto+retraso+variar()*(piano?12:8)))
  const dur=Math.max(22,Math.round((pulso(j+d)-pulso(j))*(.997+variar()*.019)))
  const fuerza=Math.max(12,Math.min(98,Math.round(v*nivel+variar()*5)))
  pistas[p].notas.push([inicio,t,dur,fuerza])
 }
 // Las notas largas se dejan caer. La segunda exposición desdobla la frase
 // con una tercera o una sexta corta, por debajo de la melodía.
 for(const [q,[j,t,l]] of melodia.entries()){
  const acorde=armonia[Math.floor(j*armonia.length/metro)]
  const v=79+5*Math.sin(i*.89+q*1.22)+(q===0?4:0)+(l>=3?4:0)-(j%2?4:0)
  const d=l===1?.91:l-.09
  nota(solo?5:0,j,t,d,v,i%4===3&&q===0?8:0)
  if((vuelta||k==='B'||k==='E')&&l>=2&&t>=64&&(q+i)%3!==2){
   const inferior=acorde.voces.map(z=>z+12*Math.floor((t-3-z)/12))
    .filter(z=>z>=t-9&&z>=55).sort((a,b)=>Math.abs(a-t+4)-Math.abs(b-t+4))[0]
   if(inferior!=null)nota(6,j,inferior,d*.87,55,-4)
  }
  if((solo||letra==='a')&&q>0&&l>=2&&(i+q)%4===1&&j>.25){
   nota(6,j-.23,t+(t<melodia[q-1][1]?1:-1),.19,45,8)
  }
 }
 const paso=metro/armonia.length
 for(const [h,a] of armonia.entries()){
  const j=paso*h,siguiente=armonia[h+1]||compases[id+1]?.armonia[0]
  const medio=armonia.length>1,abierto=entrada||coda||interludio
  const v=a.voces
  // La mano izquierda puede asumir la fundamental mientras el bajo calla.
  if(sinBajo||entrada||ultimo||i===0&&!solo){
   const raiz=a.grave<31?a.grave+12:a.grave
   nota(3,j,raiz,ultimo?paso-1:paso*.83,abierto?68:52,-10)
   if(sinBajo&&!medio&&!ultimo&&i%2===0&&raiz+7<v[1])
    nota(3,j+1.28,raiz+7,paso-1.7,47,0)
  }
  const cambio=abierto||medio||i%4===0?0:vals?[0,1.75,.05,1][i%4]:
    desnudo?[0,1.15,.01,2.12][i%4]:[0,.93,0,1.55][i%4]
  const l=paso-cambio
  const manos=abierto||ultimo?3:2
  for(let r=0;r<manos;r++){
   const t=v[r]
   if(melodia.some(([x,m,d])=>x<j+cambio+l*.7&&x+d>j+cambio&&Math.abs(m-t)<2))continue
   nota(2,j+cambio,t,l*(ultimo?.91:abierto?.83:.66),57-r*2,r*(abierto?16:7))
  }
  // Los dos sonidos superiores se mueven a destiempo de la mano izquierda.
  const voz=(n,t,d,f,p=1)=>{
   if(n>=paso-.12||melodia.some(([x,m,l])=>x<j+n+d&&x+l>j+n&&Math.abs(m-t)<=1))return
   nota(p,j+n,t,Math.min(d,paso-n-.07),f,10)
  }
  if(!abierto)voz(cambio,v[2],l*.66,52)
  voz(cambio+(abierto?.26:.07),v[3],l*(ultimo?.84:.73),abierto?57:49)
  if(!medio&&!ultimo){
   const tarde=vals?3.92:desnudo?5.53:4.88
   if(!abierto&&(i%2||solo||k==='B')){
    voz(tarde,v[1],.95,44)
    voz(tarde,v[3],1.38,47)
   }else if((i+vuelta)%3===0||interludio){
    voz(tarde-.55,v[2],1.25,51,6)
    voz(tarde+.69,v[1],.89,45,6)
   }
  }
  if(sinBajo)continue
  const bajo=(x,t,d,f)=>nota(4,j+x,t,Math.min(d,paso-x-.04),f)
  const pasoBajo=siguiente?siguiente.grave+(siguiente.grave>a.grave?-1:1):a.grave
  const replica=solo||letra==='a'||k==='B'||k==='E'
  if(medio||coda||entrada)bajo(0,a.grave,paso-.34,66)
  else if(vals){
   bajo(0,a.grave,replica?2.77:3.86,72)
   if(replica&&i%2===0)bajo(3,a.quinta,1.78,49)
   if(i%2===1)bajo(4,pasoBajo,1.75,54)
  }else if(desnudo){
   bajo(0,a.grave,4.21,68)
   if(replica||i%2===1)bajo(i%2?5.1:4,i%2?pasoBajo:a.quinta,2.33,56)
  }else{
   bajo(0,a.grave,3.48,73)
   if(i%4!==3||replica)bajo(4,i%2?a.grave:a.quinta,2.64,58)
   if(replica&&i%2)bajo(7,pasoBajo,.86,54)
  }
 }
 if(libre)return
 // El roce de la escobilla acompaña la respiración de la frase. El plato
 // aparece en los puentes, dejando los finales de sección sin acento.
 const fuerte=solo||k==='B',hueco=i%4===3
 if(i%2===0||fuerte)nota(7,0,36,.42,desnudo?36:43)
 nota(8,0,40,1.85,fuerte?53:47)
 if(!hueco&&(!desnudo||fuerte))nota(8,vals?3:4,40,1.8,42)
 if(hueco)return
 if(fuerte||i%2===0)nota(9,vals?2:4,51,.9,fuerte?44:37)
 if(solo&&i%2===0)nota(9,metro-1,51,.72,31)
 if(!desnudo||i%2===0)nota(10,2,42,.34,43)
 if(!vals&&fuerte)nota(10,6,42,.34,39)
}
