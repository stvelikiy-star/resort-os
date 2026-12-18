'use strict';
const el=id=>document.getElementById(id);
let invite=location.hash.slice(1);
history.replaceState(null,'',location.pathname);

// Reuse console preferences on the standalone invitation page.
const words={
 ru:{title:'Первый вход в MARINA SMART FLEX',email:'Почта из приглашения',password:'Пароль (от 12 символов)',next:'Продолжить',resend:'Повторить приглашение',setup:'Настройка приложения-аутентификатора',key:'Добавьте в приложение новую запись с этим ключом.',backup:'Сохраните резервные коды в менеджере паролей.',code:'Шестизначный код',verify:'Проверить код',console:'В консоль',language:'Язык',failed:'Проверьте адрес, пароль и срок приглашения. Если адрес уже подтверждён, откройте /enroll без приглашения для продолжения настройки.',verified:'Приложение-аутентификатор подтверждено.',badCode:'Код не принят. Введите текущий код из приложения.',resent:'Если приглашение доступно, письмо будет отправлено на указанный адрес.',requestFailed:'Не удалось выполнить запрос.'},
 kg:{title:'MARINA SMART FLEX системасына биринчи кирүү',email:'Чакыруудагы электрондук почта',password:'Сырсөз (кеминде 12 белги)',next:'Улантуу',resend:'Чакырууну кайра жөнөтүү',setup:'Аутентификатор колдонмосун жөндөө',key:'Бул ачкыч менен колдонмого жаңы жазуу кошуңуз.',backup:'Калыбына келтирүү коддорун сырсөздөр менеджерине сактаңыз.',code:'Алты орундуу код',verify:'Кодду текшерүү',console:'Консолго өтүү',language:'Тил',failed:'Даректи, сырсөздү жана чакыруунун мөөнөтүн текшериңиз. Дарек ырасталган болсо, жөндөөнү улантуу үчүн /enroll барагын чакыруусуз ачыңыз.',verified:'Аутентификатор колдонмосу ырасталды.',badCode:'Код кабыл алынган жок. Колдонмодогу учурдагы кодду киргизиңиз.',resent:'Чакыруу жеткиликтүү болсо, кат көрсөтүлгөн дарекке жөнөтүлөт.',requestFailed:'Сурам аткарылган жок.'},
 en:{title:'First sign-in to MARINA SMART FLEX',email:'Invitation email',password:'Password (at least 12 characters)',next:'Continue',resend:'Resend invitation',setup:'Set up your authenticator app',key:'Add a new entry in your app using this key.',backup:'Save the recovery codes in your password manager.',code:'Six-digit code',verify:'Verify code',console:'Open console',language:'Language',failed:'Check the email, password and invitation expiry. If your email is already confirmed, open /enroll without an invitation to continue setup.',verified:'Authenticator app confirmed.',badCode:'Code not accepted. Enter the current code from your app.',resent:'If an invitation is available, an email will be sent to that address.',requestFailed:'Request failed.'}
};
let lang='ru',theme='dark',statusKey='';
try{const saved=localStorage.getItem('flex_lang');if(Object.hasOwn(words,saved))lang=saved;theme=localStorage.getItem('flex_theme')==='light'?'light':'dark';}catch{}
const page=document.querySelector('main'),enrollForm=el('enroll'),verifyForm=el('verify'),setupPanel=el('setup');
page.classList.add('identity-card');
enrollForm.classList.add('admin-form');verifyForm.classList.add('admin-form');
enrollForm.querySelector('button').classList.add('primary');verifyForm.querySelector('button').classList.add('primary');el('resend-invite').classList.add('outline');
document.body.classList.toggle('light',theme==='light');
const language=document.createElement('select');language.id='enroll-lang';
for(const code of ['ru','kg','en']){const option=document.createElement('option');option.value=code;option.textContent=code.toUpperCase();language.append(option);}
const languageRow=document.createElement('div');languageRow.className='toolbar';languageRow.append(language);page.prepend(languageRow);
function message(key){statusKey=key;el('status').textContent=key?words[lang][key]:'';}
function applyLanguage(){
 const l=words[lang];document.documentElement.lang=lang==='kg'?'ky':lang;document.title=l.title;language.value=lang;language.setAttribute('aria-label',l.language);
 page.querySelector('h1').textContent=l.title;
 for(const [form,name,key] of [[enrollForm,'email','email'],[enrollForm,'password','password'],[verifyForm,'code','code']])form.elements[name].closest('label').firstChild.textContent=l[key]+' ';
 enrollForm.querySelector('button').textContent=l.next;el('resend-invite').textContent=l.resend;
 if(setupPanel.querySelector('h2')){setupPanel.querySelector('h2').textContent=l.setup;const p=setupPanel.querySelectorAll('p');p[0].textContent=l.key;p[1].textContent=l.backup;verifyForm.querySelector('button').textContent=l.verify;}
 page.querySelector('a[href="/"]').textContent=l.console;message(statusKey);
}
language.addEventListener('change',()=>{if(Object.hasOwn(words,language.value)){lang=language.value;try{localStorage.setItem('flex_lang',lang);}catch{}applyLanguage();}});
applyLanguage();
async function post(path,body){
  const response=await fetch('/api/identity/'+path,{method:'POST',credentials:'same-origin',
    headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(!response.ok) throw Error('request failed');
  return response.status===204?null:response.json();
}
el('enroll').onsubmit=async event=>{
  event.preventDefault();
  const form=event.currentTarget;
  const button=form.querySelector('button');
  button.disabled=true;
  try{
    const password=form.elements.password.value;
    if(invite){await post('first-invite',{token:invite,password,email:form.elements.email.value.trim()});invite='';}
    const session=await post('sign-in/email',{email:form.elements.email.value,password,rememberMe:false});
    if(session.platform_session){location.replace('/');return;}
    if(session.twoFactorRedirect){location.replace('/');return;}
    const setup=await post('two-factor/enable',{password});
    const key=new URL(setup.totpURI).searchParams.get('secret');
    if(!key)throw Error('missing key');
    form.reset();
    form.hidden=true;
    el('secret').textContent=key;
    el('backup').textContent=setup.backupCodes.join('\n');
    el('setup').hidden=false;
    message('');
  }catch{message('failed');}
  finally{button.disabled=false;}
};
el('verify').onsubmit=async event=>{
  event.preventDefault();
  try{
    await post('two-factor/verify-totp',{code:event.currentTarget.elements.code.value,trustDevice:false});
    el('setup').replaceChildren();
    message('verified');
  }catch{message('badCode');}
};

el('resend-invite').onclick=async event=>{
  const field=el('enroll').elements.email;
  if(!field.reportValidity())return;
  const button=event.currentTarget;button.disabled=true;
  try{
    await post('resend-owner-invite',{email:field.value.trim()});
    message('resent');
  }catch{message('requestFailed');}
  finally{button.disabled=false;}
};
