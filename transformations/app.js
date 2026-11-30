if(new URLSearchParams(location.search).has('embedded'))document.body.classList.add('embedded');
const $=id=>document.getElementById(id),{families,simple,clean,value,equationMath,matches}=GraphCore;
const clone=x=>JSON.parse(JSON.stringify(x));const colors=['#9eb9ee','#7fa1e2','#638ad3','#456fbf','#355da8','#244a8a'];let arrowFrom=null;let showEquation=false;let state=clean(),history=[],game=true,round=0,solved=false,correct=new Set();
const pick=a=>a[Math.floor(Math.random()*a.length)];
const integer=(lo,hi)=>lo+Math.floor(Math.random()*(hi-lo+1));
function generateQuestion(previous){
 let s;for(let tries=0;tries<50;tries++){
 const f=pick(['abs','abs','abs','quad','quad','quad','exp','exp','log','log','linear','constant']);s=clean(f);
 if(f==='abs'){s.a=pick([-2,-1,.5,1,2]);s.h=integer(-3,3);s.k=integer(-3,3);}
 if(f==='quad'){s.a=pick([-2,-1,1,2]);s.h=integer(-2,2);s.k=integer(-3,4);s.expanded=Math.random()<.5;}
 if(f==='exp'){s.base=pick([2,3]);s.a=pick([-1,1]);s.h=integer(-2,2);s.k=integer(-3,3);}
 if(f==='log'){s.base=pick([2,3,4]);s.a=pick([-1,1]);s.h=integer(-3,3);s.k=integer(-2,2);}
 if(f==='linear'){s.a=pick([-2,-1,-.5,.5,1,2]);s.k=integer(-4,4);}
 if(f==='constant'){s.k=pick([-4,-3,-2,1,2,3]);}
 if(!previous||!matches(s,previous))return s;
 }return s;
}
const rounds=[generateQuestion()];
const pieces=arr=>arr.map(([m,c,lo,hi,lc,hc])=>({m,c,lo,hi,lc,hc}));
const X=x=>330+x*40,Y=y=>285-y*40;
function curve(s,fn=x=>value(x,s),lo=-7,hi=7){let d='',lastY=null;for(let i=0;i<=1400;i++){let x=lo+(hi-lo)*i/1400,y=fn(x);if(!Number.isFinite(y)||Math.abs(y)>35){lastY=null;continue;}let jump=lastY!==null&&Math.abs(y-lastY)>3;d+=(lastY===null||jump?'M':'L')+X(x).toFixed(2)+','+Y(y).toFixed(2);lastY=y;}return d;}
function linePath(d,col,w=3,dash=''){return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" ${dash?`stroke-dasharray="${dash}"`:''} stroke-linejoin="round"/>`;}
function polygonClip(poly,r){const above=r.op==='gt'||r.op==='ge',sign=above?1:-1,dist=p=>sign*(p[1]-r.m*p[0]-r.c);let out=[];for(let i=0;i<poly.length;i++){let A=poly[i],B=poly[(i+1)%poly.length],dA=dist(A),dB=dist(B),inA=dA>=0,inB=dB>=0;if(inA)out.push(A);if(inA!==inB){let t=dA/(dA-dB);out.push([A[0]+t*(B[0]-A[0]),A[1]+t*(B[1]-A[1])]);}}return out;}
function graphMarkup(s,col,w=3,mini=false){if(!s.family)return '';if(s.family==='piece'){return s.pieces.map(p=>{let lo=p.lo??-7,hi=p.hi??7,d=curve(s,x=>p.m*x+p.c,Math.max(-7,lo),Math.min(7,hi)),out=linePath(d,col,w);for(const [x,closed]of [[p.lo,p.lc],[p.hi,p.hc]])if(x!==null)out+=`<circle cx="${X(x)}" cy="${Y(p.m*x+p.c)}" r="${mini?9:5}" fill="${closed?col:'white'}" stroke="${col}" stroke-width="2"/>`;return out;}).join('');}
if(['ineq','system'].includes(s.family)){let rules=s.rules.slice(0,s.family==='ineq'?1:2),poly=[[-8,-8],[8,-8],[8,8],[-8,8]];for(const r of rules)poly=polygonClip(poly,r);let out=poly.length?`<polygon points="${poly.map(p=>X(p[0])+','+Y(p[1])).join(' ')}" fill="${col}" opacity=".15"/>`:'';return out+rules.map(r=>linePath(curve(s,x=>r.m*x+r.c),col,w,['gt','lt'].includes(r.op)?'7 6':'')).join('');}
let d=curve(s);if(['reciprocal','reciprocal2','log'].includes(s.family)){let h=s.h;d=curve(s,x=>value(x,s),-7,Math.min(7,h-.0001))+curve(s,x=>value(x,s),Math.max(-7,h+.0001),7);}return linePath(d,col,w);}
function grid(){let out='';for(let n=-7;n<=7;n++){out+=`<line x1="${X(n)}" y1="22" x2="${X(n)}" y2="548" stroke="${n===0?'#a0b0c7':'#edf1f7'}"/>`;if(n&&n>=-6&&n<=6)out+=`<text x="${X(n)}" y="304" text-anchor="middle" fill="#8191aa" font-size="12">${n}</text>`;}for(let n=-6;n<=6;n++){out+=`<line x1="32" y1="${Y(n)}" x2="628" y2="${Y(n)}" stroke="${n===0?'#a0b0c7':'#edf1f7'}"/>`;if(n)out+=`<text x="317" y="${Y(n)+4}" text-anchor="end" fill="#8191aa" font-size="12">${n}</text>`;}return out+'<text x="638" y="280" fill="#8191aa">x</text><text x="340" y="17" fill="#8191aa">y</text>';}
function draw(){let out='<defs><marker id="moveHead" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#2761c8"/></marker><clipPath id="plotClip"><rect x="32" y="22" width="596" height="526"/></clipPath></defs>'+grid()+'<g clip-path="url(#plotClip)">';if($('original').checked&&simple(state.family)){let p=clean(state.family);p.base=state.base;out+=`<g opacity=".45" stroke-dasharray="6 6">${graphMarkup(p,'#a7b7ce',2)}</g>`;}if($('historyToggle').checked)history.forEach((p,i)=>{if(!same(p,state))out+=`<g opacity=".55">${graphMarkup(p,colors[i%colors.length],2)}</g>`;});out+=graphMarkup(state,'#2761c8',3.5);if($('moveArrows').checked)out+=movementMarkup(arrowFrom,state);out+='</g>';$('graph').innerHTML=out;$('graph').setAttribute('aria-label',state.family?'Your graph and saved transformation steps':'Blank coordinate plane. Choose a parent graph.');}
function mini(s,col){return `<svg viewBox="0 0 660 570" aria-hidden="true"><line x1="0" y1="285" x2="660" y2="285" stroke="#d8e1ef" stroke-width="3"/><line x1="330" y1="0" x2="330" y2="570" stroke="#d8e1ef" stroke-width="3"/>${graphMarkup(s,col,8,true)}</svg>`;}
function same(a,b){return JSON.stringify(a)===JSON.stringify(b);}
let parentSignature='';function renderParents(){let sig=state.family+':'+(game&&solved);if(sig===parentSignature)return;parentSignature=sig;let holder=$('parentChoices'),scroll=holder.scrollLeft||0;holder.innerHTML='';for(const [family,name]of families){let p=clean(family);if(family==='piece')p.pieces=pieces([[0,-2,null,0,false,false],[1,0,0,null,true,false]]);let b=document.createElement('button');b.type='button';b.className='parent-choice'+(state.family===family?' selected':'');b.setAttribute('aria-pressed',state.family===family);b.setAttribute('aria-label',name+' graph');b.disabled=solved&&game;b.innerHTML=mini(p,state.family===family?'#2761c8':'#8191aa')+'<span>'+name+'</span>';b.onclick=()=>selectFamily(family);holder.append(b);}holder.scrollLeft=scroll;}
function renderHistory(){let holder=$('historyCards');holder.innerHTML='';$('undo').disabled=history.length<2||game&&solved;$('clearHistory').disabled=game&&solved;history.forEach((p,i)=>{let col=i===history.length-1?'#2761c8':colors[i%colors.length],b=document.createElement('button');b.className='history-card'+(i===history.length-1?' current':'');b.disabled=game&&solved;b.innerHTML=`<span class="step-name">${i===0?'Start':'Step '+i}</span>${mini(p,col)}<span class="step-eq">${showEquation?equationMath(p):''}</span>`;b.onclick=()=>{history=history.slice(0,i+1);state=clone(p);arrowFrom=history.length>1?clone(history.at(-2)):null;render();};holder.append(b);});}
function render(){
$('equation').hidden=!showEquation;$('toggleEquation').textContent=showEquation?'Hide equation':'Show equation';$('toggleEquation').setAttribute('aria-pressed',showEquation);renderParents();renderHistory();let locked=game&&solved,available=simple(state.family);$('family').value=state.family;$('family').disabled=locked;$('transformControls').hidden=!!state.family&&!available;$('specialControls').hidden=!state.family||available;$('baseLabel').hidden=!['exp','log'].includes(state.family);$('base').value=state.base;$('base').disabled=locked;
for(const [slider,input,v]of [['horizontal','hNumber',state.h],['vertical','kNumber',state.k],['scale','aNumber',Math.abs(state.a)],['hscale','bNumber',1/Math.abs(state.b)]]){$(slider).value=v;$(input).value=+v.toFixed(4);$(slider).disabled=!available||locked;$(input).disabled=!available||locked;}
for(const id of ['flip','flipY','reset'])$(id).disabled=!state.family||locked;$('flip').setAttribute('aria-pressed',state.a<0);$('flipY').setAttribute('aria-pressed',state.b<0);$('equation').innerHTML=!state.family?'Choose a parent graph':equationMath(state);$('vertex').textContent='';$('challengeInfo').hidden=!game;$('gameActions').hidden=!game;$('explore').classList.toggle('active',!game);$('challenge').classList.toggle('active',game);$('explore').setAttribute('aria-pressed',!game);$('challenge').setAttribute('aria-pressed',game);if(game){$('roundTitle').innerHTML=equationMath(rounds[round],'f(x)');$('score').textContent=`${round+1} · ${correct.size} correct`;}$('prevQuestion').disabled=round===0;$('check').hidden=solved;$('next').hidden=!solved;renderSpecial();draw();renderEquationSVG();}
function changed(save=false){const last=history.at(-1);if(last&&!same(last,state)&&last.family===state.family)arrowFrom=clone(last);if(game)$('feedback').textContent='';if(save&&state.family&&(!history.length||!same(history.at(-1),state)))history.push(clone(state));render();}
function selectFamily(f){arrowFrom=null;state=clean(f);history=[];changed(true);}
function startRound(){arrowFrom=null;showEquation=false;state=clean();history=[];solved=false;$('feedback').textContent='';render();}
function parseNum(t){t=String(t).trim();if(!t)return null;if(/^[-+]?\d+(?:\.\d+)?\s*\/\s*[-+]?\d+(?:\.\d+)?$/.test(t)){let [a,b]=t.split('/').map(Number);return b? a/b:NaN;}return Number(t);}
function numberField(parent,label,val,cb,blank=false){let l=document.createElement('label');l.textContent=label;let input=document.createElement('input');input.type='text';input.inputMode='decimal';input.value=val??'';input.placeholder=blank?'∞':'';input.disabled=game&&solved;input.onchange=()=>{let n=parseNum(input.value);if(!Number.isFinite(n)&&!(blank&&n===null)){input.setCustomValidity('Enter a number or fraction.');input.reportValidity();return;}input.setCustomValidity('');cb(n??0,blank&&n===null);changed(true);};l.append(input);parent.append(l);}
function opField(parent,label,val,opts,cb){let l=document.createElement('label');l.textContent=label;let select=document.createElement('select');for(const [value,text]of opts){let o=document.createElement('option');o.value=value;o.textContent=text;select.append(o);}select.value=val;select.disabled=game&&solved;select.onchange=()=>{cb(select.value);changed(true);};l.append(select);parent.append(l);}
function renderSpecial(){let box=$('specialControls');box.innerHTML='';if(state.family==='piece'){let label=document.createElement('label');label.className='rule-count';label.textContent='Pieces ';let count=document.createElement('select');for(const n of [2,3]){let o=document.createElement('option');o.value=n;o.textContent=n;count.append(o);}count.value=state.pieces.length;count.disabled=game&&solved;count.onchange=()=>{let n=+count.value;if(n===2)state.pieces=state.pieces.slice(0,2);else if(state.pieces.length===2)state.pieces.push({m:0,c:0,lo:1,hi:null,lc:true,hc:false});changed(true);};label.append(count);box.append(label);state.pieces.forEach((p,i)=>{let card=document.createElement('div');card.className='rule-card';card.innerHTML='<b>Piece '+(i+1)+'</b><span class="rule-formula">'+GraphCore.math('<mi>y</mi><mo>=</mo><mi>m</mi><mi>x</mi><mo>+</mo><mi>c</mi>')+'</span>';let fields=document.createElement('div');fields.className='rule-fields';numberField(fields,'m',p.m,n=>p.m=n);numberField(fields,'c',p.c,n=>p.c=n);numberField(fields,'From',p.lo,(n,empty)=>p.lo=empty?null:n,true);numberField(fields,'To',p.hi,(n,empty)=>p.hi=empty?null:n,true);opField(fields,'Left end',p.lc?'closed':'open',[['open','Open'],['closed','Closed']],v=>p.lc=v==='closed');opField(fields,'Right end',p.hc?'closed':'open',[['open','Open'],['closed','Closed']],v=>p.hc=v==='closed');card.append(fields);box.append(card);});let note=document.createElement('small');note.textContent='Blank bounds extend forever. Fractions such as 1/2 work.';box.append(note);}else if(['ineq','system'].includes(state.family)){state.rules.slice(0,state.family==='ineq'?1:2).forEach((r,i)=>{let card=document.createElement('div');card.className='rule-card';card.innerHTML='<b>Boundary '+(i+1)+'</b>';let fields=document.createElement('div');fields.className='rule-fields';numberField(fields,'Slope',r.m,n=>r.m=n);numberField(fields,'Intercept',r.c,n=>r.c=n);opField(fields,'Shade',r.op,[['gt','y > mx + c'],['ge','y ≥ mx + c'],['lt','y < mx + c'],['le','y ≤ mx + c']],v=>r.op=v);card.append(fields);box.append(card);});}}
for(const [id,key,kind]of [['horizontal','h','shift'],['vertical','k','shift'],['scale','a','scale'],['hscale','b','horizontal'],['hNumber','h','shift'],['kNumber','k','shift'],['aNumber','a','scale'],['bNumber','b','horizontal']]){function update(){let n=Number($(id).value);if(!Number.isFinite(n)||kind!=='shift'&&n<=0)return;state[key]=kind==='shift'?n:Math.sign(state[key])*(kind==='horizontal'?1/n:n);}$(id).oninput=()=>{if(id.endsWith('Number'))return;update();changed();};$(id).onchange=()=>{update();changed(true);};}
$('family').onchange=()=>selectFamily($('family').value);$('base').onchange=()=>{state.base=+$('base').value;changed(true);};$('flip').onclick=()=>{state.a=-state.a;state.k=-state.k;changed(true);};$('flipY').onclick=()=>{state.b=-state.b;state.h=-state.h;changed(true);};$('original').onchange=draw;$('historyToggle').onchange=draw;$('moveArrows').onchange=draw;$('reset').onclick=()=>{arrowFrom=null;state=clean(state.family);history=[];changed(true);};$('undo').onclick=()=>{if(history.length>1){history.pop();state=clone(history.at(-1));arrowFrom=history.length>1?clone(history.at(-2)):null;render();}};$('clearHistory').onclick=()=>{history=state.family?[clone(state)]:[];render();};$('explore').onclick=()=>{showEquation=true;game=false;solved=false;if(!state.family){state=clean('abs');history=[clone(state)];}render();};$('challenge').onclick=()=>{game=true;startRound();};$('prevQuestion').onclick=()=>{if(round>0){round--;startRound();}};function nextQuestion(){if(round===rounds.length-1)rounds.push(generateQuestion(rounds.at(-1)));round++;startRound();}$('newQuestion').onclick=()=>{rounds.push(generateQuestion(rounds.at(-1)));round=rounds.length-1;startRound();};$('nextQuestion').onclick=nextQuestion;$('next').onclick=nextQuestion;$('check').onclick=()=>{if(!state.family){$('feedback').textContent='Choose a parent graph first.';return;}if(matches(state,rounds[round])){correct.add(round);solved=true;render();$('feedback').textContent='Correct!';}else $('feedback').textContent='Not correct yet. Try again.';};$('projector').onclick=()=>{document.body.classList.toggle('projector');if(!$('exitProjector')){let b=document.createElement('button');b.id='exitProjector';b.className='quiet exit-projector';b.textContent='Exit projector mode';b.onclick=()=>{document.body.classList.remove('projector');b.remove();};document.body.append(b);}};
$('toggleEquation').onclick=()=>{showEquation=!showEquation;render();};
for(const [value,label]of families){let o=document.createElement('option');o.value=value;o.textContent=label;$('family').append(o);}startRound();

var mathCache=mathCache||new Map();
function renderEquationSVG(){
 if(!window.MathJax?.tex2svg||!mathCache)return;
 document.querySelectorAll('.tex-math[data-tex]').forEach(el=>{
  if(el.dataset.rendered===el.dataset.tex)return;
  try{let html=mathCache.get(el.dataset.tex);if(!html){const node=MathJax.tex2svg(el.dataset.tex,{display:false});if(node.querySelector('[data-mjx-error]'))throw Error('Invalid equation');MathJax.startup.document.updateDocument();html=node.outerHTML;if(mathCache.size>300)mathCache.clear();mathCache.set(el.dataset.tex,html);}el.innerHTML=html;el.dataset.rendered=el.dataset.tex;}catch(error){console.error('Equation rendering failed',error);}
 });
}
if(window.MathJax?.startup?.promise)MathJax.startup.promise.then(()=>render());

function arrowSegments(from,to){
 if(!from||from.family!==to.family||!simple(to.family)||matches(from,to)&&same(from,to))return [];
 const visible=p=>p.every(Number.isFinite)&&p[0]>-6.8&&p[0]<6.8&&p[1]>-6.3&&p[1]<6.3;
 const point=(t,s)=>[t/s.b+s.h,s.a*GraphCore.base(t,s.family,s.base)+s.k];
 const shifts=from.a===to.a&&from.b===to.b&&from.base===to.base;
 const output=[];
 if(shifts){
  const ts=['log','reciprocal','reciprocal2'].includes(to.family)?[1,2,.5]:[0,1,-1,2];
  for(const t of ts){let a=point(t,from),b=point(t,to);if(!visible(a)||!visible(b))continue;
   const mid=[b[0],a[1]];
   if(Math.abs(b[0]-a[0])>.01)output.push({from:a,to:mid,label:(b[0]>a[0]?'right ':'left ')+Math.abs(to.h-from.h)});
   if(Math.abs(b[1]-a[1])>.01)output.push({from:mid,to:b,label:(b[1]>a[1]?'up ':'down ')+Math.abs(to.k-from.k)});
   return output;
  }return [];
 }
 // Follow corresponding points. Reflections pass through the chosen axis;
 // scale arrows run between old and new positions of the same parent point.
 const ts=to.family==='sqrt'?[1,2,4]:to.family==='log'?[.5,1,2,4]:[1,2,-1,-2,.5,-.5,0];
 let label='';
 if(Math.sign(to.a)!==Math.sign(from.a))label='flip x-axis';
 else if(Math.sign(to.b)!==Math.sign(from.b))label='flip y-axis';
 else if(to.a!==from.a){const r=Math.abs(to.a/from.a);label=(r>1?'stretch ':'compress ')+Number(r.toFixed(2))+'×';}
 else if(to.b!==from.b){const r=Math.abs(from.b/to.b);label=(r>1?'stretch ':'compress ')+Number(r.toFixed(2))+'×';}
 else if(to.base!==from.base)return [];
 for(const t of ts){let a=point(t,from),b=point(t,to);if(!visible(a)||!visible(b)||Math.hypot(a[0]-b[0],a[1]-b[1])<.08)continue;output.push({from:a,to:b,label:output.length===0?label:''});if(output.length>=2)break;}
 return output;
}
function movementMarkup(from,to){return arrowSegments(from,to).map((p,i)=>{
 const x1=X(p.from[0]),y1=Y(p.from[1]),x2=X(p.to[0]),y2=Y(p.to[1]),horizontal=Math.abs(y1-y2)<2;
 const tx=horizontal?(x1+x2)/2:(x1+x2)/2+12,ty=horizontal?(y1+y2)/2-12:(y1+y2)/2-9;
 return `<g class="move-arrow"><circle cx="${x1}" cy="${y1}" r="4" fill="white" stroke="#2761c8" stroke-width="1.5"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#2761c8" stroke-width="2" marker-end="url(#moveHead)"/><circle cx="${x2}" cy="${y2}" r="3" fill="#2761c8"/>${p.label?`<text x="${tx}" y="${ty}" text-anchor="${horizontal?'middle':'start'}" font-family="system-ui,sans-serif" font-size="12" fill="#2761c8" stroke="white" stroke-width="4" paint-order="stroke fill" stroke-linejoin="round">${p.label}</text>`:''}</g>`;
 }).join('');}
