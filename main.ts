import fs from'node:fs';
const P=process.env,I=P.MAKEFUN_INPUT_DIR??'/input',O=P.MAKEFUN_OUTPUT_DIR??'/output';
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const[$V,$N,$D,$A,$R,$M,$C]=['#VALUE!','#NUM!','#DIV/0!','#N/A','#REF!','#NAME?','#CIRC!'].map(c=>({e:c}));
const X=v=>v&&v.e,U=Date.UTC(1899,11,30);
const Z=v=>typeof v=='number'?0:typeof v=='string'?'':false;
const R=v=>v===+v?0:typeof v=='string'?1:2;
const Q=(a,b)=>{a=a??Z(b);b=b??Z(a);const x=R(a),y=R(b);return x-y||(x===1&&(a=a.toLowerCase(),b=b.toLowerCase()),a<b?-1:a>b?1:0);};
const L=(v,l,t)=>{let f=-1;for(const[k,x]of l.entries()){if(x===null||X(x)||R(x)!==R(v))continue;const o=Q(x,v);if(!t&&!o)return k;if(t&&(t===1?o<=0:o>=0))f=k;else if(t)break;}return f;};
const S=v=>typeof v=='string'?v:v===null?'':X(v)?v:typeof v=='boolean'?(v?'TRUE':'FALSE'):''+ +v.toPrecision(15);
let g;
const NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const N=v=>typeof v=='number'||typeof v=='boolean'?+v:v===null?0:X(v)?v:(g=NR.exec(v))?+g[1]/(g[2]?100:1):$V;
const B=v=>typeof v=='boolean'?v:X(v)?v:v===null?false:typeof v=='number'?v!==0:({TRUE:1,FALSE:0}[v.toUpperCase()]??$V);
const W=v=>X(v)?v:Math.trunc(v);
const TK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|([<>=]{1,2}|[-+*/^&=(),%]))/g;
const AC={IF:[2,3],VLOOKUP:[3,4],INDEX:[2,3],MATCH:[2,3],LEFT:[1,2],RIGHT:[1,2],LEN:[1,1],DATE:[3,3],YEAR:[1,1],MONTH:[1,1],DAY:[1,1]};
function parse(src){
const ts=[...src.matchAll(TK)];
let i=0;const rs=new Set();
const op=v=>ts[i]?.[5]===v;
const LV=[[],['^'],['*','/'],['+','-'],['&'],['=','<>','<','>','<=','>=']];
const ex=l=>{let a=l?ex(l-1):un();while(ts[i]&&LV[l].includes(ts[i][5]))a=['b',ts[i++][5],a,ex(l-1)];return a;};
const prim=()=>{
const t=ts[i++];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){
const[p,q=p]=t[3].replaceAll('$','').split(':').map(at);
const z=[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])];
for(let r=z[1];r<=z[3];r++)for(let c=z[0];c<=z[2];c++)rs.add(r*32+c);
return['g',z,p===q];
}
if(t[4]){
const w=t[4].toUpperCase();
if(!op('('))return['l',{TRUE:true,FALSE:false}[w]??$M];
const a=[];
for(i++;!op(')');op(',')&&i++)a.push(ex(5));
i++;
return['f',w,a];
}
const e=ex(5);
i++;
return e;
};
const un=()=>{let a=op('-')||op('+')?['n',ts[i++][5],un()]:prim();for(;op('%');i++)a=['p',a];return a;};
return[ex(5),rs];
}
function wb(text){
const cells=new Map(),ord=[];
for(const line of text.split('\n')){
if(!line)continue;
const[ref,s]=line.split('\t'),[c,r]=at(ref),x={};
if(s[0]==='='){const y=parse(s.slice(1));x.a=y[0],x.r=y[1],ord.push(ref);}
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells.set(r*32+c,x);
}
for(const[k,x]of cells)if(x.a)x.d=[...x.r].filter(j=>cells.get(j)?.a);
const circ=new Set();
for(const[k,x]of cells)if(x.d){const s=new Set(),t=[...x.d];while(t.length){const w=t.pop();if(w===k){circ.add(k);break;}if(!s.has(w)){s.add(w);t.push(...cells.get(w).d);}}}
const get=(c,r)=>{const x=cells.get(r*32+c);if(!x)return null;if(!('v'in x)){if(circ.has(r*32+c))return $C;x.v=ev(x.a)??0;}return x.v;};
const qo=n=>n[0]==='g'?n[1]:null;
const all=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o;};
const ag=(a,f)=>{const o=[];for(const n of a){const q=qo(n);if(q){for(const v of all(q)){if(X(v))return v;v===+v&&o.push(v);}}else{const v=N(ev(n));if(X(v))return v;o.push(v);}}return f(o);};
const J=a=>W(N(ev(a)));
const fin=x=>isFinite(x)?x:$N;
const u=a=>{const v=ev(a);return v===null?$A:v;};
const bin=(op,a,b)=>{
if(op==='&'){const s=S(a),t=S(b);return X(s)?s:X(t)?t:s+t;}
if('<=>'.includes(op[0])){if(X(a))return a;if(X(b))return b;const o=Q(a,b);return{'=':o==0,'<>':o!=0,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[op];}
const x=N(a);if(X(x))return x;const y=N(b);if(X(y))return y;
const m={'+':x+y,'-':x-y,'*':x*y};
if(op in m)return fin(m[op]);
if(op==='/')return y===0?$D:fin(x/y);
if(!x)return y?y<0?$D:0:$N;
const p=x**y;return p!==p?$N:fin(p);
};
const ev=n=>{
const k=n[0];
if(k==='l')return n[1];
if(k==='g')return n[2]?get(n[1][0],n[1][1]):$V;
if(k==='n'){const v=ev(n[2]),x=N(v);return n[1]==='+'?v:X(x)?x:-x||0;}
if(k==='p'){const x=N(ev(n[1]));return X(x)?x:x/100;}
if(k==='f'){const f=F[n[1]];if(!f)return $M;const c=AC[n[1]];return c&&(n[2].length<c[0]||n[2].length>c[1])?$V:f(n[2]);}
return bin(n[1],ev(n[2]),ev(n[3]));
};
const side=(a,l)=>{const t=S(ev(a[0]));if(X(t))return t;const n=a.length===2?J(a[1]):1;if(X(n))return n;if(n<0)return $V;return l?t.slice(0,n):n===0?'':t.slice(-n);};
const part=(a,k)=>{let n=N(ev(a[0]));if(X(n))return n;n=Math.floor(n);if(n<61||n>2958465)return $N;const d=new Date(U+n*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];};
const F={
SUM:a=>ag(a,x=>fin(x.reduce((s,v)=>s+v,0))),
AVERAGE:a=>ag(a,x=>x.length?fin(x.reduce((s,v)=>s+v,0)/x.length):$D),
MIN:a=>ag(a,x=>x.reduce((m,v)=>v<m?v:m,x[0]??0)),
MAX:a=>ag(a,x=>x.reduce((m,v)=>v>m?v:m,x[0]??0)),
COUNT:a=>{let n=0;for(const x of a){const q=qo(x);if(q){for(const v of all(q))v===+v&&n++;continue;}const v=ev(x);if(v===+v||v===true||v===false||(typeof v=='string'&&!X(N(v))))n++;}return n;},
IF:a=>{const c=B(ev(a[0]));if(X(c))return c;return c?ev(a[1]):a.length===3?ev(a[2]):false;},
VLOOKUP:a=>{const v=u(a[0]);if(X(v))return v;const q=qo(a[1]);if(!q)return $V;const c=J(a[2]);if(X(c))return c;const p=a.length===4?B(ev(a[3])):1;if(X(p))return p;const k=L(v,all([q[0],q[1],q[0],q[3]]),p?1:0);return c<1?$V:c>q[2]-q[0]+1?$R:k<0?$A:get(q[0]+c-1,q[1]+k);},
INDEX:a=>{const q=qo(a[0]);if(!q)return $V;let r=J(a[1]);if(X(r))return r;let c=1;if(a.length===3){c=J(a[2]);if(X(c))return c;}else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1;}if(r<1||c<1)return $V;return r>q[3]-q[1]+1||c>q[2]-q[0]+1?$R:get(q[0]+c-1,q[1]+r-1);},
MATCH:a=>{const v=u(a[0]);if(X(v))return v;const q=qo(a[1]);if(!q)return $V;let t=a.length===3?J(a[2]):1;if(X(t))return t;t=Math.sign(t);if(q[1]!==q[3]&&q[0]!==q[2])return $A;const k=L(v,all(q),t);return k<0?$A:k+1;},
CONCAT:a=>{let s='';for(const n of a){const q=qo(n);for(const v of q?all(q):[ev(n)]){const t=S(v);if(X(t))return t;s+=t;}}return s;},
LEFT:a=>side(a,true),
RIGHT:a=>side(a,false),
LEN:a=>{const t=S(ev(a[0]));return X(t)?t:t.length;},
DATE:a=>{const[y,m,d]=a.map(J);for(const x of[y,m,d])if(X(x))return x;if(y<1900||y>9999)return $N;const s=(Date.UTC(y,m-1,d)-U)/864e5;return s>=61&&s<=2958465?s:$N;},
YEAR:a=>part(a,0),
MONTH:a=>part(a,1),
DAY:a=>part(a,2),
};
return ord.map(ref=>{const[c,r]=at(ref),v=get(c,r);return ref+'\t'+(X(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):''+(v||0))+'\n';}).join('');
}
for(const id of fs.readdirSync(I))fs.mkdirSync(O+'/'+id,{recursive:true}),fs.writeFileSync(O+'/'+id+'/values.txt',wb(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));
