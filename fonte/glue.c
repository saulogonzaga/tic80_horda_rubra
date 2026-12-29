#include "tic80.h"
#include <stdlib.h>
#include <string.h>
#include <stdio.h>
#include <time.h>
#ifdef __EMSCRIPTEN__
#include <emscripten.h>
#else
#define EMSCRIPTEN_KEEPALIVE
#endif
static tic80* t; static char err[1024]; static int quit;
static u64 cnt(void* d){ struct timespec s; clock_gettime(CLOCK_MONOTONIC,&s); return s.tv_sec*1000000ull+s.tv_nsec/1000; }
static u64 frq(void* d){ return 1000000; }
static void on_err(const char* s){ strncpy(err,s,1023); }
static void on_trace(const char* s,u8 c){ printf("%s\n",s); }
static void on_exit_(){ quit=1; }
EMSCRIPTEN_KEEPALIVE int g_init(void* cart,int size,int rate){
  t=tic80_create(rate,TIC80_PIXEL_COLOR_RGBA8888); if(!t) return 0;
  t->callback.trace=on_trace; t->callback.error=on_err; t->callback.exit=on_exit_; tic80_load(t,cart,size); return 1; }
EMSCRIPTEN_KEEPALIVE void g_tick(int pad,int mx,int my,int down){
  tic80_input in; memset(&in,0,sizeof in); in.gamepads.first.data=pad; in.mouse.x=mx+TIC80_MARGIN_LEFT; in.mouse.y=my+TIC80_MARGIN_TOP; in.mouse.left=down;
  tic80_tick(t,in,cnt,frq); }
EMSCRIPTEN_KEEPALIVE void g_sound(){ tic80_sound(t); }
EMSCRIPTEN_KEEPALIVE u32* g_screen(){ return t->screen; }
EMSCRIPTEN_KEEPALIVE short* g_samples(){ return t->samples.buffer; }
EMSCRIPTEN_KEEPALIVE int g_count(){ return t->samples.count; }
EMSCRIPTEN_KEEPALIVE const char* g_err(){ return err; }
#include "api.h"
EMSCRIPTEN_KEEPALIVE unsigned* g_pmem(){ return (unsigned*)((tic_mem*)t)->ram->persistent.data; }
