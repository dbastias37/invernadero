import {traducir} from '../idioma/texto.js'
import {datosFicha,nombres,nutrientes} from './cultivo.js'
import {grabado,ojal} from './grabados.js'
import {porClave} from '../vivero/catalogo.js'
const dibujos={
 ojo:'M1.6 12Q12-3 22.4 12 12 27 1.6 12ZM15.5 12A3.5 3.5 0 1 1 8.5 12a3.5 3.5 0 1 1 7 0Z',
 vida:'M12 21 3.5 12.3C-1.7 6.2 6.1-.8 12 5.9 17.9-.8 25.7 6.2 20.5 12.3Z',
 estres:'M13.5 2 4 14h6.8L10 22l10-13h-7.3Z',
 agua:'M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0c0-4-5-8-7-12ZM8.5 14a3.5 3.5 0 0 0 2.7 3.5',
 reloj:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 6.5V12l3.5 2',
 flecha:'M3 12h17M14 6l6 6-6 6',
 tip:'M9 18h6m-5 3h4M9 15q0-1-1.4-2.4a6 6 0 1 1 8.8 0Q15 14 15 15ZM12 15v-5m-2-1 2 2 2-2',
}
const icono=id=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+dibujos[id]+'"/></svg>'
const dig=n=>String(n).padStart(2,'0')
const duracion=n=>dig(Math.floor(n/60))+':'+dig(n%60)
const simbolo={N:'N',P:'P',K:'K',micro:'µ'}
const principales=['vida','estres']
function fila(k){
 const mini=simbolo[k]?'<span class="mineral">'+simbolo[k]+'</span>':icono(k)
 return '<div class="fila" data-k="'+k+'"><label>'+mini+'<span>'+nombres[k]+'</span></label><div class="barra" role="meter" aria-label="'+nombres[k]+'" aria-valuemin="0" aria-valuemax="100"><i></i></div><b></b></div>'
}
function lecturaPlanta(){
 return '<div class="especie"><div class="estampa"></div><div class="identidad"><div class="titulo"><strong></strong></div><div class="etapas"><span></span>'+icono('flecha')+'<em></em></div><div class="cuenta">'+icono('reloj')+'<span></span><b></b></div></div></div>'+
  '<div class="indicadores">'+principales.map(fila).join('')+'</div>'
}
function lecturaTierra(){
 return '<div class="especie"><div class="estampa"></div><div class="identidad"><div class="titulo"><strong>Tierra</strong><span class="dueña"></span></div><div class="rango"><b></b><span></span></div></div></div>'+
  '<div class="indicadores">'+fila('agua')+'</div>'+
  '<div class="reservas"><div class="subtitulo">Nutrientes</div><div class="minerales">'+nutrientes.map(fila).join('')+'</div></div>'
}
function crearFicha(el,zona){
 const suelo=zona==='tierra'
 el.className='ficha '+zona
 el.dataset.zona=zona
 el.setAttribute('aria-label',suelo?'Tierra, riego y nutrientes':'Planta, crecimiento y salud')
 el.innerHTML=ojal(zona)+(suelo?lecturaTierra():lecturaPlanta())+
  '<div class="consejo">'+icono('tip')+'<div><strong></strong><span></span></div></div>'+
  (suelo?'':'<div class="mirar">'+icono('ojo')+'<span>Mira la tierra para ver el riego y los nutrientes.</span></div>')
 const $=sel=>el.querySelector(sel)
 const titulo=$('.titulo strong'),actual=$('.etapas span'),proxima=$('.etapas em'),tiempo=$('.cuenta b'),leyenda=$('.cuenta span')
 const tip=$('.consejo'),explicacion=$('.consejo span'),problema=$('.consejo strong')
 const filas=[...el.querySelectorAll('[data-k]')].map(row=>({k:row.dataset.k,b:row.querySelector('b'),barra:row.querySelector('.barra'),row}))
 const texto=(n,t)=>{if(n.textContent!==traducir(t))n.textContent=t}
 const estampa=$('.estampa')
 let especie
 function pintar(d,clave){
  if(clave!==especie){
   especie=clave
   const e=porClave.get(clave)
   estampa.innerHTML=grabado(e,zona)
   estampa.style.color='#'+e.color.toString(16).padStart(6,'0')
  }
  const c=d.consejo
  if(suelo){
   texto($('.dueña'),d.nombre)
   texto($('.rango b'),d.riego)
   texto($('.rango span'),'Humedad ideal '+d.humedad[0]+'–'+d.humedad[1]+' %')
  }else{
   texto(titulo,d.nombre)
   el.classList.toggle('largo',d.nombre.length>18)
   el.classList.toggle('madura',d.estado==='completa')
   texto(actual,d.actual);texto(proxima,d.siguiente||'')
   const etiqueta={activa:'Tiempo estimado',detenida:'En pausa',espera:'Requiere cuidados',completa:'Ciclo completo'}[d.estado]
   texto(leyenda,d.limite||etiqueta)
   $('.mirar').hidden=!!d.aerea
   texto(tiempo,d.segundos?duracion(d.segundos):'')
   $('.cuenta').title=d.segundos?'Tiempo estimado en minutos y segundos':''
  }
  for(let {k,b,barra,row} of filas){
   const num=d.valores[k]
   if(barra.getAttribute('aria-valuenow')!==String(num)){
    b.textContent=num+'%';barra.setAttribute('aria-valuenow',num)
    barra.firstElementChild.style.width=num+'%'
   }
   row.classList.toggle('aviso',!!c&&(c.producto===k||k==='estres'&&num>=55))
  }
  tip.hidden=!c
  if(!tip.hidden){
   texto(problema,c.titulo)
   texto(explicacion,c.texto)
  }
 }
 return pintar
}

export function crearVisor(panel){
 const visor=document.createElement('aside')
 visor.className='mirada'
 visor.hidden=true
 panel.append(visor)
 const fichas={}
 for(const zona of ['planta','tierra']){
  const el=document.createElement('section')
  visor.append(el)
  el.hidden=true
  fichas[zona]={el,pintar:crearFicha(el,zona)}
 }
 let anterior,ultimo,revision,segundos,agua
 return (s,objetivo)=>{
  if(!objetivo||!s){
   if(anterior){visor.hidden=true;anterior.el.hidden=true;anterior=null}
   return
  }
  const {p,titular,zona}=objetivo,ficha=fichas[zona]
  if(ficha===anterior&&p===ultimo&&revision===s.revision&&segundos===s.segundos&&agua===titular.agua)return
  if(anterior!==ficha){
   if(anterior)anterior.el.hidden=true
   ficha.el.hidden=false
   visor.hidden=false
   anterior=ficha
  }
  ultimo=p;revision=s.revision;segundos=s.segundos;agua=titular.agua
  ficha.pintar(datosFicha(s,p,titular,zona),p.clave)
 }
}
