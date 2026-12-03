// evaluator spreadsheet ringkas, env dihormati
import{readdirSync as rd,readFileSync as rf,writeFileSync as wf,mkdirSync as md}from'fs'
let I=process.env.MAKEFUN_INPUT_DIR||'/input',O=process.env.MAKEFUN_OUTPUT_DIR||'/output',M,F,Z,Y
class W{constructor(v){this.v=v}valueOf(){return n(this)}toString(){return s(this)}get _(){return n(this)/100}}
let E=c=>({e:c}),H=c=>{throw E(c)},u=v=>v instanceof W?v.v:v,q=t=>/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?%?$/i.test(t.trim()),
n=v=>{if(v?.r)H('#VALUE!');v=u(v);if(v?.e)H(v.e);return typeof v=='string'?q(v)?parseFloat(v)/(v.trim().endsWith('%')?100:1):H('#VALUE!'):+(v??0)},
s=v=>{if(v?.r)H('#VALUE!');v=u(v);if(v?.e)H(v.e);return v==null?'':typeof v=='boolean'?(''+v).toUpperCase():typeof v=='number'?String(+v.toPrecision(15)):v},
b=v=>{if(v?.r)H('#VALUE!');v=u(v);if(v?.e)H(v.e);return typeof v=='boolean'?v:typeof v=='number'?!!v:v==null?false:/^true$/i.test(v)?true:/^false$/i.test(v)?false:H('#VALUE!')},
i=v=>Math.trunc(n(v)),f=x=>isFinite(x)?x:H('#NUM!'),
d=(a,b)=>{a=n(a);b=n(b);return b?f(a/b):H('#DIV/0!')},
p=(a,b)=>{a=n(a);b=n(b);return!a&&!b?H('#NUM!'):!a&&b<0?H('#DIV/0!'):f(a**b)},
K=(a,b)=>{let r=v=>typeof v=='number'?0:typeof v=='string'?1:2;return r(a)-r(b)||(typeof a=='string'?(a=a.toLowerCase(),b=b.toLowerCase()):0,a<b?-1:a>b?1:0)},
k=v=>{if(v?.r)H('#VALUE!');v=u(v);if(v?.e)H(v.e);return v},
C=(a,b,o)=>{a=k(a);b=k(b);if(a==null)a=typeof b=='string'?'':typeof b=='boolean'?false:0;if(b==null)b=typeof a=='string'?'':typeof a=='boolean'?false:0;let x=K(a,b);return new W(eval(`x${o}0`))},
cell=r=>{if(Z.has(r))return E('#CIRC!');if(r in Y)return Y[r];if(!(r in F))return M[r]??null;let v;try{v=eval(T(F[r].slice(1)));v=v?.r?E('#VALUE!'):u(v)}catch(e){v=e?.e?e:E('#VALUE!')}return Y[r]=v},
V=r=>{let w=new W(cell(r));w.c=r;return w},
R=(c1,r1,c2,r2)=>{let w=new W(null);w.r=[];w.w=Math.abs(c2-c1)+1;for(let y=Math.min(r1,r2);y<=Math.max(r1,r2);y++)for(let x=Math.min(c1,c2);x<=Math.max(c1,c2);x++)w.r.push(String.fromCharCode(x)+y);return w},
G=(a,f)=>a.flatMap(v=>v?.r?v.r.map(r=>f(cell(r),1)):v?.c?[f(cell(v.c),1)]:[f(v,0)]),
nums=a=>G(a,(v,r)=>r?u(v)?.e?H(u(v).e):typeof u(v)=='number'?u(v):[]:n(v)).flat(),
gr=t=>t.r||[t.c],
L=(v,list,t)=>{let a=-1;for(let j=0;j<list.length;j++){let x=list[j];if(x==null||x?.e||typeof x!=typeof v)continue;let d=K(x,v);if(!t&&!d)return j;if(t>0){if(d>0)break;a=j}if(t<0){if(d<0)break;a=j}}return a},
D=v=>{let x=Math.floor(n(v));return x<61||x>2958465?H('#NUM!'):new Date((x-25569)*864e5)}
let Fns={SUM:(...a)=>new W(f(nums(a).reduce((x,y)=>x+y,0))),
AVERAGE:(...a)=>{let x=nums(a);return x.length?new W(f(x.reduce((p,c)=>p+c,0)/x.length)):H('#DIV/0!')},
MIN:(...a)=>{let x=nums(a);return new W(x.length?Math.min(...x):0)},
MAX:(...a)=>{let x=nums(a);return new W(x.length?Math.max(...x):0)},
COUNT:(...a)=>new W(G(a,(v,r)=>{v=u(v);return r?+(typeof v=='number'):+(typeof v=='number'||typeof v=='boolean'||typeof v=='string'&&q(v))}).reduce((x,y)=>x+y,0)),
CONCAT:(...a)=>new W(G(a,v=>s(v)).join('')),
VLOOKUP:(v,t,c,a)=>{v=k(v);if(v==null)H('#N/A');if(!t?.c&&!t?.r)H('#VALUE!');c=i(c);a=a===undefined?1:b(a)?1:0;let w=t.w||1,g=gr(t);if(c<1)H('#VALUE!');if(c>w)H('#REF!');let list=[];for(let j=0;j<g.length;j+=w)list.push(cell(g[j]));let x=L(v,list,a);return x<0?H('#N/A'):new W(cell(g[x*w+c-1]))},
MATCH:(v,t,y)=>{v=k(v);if(v==null)H('#N/A');if(!t?.c&&!t?.r)H('#VALUE!');y=y===undefined?1:Math.sign(i(y));let w=t.w||1,g=gr(t);if(g.length/w>1&&w>1)H('#N/A');let x=L(v,g.map(cell),y);return x<0?H('#N/A'):new W(x+1)},
INDEX:(t,r,c)=>{if(!t?.c&&!t?.r)H('#VALUE!');r=i(r);let w=t.w||1,g=gr(t),h=g.length/w;if(c===undefined){if(h==1&&w>1){c=r;r=1}else c=1}else c=i(c);if(r<1||c<1)H('#VALUE!');if(r>h||c>w)H('#REF!');return new W(cell(g[(r-1)*w+c-1]))},
LEFT:(t,n=1)=>{t=s(t);n=i(n);return n<0?H('#VALUE!'):new W(t.slice(0,n))},
RIGHT:(t,n=1)=>{t=s(t);n=i(n);return n<0?H('#VALUE!'):new W(n?t.slice(-n):'')},
LEN:t=>new W(s(t).length),
DATE:(y,m,d)=>{y=i(y);m=i(m);d=i(d);let x=Date.UTC(y,m-1,d)/864e5+25569;return y<1900||y>9999||x<61||x>2958465?H('#NUM!'):new W(x)},
YEAR:v=>new W(D(v).getUTCFullYear()),MONTH:v=>new W(D(v).getUTCMonth()+1),DAY:v=>new W(D(v).getUTCDate())}
let S=(s,ops)=>{let p=[],o=[],d=0,st=0;for(let j=0;j<s.length;j++){let c=s[j];if(c=='"'){j++;while(j<s.length&&(s[j]!='"'||s[j+1]=='"'))j+=s[j]=='"'?2:1;continue}if(c=='(')d++;if(c==')')d--;if(d)continue;for(let op of ops)if(s.startsWith(op,j)){if((op=='+'||op=='-')&&/[+\-*/^&<>=,(]$/.test(s.slice(0,j).trimEnd().slice(-1)||'('))continue;p.push(s.slice(st,j));o.push(op);j+=op.length-1;st=j+1;break}}p.push(s.slice(st));return[p,o]},
match=s=>{let d=0;for(let j=0;j<s.length;j++){let c=s[j];if(c=='"'){j++;while(j<s.length&&(s[j]!='"'||s[j+1]=='"'))j+=s[j]=='"'?2:1;continue}if(c=='(')d++;if(c==')'&&--d==0)return j}return-1},
T=s=>{s=s.trim();let[p,o]=S(s,['<>','<=','>=','=','<','>']);if(o.length)return p.slice(1).reduce((a,x,j)=>`C(${a},${T(x)},'${o[j]=='='?'==':o[j]=='<>'?'!=':o[j]}')`,T(p[0]));[p,o]=S(s,['&']);if(o.length)return p.slice(1).reduce((a,x)=>`new W(s(${a})+s(${T(x)}))`,T(p[0]));[p,o]=S(s,['+','-']);if(o.length)return p.slice(1).reduce((a,x,j)=>`(f(n(${a})${o[j]}n(${T(x)})))`,T(p[0]));[p,o]=S(s,['*','/']);if(o.length)return p.slice(1).reduce((a,x,j)=>o[j]=='*'?`(f(n(${a})*n(${T(x)})))`:`d(${a},${T(x)})`,T(p[0]));[p,o]=S(s,['^']);if(o.length)return p.slice(1).reduce((a,x)=>`p(${a},${T(x)})`,T(p[0]));return U(s)},
U=s=>{s=s.trim();let g='';while(s[0]=='+'||s[0]=='-'){g+=s[0];s=s.slice(1).trim()}let pc=0;while(s.endsWith('%')){pc++;s=s.slice(0,-1).trim()}let x=P(s);while(pc--)x=`(n(${x})/100)`;for(let c of[...g].reverse())if(c=='-')x=`(-n(${x}))`;return x},
P=s=>{s=s.trim();if(s[0]=='('&&match(s)==s.length-1)return T(s.slice(1,-1));if(s[0]=='"')return`new W(${JSON.stringify(s.slice(1,-1).replace(/""/g,'"'))})`;if(/^\d+\.?\d*$/.test(s))return`new W(${s})`;let m=s.match(/^\$?([A-Z])\$?(\d+)(?::\$?([A-Z])\$?(\d+))?$/i);if(m)return m[3]?`R(${m[1].toUpperCase().charCodeAt()},${m[2]},${m[3].toUpperCase().charCodeAt()},${m[4]})`:`V('${m[1].toUpperCase()}${m[2]}')`;m=s.match(/^([A-Za-z]+)\((.*)\)$/s);if(m&&match(s.slice(s.indexOf('(')))==s.length-s.indexOf('(')-1){let name=m[1].toUpperCase(),args=m[2].trim()?S(m[2],[','])[0]:[];if(name=='IF')return args.length<2||args.length>3?`H('#VALUE!')`:`(b(${T(args[0])})?${T(args[1])}:${args[2]?T(args[2]):'new W(false)'})`;return name in Fns?`Fns.${name}(${args.map(T).join(',')})`:`H('#NAME?')`}return/^true$/i.test(s)?'new W(true)':/^false$/i.test(s)?'new W(false)':`H('#NAME?')`}
for(let id of rd(I)){M={};F={};Y={};for(let line of rf(`${I}/${id}/workbook.txt`,'utf8').split('\n')){if(!line)continue;let t=line.indexOf('\t'),r=line.slice(0,t),c=line.slice(t+1);if(c[0]=='=')F[r]=c;else M[r]=c[0]=="'"?c.slice(1):c=='TRUE'?true:c=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(c)?+c:c}
let deps=r=>{let s=F[r].replace(/"([^"]|"")*"/g,''),o=[],m,g=/\$?([A-Z])\$?(\d+)(?::\$?([A-Z])\$?(\d+))?/g;while(m=g.exec(s)){let c1=m[1].charCodeAt(),r1=+m[2],c2=m[3]?m[3].charCodeAt():c1,r2=m[4]?+m[4]:r1;for(let y=Math.min(r1,r2);y<=Math.max(r1,r2);y++)for(let x=Math.min(c1,c2);x<=Math.max(c1,c2);x++){let q=String.fromCharCode(x)+y;if(q in F)o.push(q)}}return o}
Z=new Set;for(let r in F){let st=[...deps(r)],seen=new Set;while(st.length){let x=st.pop();if(x==r){Z.add(r);break}if(!seen.has(x)){seen.add(x);st.push(...deps(x))}}}
md(`${O}/${id}`,{recursive:true});wf(`${O}/${id}/values.txt`,Object.keys(F).map(r=>{let v=cell(r);return r+'\t'+(v==null?0:v?.e?v.e:typeof v=='boolean'?(''+v).toUpperCase():typeof v=='string'?JSON.stringify(v):v)+'\n'}).join(''))}
