// Windows x64. Aplicación de escritorio sin dependencias de runtime de C.
typedef unsigned short W;
typedef unsigned int D;
typedef void* H;
typedef const W* S;
typedef unsigned long long U;
typedef struct {D cb; W *reserved,*desktop,*title; D x,y,w,h,cols,rows,fill,flags; W show,n; H unused,in,out,err;} Startup;
typedef struct {H process,thread;D pid,tid;} Process;
extern H GetProcessHeap(void);
extern H HeapAlloc(H,D,U);
extern int SHGetFolderPathW(H,int,H,D,W*);
extern int UrlCreateFromPathW(S,W*,D*,D);
extern int CreateDirectoryW(S,H);
extern D GetFileAttributesW(S);
extern H CreateFileW(S,D,D,H,D,D,H);
extern int WriteFile(H,const void*,D,D*,H);
extern int MoveFileExW(S,S,D);
extern int DeleteFileW(S);
extern int CloseHandle(H);
extern H FindResourceW(H,S,S);
extern H LoadResource(H,H);
extern H LockResource(H);
extern D SizeofResource(H,H);
extern int CreateProcessW(S,W*,H,H,int,D,H,S,Startup*,Process*);
extern void ExitProcess(D);
extern int MessageBoxW(H,S,S,D);

static void fallo(S motivo){
 MessageBoxW(0,motivo,L"Invernadero",16);
 ExitProcess(1);
}
static W *copiar(W *dest,S s){
 while(*s)*dest++=*s++;
 *dest=0;
 return dest;
}
static int navegador(W *dest,int folder,S final){
 if(SHGetFolderPathW(0,folder,0,0,dest)!=0)return 0;
 W *fin=dest;
 while(*fin)fin++;
 copiar(fin,final);
 D attr=GetFileAttributesW(dest);
 return attr!=0xffffffff && !(attr&16);
}
typedef struct {
 W raiz[512],archivo[512],temporal[512],app[512],url[2048],cmd[4096];
 Startup si;
 Process pi;
} Datos;
void start(void){
 Datos *d=HeapAlloc(GetProcessHeap(),8,sizeof(Datos));
 if(!d)fallo(L"Falta memoria para abrir el juego.");
 if(SHGetFolderPathW(0,0x1c,0,0,d->raiz)!=0)fallo(L"No se encontró la carpeta de datos locales.");
 W *fin=d->raiz;
 while(*fin)fin++;
 if(fin-d->raiz>203)fallo(L"La ruta de datos locales es demasiado larga.");
 copiar(fin,L"\\Invernadero");
 CreateDirectoryW(d->raiz,0);
 copiar(copiar(d->archivo,d->raiz),L"\\Invernadero.html");
 copiar(copiar(d->temporal,d->raiz),L"\\Inicio.tmp");
 H r=FindResourceW(0,(S)101,(S)10);
 if(!r)fallo(L"Falta el archivo del juego. Vuelve a descargar el launcher.");
 D n=SizeofResource(0,r),escritos=0;
 H contenido=LockResource(LoadResource(0,r));
 if(!contenido||!n)fallo(L"No se pudo leer el juego incluido.");
 H f=CreateFileW(d->temporal,0x40000000,0,0,2,0x80,0);
 if(f==(H)(U)-1)fallo(L"No se pudo escribir en la carpeta de Invernadero. Cierra otras instancias y revisa los permisos.");
 int ok=WriteFile(f,contenido,n,&escritos,0);
 CloseHandle(f);
 if(!ok || n!=escritos || !MoveFileExW(d->temporal,d->archivo,9)){
  DeleteFileW(d->temporal);
  fallo(L"No se pudo preparar el juego. Revisa el espacio libre y cierra otras ventanas del launcher.");
 }
 D len=2048;
 if(UrlCreateFromPathW(d->archivo,d->url,&len,0)<0)fallo(L"No se pudo abrir la ruta del juego.");
 S edge=L"\\Microsoft\\Edge\\Application\\msedge.exe";
 S chrome=L"\\Google\\Chrome\\Application\\chrome.exe";
 int usarEdge=navegador(d->app,0x2a,edge)||navegador(d->app,0x26,edge)||navegador(d->app,0x1c,edge);
 if(!usarEdge && !navegador(d->app,0x26,chrome)&&!navegador(d->app,0x2a,chrome)&&!navegador(d->app,0x1c,chrome))
  fallo(L"Instala Microsoft Edge o Google Chrome para jugar a Invernadero.");
 W *p=copiar(d->cmd,L"\"");
 p=copiar(p,d->app);
 p=copiar(p,L"\" --no-first-run --no-default-browser-check --window-size=1160,720 --user-data-dir=\"");
 p=copiar(p,d->raiz);
 p=copiar(p,usarEdge?L"\\PerfilEdge\" --app=\"":L"\\PerfilChrome\" --app=\"");
 p=copiar(p,d->url);
 copiar(p,L"\"");
 d->si.cb=sizeof(Startup);
 if(!CreateProcessW(d->app,d->cmd,0,0,0,0,0,d->raiz,&d->si,&d->pi))
  fallo(L"No se pudo abrir la ventana. Revisa la instalación de Edge o Chrome.");
 CloseHandle(d->pi.thread);
 CloseHandle(d->pi.process);
 ExitProcess(0);
}
