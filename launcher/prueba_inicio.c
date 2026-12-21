// Ejercita el mismo objeto compilado para la ABI x64 de Microsoft, con dobles de Win32.
#include <stdio.h>
#include <uchar.h>
#include <stdlib.h>
#include <assert.h>
#include <string.h>
#define API __attribute__((ms_abi))
typedef unsigned int D;
typedef char16_t W;
typedef void* H;
typedef const W* S;
extern API void start(void);
static int mode, launched, shown, written, moved;
static char utf[6000];
static char* narrow(S w){int n=0;while(*w&&n<5999)utf[n++]=(char)*w++;utf[n]=0;return utf;}
static void put(W* p,S s){while((*p++=*s++));}
API H GetProcessHeap(void){return (H)1;}
API H HeapAlloc(H h,D flags,size_t bytes){assert(h&&(flags==8));return calloc(1,bytes);}
API int SHGetFolderPathW(H h,int id,H t,D f,W *out){
 assert(!h&&!t&&!f);put(out,id==0x1c?u"C:\\Users\\Flor Paz\\AppData\\Local":u"C:\\Program Files");return 0;
}
API int UrlCreateFromPathW(S path,W *dest,D *len,D f){
 assert(strstr(narrow(path),"Invernadero\\Invernadero.html")&&*len>500&&!f);
 put(dest,u"file:///C:/Users/Flor%20Paz/AppData/Local/Invernadero/Invernadero.html");return 0;
}
API int CreateDirectoryW(S path,H p){assert(strstr(narrow(path),"Local\\Invernadero"));return 1;}
API D GetFileAttributesW(S name){
 return (mode==2||(mode==1&&strstr(narrow(name),"msedge.exe")))?~0u:0;
}
API H CreateFileW(S path,D access,D share,H h,D how,D attr,H temp){
 assert(strstr(narrow(path),"Inicio.tmp")&&access==0x40000000&&!share&&!h&&how==2&&attr==128&&!temp);return (H)10;
}
API int WriteFile(H f,H p,D n,D *w,H h){assert(f==(H)10&&p==(H)9&&n==17231&&!h);written=1;*w=mode==3?18:n;return 1;}
API int MoveFileExW(S a,S b,D flags){assert(written&&flags==9);moved=1;return 1;}
API int DeleteFileW(S file){assert(mode==3);return 1;}
API int CloseHandle(H h){return 1;}
API H FindResourceW(H h,S id,S type){assert(!h&&id==(S)101&&type==(S)10);return (H)8;}
API H LoadResource(H h,H r){assert(r==(H)8);return (H)9;}
API H LockResource(H r){return r;}
API D SizeofResource(H h,H r){return 17231;}
API int CreateProcessW(S app,W *cmd,H a,H b,int c,D flags,H d,S path,D *si,H *pi){
 assert(moved&&!a&&!b&&!c&&!flags&&!d&&*si==104);
 assert(strstr(narrow(app),mode?"chrome.exe":"msedge.exe"));
 assert(strstr(narrow(path),"Local\\Invernadero"));
 char *s=narrow(cmd);
 assert(strstr(s,"--app=\"file:///C:/Users/Flor%20Paz/"));
 assert(strstr(s,mode?"PerfilChrome":"PerfilEdge"));
 puts(s);launched=1;pi[0]=(H)10;pi[1]=(H)11;return 1;
}
API int MessageBoxW(H h,S msg,S title,D flags){shown=1;printf("Aviso esperado: %s\n",narrow(msg));return 1;}
API void ExitProcess(D code){
 assert(mode>=2?code==1&&shown&&!launched:code==0&&launched&&!shown);
 assert(written&&(mode==3?!moved:moved));exit(0);
}
int main(int argc,char **argv){mode=atoi(argv[1]);start();abort();}
