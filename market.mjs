// No external requests. Only invented account exports are used by the preview.
export const statuses=['Ожидает проверки','Проверяется','Данные обнаружены','Данные не обнаружены','Проверка технически недоступна','Требуется идентификация','Требуется подпись','Обращение сформировано','Обращение отправлено','Получен промежуточный ответ','Получен отказ','Удаление заявлено площадкой','Удаление подтверждено повторной проверкой','Публичность ограничена','Обязательное хранение','Требуется дополнительное действие'];
export const platforms=[
 {id:'avito',name:'Авито',entity:'Уточнить по политике',contact:'https://www.avito.ru/legal/rules/privacy-policy',kinds:['active','archive'],identity:'Владелец входит в аккаунт и сверяет свои объявления',channel:'Кабинет владельца, порядок подачи уточняется',request:'Прошу ограничить публикацию моих контактов в действующих и архивных объявлениях и удалить их при отсутствии законного основания хранения.'},
 {id:'youla',name:'Юла',entity:'ООО «ВК»',contact:'125167, Москва, Ленинградский проспект, дом 39, строение 79',kinds:['active','archive','profile'],identity:'Сверить профиль и право на объявления',channel:'Письмо с описью. Применимость к физлицу требует проверки',request:'Прошу прекратить распространение моих контактных данных в профиле и объявлениях и сообщить об основаниях дальнейшего хранения.'},
 {id:'cian',name:'Циан',entity:'Ожидает уточнения',contact:'Канал пока не подтверждён',kinds:['property','archive'],identity:'Проверить авторство публикаций недвижимости',channel:'Дождаться ответа профильного подразделения',request:'Прошу исключить мои контакты из публикаций недвижимости, включая архивные копии, и сообщить о результате.'}
].map(p=>({...p,representative:'Не подтверждено',reviewDays:7,version:1,mode:'assisted',recheck:[1,3,7,14,30],reply:'review-before-action'}));
export function registry(config){
 const map=new Map();
 for(const p of config){
  if(!/^[a-z][a-z0-9-]{1,48}$/.test(p.id)||map.has(p.id)||!Array.isArray(p.kinds)||!p.kinds.length||
    !p.kinds.every(k=>['active','archive','profile','property'].includes(k))||
    !['name','entity','contact','request','identity','channel','representative'].every(k=>typeof p[k]==='string'&&p[k].trim()&&p[k].length<800)||
    p.mode!=='assisted'||!Number.isInteger(p.reviewDays)||p.reviewDays<1||p.reviewDays>90)throw Error('configuration');
  map.set(p.id,p);
 }
 return map;
}
export function scan(p,owner,verified,records){
 if(!owner||!verified||!records)return null;
 return [...new Set(records.filter(r=>r.owner===owner&&p.kinds.includes(r.kind)&&r.contacts.includes(verified)&&/^[A-Z0-9-]{1,40}$/.test(r.id)).map(r=>r.id))];
}
export function fixture(p){
 return p.kinds.map((kind,i)=>({kind,id:'TEST-'+p.id.toUpperCase()+'-'+(i+1),owner:'demo',contacts:['demo@example.invalid']}));
}
export function draft(p,ids){
 if(!ids?.length)throw Error('empty');
 return [p.name+' • '+p.entity,p.contact,'Регистрационные метки учебных объектов: '+ids.join(', '),p.request,
 'Основание для проверки: применимость статей 14 и 21 закона 152-ФЗ. Просьба указать принятые меры, сроки и исключения.',
 p.identity+'. '+p.channel+'.','Представительство: '+p.representative+'. Нужна проверка оснований и адресата.',
 ...(p.id==='youla'?['Сопроводительное письмо. Прошу зарегистрировать приложение и направить ответ заявителю. Опись: заявление — 1 экз. Подпись и дата заполняются после проверки.']:[])].join('\n');
}
