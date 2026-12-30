// "How to survive": what to do and what to have at home.
// Advice: CDC, Radiation Emergencies (Get Inside, Stay Inside, Potassium Iodide) and the American Red Cross
// (Nuclear Explosion, Survival Kit Supplies), read 2026-12-30. Check them again before changing any line.
const DO=[
  ['You see the flash','Don’t look at it, it can blind you. Lie flat behind anything solid and cover your head. The blast wave can take 30 seconds or more to reach you.'],
  ['Get inside','Any building beats being outside. Brick or concrete is best. Go to the basement or the middle, away from the walls and the roof.'],
  ['You were outside','Take off your outer clothes at the door. That can remove up to 90% of the radioactive dust. Wash with soap and shampoo. Skip the conditioner, it glues the dust to your hair.'],
  ['The first 24 hours','Stay in. Shut the windows, turn off fans and air conditioning. Don’t go out to get family, they are safer staying inside too.'],
  ['The next two weeks','Radiation falls to about 1% of its first level. Leave when officials say so. In the worst places that can take a month.']];
const MYTHS=[['Iodine pills won’t save you.','They protect one gland from one kind of radiation. Fallout has hundreds.'],['Boiling tap water doesn’t help.','Radioactive material stays in it. Drink what was sealed or already inside.']];
const HAVE=us=>[
  ['Water',us?'14 gallons a person: one a day for two weeks':'53 liters a person: almost 4 a day for two weeks'],['Food for two weeks','Cans and dry food that keep without a fridge'],
  ['Radio','Battery or hand-crank, to hear when it is safe to leave'],['Flashlight','And extra batteries'],['First aid kit',''],['Your medication','At least 7 days of it'],
  ['Masks','N95 or surgical'],['Soap, shampoo, clean clothes','To wash off the dust and change'],['Plastic sheeting and duct tape',''],['Can opener and multi-tool','The kind that needs no power'],
  ['Phone charger','And family numbers on paper'],['Documents and cash','Copies of your passport and papers']];
export function survive({$,el,us,x}){
  const box=$('#sos');let tab=0,have=new Set;try{have=new Set(JSON.parse(localStorage.kit||'[]'))}catch{}
  const link=(href,t)=>el('a',{href,target:'_blank',rel:'noopener',textContent:t});
  const todo=()=>[el('ol',{className:'steps'},...DO.map(([h,t])=>el('li',{},el('h3',{textContent:h}),el('p',{textContent:t})))),el('div',{className:'myths'},...MYTHS.map(([h,t])=>el('p',{},el('b',{textContent:h+' '}),t)))];
  function kit(){const items=HAVE(us()),n=()=>items.filter((_,i)=>have.has(i)).length,num=el('p',{className:'num kit',ariaLive:'polite'}),say=el('p',{className:'does'}),post=el('a',{className:'mk',target:'_blank',rel:'noopener',textContent:'Post on X'});
    const count=()=>{const k=n(),all=k===items.length;num.textContent=`${k} of ${items.length}`;num.classList.toggle('full',all);say.textContent=all?'You could stay home for two weeks.':k?'Tick what you have at home right now.':'Look around your home. Tick what you have right now.';post.href=x(`I have ${k} of the ${items.length} things you need to survive a nuclear war.\n\nhow many do you have?`)};count();
    return[num,say,el('ul',{className:'kit'},...items.map(([h,t],i)=>{const c=el('input',{type:'checkbox',checked:have.has(i),onchange:()=>{c.checked?have.add(i):have.delete(i);try{localStorage.kit=JSON.stringify([...have])}catch{}count()}});return el('li',{},el('label',{},c,el('span',{},el('b',{textContent:h}),t?el('small',{textContent:t}):'')))})),post]}
  function draw(){box.replaceChildren(
    el('div',{className:'top'},el('h2',{id:'sosh',textContent:'How to survive a nuclear war'}),el('button',{type:'button',textContent:'Close',onclick:()=>box.close()})),
    el('div',{className:'tabs',role:'group',ariaLabel:'Sections'},...['What to do','What to have'].map((t,i)=>{const b=el('button',{type:'button',textContent:t,onclick:()=>{tab=i;draw();box.scrollTop=0;box.querySelectorAll('.tabs button')[i].focus({preventScroll:true})}});b.setAttribute('aria-pressed',i===tab);return b})),
    ...(tab?kit():todo()),
    el('p',{className:'src'},'From the ',link('https://www.cdc.gov/radiation-emergencies/response/get-inside.html','CDC'),' and the ',link(tab?'https://www.redcross.org/get-help/how-to-prepare-for-emergencies/survival-kit-supplies.html':'https://www.redcross.org/get-help/how-to-prepare-for-emergencies/types-of-emergencies/nuclear-explosion-radiation-emergencies.html','American Red Cross'),'. In a real emergency follow your local officials.'))}
  box.onclick=e=>{if(e.target===box)box.close()};
  return()=>{draw();box.showModal();box.scrollTop=0}}
