import {platforms,scan,fixture,draft,statuses} from './market.mjs';
const root=document.querySelector('#lab'),slot='ash12.lab',bytes=new TextEncoder();
let key,items=[];
function el(parent,tag,text='',cls=''){
 const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e;
}
function button(parent,label,fn,cls){
 const b=el(parent,'button',label,cls);
 b.onclick=async()=>{b.disabled=true;try{await fn()}catch{el(root,'p','Проверьте учебный ключ и доступ к хранилищу браузера.')}finally{b.disabled=false}};
}
const encode=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function importKey(s){return crypto.subtle.importKey('raw',decode(s),'AES-GCM',false,['encrypt','decrypt'])}
async function save(){
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const out=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes.encode(JSON.stringify(items)));
 localStorage.setItem(slot,JSON.stringify([encode(iv),encode(out)]));show();
}
function login(){
 root.replaceChildren();key=null;items=[];
 el(root,'p','Локальный демодоступ на этом устройстве. Серверный аккаунт не создаётся. Ключ открывает только учебные данные.');
 if(!localStorage.getItem(slot)){
  button(root,'Создать учебный кабинет',async()=>{
   const code=encode(crypto.getRandomValues(new Uint8Array(32)));
   key=await importKey(code);await save();login();
   el(root,'p','Сохраните одноразово показанный ключ для повторного входа');
   el(root,'code',code,'draft');
  });return;
 }
 const input=el(root,'input');input.type='password';input.autocomplete='off';input.placeholder='Только учебный ключ';
 button(root,'Войти в кабинет',async()=>{
  const [iv,data]=JSON.parse(localStorage.getItem(slot)),k=await importKey(input.value);
  items=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(iv)},k,decode(data))));
  key=k;show();
 });
 button(root,'Удалить учебный кабинет',()=>{if(confirm('Удалить данные демо с этого устройства?')){localStorage.removeItem(slot);login()}},'quiet');
}
function show(){
 root.replaceChildren();
 const top=el(root,'div','','controls');
 button(top,'Выйти',login,'quiet');
 if(!items.length){
  const check=el(top,'input');check.type='checkbox';el(top,'span',' Разрешаю проверку трёх учебных наборов ');
  button(top,'Создать заявку',async()=>{
   if(!check.checked){check.required=true;check.reportValidity();return}
   items=platforms.map(p=>({id:p.id,log:[0],ids:[]}));await save();
  });return;
 }
 el(root,'h3','Учебная заявка · проверено '+items.filter(x=>x.ids.length).length+' из 3 · записей '+items.reduce((a,x)=>a+x.ids.length,0));
 el(root,'p','Реально направлено 0 · подтверждено удалений 0');
 if(items.some(x=>!x.ids.length))button(top,'Проверить три площадки',async()=>{
  for(const x of items){const p=platforms.find(p=>p.id===x.id);x.ids=scan(p,'demo','demo@example.invalid',fixture(p));x.log.push(1,2,7,6)}
  await save();
 });
 else button(top,'Сохранить отчёт и заявления в PDF',()=>{root.querySelectorAll('details').forEach(e=>e.open=true);window.print()});
 button(top,'Отозвать согласие',async()=>{items=[];await save()},'quiet');
 for(const x of items){
  const p=platforms.find(p=>p.id===x.id),row=el(root,'article');
  el(row,'strong','Учебно · '+p.name+' · '+statuses[x.log.at(-1)]);
  el(row,'p',x.log.map(n=>statuses[n]).join(' → '));
  if(!x.ids.length)continue;
  const box=el(row,'details');el(box,'summary','Проект заявления · '+x.ids.length+' зап.');
  el(box,'p',draft(p,x.ids),'draft');
  if(x.log.at(-1)===6)button(box,'Подтвердить учебный проект',async()=>{x.log.push(15);await save()});
  else {
   el(row,'p','Проект согласован. Для реальной подачи требуется отдельная проверка канала.');
   if(!x.simulated)button(row,'Смоделировать ответ · '+p.name,async()=>{
    x.simulated=true;x.log.push(8);
    if(p.id==='avito'){
     x.log.push(11);
     const left=scan(p,'demo','demo@example.invalid',fixture(p));
     if(left.length)x.log.push(15);
    }else if(p.id==='youla')x.log.push(9,5);
    else x.log.push(9);
    await save();
   });
   else el(row,'p',({
    avito:'Учебный ответ об удалении не подтверждён. При повторном сравнении обнаружены обе записи.',
    youla:'Учебное отправление TEST-YOULA. В сценарии запрошена идентификация. Применимость процедуры нужно уточнить.',
    cian:'Учебная заявка передана на рассмотрение. Окончательного решения нет.'
   })[p.id]);
  }
 }
}
login();
