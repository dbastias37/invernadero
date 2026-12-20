// Los trabajos se construyen con ruido filtrado y resonancias cortas.
// Repetir una pasada vuelve a producir textura, nunca una campana por celda.
export const intervalo={
 riego:.38,llenado:.42,granel:.28,semillas:.57,costura:.44,tierra:.29,
 martillo:.24,llave:.24,rociar:.31,plumilla:.24,rodillo:.31,escoba:.28,
 bolsa:.27,corte:.31,papel:.27,riel:.24,cinta:.54,balde:.52
}
export function trabajar(k,o,t,{tono,roce,azar}){
 const r=(f,g,d,a=.011,fin=f,desfase=0,q=.85)=>roce(o,t+desfase,f,g,d,a,q,fin)
 const n=(f,g,d,fin=f,desfase=0)=>tono(o,t+desfase,f,g,d,.004,fin)
 const granos=(cantidad,agudo=1)=>{
  for(let j=0;j<cantidad;j++){
   const f=azar(510,1110)*agudo
   r(f,azar(.038,.076),azar(.032,.085),.003,f*.76,azar(0,.134),1.7)
  }
 }
 switch(k){
 case 'riego':case 'llenado':{
  const llenar=k==='llenado'
  r(llenar?880:1640,.075,.54,.143,llenar?1250:2310)
  if(llenar)n(217,.021,.38,262,.02)
  for(let i=0;i<7;i++){
   const f=azar(390,1090)*(llenar?.72:1)
   n(f,.016,.08,f*1.52,i*.051+azar(0,.041))
  }
  break
 }
 case 'granel':
  r(480,.106,.41,.079,1140);granos(6);break
 case 'semillas':
  r(2290,.045,.18,.025,3300);granos(5,2.3);break
 case 'tierra':
  r(616,.12,.3,.058,219);r(1130,.049,.238,.031,826,.066);granos(3,.66);break
 case 'costura':
  r(970,.089,.34,.05,4320)
  for(let i=0;i<6;i++)n(523+i*55,.022,.047,310,i*.032)
  break
 case 'martillo':
  n(206,.087,.13,85);n(472,.031,.09,360);r(1268,.122,.123,.003,674);break
 case 'llave':
  for(const d of [0,.069]){
   r(1470,.093,.091,.003,891,d)
   n(1218,.024,.14,1207,d);n(2025,.009,.084,2022,d)
  }
  break
 case 'rociar':
  r(4280,.079,.37,.039,1820);n(660,.015,.054,475);break
 case 'plumilla':
  r(1470,.075,.281,.046,830)
  n(azar(665,837),.015,.157,416,.063);break
 case 'rodillo':
  r(530,.119,.366,.08,1011);r(2660,.041,.328,.039,1740,.05)
  n(135,.026,.129,87,.087);break
 case 'escoba':
  r(910,.102,.39,.073,2840);r(1510,.07,.244,.039,580,.088);break
 case 'bolsa':
  r(1260,.089,.33,.041,2540);granos(4,1.55);break
 case 'corte':
  r(1960,.09,.177,.008,870);n(778,.027,.071,614)
  r(1180,.067,.24,.034,430,.092);break
 case 'papel':
  r(730,.105,.218,.046,3340);r(2095,.064,.22,.014,960,.076);break
 case 'riel':
  r(401,.093,.257,.043,992);n(326,.035,.104,245,.074);break
 case 'cinta':
  r(590,.101,.385,.039,5320);n(363,.024,.207,791);r(1690,.062,.182,.027,790,.249);break
 case 'balde':
  n(317,.031,.27,304);n(683,.017,.44,667,.066);n(937,.012,.104,1260,.023);break
 }
}
