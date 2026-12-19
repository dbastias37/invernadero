export const estilo=`
#mercadoSH,#mercadoSH *{box-sizing:border-box}
#mercadoSH{font:15px/1.4 "Segoe UI",Arial,sans-serif;--verde:#164539;--fino:#496159;--papel:#fffdf6;--hoja:#e4ecd9;--borde:#d6dcca;--oxido:#97432b;color:var(--verde);font-variant-numeric:tabular-nums}
#mercadoSH [hidden]{display:none!important}
#mercadoSH button,#mercadoSH select,#mercadoSH input{font:inherit;color:inherit;cursor:pointer;border:1px solid var(--borde);background:var(--papel);border-radius:8px;padding:8px 12px}
#mercadoSH button{font-weight:600}
#mercadoSH :focus-visible{outline:3px solid #d67e44;outline-offset:2px}
#mercadoSH button:hover:not(:disabled){background:var(--hoja);color:var(--verde)}
#mercadoSH button:disabled{opacity:.52;cursor:auto}
#mercadoSH #preciosAbrir{background:#163e33f5;border:1px solid #f6f2dc66;box-shadow:0 3px 15px #112b2633;color:#fffdf1;position:fixed;top:17px;left:18px;padding:10px 14px;display:flex;gap:12px;align-items:center;text-align:left;z-index:3}
#mercadoSH #preciosAbrir:hover{color:#effab1;background:#164537}
#mercadoSH #preciosAbrir span{font-size:12px;color:#ecedc8;font-weight:500}
#mercadoSH #preciosAbrir svg{width:24px;height:24px}
#mercadoSH #preciosAbrir strong{font-size:14px}
#mercadoSH .flota{position:fixed;left:50%;transform:translateX(-50%);box-shadow:0 3px 14px #082f2740;text-align:center;pointer-events:none;max-width:92vw;width:max-content;z-index:4}
#mercadoSH #pistaPrecio{bottom:5%;background:#123c32f0;color:#fffef3;padding:9px 17px;border:1px solid #f3e7b279;border-radius:30px;font-size:clamp(13px,1.05vw,17px)}
#mercadoSH #pistaPrecio b{color:#eff8ac}
#mercadoSH #avisoPrecio{top:9%;border-radius:10px;background:#fff4d6;padding:10px 16px;font-weight:600}
#mercadoSH #idea{padding:11px 16px 14px;border-radius:21px;background:var(--papel);width:min(267px,72vw);transform:translate(-50%,-100%);font-size:16px;line-height:1.29;filter:drop-shadow(0 3px 4px #133d301c)}
#mercadoSH #idea:before,#mercadoSH #idea:after{content:"";position:absolute;left:47%;top:calc(100% + 3px);width:12px;height:12px;border-radius:50%;background:inherit}
#mercadoSH #idea:after{left:50.5%;width:6px;height:6px;top:calc(100% + 17px)}
#mercadoSH #idea b{display:block;font-size:12px;letter-spacing:1px;text-transform:uppercase;margin-bottom:4px}
#mercadoSH #idea[data-gesto=caro],#mercadoSH #idea[data-gesto=duda]{background:#fff0cf;color:#793820}
#mercadoSH #idea[data-gesto=gusto]{background:#eff8db}
#mercadoSH dialog{padding:0;border:0;border-radius:19px;max-height:94dvh;width:min(917px,96vw);max-width:96vw;background:var(--papel);color:inherit;overflow:auto;box-shadow:0 26px 80px #0e2d2988;scrollbar-width:thin}
#mercadoSH dialog::backdrop{background:#0c2b26a8;backdrop-filter:blur(4px)}
#mercadoSH header,#mercadoSH footer,#mercadoSH .linea,#mercadoSH nav{display:flex;align-items:center;gap:12px}
#mercadoSH header{background:#143f34;color:#fdf6dd;padding:20px 27px;gap:16px}
#mercadoSH header svg{width:45px;height:50px}
#mercadoSH header small{font-size:10px;letter-spacing:2px;color:#cbdba3;font-weight:700}
#mercadoSH h1{margin:0;font:normal 31px/1.15 Georgia,serif;letter-spacing:-.4px}
#mercadoSH #pCerrar{margin-left:auto;background:#ffffff0c;color:#fffae7;border:1px solid #cbdbb568;font-size:13px}
#mercadoSH #pCerrar:hover{color:#133d31;background:#fffae7}
#mercadoSH .hojas{display:grid;grid-template-columns:46% 54%}
#mercadoSH .hojas>section,#mercadoSH form{min-width:0;padding:22px 26px 18px}
#mercadoSH form{background:#f2f1e6;border-right:1px solid #e0dece}
#mercadoSH label{font-size:12px;display:block;font-weight:700;letter-spacing:.35px}
#mercadoSH select{width:100%;margin-top:6px;font-weight:500;font-size:14px;text-overflow:ellipsis}
#mercadoSH #pInicio{text-align:center;padding:8px}
#mercadoSH #pInicio p{font-size:15px}
#mercadoSH #pInicio h2{font:normal 28px Georgia,serif;margin:18px 0 12px}
#mercadoSH #pIlustra{display:flex;justify-content:center;align-items:center;margin:4px auto 0}
#mercadoSH #pIlustra img{width:28%;border:4px solid #fff9e8;border-radius:50%;box-shadow:0 3px 8px #5d472827}
#mercadoSH #pIlustra img:nth-child(2){width:34%;margin:0 -9px;z-index:1}
#mercadoSH #pMuestras,#mercadoSH #pCultivar{width:100%;margin-top:10px}
#mercadoSH #pMuestras{background:#184637;color:#fffdf0}
#mercadoSH #pMuestras:hover{background:#325e4c}
#mercadoSH #pPaginas{display:flex;align-items:center;justify-content:space-between;font-size:12px;margin-top:10px}
#mercadoSH #pPaginas button{padding:4px 10px}
#mercadoSH #pFiltro{width:100%;margin-bottom:6px;cursor:text}
#mercadoSH td img{border-radius:7px}
#mercadoSH .marbete{position:relative;margin:22px 0 12px;filter:drop-shadow(0 3px 3px #61450d20)}
#mercadoSH .marbete:before{content:"";position:absolute;height:24px;width:3px;border-radius:2px;background:#b18449;box-shadow:3px 0 0 #e9c88d;z-index:1;left:calc(50% - 3px);top:-13px;transform:rotate(-6deg)}
#mercadoSH .papel{background:radial-gradient(circle at 50% 13px,#6f4d2d 0 4px,#d1a264 5px 7px,transparent 8px),linear-gradient(140deg,#ffeeca,#ffe6ba);clip-path:polygon(7% 0,93% 0,100% 13%,100% 100%,0 100%,0 13%);border:1px solid #d8b783;border-radius:5px;text-align:center;padding:24px 12px 13px}
#mercadoSH #especiePrecio{font:normal 24px/1.2 Georgia,serif}
#mercadoSH .importe{display:flex;justify-content:center;align-items:center;gap:5px;margin:5px auto}
#mercadoSH .importe input,#mercadoSH .importe span{font:600 36px/1.2 Georgia,serif}
#mercadoSH .importe input{border:0;border-bottom:1px dashed #9f8550;border-radius:0;cursor:text;width:5.2em;padding:0 0 2px;background:transparent;text-align:center}
#mercadoSH .importe button{background:#fff8e794;border-color:#b99e6f;padding:5px 10px;font-size:18px}
#mercadoSH #delta{font-size:13px;font-weight:600;min-height:18px}
#mercadoSH .alto{color:var(--oxido)}
#mercadoSH .linea{justify-content:space-between;font-size:14px}
#mercadoSH .linea button{background:transparent;font-size:13px;padding:6px 10px}
#mercadoSH #precioEnviar,#mercadoSH #pTienda{background:var(--verde);color:#fffef2;border-color:var(--verde)}
#mercadoSH #precioEnviar{width:100%;margin-top:14px;padding:11px;font-size:16px}
#mercadoSH #precioEnviar:hover,#mercadoSH #pTienda:hover{background:#34634e;color:#fff}
#mercadoSH .alternas{justify-content:center;display:flex;gap:12px}
#mercadoSH .alternas button{border:0;color:#355a42;background:transparent;padding:8px 1px 2px;font-size:13px;text-decoration:underline;text-underline-offset:3px}
#mercadoSH .alternas #pQuitar{color:var(--oxido)}
#mercadoSH nav{border-bottom:1px solid var(--borde);gap:clamp(10px,1.42vw,21px);margin-bottom:8px;flex-wrap:wrap}
#mercadoSH nav button{padding:0 1px 8px;color:#5b7060;font-size:15px;background:none;font-weight:600;border:0;border-radius:0;border-bottom:3px solid transparent}
#mercadoSH nav [aria-pressed=true]{color:var(--verde);border-bottom-color:#ad6039}
#mercadoSH table{width:100%;border-collapse:collapse;text-align:right;font-size:14px}
#mercadoSH th{color:var(--fino);font-size:12px;font-weight:500}
#mercadoSH td,#mercadoSH th{padding:5px 8px}
#mercadoSH td{border-bottom:1px solid #17493712}
#mercadoSH td:first-child,#mercadoSH th:first-child{text-align:left}
#mercadoSH tr.actual{background:var(--hoja)}
#mercadoSH td button{background:none;padding:0;display:flex;align-items:center;gap:7px;width:100%;border:none;text-align:left}
#mercadoSH td img{width:34px;height:34px;object-fit:contain}
#mercadoSH tr:hover{background:#e9eddc}
#mercadoSH tr{cursor:pointer}
#mercadoSH p{font-size:13px;line-height:1.4;color:var(--fino);margin:10px 0 0}
#mercadoSH #pDetalle{color:var(--oxido);font-weight:600}
#mercadoSH #historial{overflow:auto;max-height:343px;scrollbar-width:thin}
#mercadoSH article{border-bottom:1px solid var(--borde);padding:10px 0}
#mercadoSH article b{font-size:12px;color:var(--fino)}
#mercadoSH article p{margin:3px 0 0;color:var(--verde);font:17px/1.3 Georgia,serif}
#mercadoSH footer{padding:14px 26px;border-top:1px solid var(--borde);background:#f8f8f0;justify-content:space-between;flex-wrap:wrap}
#mercadoSH footer b{font-size:16px}
#mercadoSH footer span{font-size:13px;color:var(--fino)}
#mercadoSH #pTienda{padding:8px 15px;font-size:14px}
@media(max-width:760px){
 #mercadoSH .hojas{grid-template-columns:1fr}
 #mercadoSH .hojas>section,#mercadoSH form,#mercadoSH footer,#mercadoSH header{padding:14px 16px}
 #mercadoSH h1{font-size:24px}
 #mercadoSH header svg,#mercadoSH #preciosAbrir svg{display:none}
 #mercadoSH #preciosAbrir{padding:8px;left:8px;top:10px}
 #mercadoSH #preciosAbrir span{display:none}
 #mercadoSH td,#mercadoSH th{padding:4px}
 #mercadoSH td img{width:29px;height:29px}
 #mercadoSH dialog{width:min(460px,96vw)}
 #mercadoSH footer{gap:6px}
}
@media(max-height:680px) and (min-width:761px){
 #mercadoSH header,#mercadoSH footer{padding:10px 20px}
 #mercadoSH .hojas>section,#mercadoSH form{padding:14px 20px 10px}
 #mercadoSH td img{width:29px;height:29px}
 #mercadoSH h1{font-size:25px}
}
`
