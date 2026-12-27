// El jugador sigue mirando y caminando durante toda la conversación.
export function burbujas(ctx){
 const dialogo=document.createElement('aside')
 dialogo.id='vozVecinal'
 dialogo.setAttribute('aria-live','polite')
 dialogo.hidden=true
 const estilo=document.createElement('style')
 estilo.textContent=`
 #vozVecinal{box-sizing:border-box;position:fixed;right:2.4vw;top:25%;width:min(31vw,415px);pointer-events:none;
 z-index:7;font:500 clamp(13px,1.13vw,18px)/1.32 DMInvernadero,Arial,sans-serif;filter:drop-shadow(0 4px 12px #1d2e2440)}
 #vozVecinal.inverso{right:auto;left:2.4vw}
 #vozVecinal b{display:inline-block;color:#fff3d0;background:#235244;padding:.35em 1em;
 border-radius:6px 6px 0 0;font:400 1.32em/1.02 var(--iv-titulo)}
 #vozVecinal p{margin:0;background:var(--iv-papel);color:var(--iv-tinta);padding:.72em .93em .82em;border-radius:0 6px 6px 6px;border:1px solid #ae7d42;
 box-shadow:0 2px 0 #d8b48e;font-family:inherit;font-size:1.08em}
 #vozVecinal small{display:block;margin-bottom:.3em;color:#a55736;font:600 .78em/1.25 DMInvernadero,Arial,sans-serif}
 #vozVecinal footer{margin:.58em .3em 0;display:flex;flex-wrap:wrap;gap:.28em;font-size:.83em}
 #vozVecinal span{display:flex;align-items:center;gap:.5em;color:#fcf6e1;padding:.33em .61em .33em .33em;
 background:#173e35ec;border-radius:9px}
 #vozVecinal kbd{font:bold .94em DMInvernadero,Arial,sans-serif;color:#153c32;background:#ffdc9d;min-width:1.42em;text-align:center;padding:.15em 0;border-radius:5px}
 #vozVecinal.pensar p{border-radius:30px;font-style:italic}
 #vozVecinal.pensar b{margin-left:1.55em}
 @media(max-width:770px){#vozVecinal{width:min(45vw,310px);top:19%;font-size:12px}}
 @media(max-height:490px){#vozVecinal{width:37vw;top:18%;font-size:11px}}
 `
 document.head.append(estilo)
 document.body.append(dialogo)
 let firma=''
 function ocultar(){dialogo.hidden=true}
 function mostrar(nombre,texto,opciones=[],tu='',lado=false,pensar=false){
  dialogo.hidden=false
  dialogo.classList.toggle('inverso',lado)
  dialogo.classList.toggle('pensar',pensar)
  const id=[nombre,texto,tu,...opciones.flat()].join('|')
  if(id===firma)return
  firma=id
  const quien=document.createElement('b'),frase=document.createElement('p'),pie=document.createElement('footer')
  quien.textContent=nombre
  if(tu){
   const eco=document.createElement('small')
   eco.textContent=tu
   frase.append(eco)
  }
  frase.append(texto)
  for(const [tecla,respuesta] of opciones){
   if(ctx?.tactil){
    if(tecla==='±')continue
    const a=document.createElement('button')
    a.type='button';a.textContent=respuesta
    a.onclick=()=>ctx.pulsarTactil(tecla==='T'?'KeyT':'Digit'+tecla)
    pie.append(a)
    continue
   }
   const a=document.createElement('span'),k=document.createElement('kbd')
   k.textContent=tecla
   a.append(k,respuesta)
   pie.append(a)
  }
  dialogo.replaceChildren(quien,frase,pie)
 }
 return {ocultar,mostrar}
}
