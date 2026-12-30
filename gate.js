/* lock: some sections open after the visitor pastes the link to the X post about this site and follows the author.
   id: the number at the end of the post link. While it is empty, any post of this account opens the site.
   before: ids of earlier posts; people who opened the site with them stay in. */
const POST={user:'genneelcool',id:'2138296281017528360',before:['any']};
const store={get(k){try{return localStorage.getItem('war-'+k)||''}catch{return''}},set(k,v){try{localStorage.setItem('war-'+k,v)}catch{}}},key=POST.id||'any';
let opened=store.get('open'),linked=store.get('link')===key,went=false;
export const isOpen=()=>opened===key||POST.before.includes(opened);
export const LOCK='<svg class="lk" viewBox="0 0 12 14" role="img" aria-label="locked"><path d="M3.2 6V4.2a2.8 2.8 0 0 1 5.6 0V6"/><rect x="1.2" y="6" width="9.6" height="7" rx="1.8"/></svg>';
function check(v){const m=v.trim().match(/(?:x|twitter)\.com\/(i|\w+)(?:\/web)?\/status(?:es)?\/(\d+)/i);
  if(!m)return v.trim()?'This is not a link to an X post.':'Paste the link first.';
  const user=m[1].toLowerCase();if(POST.id)return m[2]===POST.id?'':`This is another post. Use the one from @${POST.user}.`;
  return user===POST.user?'':user==='i'?`Use the link that has ${POST.user} in it.`:`This is another post. Use the one from @${POST.user}.`}
// the real section, blurred, with the two steps under it
export function gate(el,title,body,redraw){
  const peek=el('div',{className:'peek',inert:true,ariaHidden:'true'},...body),out=(href,t,p={})=>el('a',{href,target:'_blank',rel:'noopener',textContent:t,...p});
  if(!linked){
    const i=el('input',{type:'text',inputMode:'url',autocomplete:'off',spellcheck:false,placeholder:'https://x.com/…',ariaLabel:'Link to the X post'}),err=el('p',{className:'err',role:'alert'});
    const f=el('form',{className:'gate',noValidate:true,onsubmit:e=>{e.preventDefault();const t=check(i.value);err.textContent=t;if(t){i.focus();return}linked=true;store.set('link',key);redraw('.gate a.mk')}},
      el('h3',{textContent:title}),el('p',{textContent:'It’s free. Paste the link to our X post about this site, then follow the author.'}),i,err,
      el('div',{className:'btns'},el('button',{className:'mk',textContent:'Next'}),out(`https://x.com/${POST.user}${POST.id?'/status/'+POST.id:''}`,'Find the post',{className:'eat'})));
    return[peek,f]}
  // step 2: the site cannot see who follows whom, so it trusts the visitor's word
  const done=el('button',{type:'button',className:'eat',textContent:'I followed, open it',hidden:!went,onclick:()=>{opened=key;store.set('open',key);redraw('.tabs [aria-pressed=true]')}});
  return[peek,el('div',{className:'gate'},el('h3',{textContent:'One step left'}),el('p',{textContent:`The link works. Follow @${POST.user} on X, then come back to this tab.`}),
    el('div',{className:'btns'},out('https://x.com/intent/follow?screen_name='+POST.user,'Follow @'+POST.user,{className:'mk',onclick:()=>{went=true;done.hidden=false}}),done))]}
