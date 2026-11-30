(function(root){
const families=[['constant','Constant'],['linear','Linear'],['abs','Absolute value'],['quad','Quadratic'],['cubic','Cubic'],['reciprocal','Reciprocal'],['reciprocal2','Reciprocal squared'],['sqrt','Square root'],['cbrt','Cube root'],['exp','Exponential'],['log','Logarithmic']];
const simple=f=>!['piece','ineq','system',''].includes(f);
const clean=(family='')=>({family,a:1,b:1,h:0,k:0,base:2,pieces:[{m:0,c:0,lo:null,hi:0,lc:false,hc:true},{m:0,c:0,lo:0,hi:null,lc:false,hc:false}],rules:[{m:1,c:0,op:'ge'},{m:-1,c:0,op:'le'}]});
const base=(x,f,n=2)=>({constant:()=>1,linear:()=>x,abs:()=>Math.abs(x),quad:()=>x*x,cubic:()=>x*x*x,reciprocal:()=>1/x,reciprocal2:()=>1/(x*x),sqrt:()=>x>=0?Math.sqrt(x):NaN,cbrt:()=>Math.cbrt(x),exp:()=>n**x,log:()=>x>0?Math.log(x)/Math.log(n):NaN}[f]?.()??NaN);
const value=(x,s)=>s.family==='piece'?(()=>{const p=s.pieces.find(p=>(p.lo===null||x>p.lo||p.lc&&x===p.lo)&&(p.hi===null||x<p.hi||p.hc&&x===p.hi));return p?p.m*x+p.c:NaN;})():s.a*base((s.b??1)*(x-s.h),s.family,s.base??2)+s.k;
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const mi=x=>'<mi>'+esc(x)+'</mi>',mo=x=>'<mo>'+esc(x)+'</mo>',mn=x=>'<mn>'+esc(x)+'</mn>',row=x=>'<mrow>'+x+'</mrow>';
function num(x){if(x<0)return mo('−')+num(-x);for(const d of [2,3,4,5,6,8,10,12])if(Math.abs(x*d-Math.round(x*d))<1e-9&&!Number.isInteger(x))return '<mfrac>'+mn(Math.round(x*d))+mn(d)+'</mfrac>';return mn(+x.toFixed(5));}
function add(c){return c===0?'':mo(c<0?'−':'+')+num(Math.abs(c));}
function lin(m,c){return (m===0?'':m===1?mi('x'):m===-1?mo('−')+mi('x'):num(m)+mi('x'))+(m===0?num(c):add(c));}
function inner(s){let x=mi('x')+add(-s.h);if((s.b??1)!==1){if(s.h)x=mo('(')+x+mo(')');x=((s.b??1)===-1?mo('−'):num(s.b))+x;}return row(x);}
function term(f,x,n){return f==='constant'?mn(1):f==='linear'?x:f==='abs'?mo('|')+x+mo('|'):f==='quad'||f==='cubic'?'<msup>'+row(x)+mn(f==='quad'?2:3)+'</msup>':f==='sqrt'?'<msqrt>'+x+'</msqrt>':f==='cbrt'?'<mroot>'+x+mn(3)+'</mroot>':f==='reciprocal'||f==='reciprocal2'?'<mfrac>'+mn(1)+(f==='reciprocal'?x:'<msup>'+x+mn(2)+'</msup>')+'</mfrac>':f==='exp'?'<msup>'+num(n)+x+'</msup>':f==='log'?'<msub>'+mi('log')+num(n)+'</msub>'+mo('(')+x+mo(')'):'';}
const math=x=>'<math xmlns="http://www.w3.org/1998/Math/MathML">'+row(x)+'</math>';
function expr(s){if(s.expanded&&s.family==='quad'){let A=s.a*(s.b??1)**2,B=-2*A*s.h,C=A*s.h*s.h+s.k;return (A===1?'':A===-1?mo('−'):num(A))+'<msup>'+mi('x')+mn(2)+'</msup>'+(B?mo(B<0?'−':'+')+(Math.abs(B)===1?'':num(Math.abs(B)))+mi('x'):'')+add(C);}
if(s.family==='constant')return num(s.a+s.k);
let x=inner(s);if(['quad','cubic'].includes(s.family)&&(s.h!==0||(s.b??1)!==1))x=row(mo('(')+x+mo(')'));
let coeff=s.a===1?'':s.a===-1?mo('−'):num(s.a);return coeff+term(s.family,x,s.base??2)+add(s.k);}
function bounds(p){if(p.lo===null&&p.hi===null)return mi('x')+mo('∈')+mi('ℝ');if(p.lo===null)return mi('x')+mo(p.hc?'≤':'<')+num(p.hi);if(p.hi===null)return mi('x')+mo(p.lc?'≥':'>')+num(p.lo);return num(p.lo)+mo(p.lc?'≤':'<')+mi('x')+mo(p.hc?'≤':'<')+num(p.hi);}
function equationMath(s,lhs='y'){let left=lhs==='f(x)'?mi('f')+mo('(')+mi('x')+mo(')'):mi(lhs);if(s.family==='piece')return math(left+mo('=')+mo('{')+'<mtable columnalign="left left" columnspacing="1em">'+s.pieces.map(p=>'<mtr><mtd>'+row(lin(p.m,p.c))+'</mtd><mtd>'+row(bounds(p))+'</mtd></mtr>').join('')+'</mtable>');if(s.family==='ineq'||s.family==='system')return math((s.family==='system'?mo('{'):'')+'<mtable columnalign="left">'+s.rules.slice(0,s.family==='ineq'?1:2).map(r=>'<mtr><mtd>'+row(mi('y')+mo({gt:'>',ge:'≥',lt:'<',le:'≤'}[r.op])+lin(r.m,r.c))+'</mtd></mtr>').join('')+'</mtable>');return math(left+mo('=')+expr(s));}
function matches(a,b){if(a.family!==b.family)return false;if(b.family==='piece'){const sort=p=>[...p].sort((u,v)=>(u.lo??-Infinity)-(v.lo??-Infinity));let A=sort(a.pieces),B=sort(b.pieces);return A.length===B.length&&A.every((p,i)=>['m','c','lo','hi'].every(k=>p[k]===B[i][k])&&(p.lo===null||p.lc===B[i].lc)&&(p.hi===null||p.hc===B[i].hc));}if(['ineq','system'].includes(b.family)){let n=b.family==='ineq'?1:2,A=a.rules.slice(0,n),B=b.rules.slice(0,n);const key=r=>JSON.stringify([r.m,r.c,r.op]);return A.map(key).sort().join('|')===B.map(key).sort().join('|');}return Array.from({length:69},(_,i)=>-8+i*.25).every(x=>{let u=value(x,a),v=value(x,b);return (!Number.isFinite(u)&&!Number.isFinite(v))||Number.isFinite(u)&&Number.isFinite(v)&&Math.abs(u-v)<1e-7*Math.max(1,Math.abs(v));});}
const api={families,simple,clean,base,value,equationMath,matches,math};if(typeof module!=='undefined')module.exports=api;root.GraphCore=api;
})(typeof window==='undefined'?globalThis:window);

// TeX source for consistent SVG rendering, with native MathML as a fallback.
(function(root){
const C=root.GraphCore,old=C.equationMath;
function number(x){if(x<0)return '-'+number(-x);for(const d of [2,3,4,5,6,8,10,12])if(!Number.isInteger(x)&&Math.abs(x*d-Math.round(x*d))<1e-8)return `\\frac{${Math.round(x*d)}}{${d}}`;return String(+x.toFixed(5));}
const plus=x=>x===0?'':x<0?' - '+number(-x):' + '+number(x);
function equationTex(s,lhs='y'){
if(!C.simple(s.family))return '';
if(s.family==='constant')return `${lhs}=${number(s.a+s.k)}`;
if(s.expanded&&s.family==='quad'){let a=s.a*(s.b??1)**2,b=-2*a*s.h,c=a*s.h*s.h+s.k;return `${lhs}=${a===1?'':a===-1?'-':number(a)}x^{2}${b?(b<0?' - ':' + ')+(Math.abs(b)===1?'':number(Math.abs(b)))+'x':''}${plus(c)}`;}
let x='x'+plus(-s.h),b=s.b??1;if(b!==1)x=(b===-1?'-':number(b))+(s.h?`\\left(${x}\\right)`:'x');let term;
switch(s.family){case 'linear':term=b!==1||s.h?`\\left(${x}\\right)`:x;break;case 'abs':term=`\\left|${x}\\right|`;break;case 'quad':case 'cubic':term=(s.h||b!==1?`\\left(${x}\\right)`:'x')+`^{${s.family==='quad'?2:3}}`;break;case 'reciprocal':term=`\\frac{1}{${x}}`;break;case 'reciprocal2':term=`\\frac{1}{${s.h||b!==1?`\\left(${x}\\right)`:'x'}^{2}}`;break;case 'sqrt':term=`\\sqrt{${x}}`;break;case 'cbrt':term=`\\sqrt[3]{${x}}`;break;case 'exp':term=`${number(s.base??2)}^{${x}}`;break;case 'log':term=`\\log_{${number(s.base??2)}}\\!\\left(${x}\\right)`;break;}
return `${lhs}=${s.a===1?'':s.a===-1?'-':number(s.a)}${term}${plus(s.k)}`;
}
const escape=x=>x.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
C.equationTex=equationTex;C.equationMath=(s,lhs='y')=>{const tex=equationTex(s,lhs);return tex?`<span class="tex-math" data-tex="${escape(tex)}">${old(s,lhs)}</span>`:old(s,lhs);};
if(typeof module!=='undefined')module.exports=C;
})(typeof window==='undefined'?globalThis:window);
