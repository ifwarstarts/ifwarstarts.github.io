import{gate,isOpen,LOCK}from'./gate.js';
const $=s=>document.querySelector(s),el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const q=new URLSearchParams(location.search),look=['lights','graphite','light'].includes(q.get('look'))?q.get('look'):'lights';document.documentElement.dataset.look=look;
const WARS=[['India and Pakistan, 100 nukes','India and Pakistan fight with 100 nuclear bombs','255 million'],['India and Pakistan, 500 nukes','India and Pakistan fight with 500 nuclear bombs','2.5 billion'],['US and Russia, 4,400 nukes','the US and Russia fight with 4,400 nuclear bombs','5.3 billion']];
// waste = nobody throws food away at home. s[3] is the study's own number for the biggest war,
// s[4] and s[5] are our estimates for the two smaller ones (src/waste.py)
let waste=false;const eat=()=>waste,mode=()=>waste?[4,5,3][war]:war,fight=()=>WARS[war][1]+(eat()?' and nobody wastes food at home':'');
const est=c=>c.e||(mode()>3&&c.s[mode()]>0&&c.s[mode()]!==c.s[war]);
const W=await fetch('world.json').then(r=>r.json()),pick=$('#pick'),info=$('#info'),tip=$('#tip');let G=null,war=2,cur=-1;
// e = our estimate (average of e neighbours), kept out of every ranking and count
const byName=(a,b)=>W.c[a].n.localeCompare(W.c[b].n),every=W.c.map((c,i)=>i).filter(i=>W.c[i].s).sort(byName),order=every.filter(i=>!W.c[i].e);
pick.append(el('option',{value:-1,textContent:'Pick your country'}),...W.c.map((c,i)=>i).sort(byName).map(i=>el('option',{value:i,textContent:W.c[i].n})));
const N=n=>n.toLocaleString('en-US'),big=n=>n>=1e9?(n/1e9).toFixed(1)+' billion':n>=1e6?(n/1e6).toFixed(n<1e7?1:0)+' million':N(Math.round(n/1e4)*1e4);
const pct=s=>s<=0?'0%':s<.01?'under 1%':s>.99&&s<1?'99%':Math.round(s*100)+'%';
const share=(c,s=c.s[mode()])=>c.e?(s<.05?'under 5%':'about '+pct(s)):((est(c)&&s>=.01||c.pop10<1&&s>0)&&s<1?'about ':'')+pct(s);
// how few people would still eat. The study rounds to 100,000 people, so small remainders become "fewer than"
function left(c){const s=c.s[mode()];if(eat()){const d=c.s[war]-s;if(c.s[war]===0)return 'Everyone would eat anyway.';if(d*(c.pop10??c.pop/1e6)<.15)return 'Almost nothing changes here.';return `${s===0?'Everyone would eat. ':''}That would save about ${big((c.pop??c.pop10*1e6)*d)} people.`}if(c.e||s<.6)return '';const r=c.pop10*(1-s),top=(r+.1)/c.pop10,n=1/(1-s);
  if(r>=.5)return n>=2.5?`Only 1 in ${n>100?Math.round(n/10)*10:Math.round(n)} people would have enough to eat.`:'';
  const k=[100,50,20,10,5,3].find(k=>top<1/k);return k?`Fewer than 1 in ${k} people would have enough to eat.`:''}
const the=c=>(/^(United|Netherlands|Philippines|Bahamas|Maldives|Solomon|Central|Dominican Rep|Gambia|Republic|DR )/.test(c.n)?'the ':'')+c.n;
const row=(h,v,t)=>el('section',{},el('h2',{textContent:h}),el('p',{className:'val',textContent:v}),el('p',{textContent:t}));
// units: visitors in a US time zone start with miles, pounds and gallons; the choice is kept in this browser
let us=/^(America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Juneau|Sitka|Nome|Adak|Yakutat|Metlakatla|Menominee|Indiana|Kentucky|North_Dakota)|Pacific\/Honolulu)/.test(Intl.DateTimeFormat().resolvedOptions().timeZone);
try{const u=localStorage.units;if(u)us=u==='us'}catch{}
const kg=v=>us?N(Math.round(v*2.20462)):N(v),mass=()=>us?'pounds':'kg';
const sig=v=>+v.toPrecision(3),gal=v=>{const g=sig(v*264.172);return g>=1e6?N(g/1e6)+' million':N(g)},vol=v=>us?gal(v):N(v);
const units=()=>el('div',{className:'units',role:'group',ariaLabel:'Units'},...['Metric','US units'].map((t,i)=>{const b=el('button',{type:'button',textContent:t,onclick:()=>{us=!!i;try{localStorage.units=us?'us':'metric'}catch{}draw();document.querySelectorAll('.units button')[i]?.focus({preventScroll:true})}});b.setAttribute('aria-pressed',us===!!i);return b}));
function food(c){if(!c.food)return '';const[v,y]=c.food,r=v/W.grain,avg=`${kg(W.grain)} ${mass()}`;return row('Food',`${kg(v)} ${mass()} of grain a year per person`,r>=1.5?`Well above the world average of ${avg}.`:r>=.8?`Close to the world average of ${avg}.`:`The world average is ${avg}, so this country leans on imports or other crops.`)}
function water(c){if(!c.water)return '';const[v]=c.water;return row('Water',`${vol(v)} ${us?'gallons':'m³'} a year per person`,v<500?`Absolute scarcity by the UN scale, which starts at ${vol(500)}.`:v<1000?`Water scarcity by the UN scale, which starts at ${vol(1000)}.`:v<1700?`Water stress by the UN scale, which starts at ${vol(1700)}.`:`Above the UN line for water stress, ${vol(1700)}. Rain and rivers inside its own borders.`)}
function energy(c){if(!c.energy)return '';const[v]=c.energy;return v>0?row('Energy',`${v}% imported`,v>=60?'If trade stops, most of its power and fuel stops too.':'The rest is produced at home.'):row('Energy','Makes more than it uses',`Its exports equal ${N(-v)}% of what it uses at home.`)}
function harvest(c){if(!c.h)return '';const v=c.h[war],what='Calories from maize, rice, soybeans, wheat and sea fish in the second year after a nuclear war.';return row('Harvest',v<=-99.5?'Down more than 99%':v<-.5?`Down ${Math.round(-v)}%`:v<=.5?'No change':v>=100?'More than doubles':`Up ${Math.round(v)}%`,v>.5?what+' This is one of the few places where the model has it growing.':what)}
// neighbours share a border; islands get the closest countries instead
const seg=new Map();W.c.forEach((c,i)=>c.p.flat(2).forEach(a=>{a=a<0?~a:a;seg.has(a)?seg.get(a).add(i):seg.set(a,new Set([i]))}));
const far=(a,b)=>{const r=Math.PI/180,[p,q]=a.ll,[s,t]=b.ll;return Math.acos(Math.min(1,Math.sin(p*r)*Math.sin(s*r)+Math.cos(p*r)*Math.cos(s*r)*Math.cos((q-t)*r)))};
const size=i=>W.c[i].pop10??W.c[i].pop/1e6;
function near(i){const s=new Set;for(const v of seg.values())if(v.has(i))v.forEach(j=>j!==i&&W.c[j].s&&s.add(j));const a=[...s].sort((x,y)=>size(y)-size(x)).slice(0,5);
  if(a.length<3)a.push(...order.filter(j=>j!==i&&!s.has(j)&&W.c[j].pop10>=1).sort((x,y)=>far(W.c[i],W.c[x])-far(W.c[i],W.c[y])).slice(0,4-a.length));return a}
const safe=i=>order.filter(j=>W.c[j].s[mode()]===0&&W.c[j].pop10>=1).sort((x,y)=>far(W.c[i],W.c[x])-far(W.c[i],W.c[y]));
let extra=[];
function compare(i){const ids=[...new Set([i,...near(i),...extra])].sort((a,b)=>W.c[a].s[mode()]-W.c[b].s[mode()]||W.c[a].n.localeCompare(W.c[b].n));
  const add=el('select',{className:'add',ariaLabel:'Add a country to compare',onchange:()=>{extra.push(+add.value);draw()}},el('option',{textContent:'Add a country'}),...every.filter(j=>!ids.includes(j)).map(j=>el('option',{value:j,textContent:W.c[j].n})));
  return el('div',{className:'cmp'},el('p',{className:'does',textContent:`Who would starve if ${fight()}.`}),...ids.map(j=>{const b=el('button',{type:'button',onclick:()=>show(j)},el('span',{textContent:W.c[j].n}),el('b',{textContent:est(W.c[j])?share(W.c[j]):pct(W.c[j].s[mode()])}),el('i'));b.style.setProperty('--w',W.c[j].s[mode()]*100+'%');if(j===i)b.setAttribute('aria-current','true');return b}),add)}
const km=(a,b)=>{const d=far(W.c[a],W.c[b])*6371;return us?N(Math.max(50,Math.round(d/1.609344/50)*50))+' miles':N(Math.max(100,Math.round(d/100)*100))+' km'};
function escape(i){const c=W.c[i],z=safe(i),only=el('p',{className:'rank',textContent:'This counts food only. It says nothing about safety, visas or who would let you in.'});
  if(c.s[mode()]===0)return[el('p',{className:'num word',textContent:'Stay'}),el('p',{className:'does',textContent:`${c.n} could feed everyone from its own land and sea.`}),only];
  return[el('p',{className:'num word',textContent:W.c[z[0]].n}),el('p',{className:'does',textContent:`is the closest country that could still feed everyone. It is about ${km(i,z[0])} from ${the(c)}.`}),el('button',{type:'button',className:'mk',textContent:'Go there',onclick:()=>{tab=0;show(z[0])}}),
    el('div',{className:'cmp far'},el('h2',{textContent:'Next closest'}),...z.slice(1,4).map(j=>el('button',{type:'button',onclick:()=>{tab=0;show(j)}},el('span',{textContent:W.c[j].n}),el('b',{textContent:km(i,j)})))),units(),only]}
const foot=()=>el('details',{className:'foot'},el('summary',{textContent:'A model, not a forecast. About the numbers'}),el('p',{},'Hunger numbers: ',el('a',{href:'https://www.nature.com/articles/s43016-022-00573-0',target:'_blank',rel:'noopener',textContent:'Xia, Robock and colleagues, Nature Food, 2022'}),', a Rutgers-led study (CC BY 4.0). It models food in the second year after a nuclear war, with world trade stopped and 2010 populations. The switch for wasted food means that all food thrown away at home is eaten instead. The study tested this only for the US and Russia war. For the two smaller wars we apply its waste rate for each country, or the median of its region, and mark the result with ~. Deaths from the nuclear bombs themselves are not included. It also assumes each country shares its food out fairly. Numbers for Sudan, Libya and Syria are also our estimates (~): the average of their neighbors in the study.'),el('p',{},'Grain, water and energy: ',el('a',{href:'https://data.worldbank.org',target:'_blank',rel:'noopener',textContent:'World Bank'}),'.'));
// the switch between throwing food away and eating it
function stop(){const b=el('button',{type:'button',className:'eat',textContent:waste?'Waste food again':'Stop wasting food',onclick:()=>{const a=$('.num').textContent;waste=!waste;if(on)G?.swap(mode());draw();$('.eat').focus({preventScroll:true});count($('.num'),a)}});b.setAttribute('aria-pressed',waste);return b}
function count(n,from){const to=n.textContent,a=parseFloat(from.replace(/[^\d.]/g,'')),b=parseFloat(to.replace(/[^\d.]/g,''));if(a===b||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const t0=performance.now(),dp=/\./.test(to)?1:0;
  const step=t=>{const q=Math.min(1,(t-t0)/700);if(!n.isConnected)return;n.textContent=q<1?to.replace(/[\d.]+/,(a+(b-a)*(1-(1-q)**3)).toFixed(dp)):to;if(q<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
function home(){document.body.dataset.home='';const safe=order.filter(i=>W.c[i].s[mode()]===0).sort((a,b)=>W.c[b].pop10-W.c[a].pop10);
  info.replaceChildren(el('p',{className:'num',textContent:eat()?(war<2?'~':'')+(W.world[mode()]>=1e3?(W.world[mode()]/1e3).toFixed(1)+' billion':Math.round(W.world[mode()]/10)*10+' million'):WARS[war][2]}),el('p',{className:'does',textContent:`people would starve if ${fight()}.`}),eat()?el('p',{className:'left good',textContent:`That would save about ${Math.round((W.world[war]-W.world[mode()])/5)*5} million people.`}):'',el('div',{className:'btns'},stop()),el('section',{},el('h2',{textContent:`${safe.length} countries could still feed everyone`}),el('div',{className:'safe'},...safe.slice(0,14).map(i=>el('button',{type:'button',textContent:W.c[i].n,onclick:()=>show(i)})))),foot())}
const flagOf=c=>c?.f?`flags/${c.f}.svg`:'';
function show(i){if(+i!==cur)extra=[];cur=+i;pick.value=cur;if(+pick.value!==cur)pick.selectedIndex=-1;const F=$('#flag'),u=flagOf(W.c[cur]);F.hidden=!u;if(u)F.src=u;const len=W.c[cur]?.n.length??0;pick.classList.toggle('long',len>15);pick.classList.toggle('xlong',len>25);G?.select(cur);$('.panel').scrollTop=0;history.replaceState(0,'',location.pathname+location.search+(cur<0?'':'#'+W.c[cur].k));draw()}
const TABS=['Hunger','Supplies','Neighbors','Escape'];let tab=0;
// open to everyone: Hunger, the card, the food switch and How to survive. The rest needs the post link and a follow (gate.js)
const ASK=['','See what your country has left','See who around you would do better','See where you could run'];
function draw(){[...$('.wars').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===war));if(cur<0)return home();delete document.body.dataset.home;const c=W.c[cur];
  if(!c.s)return info.replaceChildren(el('p',{className:'does',textContent:`The study has no numbers for ${the(c)}.`}),food(c),water(c),energy(c),c.food||c.water?units():'',foot());
  const bare=!(c.food||c.water||c.energy);if(bare&&tab===1)tab=0;
  const s=c.s[mode()],better=order.filter(i=>W.c[i].s[mode()]<s).length,tiny=c.pop10<1,zero=order.length-order.filter(i=>W.c[i].s[mode()]>0).length;
  const body=[()=>[el('p',{className:'num',textContent:share(c).replace('about ','~').replace('under ','<')}),
      el('p',{className:'does',textContent:`of people in ${the(c)} would starve if ${fight()}.${s>0&&c.pop&&!(c.e&&s<.05)?` With today's population, that is ${est(c)?'about ':''}${big(c.pop*s)} people.`:''}`}),
      left(c)&&el('p',{className:eat()?'left good':'left',textContent:left(c)}),
      c.e?'':el('p',{className:'rank',textContent:s===0?`One of ${zero} countries at zero out of ${order.length}.`:`${better} of ${order.length} countries would do better.${tiny?' The study rounds to 100,000 people, so numbers for small countries are rough.':''}`}),
      el('div',{className:'btns'},el('button',{type:'button',className:'mk',textContent:'Get the card',onclick:card}),stop()),harvest(c)],
    ()=>[el('p',{className:'does',textContent:`What ${the(c)} has today if its borders close.`}),food(c),water(c),energy(c),c.food||c.water?units():''],()=>[compare(cur)],()=>escape(cur)][tab](),shut=tab>0&&!isOpen();
  info.replaceChildren(el('div',{className:'tabs',role:'group',ariaLabel:'Sections'},...TABS.map((t,i)=>{const b=el('button',{type:'button',textContent:t,onclick:()=>{tab=i;draw();$('.tabs').children[i].focus({preventScroll:true})}});b.hidden=bare&&i===1;if(i&&!isOpen())b.insertAdjacentHTML('beforeend',LOCK);b.setAttribute('aria-pressed',i===tab);return b})),...(shut?gate(el,ASK[tab],body,f=>{draw();$(f)?.focus({preventScroll:true})}):body),foot())}
const live=!/^(localhost|127\.)/.test(location.hostname),tweet=(t,k='')=>'https://x.com/intent/post?text='+encodeURIComponent(t)+(live?'&url='+encodeURIComponent(location.origin+location.pathname+k):'');
const mark=new Image;mark.src='logo.svg';
const font=(w,s)=>`${w} ${s}px "Instrument Sans",system-ui,sans-serif`;
async function card(){if(!G)return;const c=W.c[cur],s=c.s[mode()],fl=new Image;fl.src=flagOf(c);await fl.decode().catch(()=>{});const k=document.createElement('canvas');k.width=1600;k.height=900;const x=k.getContext('2d'),css=getComputedStyle(document.documentElement),ink=css.getPropertyValue('--ink'),dim=css.getPropertyValue('--dim');
  x.fillStyle=css.getPropertyValue('--bg');x.fillRect(0,0,1600,900);x.drawImage(G.snap(900,mode()),-90,0);
  const L=880,W2=650;let y=150;if(fl.naturalWidth){x.save();x.beginPath();x.roundRect(L,26,72,54,6);x.clip();x.drawImage(fl,L,26,72,54);x.restore();x.strokeStyle='#ffffff2e';x.lineWidth=1.5;x.beginPath();x.roundRect(L,26,72,54,6);x.stroke()}x.textBaseline='alphabetic';const wrap=(t,f,col,lh)=>{x.font=f;x.fillStyle=col;let l='';for(const w of t.split(' ')){if(l&&x.measureText(l+' '+w).width>W2){x.fillText(l,L,y);y+=lh;l=w}else l=l?l+' '+w:w}x.fillText(l,L,y);y+=lh};
  wrap(`Would ${the(c)} survive a nuclear war?`,font(600,52),ink,60);
  y+=150;x.font=font(600,230);x.fillStyle=s===0?'#e9b44c':'#ff5a45';x.letterSpacing='-12px';x.fillText((c.e&&s<.05?'<5%':(est(c)&&s>=.01?'~':'')+pct(s)).replace('under ','<'),L-10,y);x.letterSpacing='0px';y+=70;
  wrap(`would starve if ${fight()}.`,font(500,36),ink,46);y+=14;if(left(c)){wrap(left(c),font(500,32),eat()?'#e9b44c':'#ff8a78',42);y+=8}
  const v=c.h?.[war];if(c.h&&y<720)wrap(v<=-99.5?'The harvest falls by more than 99%.':v<-.5?`The harvest falls by ${Math.round(-v)}%.`:'The harvest holds.',font(400,30),dim,40);
  x.font=font(600,30);x.fillStyle=ink;if(mark.naturalWidth)x.drawImage(mark,L,766,44,44);x.fillText('If War Starts',L+(mark.naturalWidth?56:0),800);x.font=font(400,22);x.fillStyle=dim;x.fillText(c.e?'Estimate: average of its neighbors in Xia et al., Nature Food, 2022':mode()>3?'Estimate based on Xia et al., Nature Food, 2022':'Data: Xia et al., Nature Food, 2022',L,838);
  $('#tweet').href=tweet(`${est(c)?share(c):pct(s)} of people in ${the(c)} would starve if ${fight()}.\n\nwould your country survive a nuclear war?`,'#'+c.k);
  k.toBlob(b=>{const f=new File([b],`${c.n.toLowerCase().replace(/[^a-z]+/g,'-')}-if-war-starts.png`,{type:'image/png'});URL.revokeObjectURL($('#shot').src);const u=URL.createObjectURL(b);$('#shot').src=u;$('#shot').alt=`${c.n}: ${share(c)} would starve`;$('#save').href=u;$('#save').download=f.name;
    const can=!!navigator.canShare?.({files:[f]});$('#send').hidden=!can;$('#send').onclick=()=>navigator.share({files:[f]}).catch(()=>{});$('#card').showModal()},'image/png')}
$('#shut').onclick=()=>$('#card').close();$('#card').onclick=e=>{if(e.target===$('#card'))$('#card').close()};
$('.wars').append(...WARS.map(([n],i)=>el('button',{type:'button',onclick:()=>{war=i;draw();if(on)start()}},el('span',{textContent:n.split(', ')[0]+', '}),n.split(', ')[1])));
let sos;$('#how').onclick=async()=>{sos??=(await import('./survive.js')).survive({$,el,us:()=>us,x:tweet});sos()};
let on=false;const go=$('#go');function start(){on=true;go.textContent='Back to peace';if(cur<0)G?.look(...(war===2?[35,-60]:[25,75]));G?.war(mode())}
go.onclick=()=>{if(on){on=false;go.textContent='Start nuclear war';G?.peace()}else start()};
pick.onchange=()=>show(pick.value);$('#plus').onclick=()=>G?.zoom(1.25);$('#minus').onclick=()=>G?.zoom(.8);
const cv=$('#cv'),fv=$('#flat');for(const c of[cv,fv]){c.addEventListener('pointermove',e=>{const b=c.getBoundingClientRect();tip.style.transform=`translate(${e.clientX-b.left+16}px,${e.clientY-b.top-34}px)`});
  c.onkeydown=e=>{const k={ArrowLeft:-20,ArrowRight:20}[e.key];if(k){G?.turn(k);e.preventDefault()}}}
show(W.c.findIndex(c=>c.k===decodeURIComponent(location.hash.slice(1))));
// two views with the same controls: the 3D globe, and a flat map for devices where 3D is missing or too slow
const views={},hooks={onPick:show,onHover:i=>{tip.textContent=i<0?'':W.c[i].n;tip.classList.toggle('on',i>=0)},onSlow:()=>{if(G===views.globe)view('flat')}},vb=$('#view');
const make={globe:async()=>(await import('./globe.js')).globe(cv,look,W,hooks),flat:async()=>(await import('./flat.js')).flat(fv,W,hooks)};
async function view(v){document.documentElement.dataset.view=v;
  try{views[v]??=await make[v]()}catch(e){console.warn(e);if(v==='globe'){vb.hidden=true;return view('flat')}$('#fail').hidden=false;$('.controls').hidden=true;return}
  G?.run(false);G=views[v];G.run(true);$(v==='flat'?'#flat':'#cv').classList.add('on');vb.textContent=v==='flat'?'3D':'2D';vb.ariaLabel=v==='flat'?'Switch to the 3D globe':'Switch to the flat map';
  G.select(cur);if(on)G.jump(mode());else G.peace()}
vb.onclick=()=>{const v=G===views.flat?'globe':'flat';try{localStorage.view=v}catch{}view(v)};
let first='globe';try{first=localStorage.view||first}catch{}if(['flat','globe'].includes(q.get('view')))first=q.get('view');
await view(first)
