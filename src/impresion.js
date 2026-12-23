import * as T from 'three'

// Las medidas de imprenta siguen en las coordenadas del diseño. Los glifos y
// trazos se rasterizan directamente a la resolución final, sin ampliar píxeles.
export function lienzoImpreso(w,h,ancho){
 const papel=document.createElement('canvas')
 papel.width=ancho;papel.height=Math.round(ancho*h/w)
 const b=papel.getContext('2d')
 b.scale(papel.width/w,papel.height/h)
 b.imageSmoothingQuality='high'
 return papel
}

// Los mipmaps suavizan los trazos finos a distancia. La anisotropía conserva
// el detalle al leer el papel de costado o sobre un mesón.
export function texturaImpresa(papel){
 const map=new T.CanvasTexture(papel)
 map.colorSpace=T.SRGBColorSpace
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 map.anisotropy=8
 return map
}
