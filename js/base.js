'use strict';
const $=i=>document.getElementById(i), cv=$('c');
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
if(!gl){document.querySelector('.lead').textContent='Este navegador não tem WebGL2. Ative a aceleração gráfica ou use outro navegador.';$('go').disabled=true;throw Error('WebGL2 ausente')}
const HDR=!!gl.getExtension('EXT_color_buffer_float')||!!gl.getExtension('EXT_color_buffer_half_float');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(x,a,b)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t, sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const norm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)};
const store={get(k){try{return JSON.parse(localStorage.getItem('inverno84.'+k))}catch{return null}},set(k,v){try{localStorage.setItem('inverno84.'+k,JSON.stringify(v));return true}catch{return false}}};
/* false desliga recordes, fantasma e ranking, sem apagar os tempos salvos */
const RECORDES=true;
