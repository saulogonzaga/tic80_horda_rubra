#include "glue.c"
/* run cart ticks: script lines "tick pad mx my down" ; dump frames */
int main(int c,char**v){ static unsigned char b[1<<20]; FILE*f=fopen(v[1],"rb"); int n=fread(b,1,sizeof b,f); fclose(f);
 int N=atoi(v[2]); int every=atoi(v[3]); const char* out=v[4]; FILE*w=c>5?fopen(v[5],"wb"):0;
 g_init(b,n,44100); struct timespec a,z; double worst=0,tot=0;
 for(int i=0;i<N&&!quit;i++){ int down=(i%150>=20&&i%150<24); 
  clock_gettime(CLOCK_MONOTONIC,&a); g_tick(0,120,68,down); clock_gettime(CLOCK_MONOTONIC,&z);
  double ms=(z.tv_sec-a.tv_sec)*1e3+(z.tv_nsec-a.tv_nsec)/1e6; tot+=ms; if(ms>worst&&i>5)worst=ms;
  if(w){ g_sound(); fwrite(t->samples.buffer,2,t->samples.count,w);} 
  if(err[0]){ printf("ERR %d %s\n",i,err); return 1; }
  if(every&&i%every==every-1){ char p[256]; sprintf(p,"%s/%05d.raw",out,i+1); f=fopen(p,"wb"); fwrite(t->screen,4,TIC80_FULLWIDTH*TIC80_FULLHEIGHT,f); fclose(f);} }
 fprintf(stderr,"avg %.3f ms worst %.2f ms\n",tot/N,worst); return 0; }
