export const estilo=`
#libroBotanico {
 --verde:#1f4b3b;--tinta:#283c2e;--tierra:#874a2c;--oro:#a3763a;--borde:#9d743a76;
 --papel:#f7edcf;--titulo:JardinHoja,Georgia,serif;--cuerpo:Georgia,"Times New Roman",serif;
 position:fixed;inset:0;z-index:500;display:grid;place-items:center;overflow:auto;isolation:isolate;
 font-size:clamp(14px,min(1.42vw,2.12vh),20px);font-family:var(--cuerpo);line-height:1.22;
 color:var(--tinta);background:radial-gradient(ellipse,#15231830,#081b16bd);backdrop-filter:blur(5px);
 padding:3.4em 1em 1.7em;animation:lb-entrar .24s ease-out
}
#libroBotanico,#libroBotanico *{box-sizing:border-box}
#libroBotanico [hidden]{display:none!important}
#libroBotanico :is(button,input,select){font:inherit;color:inherit;background:transparent;min-width:0;cursor:pointer;padding:0;border:0}
#libroBotanico :is(button,input,select):focus-visible{outline:2px solid #ab632d;outline-offset:2px}
#libroBotanico :is(button,select):disabled{opacity:.49;cursor:default}
#libroBotanico svg{height:1.12em;width:1.12em;flex:none;vertical-align:-.19em}
#libroBotanico h2,#libroBotanico h3,#libroBotanico p,#libroBotanico figure{margin:0;padding:0}
#libroBotanico .lb-volumen{
 position:relative;width:min(62em,96vw);height:min(39em,100%);min-height:min(34em,83vh);min-width:0;
 display:grid;grid-template-columns:1fr 1fr;padding:.81em .93em 1.1em;
 border-radius:1.24em 1.24em 1.16em 1.16em;
 background:radial-gradient(#93704444 10%,transparent 35%) 0 0/3px 3px,linear-gradient(95deg,#603724 0%,#48241c 12%,#855735 46%,#421e11 49%,#35160c 50%,#62371f 53%,#553321 74%,#814b2b);
 box-shadow:0 1.8em 2.2em -.8em #0b150fc7,0 .65em .85em -.14em #18120ed9,0 .16em .08em #1d0b06,inset 0 .18em .24em #dd9958b8,inset 0 -.2em .3em #210d05
}
#libroBotanico .lb-volumen:before{content:'';position:absolute;inset:.36em;border:1.5px dashed #d39e63a3;border-radius:.97em;pointer-events:none}
#libroBotanico .lb-volumen:after{content:'';position:absolute;left:50%;top:6%;bottom:6%;width:.85em;transform:translateX(-50%);background:radial-gradient(ellipse closest-side,#3a1f0e 25%,#b39362 46%,transparent 90%) center/100% .43em repeat-y;mask-image:repeating-linear-gradient(#000 0 .44em,transparent .44em 4.28em);pointer-events:none;opacity:.66}
#libroBotanico .lb-hoja{
 overflow:auto;scrollbar-width:thin;scrollbar-color:#ab814e8f transparent;position:relative;display:flex;flex-direction:column;
 min-width:0;min-height:0;gap:.58em;padding:1.27em 2.03em 1.09em;border-radius:2% 7% 6% 2%/1% 3% 2% 1%;
 background:linear-gradient(86deg,#b589431b,#fff6d70d 7%,transparent 87%,#9465351a 94%,#8e5d398c),radial-gradient(ellipse at 35% 45%,#fff8de,var(--papel) 77%,#e9d6af);
 box-shadow:0 2px #c8aa7c,-1px 4px #e2caa2,-1px 5px #9f7a47,-2px 7px #d7bc93,-2px 9px #8b6544,-3px 10px 4px #321b0b,inset 0 0 .76em #8358273d
}
#libroBotanico .lb-hoja:before{content:'';position:absolute;inset:0;pointer-events:none;background-image:var(--fibra)}
#libroBotanico .lb-lista:has(.lb-exlibris){flex:1}
#libroBotanico .lb-exlibris{margin:auto 0 .55em;color:#8e6c3d;text-align:center;padding-top:1em}
#libroBotanico .lb-exlibris svg{display:block;margin:auto;width:83%;height:auto;opacity:.76}
#libroBotanico .lb-exlibris div{font:1.56em/1.1 TintaHoja,Georgia,serif}
#libroBotanico .lb-exlibris span{font:italic .64em/1.1 var(--cuerpo);margin-right:.3em}
#libroBotanico .lb-derecha{
 border-radius:7% 2% 2% 6%/3% 1% 1% 2%;text-align:center;gap:.46em;
 background:linear-gradient(94deg,#82502baa,#98642f25 6%,transparent 14%,#fff9e203 90%,#b68a4928),radial-gradient(ellipse at 68% 47%,#fff9e3,#f7edcf 77%,#e7d5ad);
 box-shadow:0 2px #c8aa7c,1px 4px #e2caa2,1px 5px #9f7a47,2px 7px #d7bc93,2px 9px #8b6544,3px 10px 4px #321b0b,inset 0 0 .76em #83582738
}
#libroBotanico .lb-lomo{position:absolute;left:50%;width:1.2em;top:.9em;bottom:.62em;transform:translateX(-50%);background:linear-gradient(90deg,transparent,#8d603626 39%,#5535198e 50%,#80553434 58%,transparent);pointer-events:none}
#libroBotanico .lb-tablas{position:absolute;left:2em;right:0;top:-2.59em;display:flex;gap:.36em;align-items:flex-end}
#libroBotanico .lb-tablas button{display:inline-flex;gap:.4em;align-items:center;justify-content:center;letter-spacing:.01em;color:#fff4ce;border-radius:.39em .39em 0 0;padding:.55em .92em .88em;box-shadow:inset 0 .11em .07em #ffffff50,inset 0 0 0 .14em #462b1d78,0 -.06em .12em #12180f60;text-shadow:0 .075em .01em #37271999;background:linear-gradient(95deg,#39231949,transparent 12% 87%,#39231949),linear-gradient(var(--tela),var(--tela) 72%,#2c1613);transform:translateY(.24em);transition:transform .18s ease}
#libroBotanico .lb-tablas button:is([aria-pressed=true],:hover){transform:translateY(0);color:#fffadc;box-shadow:inset 0 0 0 .13em #392319ba,inset 0 0 0 .19em #f3d597;filter:brightness(1.12)}
#libroBotanico .lb-tablas button[aria-pressed=true]:after{content:"";width:.42em;height:.42em;transform:rotate(45deg);background:#f3d597;margin-left:.13em}
#libroBotanico .lb-saldo{color:#fbe9ba;margin:0 2.85em .85em auto;font-size:.96em;text-shadow:0 1px 3px #142312,0 1px 6px #142312;align-self:flex-end}
#libroBotanico .lb-salir{position:absolute;right:-.39em;top:-.83em;width:2.25em;height:2.25em;display:grid;place-items:center;background:radial-gradient(ellipse at 27% 15%,#ffe4a4,#bd813f 62%,#70411b);color:#422716;border:.1em solid #4a2814;box-shadow:0 .16em .12em #391e1194,inset 0 0 0 .1em #fff0bf94,inset 0 0 0 .19em #81572b;border-radius:50%;z-index:2}
#libroBotanico .lb-salir:hover{filter:brightness(1.19)}
#libroBotanico .lb-salir svg{width:1.45em;height:1.45em;stroke-width:2.4}
#libroBotanico .lb-capitulo{text-align:center}
#libroBotanico .lb-filete{display:flex;align-items:center;justify-content:center;color:var(--oro);gap:.5em;margin-bottom:.2em}
#libroBotanico .lb-filete .lb-rama{width:2.8em;height:1.05em}
#libroBotanico .lb-filete .lb-rama:last-child{transform:scaleX(-1)}
#libroBotanico .lb-filete:before,#libroBotanico .lb-filete:after{content:'';height:1px;flex:1;background:linear-gradient(to right,transparent,#b38447)}
#libroBotanico .lb-filete:after{transform:rotate(180deg)}
#libroBotanico h2,#libroBotanico h3{color:var(--verde);font-family:var(--titulo);font-size:2.08em;line-height:1.03;font-weight:normal;text-wrap:balance}
#libroBotanico h3{font-size:1.95em}
#libroBotanico .lb-signatura{display:flex;align-items:center;gap:.65em;font-size:.71em;font-weight:bold;letter-spacing:.135em;line-height:1.07;text-transform:uppercase;color:var(--tierra)}
#libroBotanico .lb-signatura:before,#libroBotanico .lb-signatura:after{content:'';height:1px;flex:1;background:var(--borde)}
#libroBotanico .lb-buscar{display:flex;align-items:center;gap:.45em;border-bottom:1px solid var(--borde);padding:.35em .38em;color:#66512d;background:linear-gradient(90deg,#d6bb7f11,#bb96511b,#d6bb7f11)}
#libroBotanico .lb-buscar input{font-size:.98em;flex:1;cursor:text}
#libroBotanico .lb-buscar input:focus-visible{outline:none}
#libroBotanico .lb-buscar:focus-within{box-shadow:0 1.5px var(--oro)}
#libroBotanico .lb-buscar input::placeholder{font-style:italic;color:#755d40}
#libroBotanico .lb-filtros{display:grid;grid-template-columns:1.42fr .84fr 1fr;gap:.55em}
#libroBotanico .lb-filtros select{border-bottom:1px solid #a2764091;border-radius:0;font-size:.88em;padding:.2em 0 .36em}
#libroBotanico .lb-filtros select option{background:#ffedca;color:#23362a}
#libroBotanico .lb-lista{display:flex;flex-direction:column;gap:.03em}
#libroBotanico .lb-linea{display:flex;align-items:center;justify-content:space-between;gap:.48em;font-size:.9em}
#libroBotanico .lb-linea button,#libroBotanico .lb-texto{color:var(--tierra);text-decoration:underline;text-decoration-color:#b88855;text-underline-offset:.18em}
#libroBotanico .lb-linea button[aria-pressed=true]{color:var(--verde);font-weight:bold}
#libroBotanico .lb-linea button:hover{color:#b0622b}
#libroBotanico .lb-fila{display:flex;align-items:center;gap:.65em;width:100%;text-align:left;padding:.38em .45em;border-bottom:1px dotted #ae8c57a6;min-height:2.57em}
#libroBotanico .lb-fila>span:first-of-type{flex:1;min-width:0;overflow-wrap:anywhere}
#libroBotanico .lb-fila i{display:block;font-size:.8em;color:#72542d;margin-top:.13em}
#libroBotanico .lb-fila svg{color:var(--oro);margin-left:.05em}
#libroBotanico .lb-fila[aria-pressed=true]{background:linear-gradient(90deg,#b99a5422,#bc995859 14%,#bc995843 80%,#bc995811);color:#194936}
#libroBotanico .lb-fila[aria-pressed=true]>span:first-of-type{font-weight:bold}
#libroBotanico .lb-fila[aria-pressed=true] svg{color:var(--verde)}
#libroBotanico .lb-fila:hover{background-color:#b9a26f2e}
#libroBotanico .lb-estado{font-size:.84em;color:#6b5634;flex:none}
#libroBotanico .lb-disponible{color:#21583f;font-weight:bold}
#libroBotanico .lb-paginas{display:flex;align-items:center;justify-content:space-between;gap:.42em;font-size:.9em;border-top:1px solid var(--borde);padding:.37em 0 .12em;margin-top:auto;color:#715027}
#libroBotanico .lb-paginas button{padding:.25em}
#libroBotanico .lb-paginas svg{stroke-width:2.3}
#libroBotanico .lb-paginas button:not(:disabled):hover{color:var(--verde);text-decoration:underline}
#libroBotanico .lb-cita{padding:.3em .59em .51em;border-left:2px solid var(--oro);background:linear-gradient(90deg,#d6bc7f44,transparent)}
#libroBotanico .lb-cita p{font-style:italic;font-size:1.04em;margin-top:.3em;line-height:1.26}
#libroBotanico .lb-cita strong{color:var(--verde);font-size:1.12em}
#libroBotanico .lb-cita button{font-size:.95em}
#libroBotanico .lb-latin{font-size:.94em;font-style:italic;line-height:1.1;color:#715639}
#libroBotanico .lb-ilustracion{flex:1;min-height:7.15em;max-height:15em;position:relative;display:grid;place-items:center;isolation:isolate}
#libroBotanico .lb-ilustracion:before{content:'';position:absolute;height:90%;aspect-ratio:1;max-width:90%;border-radius:50%;border:1px solid #b2935544;outline:1px dashed #ad8d5040;outline-offset:.3em;background:radial-gradient(ellipse,#decc8e64,#c6d59732 74%,transparent)}
#libroBotanico .lb-ilustracion canvas{height:100%;width:100%;object-fit:contain;position:absolute;inset:0;pointer-events:none;filter:drop-shadow(.22em .28em .14em #4a3c211e);opacity:0}
#libroBotanico .lb-ilustracion canvas.impresa{opacity:1;animation:lb-tinta .24s ease-in-out}
#libroBotanico .lb-girar{position:absolute;right:.2em;bottom:.2em;padding:.4em;color:var(--tierra);border:1px solid var(--borde);border-radius:50%;display:grid;place-items:center}
#libroBotanico .lb-girar:hover{background:#d9bc8163}
#libroBotanico .lb-cuidados{display:flex;justify-content:space-around;gap:.54em;border-block:1px solid var(--borde);padding:.42em 0;font-size:.94em;color:var(--verde);font-weight:bold}
#libroBotanico .lb-cuidados svg{margin-right:.3em}
#libroBotanico .lb-notas{font-size:.93em;line-height:1.25;text-align:left;display:grid;gap:.36em}
#libroBotanico .lb-notas p:first-letter{text-transform:uppercase}
#libroBotanico .lb-notas strong{color:#774329}
#libroBotanico .lb-pie{display:flex;flex-direction:column;align-items:stretch;gap:.48em;margin-top:auto;border-top:1px solid var(--borde);padding-top:.5em}
#libroBotanico .lb-pie .lb-linea{font-size:.92em}
#libroBotanico .lb-pie p,#libroBotanico .lb-ayuda{font-size:.93em;line-height:1.25;text-align:center}
#libroBotanico .lb-boton{display:inline-flex;align-items:center;justify-content:center;gap:.6em;background:linear-gradient(#326049,#174535);border:.1em solid #18392c;box-shadow:0 .11em .17em #4c3a2354,inset 0 0 0 .06em #cfb47b,inset 0 0 0 .21em #113c2b73;border-radius:.32em;padding:.56em .92em;color:#fff1cb;text-shadow:0 .06em .09em #102c24;font-size:1.04em}
#libroBotanico .lb-boton:not(:disabled):hover{filter:brightness(1.16)}
#libroBotanico .lb-boton:not(:disabled):active{transform:translateY(.1em)}
#libroBotanico .lb-vacio{display:grid;justify-items:center;gap:.83em;text-align:center;margin:auto 0;padding:1.2em;font-size:1.05em;line-height:1.34;text-wrap:balance}
#libroBotanico .lb-vacio>svg{width:3.2em;height:3.2em;color:var(--oro);stroke-width:1.1}
#libroBotanico .lb-vacio p{max-width:23em}
#libroBotanico .lb-indicacion{position:absolute;left:50%;bottom:-2.8em;max-width:94%;width:max-content;transform:translateX(-50%);text-align:center;color:#ffedc4;background:#203e32f2;border:1px solid #dab876;padding:.39em 1.13em;box-shadow:0 .12em .5em #0e170f85;border-radius:.36em;z-index:3}
#libroBotanico .lb-indicacion:empty{display:none}
#libroBotanico .lb-aviso{font-size:.9em;color:#8f3821;font-weight:bold}
#libroBotanico .lb-fases{display:flex;gap:.2em;align-items:center;justify-content:space-around;margin:.22em 0}
#libroBotanico .lb-fases>span{display:grid;justify-items:center;gap:.45em;font-size:.81em;color:#836139}
#libroBotanico .lb-fases svg{font-size:1.25em}
#libroBotanico .lb-fases .lb-hecha{color:var(--verde);font-weight:bold}
#libroBotanico .lb-fases i{flex:1;height:1px;background:var(--borde)}
@keyframes lb-entrar{from{opacity:0;transform:translateY(.6em)}}
@keyframes lb-tinta{from{opacity:.2;transform:rotate(-1deg) scale(.98)}}
@media(max-height:620px),(max-width:900px){
 #libroBotanico{padding:3.1em .65em 1em;font-size:clamp(12.5px,min(1.55vw,2.38vh),16px)}
 #libroBotanico .lb-volumen{height:100%;max-height:44em;min-height:0;width:min(72em,97vw)}
 #libroBotanico .lb-hoja{padding:1.09em 1.53em .88em;gap:.4em}
 #libroBotanico .lb-ilustracion{min-height:6em}
 #libroBotanico .lb-indicacion{bottom:1.15em}
 #libroBotanico .lb-tablas button{padding-inline:.65em}
}
@media(max-width:720px){
 #libroBotanico .lb-tablas{left:.5em;gap:.19em}
 #libroBotanico .lb-tablas button{padding-inline:.66em}
 #libroBotanico .lb-tablas svg{display:none}
 #libroBotanico .lb-saldo{font-size:.83em}
 #libroBotanico .lb-filtros{grid-template-columns:1fr 1fr}
 #libroBotanico .lb-filtros select:first-child{grid-column:span 2}
 #libroBotanico .lb-fila{gap:.36em}
 #libroBotanico .lb-fila svg{display:none}
 #libroBotanico .lb-hoja{padding-inline:1em}
}
@media(max-width:560px){
 #libroBotanico{font-size:clamp(13px,3.65vw,16px);padding:5em .26em .5em}
 #libroBotanico .lb-volumen{display:block;max-height:unset}
 #libroBotanico .lb-volumen:after,#libroBotanico .lb-lomo{display:none}
 #libroBotanico .lb-hoja{height:100%;padding:1em 1.3em;gap:.54em}
 #libroBotanico .lb-tablas{top:-2.44em;left:.46em;gap:.11em}
 #libroBotanico .lb-tablas button{padding:.64em .44em 1em;font-size:.89em}
 #libroBotanico .lb-tablas button[aria-pressed=true]:after{display:none}
 #libroBotanico .lb-saldo{position:absolute;bottom:100%;left:1em;font-size:1em}
 #libroBotanico .lb-salir{right:.13em;top:-2.9em;width:1.95em;height:1.95em}
 #libroBotanico .lb-filtros{grid-template-columns:1.42fr .84fr 1fr}
 #libroBotanico .lb-filtros select:first-child{grid-column:unset}
 #libroBotanico .lb-fila{min-height:3.22em}
 #libroBotanico .lb-fila:after{content:'›';font-size:1.4em;color:var(--tierra)}
 #libroBotanico:not(.lb-detalle) .lb-derecha,#libroBotanico.lb-detalle .lb-izquierda{display:none}
}
@media(min-width:561px){#libroBotanico .lb-volver{display:none}}
@media(prefers-reduced-motion:reduce){#libroBotanico,#libroBotanico *{animation:none!important;transition:none!important}}
`
