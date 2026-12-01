import fs from'node:fs';
const e=process.env,I=e.MAKEFUN_INPUT_DIR??'/input',O=e.MAKEFUN_OUTPUT_DIR??'/output';
const E=c=>({e:c}),X=v=>v&&typeof v=='object',fl=Math.floor;
const G=x=>Number.isFinite(x)?x:E('#NUM!');
const RX=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
let DP;
function parse(s){
const t=[];let m;RX.lastIndex=0;
while(RX.lastIndex<s.length&&(m=RX.exec(s)))t.push(m);
let i=0;DP=[];
const isOp=v=>t[i]&&t[i][5]===v;
const bin=(n,o)=>()=>{let a=n();while(t[i]&&o.includes(t[i][5])){const p=t[i++][5];a=['b',p,a,n()];}return a;};
const prim=()=>{
const x=t[i++];
if(x[1])return['l',+x[1]];
if(x[2])return['l',x[2].slice(1,-1).replaceAll('""','"')];
if(x[3]){
const p=x[3].replaceAll('$','').split(':'),a=at(p[0]);
if(p.length<2){DP.push(a);return['R',a[0],a[1],a[0],a[1],1];}
const b=at(p[1]),c1=Math.min(a[0],b[0]),r1=Math.min(a[1],b[1]),c2=Math.max(a[0],b[0]),r2=Math.max(a[1],b[1]);
for(let r=r1;r<=r2;r++)for(let c=c1;c<=c2;c++)DP.push([c,r]);
return['R',c1,r1,c2,r2];
}
if(x[4]){
const w=x[4].toUpperCase();
if(!isOp('('))return w==='TRUE'?['l',true]:w==='FALSE'?['l',false]:['N',w];
i++;const a=[];
if(!isOp(')')){a.push(cmp());while(isOp(',')){i++;a.push(cmp());}}
i++;return['f',w,a];
}
const z=cmp();i++;return z;
};
const un=()=>{let a=(isOp('-')||isOp('+'))?['n',t[i++][5],un()]:prim();while(isOp('%')){i++;a=['p',a];}return a;};
let cmp=un;
for(const o of['^','*/','+-','&','=<><><=>='])cmp=bin(cmp,o);
return cmp();
}
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const N=v=>typeof v==='number'?v:v===null?0:X(v)?v:typeof v==='boolean'?+v:(m=>m?m[2]?+m[1]/100:+m[1]:E('#VALUE!'))(NT.exec(v));
const T=v=>typeof v==='string'?v:v===null?'':X(v)?v:typeof v==='boolean'?v?'TRUE':'FALSE':''+(+v.toPrecision(15)||0);
const B=v=>typeof v==='boolean'?v:X(v)?v:v===null?false:typeof v==='number'?v!==0:{TRUE:true,FALSE:false}[v.toUpperCase()]??E('#VALUE!');
const K=v=>typeof v==='number'?0:typeof v==='string'?1:2;
const Z=v=>typeof v==='number'?0:typeof v==='string'?'':false;
const D=(a,b)=>{
if(a===null)a=Z(b);
if(b===null)b=Z(a);
const x=K(a),y=K(b);
if(x!==y)return x<y?-1:1;
if(x===1)a=a.toLowerCase(),b=b.toLowerCase();
return a<b?-1:a>b?1:0;
};
function workbook(text){
const cells={},order=[];
for(const line of text.split('\n')){
if(!line)continue;
const[ref,s]=line.split('\t'),q=at(ref),x={ref,c:q[0],r:q[1]};
if(s[0]==='='){x.a=parse(s.slice(1));x.d=DP;order.push(x);}
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells[x.r*32+x.c]=x;
}
for(const x of order){
const s=new Set();
for(const p of x.d){const y=cells[p[1]*32+p[0]];if(y&&y.a)s.add(y);}
x.g=[...s];
}
const circ=new Set();
for(const x of order){
const seen=new Set(x.g),st=x.g.slice();
while(st.length){
const y=st.pop();
if(y===x){circ.add(x);break;}
for(const z of y.g)if(!seen.has(z)){seen.add(z);st.push(z);}
}
}
const val=(c,r)=>{
const x=cells[r*32+c];
if(!x)return null;
if(!x.a)return x.v;
if(circ.has(x))return E('#CIRC!');
if(x.v===undefined)x.v=ev(x.a)??0;
return x.v;
};
const R=n=>n[0]==='R'?n:null;
const C=q=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(val(c,r));return o;};
const M=a=>{
const o=[];
for(const n of a)for(const v of R(n)?C(R(n)):[N(ev(n))]){if(X(v))return v;if(typeof v==='number')o.push(v);}
return o;
};
const L=(v,l,t)=>{
let f=-1;
for(let k=0;k<l.length;k++){
const x=l[k];
if(x===null||X(x)||K(x)!==K(v))continue;
const o=D(x,v);
if(t===0?o===0:t===1?o<=0:o>=0){if(!t)return k;f=k;}
else if(t)break;
}
return f;
};
const W=v=>X(v)?v:Math.trunc(v);
const WN=x=>W(N(ev(x)));
const sm=(a,d)=>{
const x=M(a);if(x.e)return x;
let s=0;for(const n of x)s+=n;
return d?x.length?G(s/x.length):E('#DIV/0!'):G(s);
};
const ex=(a,h)=>{
const x=M(a);if(x.e)return x;
let m=x.length?x[0]:0;
for(const n of x)if(h?n>m:n<m)m=n;
return m;
};
function side(a,l){
const t=T(ev(a[0]));if(X(t))return t;
const n=a.length===2?WN(a[1]):1;if(X(n))return n;
if(n<0)return E('#VALUE!');
return l?t.slice(0,n):n===0?'':t.slice(-n);
}
function part(a,k){
let n=N(ev(a[0]));if(X(n))return n;
n=fl(n);
if(n<61||n>2958465)return E('#NUM!');
const d=new Date((n-25569)*864e5);
return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];
}
const F={
SUM:a=>sm(a,0),AVERAGE:a=>sm(a,1),MIN:a=>ex(a,0),MAX:a=>ex(a,1),
COUNT:a=>{let n=0;for(const x of a){const q=R(x);if(q){for(const v of C(q))if(typeof v==='number')n++;continue;}const v=ev(x);if(typeof v==='number'||typeof v==='boolean'||(typeof v==='string'&&!X(N(v))))n++;}return n;},
IF:a=>{
const c=B(ev(a[0]));if(X(c))return c;
return c?ev(a[1]):a.length===3?ev(a[2]):false;
},
VLOOKUP:a=>{
const v=ev(a[0]);if(X(v))return v;if(v===null)return E('#N/A');
const q=R(a[1]);if(!q)return E('#VALUE!');
const c=WN(a[2]);if(X(c))return c;
const p=a.length===4?B(ev(a[3])):true;if(X(p))return p;
if(c<1)return E('#VALUE!');
if(c>q[3]-q[1]+1)return E('#REF!');
const k=L(v,C(['R',q[1],q[2],q[1],q[4]]),p?1:0);
return k<0?E('#N/A'):val(q[1]+c-1,q[2]+k);
},
INDEX:a=>{
const q=R(a[0]);if(!q)return E('#VALUE!');
let r=WN(a[1]);if(X(r))return r;
let c=1;
if(a.length===3){c=WN(a[2]);if(X(c))return c;}
else if(q[2]===q[4]&&q[3]>q[1]){c=r;r=1;}
if(r<1||c<1)return E('#VALUE!');
if(r>q[4]-q[2]+1||c>q[3]-q[1]+1)return E('#REF!');
return val(q[1]+c-1,q[2]+r-1);
},
MATCH:a=>{
const v=ev(a[0]);if(X(v))return v;if(v===null)return E('#N/A');
const q=R(a[1]);if(!q)return E('#VALUE!');
let t=1;
if(a.length===3){t=WN(a[2]);if(X(t))return t;t=Math.sign(t);}
if(q[2]!==q[4]&&q[1]!==q[3])return E('#N/A');
const k=L(v,C(q),t);
return k<0?E('#N/A'):k+1;
},
CONCAT:a=>{let s='';for(const x of a){const q=R(x);for(const v of q?C(q):[ev(x)]){const t=T(v);if(X(t))return t;s+=t;}}return s;},
LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
LEN:a=>{const t=T(ev(a[0]));return X(t)?t:t.length;},
DATE:a=>{
const p=[];for(const x of a){const n=WN(x);if(X(n))return n;p.push(n);}
const y=p[0],m=p[1],d=p[2];
if(y<1900||y>9999)return E('#NUM!');
const mo=y*12+m-1,yy=fl(mo/12),s=Date.UTC(yy,mo-yy*12,1)/864e5+d-1+25569;
return s<61||s>2958465?E('#NUM!'):s;
},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2),
};
function ev(n){
const k=n[0];
if(k==='l')return n[1];
if(k==='R')return n.length>5?val(n[1],n[2]):E('#VALUE!');
if(k==='N')return E('#NAME?');
if(k==='n')return n[1]==='+'?ev(n[2]):(x=>X(x)?x:-x||0)(N(ev(n[2])));
if(k==='p')return(x=>X(x)?x:x/100)(N(ev(n[1])));
if(k==='f')return F[n[1]]?F[n[1]](n[2]):E('#NAME?');
return bin(n[1],ev(n[2]),ev(n[3]));
}
function bin(op,a,b){
if(op==='&')return(s=>X(s)?s:(t=>X(t)?t:s+t)(T(b)))(T(a));
if('=<><><=>='.includes(op)){
if(X(a))return a;if(X(b))return b;
const o=D(a,b);
return op==='='?o===0:op==='<>'?o!==0:op==='<'?o<0:op==='>'?o>0:op==='<='?o<=0:o>=0;
}
const x=N(a);if(X(x))return x;
const y=N(b);if(X(y))return y;
const p=Math.pow(x,y);
return op==='+'?G(x+y):op==='-'?G(x-y):op==='*'?G(x*y):op==='/'?y===0?E('#DIV/0!'):G(x/y):x===0&&y===0?E('#NUM!'):x===0&&y<0?E('#DIV/0!'):p!==p?E('#NUM!'):G(p);
}
const fmt=v=>X(v)?v.e:typeof v==='string'?JSON.stringify(v):v===true?'TRUE':v===false?'FALSE':''+(v||0);
return order.map(x=>x.ref+'\t'+fmt(val(x.c,x.r))+'\n').join('');
}
for(const id of fs.readdirSync(I)){
const o=O+'/'+id;fs.mkdirSync(o,{recursive:true});
fs.writeFileSync(o+'/values.txt',workbook(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));
}
