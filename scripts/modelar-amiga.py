"""Escultura volumétrica propia en centímetros. Ejecutar en la raíz con numpy y vtk."""
import vtk as v, numpy as np, base64
from vtk.util.numpy_support import numpy_to_vtk,vtk_to_numpy
step=.255
x,y,z=np.ogrid[-12:12:step,-2:43:step,-57:32:step]
x,y,z=[k.astype('f') for k in (x,y,z)]
u=abs(x)
def oval(cx,cy,cz,a,b,c,axis=x):
 return (np.sqrt(((axis-cx)/a)**2+((y-cy)/b)**2+((z-cz)/c)**2)-1)*np.minimum(np.minimum(a,b),c)
def blend(a,b,k):
 return np.minimum(a,b)-np.maximum(k-abs(a-b),0)**2/(4*k)
def merge(*parts,k=1):
 r=parts[0]
 for p in parts[1:]:r=blend(r,p,k)
 return r
def stroke(a,b,r,s,axis=u):
 i,j,l=a;dx,dy,dz=np.subtract(b,a).astype('f')
 t=np.clip(((axis-i)*dx+(y-j)*dy+(z-l)*dz)/(dx*dx+dy*dy+dz*dz),0,1)
 return np.sqrt((axis-i-t*dx)**2+(y-j-t*dy)**2+(z-l-t*dz)**2)-r-(s-r)*t
# Perfil dorsal, lomo, flancos, caja torácica y gorguera.
body=merge(oval(0,19.9,.4,6.34,7.04,17.9),oval(0,20.25,-11.1,7,7.8,9.15),
 oval(0,19.4,9.4,6.42,8.44,8.6),stroke((0,20.4,11),(0,26.4,17),6.12,5.30),k=2.32)
# Amiga 3.0. Proporciones medidas en An Animated Cat de Evil_Katz (ver README).
# En la referencia la trufa está a 16 unidades del suelo, los ojos a 16.89
# y las puntas a 20.73. Se conserva la unión con el cuello y el plano del labio.
# La bóveda y los pómulos se resuelven antes del maxilar. La mandíbula
# se afina al llegar al mentón y cada almohadilla tiene su volumen propio.
head=merge(oval(0,28.58,19.62,7.04,6.63,6.73),oval(0,27.24,20.34,6.76,4.16,6.03),
 oval(0,24.82,23.5,3.67,2.56,3.86),oval(0,23.28,25.72,1.91,1.14,2.14),k=1.48)
head=merge(head,oval(1.38,25.48,26.08,2.03,1.52,2.24,u),
 stroke((0,26.44,27.18),(0,30.04,25.06),.996,.93,x),k=.81)
# Reborde supraorbitario blando, arco cigomático y cuenca almendrada.
head=blend(head,stroke((1.96,30.63,25.19),(5.12,30.47,23.42),.58,.72),1.46)
head=blend(head,oval(3.45,27.38,23.13,2.24,1.71,1.98,u),1.18)
head=-blend(-head,oval(3.16,28.72+.097*(u-3.16),26.04-.43*(u-3.16),1.89,1.51,1.21,u),.4)
head=-blend(-head,oval(0,24.07,28.38,1.61,.24,1.14),.15)
# Pabellones de borde fino con concha, pliegue interior y punta redondeada.
t=np.clip((y-30.73)/8.1,0,1)
ear=(np.sqrt(((u-4.31-2.6*t)/1.02)**2+((z-19.28-1.64*t+.32*(u-5))/.72)**2)-3.49+2.65*t+.61*t**7)*.81
ear=np.maximum(ear,np.maximum(30.73-y+.52*np.maximum(0,u-6),y-38.78))
cup=oval(5.0+1.71*t,34.91,21.48+.88*t-.32*(u-5),2.63-1.49*t,3.36,1.77,u)
ear=-blend(-ear,cup,.28)
ear=blend(ear,stroke((6.82,32.52,20.39),(6.94,34.67,19.88),.42,.12),.46)
head=blend(head,ear,1.16)
def toes(a,b):
 r=oval(a,1.41,b,1.94,1.55,2.58,u)
 for i in range(4):r=blend(r,oval(a+.91*(i-1.5),1.04,b+1.96-.39*abs(i-1.5),.69,1.04,1.44,u),.14)
 return r
front=merge(oval(4.66,18.83,10.53,2.84,7.19,3.62,u),stroke((4.54,19.3,11),(4.93,12,8.9),2.56,2.05),stroke((4.93,12,8.9),(4.7,3,12),2.01,1.4),toes(4.7,13.1),k=1)
hind=merge(oval(4.54,17.5,-11.69,3.5,8.14,5.97,u),stroke((4.9,16,-11),(5.26,11.5,-8.9),3.62,2.74),stroke((5.26,11.5,-8.9),(5.1,6.2,-14.2),2.68,1.65),stroke((5.1,6.2,-14.2),(5,2.1,-11.6),1.56,1.4),toes(5,-10.6),k=1.12)
tail=stroke((0,22.4,-17),(0,22.4,-51),1.88,1.31)
tail+=.015*np.cos(z*2.62)
field=np.maximum(-y,merge(body,head,front,hind,tail,k=1.8))
img=v.vtkImageData();img.SetDimensions(*field.shape);img.SetOrigin(-12,-2,-57);img.SetSpacing(step,step,step);img.GetPointData().SetScalars(numpy_to_vtk(field.ravel(order='F'),deep=True))
mc=v.vtkFlyingEdges3D();mc.SetInputData(img);mc.SetValue(0,0);mc.Update()
dc=v.vtkQuadricDecimation();dc.SetInputConnection(mc.GetOutputPort());dc.SetTargetReduction(1-35200/mc.GetOutput().GetNumberOfCells());dc.VolumePreservationOn();dc.Update()
out=dc.GetOutput();verts=vtk_to_numpy(out.GetPoints().GetData());faces=vtk_to_numpy(out.GetPolys().GetConnectivityArray()).reshape(-1,3)
edges=np.sort(np.vstack([faces[:,[i,(i+1)%3]] for i in range(3)]),axis=1)
print('Malla',verts.shape,faces.shape,'Euler',len(verts)-len(np.unique(edges,axis=0))+len(faces))
assert np.all(np.unique(edges,axis=0,return_counts=True)[1]==2)
# Asignar centros articulares sobre la misma isosuperficie.
from scipy.ndimage import map_coordinates
def sample(field):return map_coordinates(field,((verts-[-12,-2,-57])/step).T,order=1)
S,H,F,B,T=[sample(f) for f in (body,head,front,hind,tail)]
x,y,z=verts.T;u=abs(x);side=(x>0).astype(int)
W=np.zeros((len(x),34))
def ramp(a,b,x):
 r=np.clip((x-a)/(b-a),0,1);return r*r*(3-2*r)
def weight(i,w):W[np.arange(len(x)),i]+=w
def chain(start,t,n,w):
 t=np.clip(t,0,n-1.001);b=t.astype(int);weight(start+b,w*(1-t+b));weight(start+b+1,w*(t-b))
h=ramp(7,16,z)*ramp(13,21,y)*np.maximum(ramp(-4.65,3.32,S-H),ramp(17,22,z));ear=ramp(31.8,36.7,y)*ramp(2.5,5.7,u)
weight(4,h*(1-ear));weight(5+side,h*ear)
f=ramp(2,6,z)*ramp(-3.2,3.1,S-F)*ramp(25,14.3,y)*(1-h)
b=ramp(-2,-6,z)*ramp(-3.8,2.4,S-B)*ramp(25,15,y)*(1-h)
chain(7+side*4,np.interp(y,[1.76,3.13,4.84,9.7,14.3,20],[3,2.56,1,1,0,0]),4,f)
chain(15+side*4,np.interp(y,[1.9,3.8,4.9,7.8,9.4,13.9,20],[3,2.18,2,1,1,0,0]),4,b)
tailw=ramp(-13,-17,z)*ramp(-1.6,1.85,S-T)*(1-h)
chain(23,(-z-17)/3.4,11,tailw)
chain(0,(z+12)/8,4,1-h-f-b-tailw)
idx=np.argsort(-W,axis=1)[:,:4]
weights=np.take_along_axis(W,idx,axis=1)
weights=np.maximum(0,weights);weights/=weights.sum(1)[:,None]
# Calicó de Amiga. Máscara, lista irregular, babero, guante derecho y calcetines.
noise=.39*np.sin(x*1.48+z*.87)+.37*np.sin(z*1.65-y*.94)+.18*np.cos(y*2.8-x*2)
gold=np.maximum.reduce([3.62-abs(z-8.9+.37*x+1.54*np.sin(y*.65))-.53*np.maximum(0,25-y),1.79-abs(z-4+.27*y-.38*x+1.2*np.cos(x)),3.05-abs(z+12+.25*x+2*np.sin(y*.5))-.48*abs(y-18),2.4-abs(y-13.4)-.45*abs(z+9)])
gold=np.where(z< -19,1.17-abs((z+26)%12-6)-.049*abs(z+20),gold)
white=np.maximum.reduce([y*0-12,12.3-y-.16*abs(z),z-13.8-.52*(y-18),1.95-abs(z-13)+.4*np.cos(x)])
white=np.where(f>.45,np.where(x>0,15.8-y+.56*np.sin(z),3.46-y),white)
white=np.where(b>.5,6.4-y+.6*np.sin(x),white)
mask=(h>.48)
# Lista crema que se abre en las mejillas y una salpicadura de canela
# asimétrica. La pigmentación sigue el relieve del hueso y del morro.
lista=3.47-abs(x+.11+.24*np.sin(.74*y))-.56*np.maximum(y-25.38,0)-.29*np.maximum(24.3-z,0)
lista=np.maximum(lista,26.04-y-.46*abs(u-3.5)-.59*np.maximum(23-z,0))
white=np.where(mask,np.maximum(lista,23.69-y+np.minimum(z-19,0)),white)
cobre=np.maximum.reduce([1.19-abs(x-.58-.4*(y-30))-.31*abs(y-30.18),
 2.55-np.hypot((x-3.87+.42*(y-31.9))*.93,(y-31.9)*1.09)-.32*np.maximum(21-z,0),
 .89-abs(x-5.44)-.23*abs(y-28.75),.6-abs(x+4.27)-.46*abs(y-34.23),
 .91-abs(x+6.47)-.41*abs(y-36)])
gold=np.where(mask,cobre,gold)
gold=np.where((x<0)&(f>.58),-4,gold)
def paint(c,a,b):return a+(b-np.array(a))*c[:,None]
c=paint(ramp(-.49,.55,gold+.85*noise),[53,45,43],[211,136,74])
c=paint(ramp(-.48,.48,white+.36*noise),c,[250,241,223])
c=paint(ramp(33.14,34.72,y)*ramp(19.66,20.29,z+.35*(u-5))*ramp(2.4,1.14,abs(u-5.83-.3*(y-35))),c,[196,128,117])
# Oclusión de junta, contrapelo en carrillos, babero y cejas.
# Pliegue del párpado, lagrimal y pelo corto del tabique.
a=np.hypot(u-3.16,1.24*(y-28.72-.097*(u-3.16)))
c=paint(.79*ramp(2.43,1.55,a)*ramp(22,24,z),c,[20,14,19])
c=paint(.54*ramp(2.52,1.9,a)*ramp(1.4,1.9,a)*ramp(22.5,25,z)*ramp(29.5,27.3,y),c,[183,144,106])
c=paint(.30*ramp(1.26,.32,abs(y-30.91-.10*(u-3)))*ramp(2,3,u)*ramp(6,4,u)*ramp(21,24,z),c,[157,111,77])
c=paint(.77*ramp(32.4,34.5,y)*ramp(2.56,1.12,abs(u-6-.26*(y-35)))*ramp(18.52,19.84,z),c,[185,113,97])
c=paint(.11*ramp(26,28.3,z)*ramp(26.3,25.6,y)*ramp(23.4,24.65,y),c,[129,88,66])
d=.65+.35*ramp(0,3,y)
d*=1-.15*ramp(4,0,u)*ramp(18,9,y)-.095*ramp(18,11,y)*ramp(11,5,abs(z))
d+=.075*np.sin(.39*x+.5*y)*np.sin(.53*z)+.036*noise
c=np.clip(c*d[:,None],0,255)
assert len(x)%2==0
blob=b''.join([np.round(verts*500).astype('<i2').tobytes(),c.astype('u1').tobytes(),idx.astype('u1').tobytes(),np.round(weights*255).astype('u1').tobytes(),faces.astype('<u2').tobytes()])
open('src/amiga/piel.js','w').write('export const n='+str(len(x))+', datos="'+base64.b64encode(blob).decode()+'"\n')
