import{setFlagsFromString}from'node:v8';try{setFlagsFromString('--no-opt');}catch{}
import{readdirSync,readFileSync,writeFileSync}from'node:fs';
const D=process.env.MAKEFUN_INPUT_DIR||'/input',O=process.env.MAKEFUN_OUTPUT_DIR||'/output',F=readdirSync(D)[0];
const R=JSON.parse(readFileSync(D+'/'+F,'utf8')),Q=/[",\n\r]/,CN=[],CB=Object.create(null),CC=[],CT=[],RE=[];
const q=t=>!Q.test(t)?t:'"'+(t.indexOf('"')<0?t:t.replaceAll('"','""'))+'"';
function w(o,nd){const ks=nd.k;for(const key in o){let ch=ks[key];
if(ch===undefined){ch={k:Object.create(null),n:nd.n===''?key:nd.n+'.'+key,c:-1};ks[key]=ch;}
const v=o[key],t=typeof v;
if(t!=='object'||v===null||Array.isArray(v)){if(ch.c<0){let c=CB[ch.n];if(c===undefined){c=CN.length;CB[ch.n]=c;CN.push(ch.n);}ch.c=c;}}
if(t==='string'){CC.push(ch.c);CT.push(q(v));}
else if(t!=='object'){CC.push(ch.c);CT.push(String(v));}
else if(v===null){CC.push(ch.c);CT.push('');}
else if(Array.isArray(v)){const x=JSON.stringify(v);CC.push(ch.c);CT.push(x.indexOf('"')>=0?'"'+x.replaceAll('"','""')+'"':x.indexOf(',')>=0?'"'+x+'"':x);}
else w(v,ch);}}
const root={k:Object.create(null),n:'',c:-1};
for(let r=0;r<R.length;r++){w(R[r],root);RE.push(CC.length);}
const NC=CN.length,S=CN.slice().sort(),P=new Int32Array(NC);
for(let k=0;k<NC;k++)P[CB[S[k]]]=k;
for(let k=0;k<CC.length;k++)CC[k]=P[CC[k]];
const G=[''],parts=[S.map(q).join(','),'\n'];
let st=0;
for(let r=0;r<R.length;r++){const e=RE[r];
for(let a=st+1;a<e;a++){const p=CC[a],t=CT[a];let j=a-1;while(j>=st&&CC[j]>p){CC[j+1]=CC[j];CT[j+1]=CT[j];j--;}CC[j+1]=p;CT[j+1]=t;}
if(st===e){if(NC>1)parts.push(G[NC-1]||(G[NC-1]=','.repeat(NC-1)));}
else{let pv=-1;for(let a=st;a<e;a++){const p=CC[a],g=pv<0?p:p-pv;parts.push(G[g]||(G[g]=','.repeat(g)),CT[a]);pv=p;}
const g=NC-1-pv;parts.push(G[g]||(G[g]=','.repeat(g)));}
parts.push('\n');st=e;}
writeFileSync(O+'/'+(F.endsWith('.in')?F.slice(0,-3)+'.out':F+'.out'),parts.join(''));
