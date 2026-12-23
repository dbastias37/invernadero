// La bandeja de rescate y el cultivo parten con la misma ficha sanitaria.
export const fresco=()=>({N:58,P:55,K:60,micro:50,ph:6.5,aire:95,sales:0,maleza:false})
export const nuevo=(p,medio)=>({...fresco(),...medio,edad:p.edad,estres:0,exposicion:{},revisiones:0})
