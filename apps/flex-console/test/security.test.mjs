import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {handler,testRouteAllowed,testValidateHotelRegistration,testValidateLinkPayload,testValidateCatalogAdminAction} from '../server.mjs';

test('GET allowlist is narrowly scoped to read-only FLEX routes',()=>{
 const empty=new URLSearchParams();
 assert.equal(testRouteAllowed('/v1/me',empty),'core');
 assert.equal(testRouteAllowed('/v1/hotels',empty),'core');
 assert.equal(testRouteAllowed('/v1/hotels',new URLSearchParams('offset=100')),'core');
 for(const q of ['offset=-1','offset=1000001','offset=1&offset=2','offset=1&hotel_id=any'])
   assert.equal(testRouteAllowed('/v1/hotels',new URLSearchParams(q)),null);
 assert.equal(testRouteAllowed('/v1/catalog',empty),'core');
 assert.equal(testRouteAllowed('/v1/hotels/123e4567-e89b-12d3-a456-426614174000/subscription',empty),'core');
 assert.equal(testRouteAllowed('/v1/hotels/123e4567-e89b-12d3-a456-426614174000/invoices',empty),'core');
 assert.equal(testRouteAllowed('/v1/partner/me/earnings',new URLSearchParams('period=week')),'partner');
 assert.equal(testRouteAllowed('/v1/platform/partner-earnings-summary',new URLSearchParams('period=month')),'partner');
 for(const path of ['/v1/payments','/v1/hotels/abc/invoices','/v1/onboarding/hotels','/v1/payouts','/v1/admin/grants','/v1/partner/me/earnings/../../admin'])
   assert.equal(testRouteAllowed(path,empty),null,path);
 assert.equal(testRouteAllowed('/v1/hotels',new URLSearchParams('hotel_id=any')),null);
 assert.equal(testRouteAllowed('/v1/partner/me/earnings',new URLSearchParams('period=year')),null);
 assert.equal(testRouteAllowed('/v1/partner/me/earnings',new URLSearchParams('period=month&agent_id=123')),null);
});
test('not configured: no false session, protected data never leaked', async()=>{
 const server=createServer(handler);
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port;
 try{
  const status=await fetch(base+'/api/status');
  const s=await status.json();
  assert.equal(status.status,200); assert.equal(s.configured,false);
  assert.equal(s.payments_enabled,false); assert.equal(s.payouts_enabled,false);
  const r=await fetch(base+'/api/data/v1/hotels');
  assert.equal(r.status,503);
  assert.equal((await r.json()).error,'QA_BACKEND_NOT_CONFIGURED');
  const p=await fetch(base+'/api/data/v1/payouts');
  assert.ok([404,503].includes(p.status));
  const mutation=await fetch(base+'/api/data/v1/hotels',{method:'POST'});
  assert.equal(mutation.status,405);
  const home=await fetch(base+'/');
  assert.equal(home.status,200);
  assert.match(home.headers.get('content-security-policy'),/script-src 'self'/);
  assert.doesNotMatch(home.headers.get('content-security-policy'),/unsafe-inline/);
  assert.equal(home.headers.get('cache-control'),'no-store, private');
  assert.equal((await fetch(base+'/prototype.html')).status,404);
 }finally{await new Promise((resolve,reject)=>server.close(err=>err?reject(err):resolve()));}
});

test('PENDING hotel request rejects malformed or financial payloads',()=>{
 assert.deepEqual(testValidateHotelRegistration({display_name:' QA HOTEL 01 ',currency:'KGS'}),{display_name:'QA HOTEL 01',currency:'KGS'});
 for(const p of [
   {display_name:'X',currency:'KGS'},
   {display_name:'QA HOTEL',currency:'USD'},
   {display_name:'QA HOTEL',currency:'KGS',subscription_status:'ACTIVE'},
   {display_name:'QA HOTEL',currency:'KGS',payment:1000},
   {display_name:'QA'+String.fromCharCode(10)+'HOTEL',currency:'KGS'},
   {display_name:'  ',currency:'KGS'},
   null,
 ])assert.equal(testValidateHotelRegistration(p),null,JSON.stringify(p));
});
test('QA registration requires explicit environment approval and never mutates production by default',async()=>{
 const server=createServer(handler);
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 try{
  const base='http://127.0.0.1:'+server.address().port;
  const status=await (await fetch(base+'/api/status')).json();
  assert.equal(status.qa_onboarding_enabled,false);
  const blocked=await fetch(base+'/api/actions/hotels',{
    method:'POST',headers:{'Content-Type':'application/json','Origin':base,'Idempotency-Key':'unique-request-123'},
    body:JSON.stringify({display_name:'QA HOTEL',currency:'KGS'})
  });
  assert.equal(blocked.status,503);
  assert.equal((await blocked.json()).error,'QA_ONBOARDING_NOT_ENABLED');
  const session=await fetch(base+'/api/session');
  assert.equal(session.status,401);
 }finally{await new Promise((resolve,reject)=>server.close(err=>err?reject(err):resolve()));}
});

test('P0 trusted hotel linking payloads reject broad mutation or forged signer metadata',()=>{
 assert.deepEqual(testValidateLinkPayload('challenge',{deployment_id:'qa-deploy-001',property_external_id:'qa-property-001'}),
   {deployment_id:'qa-deploy-001',property_external_id:'qa-property-001'});
 assert.deepEqual(testValidateLinkPayload('confirm',{signature_b64:'A'.repeat(88)}),{signature_b64:'A'.repeat(88)});
 for(const data of [
    {deployment_id:'x',property_external_id:'hotel-001'},
    {deployment_id:'qa-deploy-001',property_external_id:''},
    {deployment_id:'qa-deploy-001',property_external_id:'prop-001',activate:true},
    {deployment_id:'qa-deploy-001',property_external_id:'prop-001',payment_status:'PAID'},
 ]) assert.equal(testValidateLinkPayload('challenge',data),null);
 for(const data of [
    {signature_b64:'x'},
    {signature_b64:'A'.repeat(88),new_public_key:'injected-key'},
    {signature_b64:'A'.repeat(88),subscription_activated:true},
    {signature_b64:'A'.repeat(88)+'!'},
 ]) assert.equal(testValidateLinkPayload('confirm',data),null);
});

test('catalog and subscription proposal actions are strict and never accept payment/activation fields',()=>{
 const goodSku={sku:'EXTRA_QA',title:'Extended QA',capability_key:'analytics.extra'};
 assert.deepEqual(testValidateCatalogAdminAction('sku',goodSku),goodSku);
 for(const bad of [
   {...goodSku,product_status:'AVAILABLE'},
   {...goodSku,payment_received:true},
   {...goodSku,capability_key:'../../etc'},
   {...goodSku,sku:'badSku'},
 ]) assert.equal(testValidateCatalogAdminAction('sku',bad),null);
 const validFuture=new Date(Date.now()+72*3600*1000).toISOString();
 const goodPrice={monthly_price:'1500.00',currency:'KGS',valid_from:validFuture};
 assert.deepEqual(testValidateCatalogAdminAction('price',goodPrice),goodPrice);
 for(const bad of [
   {...goodPrice,monthly_price:-1},
   {...goodPrice,monthly_price:'1e9'},
   {...goodPrice,monthly_price:'1.000'},
   {...goodPrice,currency:'USD'},
   {...goodPrice,valid_from:new Date().toISOString()},
   {...goodPrice,confirmed_payment_id:'fake'},
 ]) assert.equal(testValidateCatalogAdminAction('price',bad),null);
 const goodDraft={
   hotel_id:'123e4567-e89b-12d3-a456-426614174000',
   title:'QA package',period_start:'2027-01-01',period_end:'2027-01-31',
   skus:['BASE_PMS','EXTRA_QA']
 };
 assert.deepEqual(testValidateCatalogAdminAction('draft',goodDraft),goodDraft);
 for(const bad of [
   {...goodDraft,skus:['BASE_PMS','BASE_PMS']},
   {...goodDraft,period_end:'2026-12-01'},
   {...goodDraft,state:'ACTIVE'},
   {...goodDraft,enforcement:'ENFORCE'},
   {...goodDraft,paid:true},
   {...goodDraft,invoice_id:'uuid'},
 ]) assert.equal(testValidateCatalogAdminAction('draft',bad),null);
 assert.equal(testRouteAllowed('/v1/platform/catalog',new URLSearchParams()),'catalog_admin');
 assert.equal(testRouteAllowed('/v1/platform/catalog/skus/EXTRA_QA/versions',new URLSearchParams()),'catalog_admin');
 assert.equal(testRouteAllowed('/v1/platform/subscription-drafts',new URLSearchParams('hotel_id=123e4567-e89b-12d3-a456-426614174000')),'catalog_admin');
 assert.equal(testRouteAllowed('/v1/platform/subscription-drafts',new URLSearchParams('hotel_id=../admin')),null);
 assert.equal(testRouteAllowed('/v1/platform/catalog',new URLSearchParams('role=admin')),null);
});

test('FLEX Console RU/KG/EN includes every UI label without malformed text',()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const match=src.match(/const translations = (\{[\s\S]*?\n\});\nconst main=/);
 assert.ok(match,'Translation dictionary must be statically reviewable');
 const dict=vm.runInNewContext('('+match[1]+')');
 const reference=Object.keys(dict.ru).sort();
 assert.ok(reference.length>=130,'Admin, hotel, partners and catalog labels need coverage');
 for(const language of ['ru','kg','en']){
   assert.deepEqual(Object.keys(dict[language]).sort(),reference,language+' untranslated or excess keys');
   for(const [key,value] of Object.entries(dict[language])){
     assert.equal(typeof value,'string',language+': '+key);
     assert.ok(value.trim().length>0,language+': '+key);
     assert.ok(!value.includes('\uFFFD'),language+': '+key+' replacement character');
   }
   for(const key of ['billingHold','draftOnly','priceHistory','notPublished','linked','noDrafts','adminError'])
     assert.ok(dict[language][key].length>0,language+': '+key+' missing');
 }
 assert.ok(!src.includes('\uFFFD'),'Misdecoded console source');
});


test('hotel read state distinguishes empty subscription from failed API calls',()=>{
 const source=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const match=source.match(/function hotelReadResult\(result,allowNotFound=false\)\{[\s\S]*?\n\}/);
 assert.ok(match,'hotel read guard must be independently testable');
 const read=vm.runInNewContext('('+match[0]+')');
 assert.equal(read({status:'fulfilled',value:[]}).length,0);
 assert.equal(read({status:'rejected',reason:{status:404}},true),null);
 for(const status of [401,403,404,429,500,502,503]){
   assert.throws(()=>read({status:'rejected',reason:{status}}),err=>err.status===status);
   if(status!==404) assert.throws(()=>read({status:'rejected',reason:{status}},true),err=>err.status===status);
 }
 assert.match(source,/const subscription=hotelReadResult\(sub,true\)/);
 assert.match(source,/const invoices=hotelReadResult\(inv\)/);
});


test('SUPER ADMIN summary reports partial API failures rather than hiding errors',()=>{
 const source=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const block=source.slice(source.indexOf('async function overview(){'),source.indexOf('function hotelTable(items)'));
 assert.match(block,/Promise\.allSettled/);
 assert.match(block,/const degraded=results\.map/);
 assert.match(block,/r\.status==='rejected'/);
 assert.match(block,/degraded\+periodButtons\(\)/);
});


test('SUPER ADMIN draft dates mirror the API bounds without sending malformed periods',()=>{
 const source=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const fragment=source.slice(source.indexOf('function validDraftPeriod('),source.indexOf('// Browser price estimate only;'));
 assert.ok(fragment.startsWith('function validDraftPeriod('));
 const valid=vm.runInNewContext('('+fragment.trim()+')');
 const today='2026-11-24';
 for(const dates of [
   ['2026-11-23','2026-11-23'],
   ['2026-11-24','2026-11-24'],
   ['2026-12-01','2027-12-02'],
   ['2027-11-25','2027-11-25']
 ])assert.equal(valid(...dates,today),true,JSON.stringify(dates));
 for(const dates of [
   ['2026-11-22','2026-11-24'],
   ['2026-11-25','2026-11-24'],
   ['2026-12-01','2027-12-03'],
   ['2027-11-26','2027-11-26'],
   ['2026-02-30','2026-03-01'],
   ['garbage','2027-01-01']
 ])assert.equal(valid(...dates,today),false,JSON.stringify(dates));
 assert.match(source,/if\(!validDraftPeriod\(form.elements.period_start.value,form.elements.period_end.value\)\)/);
 const match=source.match(/const translations = (\{[\s\S]*?\n\});\nconst main=/);
 assert.ok(match);
 const translations=vm.runInNewContext('('+match[1]+')');
 for(const lang of ['ru','kg','en'])assert.ok(translations[lang].draftDatesError.length>30);
});


test('commercial hotel card presents honest role-bound tabs without inventing usage or partner figures',()=>{
 const source=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const begin=source.indexOf('function hotelCardTabs(){');
 const end=source.indexOf('\n}',begin)+2;
 const section=source.slice(begin,end);
 const context={state:{me:{role:'HOTEL_OWNER'},hotelTab:'overview'},safe:x=>String(x),t:x=>x};
 const tabs=vm.runInNewContext('('+section.trim()+')',context);
 const owner=tabs();
 assert.match(owner,/data-hotel-tab="overview"/);
 assert.match(owner,/data-hotel-tab="finance"/);
 assert.match(owner,/data-hotel-tab="usage"/);
 assert.doesNotMatch(owner,/data-hotel-tab="relations"/);
 assert.doesNotMatch(owner,/data-hotel-tab="history"/);
 context.state.me.role='SUPER_ADMIN';
 const admin=tabs();
 assert.match(admin,/data-hotel-tab="relations"/);
 assert.match(admin,/data-hotel-tab="history"/);
 context.state.me.role='HOTEL_OWNER';
 context.state.hotelTab='relations';
 tabs();
 assert.equal(context.state.hotelTab,'overview','restricted tab resets for owner');
 const detail=source.slice(source.indexOf('async function hotelDetail(){'),source.indexOf('async function catalog(){'));
 assert.match(detail,/hotelTabPending/);
 assert.match(detail,/if\(\['usage','relations','history'\].includes\(state.hotelTab\)\)/);
 assert.match(detail,/const subscription=hotelReadResult\(sub,true\)/);
 assert.match(detail,/const invoices=hotelReadResult\(inv\)/);
 assert.doesNotMatch(detail,/Math\.random/);
});


test('commercial proposal estimate uses only effective published noncore KGS prices',()=>{
 const source=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const begin=source.indexOf('function draftEstimate(');
 const end=source.indexOf('function refreshDraftEstimate(',begin);
 const estimate=vm.runInNewContext('('+source.slice(begin,end).trim()+')');
 const row=(sku,price,from='2026-11-20T00:00:00+06:00',to=null,extra={})=>({
  sku,status:'AVAILABLE',is_core:false,
  latest_price:{monthly_price:price,currency:'KGS',valid_from:from,valid_to:to},...extra
 });
 const rows=[row('A','1500.70'),row('B','125.25')];
 assert.equal(estimate(rows,['A','B'],'2026-11-25'),'1625.95');
 assert.equal(estimate(rows,[],'2026-11-25'),null);
 assert.equal(estimate(rows,['MISSING'],'2026-11-25'),null);
 assert.equal(estimate([row('A','100','2026-12-01T00:00:00+06:00')],['A'],'2026-11-25'),null);
 assert.equal(estimate([row('A','100','2026-11-20T00:00:00+06:00','2026-11-25T00:00:00+06:00')],['A'],'2026-11-25'),null);
 assert.equal(estimate([row('A','100',undefined,null,{is_core:true})],['A'],'2026-11-25'),null);
 assert.equal(estimate([row('A','100',undefined,null,{status:'PLANNED'})],['A'],'2026-11-25'),null);
 assert.equal(estimate([row('A','100',undefined,null,{latest_price:{monthly_price:'100',currency:'USD',valid_from:'2026-11-20T00:00:00+06:00'}})],['A'],'2026-11-25'),null);
 assert.match(source,/draftEstimate\(state\.draftPriceRows,checked,form\.elements\.period_start\.value\)===null/);
 assert.match(source,/draftEstimateDisclaimer/);
});


test('tariff proposal labels are safe without assigning fabricated modules or activation',()=>{
 const source=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const fragment=source.slice(source.indexOf('function packageProposalTitle('),source.indexOf('function applyPackageProposal('));
 assert.ok(fragment.startsWith('function packageProposalTitle('));
 const format=vm.runInNewContext('('+fragment.trim()+')');
 assert.equal(format('BASE','BASE'),'BASE');
 assert.equal(format('BUSINESS','BUSINESS'),'BUSINESS');
 assert.equal(format('PREMIUM','Extra analytics'),'PREMIUM — Extra analytics');
 assert.equal(format('CUSTOM','Hotel network 12'),'Hotel network 12');
 assert.equal(format('CUSTOM',''),null);
 assert.equal(format('ADMIN','Grant all'),null);
 assert.equal(format('BASE','x'.repeat(121)),null);
 assert.match(source,/name="package_kind"/);
 assert.match(source,/packageNote/);
 const draft=source.slice(source.indexOf("}else if(kind==='draft'||kind==='package'){"),source.indexOf("if(data.state!=='DRAFT'"));
 assert.match(draft,/packageProposalTitle/);
 assert.doesNotMatch(draft,/enforcement:'ENFORCE'|subscription_activated:true|payment_collected:true/);
 const head=source.slice(source.indexOf('const translations = ')+21,source.indexOf('\nconst main='));
 const dict=vm.runInNewContext('('+head.slice(0,head.lastIndexOf(';'))+')');
 for(const lang of ['ru','kg','en'])for(const key of ['packageType','packageCustom','packageNote','packageTitleRequired'])
  assert.ok(dict[lang][key]?.length,lang+':'+key);
});


test('tariff package version proxy is exact, QA-scoped and does not accept payment fields',()=>{
 const id='123e4567-e89b-12d3-a456-426614174000';
 const valid={
  hotel_id:id,package_kind:'BUSINESS',title:'QA business',
  period_start:'2027-01-01',skus:['AI_ASSISTANT'],
  discount_pct:'10.00',trial_days:14,custom_monthly_price:null
 };
 assert.deepEqual(testValidateCatalogAdminAction('package',valid),valid);
 for(const invalid of [
  {...valid,paid:true},
  {...valid,subscription_activated:true},
  {...valid,enforcement:'ENFORCE'},
  {...valid,package_kind:'ROOT'},
  {...valid,discount_pct:'101'},
  {...valid,trial_days:91},
  {...valid,custom_monthly_price:'999.00'},
  {...valid,skus:['AI_ASSISTANT','AI_ASSISTANT']},
  {...valid,period_start:'2027-02-30'},
 ])assert.equal(testValidateCatalogAdminAction('package',invalid),null);
 const custom={...valid,package_kind:'CUSTOM',discount_pct:'0',custom_monthly_price:'999.00'};
 assert.deepEqual(testValidateCatalogAdminAction('package',custom),custom);
 assert.equal(testRouteAllowed('/v1/platform/tariff-packages',new URLSearchParams('hotel_id='+id)),'catalog_admin');
 assert.equal(testRouteAllowed('/v1/platform/tariff-packages',new URLSearchParams()),null);
 assert.equal(testRouteAllowed('/v1/platform/tariff-packages',new URLSearchParams('hotel_id='+id+'&role=SUPER_ADMIN')),null);
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 assert.match(src,/saveQaCatalogAction\('tariff-packages'/);
 assert.match(src,/packageHistory/);
 assert.match(src,/data-package-save/);
 assert.match(src,/if\(data.state!=='DRAFT'\|\|data.enforcement!=='OFF'/);
});

test('shared template proxy accepts only a source package and a validated reference',()=>{
 const id='00000000-0000-4000-8000-000000000001';
 assert.deepEqual(testValidateCatalogAdminAction('template',{package_id:id}),{package_id:id});
 assert.equal(testValidateCatalogAdminAction('template',{package_id:id,hotel_id:id}),null);
 assert.equal(testValidateCatalogAdminAction('template',{package_id:'invalid'}),null);
 assert.equal(testRouteAllowed('/v1/platform/tariff-templates',new URLSearchParams()),'catalog_admin');
 assert.equal(testRouteAllowed('/v1/platform/tariff-templates',new URLSearchParams('hotel_id='+id)),null);
});


test('legacy admin catalog history remains visible with every editor disabled',async()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const server=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
 const extract=(start,end)=>{
   const a=src.indexOf(start),b=src.indexOf(end,a+1);
   assert.ok(a>=0&&b>a);
   return src.slice(a,b).trim();
 };
 const requests=[];
 const context={
   state:{lang:'en',me:{role:'SUPER_ADMIN'},status:{qa_catalog_read_only_enabled:true,qa_catalog_admin_enabled:false},priceSku:'PMS'},
   safe:String,t:String,heading:()=>'',toolbar:()=>'',metric:()=>'',empty:()=>'',info:()=>'',money:String,
   table:(_headers,rows)=>rows.join(''),
   api:async path=>{
     requests.push(path);
     if(path==='/v1/platform/catalog')return [{sku:'PMS',name:'PMS',status:'AVAILABLE',current_price:{monthly_price:'5000',currency:'KGS'},latest_price:{monthly_price:'6000',currency:'KGS'}}];
     if(path==='/v1/platform/catalog/skus/PMS/versions')return {versions:[{version:1,monthly_price:'5000',currency:'KGS',valid_from:'2026-11-01',valid_to:null}]};
     throw Error('unexpected request '+path);
   }
 };
 context.commercialStatusLabel=vm.runInNewContext('('+extract('function commercialStatusLabel(code){','function packageKindLabel(kind){')+')',context);
 context.adminCatalogButtons=vm.runInNewContext('('+extract('function adminCatalogButtons(){','function skuForm(){')+')',context);
 const catalog=vm.runInNewContext('('+extract('async function catalog(){','function earningsSummary(')+')',context);
 const versions=vm.runInNewContext('('+extract('async function versionsPage(){','function dateValue(')+')',context);
 const html=await catalog();
 assert.match(html,/data-sku-versions="PMS"/);
 assert.match(html,/5000/);
 assert.match(html,/6000/);
 assert.match(html,/>Available<\/span>/);
 assert.equal(context.commercialStatusLabel('PLANNED'),'Planned');
 assert.equal(context.commercialStatusLabel('NON_ISSUABLE'),'Preview, not payable');
 context.state.lang='ru';assert.equal(context.commercialStatusLabel('AVAILABLE'),'Доступен');
 context.state.lang='kg';assert.equal(context.commercialStatusLabel('AVAILABLE'),'Жеткиликтүү');
 context.state.lang='en';
 assert.doesNotMatch(html,/data-sku-price|catalog-new/);
 assert.match(await versions(),/5000/);
 assert.deepEqual(requests,['/v1/platform/catalog','/v1/platform/catalog/skus/PMS/versions']);
 assert.match(server,/qa_catalog_read_only_enabled:configured&&qaEnvironment/);
 assert.match(server,/if\(target==='catalog_admin'&&!qaCatalogAdmin&&!readOnlyCatalog\)/);
 assert.match(server,/target==='catalog_admin'&&qaCatalogAdmin\?catalogAdminApiOrigin:apiOrigin/);
});

test('canonical recovery retains three locales, clears URL token and first login bypasses enrollment in password mode',()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const enroll=readFileSync(new URL('../public/enroll.js',import.meta.url),'utf8');
 const match=src.match(/const recoveryCopy=(\{[^\n]+\});/);
 assert.ok(match);
 const copy=JSON.parse(match[1]),keys=Object.keys(copy.ru).sort();
 for(const lang of ['ru','kg','en']){
   assert.deepEqual(Object.keys(copy[lang]).sort(),keys);
   for(const value of Object.values(copy[lang]))assert.ok(typeof value==='string'&&value.length>2);
 }
 assert.match(src,/if\(recoveryToken\)history\.replaceState\(null,'',location\.pathname\+location\.search\)/);
 assert.match(src,/identityRequest\('reset-password'/);
 assert.match(src,/autocomplete="new-password"/);
 const success=enroll.indexOf('if(session.platform_session)'),totp=enroll.indexOf("post('two-factor/enable'");
 assert.ok(success>=0&&totp>success);
 assert.match(enroll.slice(success,totp),/location\.replace\('\/'\);return;/);
});


test('all local Console responses preserve the security header contract',async()=>{
 const server=createServer(handler);
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port;
 const config=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8'));
 const expected=Object.fromEntries(config.headers[0].headers.map(x=>[x.key.toLowerCase(),x.value]));
 try{
  for(const [path,method,status] of [
   ['/', 'GET',200],['/app.js','GET',200],['/styles.css','GET',200],
   ['/enroll','GET',200],['/enroll.js','GET',200],['/api/status','GET',200],
   ['/api/session','GET',401],['/api/data/v1/hotels','GET',503],
   ['/api/identity/get-session','GET',503],['/api/auth/logout','GET',302],
   ['/prototype.html','GET',404],['/api/data/v1/hotels','POST',405],
   ['/api/actions/hotels','POST',503]
  ]){
   const response=await fetch(base+path,{method,redirect:'manual'});
   assert.equal(response.status,status,path);
   for(const key of ['x-content-type-options','x-frame-options','referrer-policy','permissions-policy','cross-origin-resource-policy','content-security-policy']){
    assert.equal(response.headers.get(key),expected[key],path+' '+key);
   }
   assert.ok(response.headers.get('cache-control')?.includes('no-store'),path+' no-store');
   assert.ok(response.headers.get('cache-control')?.includes('private'),path+' private');
   assert.equal(response.headers.get('pragma'),'no-cache',path);
   assert.equal(response.headers.get('strict-transport-security'),null,'No HSTS for HTTP loopback');
   await response.arrayBuffer();
  }
 }finally{await new Promise((resolve,reject)=>server.close(err=>err?reject(err):resolve()));}
});

test('HTTPS header policy matches the Vercel configuration, without broadening HSTS to other domains',async()=>{
 const {consoleSecurityHeaders}=await import('../auth/identity-gate.mjs');
 const config=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8'));
 const expected=Object.fromEntries(config.headers[0].headers.map(x=>[x.key,x.value]));
 const actual=consoleSecurityHeaders('https://flex.example.invalid');
 for(const [key,value] of Object.entries(expected)){
  if(key==='Cache-Control'){
   assert.deepEqual(actual[key].split(',').map(x=>x.trim()).sort(),value.split(',').map(x=>x.trim()).sort());
  }else assert.equal(actual[key],value,key);
 }
 assert.equal(consoleSecurityHeaders('http://127.0.0.1:3407')['Strict-Transport-Security'],undefined);
 assert.equal(actual['Strict-Transport-Security'],'max-age=31536000');
});

test('SUPER_ADMIN hotel registry loads all pages and fails closed on duplicate rows',async()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const code=src.slice(src.indexOf('async function loadHotelRegistry(){'),src.indexOf('async function exportVisible(){'));
 const records=Array.from({length:205},(_,i)=>({id:String(i),status:i%2?'ACTIVE':'PENDING'}));
 const requests=[];
 const context={t:String,api:async path=>{requests.push(path);const offset=Number(path.split('offset=')[1]||0);return records.slice(offset,offset+100);}};
 const load=vm.runInNewContext('('+code.trim()+')',context);
 const result=await load();
 assert.equal(result.length,205);
 assert.equal(result[204].id,'204');
 assert.deepEqual(requests,['/v1/hotels','/v1/hotels?offset=100','/v1/hotels?offset=200']);
 context.api=async()=>records.slice(0,100);
 await assert.rejects(load(),/error/);
});

test('agent assignment is bound to its original hotel and ignores stale submits',async()=>{
 const source=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const fragment=source.slice(source.indexOf('async function saveAgentAssignment(form){'),source.indexOf('function employmentLabels(){'));
 const state={hotelId:'A',me:{role:'SUPER_ADMIN',subject_id:'admin-1'}},button={disabled:false},status={textContent:''},requests=[];
 const form={dataset:{hotel:'A'},isConnected:true,querySelector:s=>s==='button'?button:status};
 let renders=0,mode='valid';
 const context={state,contractBalancesLabels:()=>({scope:'scope'}),FormData:class {get(k){return {agent_id:'agent',expected_revision:'1',action:'ASSIGN'}[k];}},saveQaCatalogAction:async(k,v)=>{
  requests.push([k,v]);
  const result={hotel_id:'A',agent_id:'agent',revision:2,action:'ASSIGN',payments_enabled:false,payouts_enabled:false};
  if(mode==='foreign')result.agent_id='other';
  if(mode==='hotel')state.hotelId='B';
  if(mode==='subject')state.me.subject_id='admin-2';
  return result;
 },render:async()=>{renders++;}};
 const save=vm.runInNewContext('('+fragment.trim()+')',context);
 state.hotelId='B';await save(form);assert.equal(requests.length,0);assert.equal(status.textContent,'scope');
 state.hotelId='A';state.me.role='HOTEL_OWNER';await save(form);assert.equal(requests.length,0);
 state.me.role='SUPER_ADMIN';delete state.me.subject_id;await save(form);assert.equal(requests.length,0);
 state.me.subject_id='admin-1';await save(form);assert.equal(requests.length,1);assert.equal(requests[0][1].hotel_id,'A');assert.equal(renders,1);
 mode='foreign';status.textContent='';await save(form);assert.equal(requests.length,2);assert.equal(status.textContent,'scope');assert.equal(renders,1);
 mode='hotel';await save(form);assert.equal(requests.length,3);assert.equal(renders,1);assert.equal(button.disabled,true);
 state.hotelId='A';await save(form);assert.equal(requests.length,3);
 // A new render replaces the old disabled form.
 button.disabled=false;mode='subject';await save(form);assert.equal(requests.length,4);assert.equal(renders,1);assert.equal(button.disabled,true);
 state.me.subject_id='admin-1';await save(form);assert.equal(requests.length,4);
});

test('agent portfolio retains released earnings and distinguishes no period entries',()=>{
 const source=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const code=source.slice(source.indexOf('function agentPortfolioRows(r){'),source.indexOf('function agentPortfolioLabels(){'));
 const rows=vm.runInNewContext('('+code.trim()+')')({qa_assignments:[{hotel_id:'A',display_name:'Alpha',status:'ACTIVE',assigned_at:'2026-12-01'},{hotel_id:'B',display_name:'Beta',status:'PENDING'}],agent_hotel_earnings:[{hotel_id:'A',display_name:'Alpha',gross:'10.00',reversed:'2.00',net:'8.00',events:2},{hotel_id:'C',display_name:'Gamma',gross:'5.00',reversed:'5.00',net:'0.00',events:2}]});
 assert.equal(rows.length,3);
 assert.equal(rows[0].hotel_id,'A');assert.equal(rows[0].net,'8.00');assert.equal(rows[0].current,true);
 assert.equal(rows[1].hotel_id,'B');assert.equal(rows[1].net,null);assert.equal(rows[1].events,0);
 assert.equal(rows[2].hotel_id,'C');assert.equal(rows[2].net,'0.00');assert.equal(rows[2].current,false);
 assert.match(source,/report\.period,x\.hotel_id/);
 assert.match(source,/x\.net\?\?''/);
});

test('partner journal shows remaining reversible amounts with exact cents',()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const code=src.slice(src.indexOf('function partnerAmountCents(value,aggregate=false){'),src.indexOf('function partnerFinanceValidationLabels(){'));
 const {calc,format,parse}=vm.runInNewContext(code+';({calc:partnerJournalAmounts,format:partnerCentsText,parse:partnerAmountCents})');
 assert.equal(parse('999999999999990.00'),null);
 assert.equal(format(parse('999999999999990.00',true)),'999999999999990.00');
 const events=[{revision:1,action:'ACCRUAL',amount:'100.00'},{revision:2,action:'ACCRUAL',amount:'30.00'},{revision:3,action:'REVERSAL',source_revision:1,amount:'100.00'},{revision:4,action:'REVERSAL',source_revision:2,amount:'10.00'},{revision:5,action:'TEST_PAYOUT',amount:'20.00'}];
 const r=calc(events);
 assert.equal(r.sources.length,1);assert.equal(r.sources[0][0],2);assert.equal(format(r.sources[0][1]),'20.00');assert.equal(format(r.balance),'0.00');
 assert.throws(()=>calc([...events,{revision:6,action:'REVERSAL',source_revision:1,amount:'0.01'}]),/INVALID_PARTNER_JOURNAL/);
 assert.equal(format(calc([...events,{revision:6,action:'REVERSAL',source_revision:2,amount:'5.01'}]).balance),'-5.01');
 assert.equal(format(calc(Array.from({length:1000},(_,i)=>({revision:i+1,action:'ACCRUAL',amount:'999999999999.99'}))).gross),'999999999999990.00');
 const status=src.slice(src.indexOf('function partnerDocumentState('),src.indexOf('function partnerProposalTable('));
 const state=vm.runInNewContext('('+status.trim()+')');
 assert.equal(state([],'a'),'draft');
 assert.equal(state([{proposal_id:'a',revision:1,action:'RECORD_DOCUMENT'}],'a'),'recorded');
 assert.equal(state([{proposal_id:'a',revision:2,action:'END'},{proposal_id:'a',revision:1,action:'RECORD_DOCUMENT'},{proposal_id:'b',revision:3,action:'RECORD_DOCUMENT'}],'a'),'ended');
});

test('investor journal permits only current contributions and completed-month operations',()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const code=src.slice(src.indexOf('function investorMonth('),src.indexOf('function investorJournalPanel('));
 const next=vm.runInNewContext(code+';investorNextEvent');
 const i=[{id:'i',status:'ACTIVE'}],draft={id:'a',investor_id:'i',revision:1,principal:'150000.00',test_journal:{received:'0.00',revision:0}};
 assert.equal(next(draft,[draft],i,'2026-12').action,'TEST_CONTRIBUTION');
 assert.equal(next(draft,[draft,{...draft,id:'b',revision:2}],i,'2026-12'),null);
 assert.equal(next(draft,[draft],[{id:'i',status:'DISABLED'}],'2026-12'),null);
 const funded={...draft,test_journal:{received:'150000.00',revision:1,months:[],events:[{action:'TEST_CONTRIBUTION',created_at:'2026-11-30T20:00:00Z'}]}};
 assert.equal(next(funded,[funded],i,'2026-12'),null);
 assert.equal(next(funded,[funded],i,'2027-01').min,'2026-12');
 funded.test_journal.months=[{month:'2026-12-01',available:'50.00'}];
 assert.equal(next(funded,[funded],i,'2027-01').action,'TEST_PAYOUT');
 assert.equal(next(funded,[funded],i,'2027-01').max,'2026-12');
 funded.test_journal.months=[{month:'2026-12-01',available:'0.00'}];
 funded.test_journal.bonus_end_exclusive='2027-01-01';
 assert.equal(next(funded,[funded],i,'2027-02'),null);
});

test('commercial cross-cabinet operations preserve original hotel and authorized role',async()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const code=src.slice(src.indexOf('async function submitCustomerOperation('),src.indexOf('function simulationLabels('));
 const state={hotelId:'A',me:{role:'SUPER_ADMIN',subject_id:'admin-A'}},button={disabled:false},status={textContent:''},requests=[];
 const form={dataset:{hotelId:'A'},isConnected:true,querySelector:s=>s==='button[type=submit]'?button:status};
 const digest='a'.repeat(64);let renders=0,mode='switchHotel';
 const save=vm.runInNewContext('('+code.trim()+')',{state,contractBalancesLabels:()=>({scope:'scope'}),FormData:class extends Map{constructor(){super([['agreement_id','offer-A'],['terms_digest',digest],['acknowledged','on']]);}},saveQaCatalogAction:async(k,p)=>{requests.push([k,p]);if(mode==='switchHotel')state.hotelId='B';if(mode==='switchSubject')state.me.subject_id='owner-B';return {hotel_id:'A',agreement_id:'offer-A',terms_digest:mode==='wrongDigest'?'b'.repeat(64):digest,state:'CUSTOMER_ACCEPTED',subscription_activated:false,client_signed:false,payments_enabled:false};},render:async()=>{renders++;}});
 for(const kind of ['agreement-drafts','agreement-internal-approvals','documented-acceptances','invoice-previews','synthetic-activations','customer-profile','customer-agreement-acceptances']){
  state.hotelId='B';await save(form,kind);assert.equal(requests.length,0);
 }
 state.hotelId='A';await save(form,'customer-agreement-acceptances');assert.equal(requests.length,0);
 state.me.role='HOTEL_OWNER';state.me.subject_id='owner-A';await save(form,'documented-acceptances');assert.equal(requests.length,0);
 await save(form,'customer-agreement-acceptances');assert.equal(requests.length,1);assert.equal(requests[0][1].hotel_id,'A');assert.equal(requests[0][1].acknowledged,true);assert.equal(renders,0);assert.equal(button.disabled,true);
 state.hotelId='A';state.me.role='SUPER_ADMIN';button.disabled=true;await save(form,'invoice-previews');assert.equal(requests.length,1);
 state.me.role='HOTEL_OWNER';state.me.subject_id=null;button.disabled=false;await save(form,'customer-agreement-acceptances');assert.equal(requests.length,1);
 state.me.subject_id='owner-A';mode='wrongDigest';await save(form,'customer-agreement-acceptances');assert.equal(requests.length,2);assert.equal(renders,0);assert.equal(status.textContent,'scope');assert.equal(button.disabled,false);
 mode='switchSubject';await save(form,'customer-agreement-acceptances');assert.equal(requests.length,3);assert.equal(renders,0);assert.equal(button.disabled,true);
 state.me.subject_id='owner-A';button.disabled=false;mode='valid';await save(form,'customer-agreement-acceptances');assert.equal(requests.length,4);assert.equal(renders,1);assert.equal(button.disabled,false);
});

test('FLEX UI retains safe preferences and consistent QA labels in all three locales',()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const fragment=src.slice(src.indexOf('function savedUiChoice('),src.indexOf('const state={'));
 const choice=vm.runInNewContext('('+fragment.trim()+')');
 assert.equal(choice('kg',['ru','kg','en'],'ru'),'kg');
 assert.equal(choice('invalid',['ru','kg','en'],'ru'),'ru');
 assert.equal(choice(null,['dark','light'],'dark'),'dark');
 for(const text of ['Среда QA','QA чөйрөсү','QA environment'])assert.ok(src.includes(text));
 assert.match(src,/aria-current="\x27\+\(activeView===id/);
 assert.match(src,/aria-pressed/);
 const css=readFileSync(new URL('../public/styles.css',import.meta.url),'utf8');
 assert.match(css,/body\.light\{color-scheme:light\}/);
 assert.match(css,/\.table td\{vertical-align:top;white-space:normal;overflow-wrap:anywhere\}/);
});

test('partner contract actions and proposal revision reflect the loaded commercial snapshot',()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const status=src.slice(src.indexOf('function partnerDocumentState('),src.indexOf('function partnerProposalTable('));
 const code=src.slice(src.indexOf('function partnerContractAvailability('),src.indexOf('function partnerContractPanel('));
 const {available,revision}=vm.runInNewContext(status+code+';({available:partnerContractAvailability,revision:partnerProposalRevision})');
 const a={id:'a',partner_subject_id:'p',hotel_id:'h',revision:1},b={...a,id:'b',revision:2},c={...a,id:'c',hotel_id:'other',revision:3};
 const r={partners:[{subject_id:'p',active:true}],proposals:[a,b,c],contract_events:[{proposal_id:'a',revision:1,action:'RECORD_DOCUMENT'}]};
 assert.equal(available(r,a),'END');assert.equal(available(r,b),'existing');assert.equal(available(r,c),'RECORD_DOCUMENT');
 r.partners[0].active=false;assert.equal(available(r,a),'inactive');assert.equal(available(r,b),'inactive');
 r.partners[0].active=true;r.contract_events.push({proposal_id:'a',revision:2,action:'END'});
 assert.equal(available(r,a),'ended');assert.equal(available(r,b),'RECORD_DOCUMENT');
 assert.equal(revision(r.proposals,'p','h'),2);assert.equal(revision(r.proposals,'p','other'),3);assert.equal(revision(r.proposals,'q','h'),0);
 const save=src.slice(src.indexOf('async function savePartnerProposal('),src.indexOf('async function partner(){'));
 assert.doesNotMatch(save,/await api\(/);
 assert.match(save,/expected_revision:revision/);
});

test('investor plan choices preserve funded history and reserve hotels only from current versions',()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const code=src.slice(src.indexOf('function investorPlanChoices('),src.indexOf('async function investorPlanAdminPanel('));
 const {choices,refresh}=vm.runInNewContext(code+';({choices:investorPlanChoices,refresh:refreshInvestorPlanHotels})',{state:{lang:'en'}});
 const plan=(id,revision,hotels,received=0)=>({investor_id:id,revision,hotels:hotels.map(h=>({hotel_id:h})),test_journal:{received}});
 const r={investors:[{id:'A',status:'ACTIVE'},{id:'B',status:'ACTIVE'},{id:'C',status:'INACTIVE'},{id:'D',status:'ACTIVE'}],plans:[plan('A',1,['old'],150000),plan('A',2,['one']),plan('B',1,['two']),plan('B',2,['three']),plan('C',1,['four'])]};
 const x=choices(r);assert.equal(x.eligible.map(i=>i.id+':'+i.revision).join(','),'B:2,D:0');assert.equal(x.reserved.get('one'),'A');assert.equal(x.reserved.get('three'),'B');assert.equal(x.reserved.get('four'),'C');assert.equal(x.reserved.has('old'),false);assert.equal(x.reserved.has('two'),false);
 const boxes=[{value:'one',dataset:{reservedBy:'A'},checked:true},{value:'three',dataset:{reservedBy:'B'},checked:true},{value:'free',dataset:{reservedBy:''},checked:true}].map(x=>({...x,closest:()=>({})}));
 const form={elements:{investor_id:{value:'B'}},querySelectorAll:()=>boxes};refresh(form);assert.equal(boxes[0].disabled,true);assert.equal(boxes[0].checked,false);assert.equal(boxes[1].disabled,false);assert.equal(boxes[2].disabled,false);form.elements.investor_id.value='D';refresh(form);assert.equal(boxes[1].disabled,true);assert.equal(boxes[1].checked,false);assert.equal(boxes[2].checked,true);
});

test('subscription lifecycle uses explicit transitions and Bishkek future grace dates',async()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const helpers=src.slice(src.indexOf('function lifecycleActions('),src.indexOf('function lifecycleControl('));
 const save=src.slice(src.indexOf('async function saveLifecycle('),src.indexOf('function subscriptionLifecycleCell('));
 const state={hotelId:'h',me:{role:'SUPER_ADMIN'},lang:'en'},calls=[],button={disabled:false},status={textContent:''};
 let rendered=0,values={action:'SUSPEND',reason:'  required  '};
 const form={isConnected:true,dataset:{hotel:'h',agreement:'a',revision:'1',lifecycle:'NORMAL'},querySelector:s=>s==='button'?button:status};
 const ctx={state,Intl,Date,FormData:class{get(k){return values[k];}},saveQaCatalogAction:async(name,payload)=>{calls.push({name,payload});state.hotelId='other';},render:async()=>{rendered++;}};
 const {actions,tomorrow,submit}=vm.runInNewContext(helpers+save+';({actions:lifecycleActions,tomorrow:lifecycleTomorrow,submit:saveLifecycle})',ctx);
 assert.equal(tomorrow(new Date('2026-12-07T17:59:00Z')),'2026-12-08');
 assert.equal(tomorrow(new Date('2026-12-07T18:00:00Z')),'2026-12-09');
 assert.equal(actions('UNKNOWN').length,0);assert.equal(actions('CANCELLED').length,0);assert.equal(actions('SUSPENDED').join(','),'RESUME,CANCEL');
 form.isConnected=false;await submit(form);form.isConnected=true;state.me.role='HOTEL_OWNER';await submit(form);state.me.role='SUPER_ADMIN';button.disabled=true;await submit(form);button.disabled=false;assert.equal(calls.length,0);
 values={action:'GRACE',reason:'reason',grace_end_exclusive:'2000-01-01'};await submit(form);assert.equal(calls.length,0);assert.ok(status.textContent);
 values={action:'RESUME',reason:'reason'};await submit(form);assert.equal(calls.length,0);
 values={action:'SUSPEND',reason:'  required  '};await submit(form);assert.equal(calls.length,1);assert.equal(calls[0].payload.hotel_id,'h');assert.equal(calls[0].payload.reason,'required');assert.equal(calls[0].payload.grace_end_exclusive,null);assert.equal(rendered,0);
});

test('profile forms use shared responsive layout and theme controls maintain readable contrast',async()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const css=readFileSync(new URL('../public/styles.css',import.meta.url),'utf8');
 const code=src.slice(src.indexOf('const profileCopy='),src.indexOf('async function saveProfile('));
 const state={lang:'ru',me:{role:'HOTEL_OWNER'}};
 const profile=vm.runInNewContext(code+';profile',{state,identitySession:async()=>({user:{name:'QA Example',email:'qa@example.invalid'}}),heading:x=>x,info:x=>x,safe:String});
 for(const lang of ['ru','kg','en']){
  state.lang=lang;const html=await profile();
  assert.match(html,/id="flex-profile-form" class="admin-form"/);
  assert.match(html,/id="profile-email" class="admin-form"/);
  assert.match(html,/id="profile-password" class="admin-form spacing-top"/);
  assert.equal((html.match(/class="outline" type="submit"/g)||[]).length,2);
  assert.doesNotMatch(html,/undefined/);
 }
 const lum=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((s,x,i)=>s+x*[.2126,.7152,.0722][i],0);
 const contrast=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
 assert.match(css,/button\.primary\{background:linear-gradient\(135deg,var\(--cyan\),#0f9b8f\)/);
 assert.match(css,/body\.light button\.primary\{background:linear-gradient\(135deg,#0f766e,#115e59\);color:#fff\}/);
 assert.match(css,/body\.light \.period button\.active\{color:#fff\}/);
 for(const [fg,bg] of [['0b1f2a','14b8a6'],['0b1f2a','0f9b8f'],['ffffff','0f766e'],['ffffff','115e59']])assert.ok(contrast(fg,bg)>=4.5,fg+'/'+bg);
 assert.doesNotMatch(css,/\.identity-card \.primary[^{}]*\{[^}]*color:#fff/);
});

test('financial QA freeze and provenance are explicit and localized in every financial cabinet',()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const state={lang:'ru'};
 const code=src.slice(src.indexOf('function frozenFinanceBadge('),src.indexOf('async function billingHold('));
 const {badge,provenance}=vm.runInNewContext(code+';({badge:frozenFinanceBadge,provenance:qaFinancialProvenance})',{state,safe:String,t:k=>({ru:{frozen:'Заморожено',footerFrozen:'Платежи отключены'},kg:{frozen:'Тоңдурулган',footerFrozen:'Төлөмдөр өчүрүлгөн'},en:{frozen:'Frozen',footerFrozen:'Payments disabled'}})[state.lang][k]});
 const translations=new Set();
 for(const lang of ['ru','kg','en']){
  state.lang=lang;assert.match(badge(),/class="financial-freeze"/);assert.match(badge(),/class="frozen-badge"/);assert.doesNotMatch(badge(),/undefined/);
  const message=provenance('QA_ONLY_NOT_BANK_RECONCILED');translations.add(message);
  assert.doesNotMatch(message,/QA_ONLY_NOT_BANK_RECONCILED/);
  assert.notEqual(provenance('QA_ONLY'),message);
  assert.notEqual(provenance('unknown'),message);
 }
 assert.equal(translations.size,3);
 for(const name of ['billingHold','obligations','earnings','partner']){
  const i=src.indexOf('function '+name+'(');assert.ok(i>=0,name);
  assert.match(src.slice(i,i+950),/frozenFinanceBadge\(\)/,name);
 }
 assert.match(src,/const invoicesInfo=[^\n]*frozenFinanceBadge\(\)/);
});


test('commercial document downloads are bound to the initiating administrator and view',async()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const extract=name=>{const start=src.indexOf('function '+name+'('),end=src.indexOf('\n}',start)+2;assert.ok(start>=0&&end>start);return src.slice(start,end);};
 for(const kind of ['agreement','invoice']){
  const name=kind==='agreement'?'downloadAgreementTerms':'downloadInvoicePreview';
  const code=extract('documentDownloadScope')+'\nasync '+extract(name);
  for(const scenario of ['valid','subject','role','principal','hotel','view','tab','serial','language','document','previewHotel','detached','missingSubject','duplicate','error','staleError']){
   const state={me:{role:'SUPER_ADMIN',subject_id:'admin-A'},view:'hotel',hotelId:'hotel-A',hotelTab:'history',serial:1,lang:'en'};
   const button={dataset:kind==='agreement'?{agreementDocument:'agreement-A'}:{invoicePreview:'preview-A',previewHotel:'hotel-A'},isConnected:true,disabled:false};
   const agreement={id:'agreement-A',hotel_id:'hotel-A',source_offer_id:'offer-A',state:'DRAFT',terms:{source_offer_id:'offer-A',currency:'KGS',items:[],package_kind:'BASE'},terms_digest:'a'.repeat(64)};
   const preview={id:'preview-A',hotel_id:'hotel-A',agreement_version_id:'agreement-A',status:'NON_ISSUABLE',quote_sha256:'a'.repeat(64),currency:'KGS'};
   let resolve,reject,requests=0,downloads=0,errors=0;
   const ctx={state,api:()=>{requests++;return new Promise((yes,no)=>{resolve=yes;reject=no;})},invoiceDocumentLabels:()=>({error:'invalid'}),agreementDocumentLabels:()=>({error:'invalid'}),agreementDocumentHtml:()=>'<html>document</html>',safe:String,t:String,Blob:class{},URL:{createObjectURL:()=> 'blob:document',revokeObjectURL(){}},document:{createElement:()=>({click(){downloads++},remove(){}}),body:{append(){}}},setTimeout:()=>{},main:{insertAdjacentHTML(){errors++}},info:String};
   const handler=vm.runInNewContext(code+'\n'+name,ctx);
   if(scenario==='missingSubject')state.me.subject_id='';
   const task=handler(button);
   if(scenario==='missingSubject'){await task;assert.equal(requests,0);continue;}
   if(scenario==='subject')state.me.subject_id='admin-B';
   if(scenario==='role')state.me.role='HOTEL_OWNER';
   if(scenario==='principal')state.me={...state.me};
   if(scenario==='hotel')state.hotelId='hotel-B';
   if(scenario==='view')state.view='overview';
   if(scenario==='tab')state.hotelTab='finance';
   if(scenario==='serial')state.serial++;
   if(scenario==='language')state.lang='ru';
   if(scenario==='document')button.dataset[kind==='agreement'?'agreementDocument':'invoicePreview']='different';
   if(scenario==='previewHotel')button.dataset.previewHotel='hotel-B';
   if(scenario==='detached')button.isConnected=false;
   if(scenario==='duplicate')await handler(button);
   if(scenario==='staleError'){state.me={role:'SUPER_ADMIN',subject_id:'admin-B'};reject(Error('old response'));}
   else if(scenario==='error')reject(Error('network'));
   else resolve({agreements:[agreement],previews:[preview]});
   await task;
   assert.equal(requests,1,kind+' '+scenario);
   const valid=['valid','duplicate'].includes(scenario);
   assert.equal(downloads,valid?1:0,kind+' '+scenario);
   assert.equal(errors,scenario==='error'?1:0,kind+' '+scenario);
   assert.equal(button.disabled,!valid&&scenario!=='error',kind+' '+scenario);
  }
 }
});


test('all supported commercial statuses have localized labels in RU KG EN',()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const start=src.indexOf('function commercialStatusLabel('),end=src.indexOf('function packageKindLabel(',start);
 assert.ok(start>=0&&end>start);
 const codes=["AVAILABLE","BETA","PLANNED","RETIRED","PENDING","ACTIVE","ARCHIVED","DRAFT","SIGNED","SUPERSEDED","NON_ISSUABLE","ISSUED","PARTIALLY_PAID","PAID","VOID","TRIAL","PAYMENT_DUE","GRACE","SUSPENDED","CANCELLED","GRANDFATHERED","OFF","SHADOW","ENFORCE","OVERDUE"];
 for(const lang of ['ru','kg','en']){
  const label=vm.runInNewContext('('+src.slice(start,end).trim()+')',{state:{lang}});
  for(const code of codes){assert.ok(label(code)&&label(code)!==code&&label(code)!==label('UNKNOWN'),lang+' '+code);}
  assert.equal(label('__proto__'),label('UNKNOWN'));
 }
});


test('approved commercial module codes have readable localized names without changing identifiers',()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const start=src.indexOf('function commercialModuleLabel('),end=src.indexOf('function packageProposalTitle(',start);
 assert.ok(start>=0&&end>start);
 const expected={"BASE_PMS":["Базовая PMS","Базалык PMS","Base PMS"],"QR_ZONE":["QR-зона","QR аймагы","QR zone"],"SERVICES":["Услуги","Кызматтар","Services"],"MARINA_AI":["MARINA AI","MARINA AI","MARINA AI"],"STAFF_PRO":["Управление персоналом Pro","Кызматкерлерди башкаруу Pro","Staff management Pro"],"WAREHOUSE":["Склад","Кампа","Inventory"],"RESTAURANT":["Ресторан","Ресторан","Restaurant"],"FINANCE_PRO":["Финансы Pro","Каржы Pro","Finance Pro"],"MULTI_HOTEL":["Управление сетью гостиниц","Мейманканалар тармагын башкаруу","Multi-hotel management"],"WHATSAPP_AI":["WhatsApp AI","WhatsApp AI","WhatsApp AI"],"HOUSEKEEPING":["Уборка номеров","Бөлмөлөрдү тазалоо","Housekeeping"],"ANALYTICS_PRO":["Аналитика Pro","Аналитика Pro","Analytics Pro"],"CRM_MARKETING":["CRM и маркетинг","CRM жана маркетинг","CRM and marketing"],"TRAVEL_AGENCY":["Туристическое агентство","Туристтик агенттик","Travel agency"],"ONLINE_BOOKING":["Онлайн-бронирование","Онлайн брондоо","Online booking"]};
 for(const [i,lang] of ['ru','kg','en'].entries()){
  const label=vm.runInNewContext('('+src.slice(start,end).trim()+')',{state:{lang}});
  for(const [code,values] of Object.entries(expected))assert.equal(label(code),values[i],lang+' '+code);
  assert.equal(label('CUSTOM_UNKNOWN'),'CUSTOM_UNKNOWN');assert.equal(label('__proto__'),'__proto__');
 }
});


test('commercial package contents use policy membership and reject unknown or duplicate modules',()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const extract=name=>{const start=src.indexOf('function '+name+'('),end=src.indexOf('\n}',start)+2;assert.ok(start>=0&&end>start);return src.slice(start,end);};
 const policy={"monthly_packages":{"BASE":{"price":5000,"modules":[]},"BUSINESS":{"price":15000,"modules":["QR_ZONE","RESTAURANT"]},"PREMIUM":{"price":25000,"modules":["QR_ZONE","RESTAURANT","WHATSAPP_AI"]},"CUSTOM":{"base_price":5000,"modules":[]}},"module_monthly_prices":{"QR_ZONE":2000,"RESTAURANT":3000,"WHATSAPP_AI":5000}};
 for(const lang of ['ru','kg','en']){
  const render=vm.runInNewContext(['packageKindLabel','commercialModuleLabel','commercialPackageContents'].map(extract).join('\n')+'\ncommercialPackageContents',{state:{lang},safe:String,t:String,table:(headers,rows)=>headers.join('|')+rows.join(''),info:String});
  const html=render(policy);assert.equal((html.match(/<tr>/g)||[]).length,4);assert.ok(html.includes('WhatsApp AI'));assert.ok(!html.includes('WHATSAPP_AI'));
  for(const modules of [['QR_ZONE','QR_ZONE'],['UNKNOWN']])assert.throws(()=>render({...policy,monthly_packages:{...policy.monthly_packages,BASE:{modules}}}));
 }
});


test('commercial offer add-ons exclude included modules on tariff changes and renewal',()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const start=src.indexOf('function refreshCommercialExtras('),end=src.indexOf('async function commercialHotelOfferForm(',start);
 assert.ok(start>=0&&end>start);
 const refresh=vm.runInNewContext('('+src.slice(start,end).trim()+')',{});
 const input=(includedIn,checked)=>{const label={textContent:''};return {checked,disabled:false,dataset:{includedIn:JSON.stringify(includedIn),includedLabel:'Included',extraPrice:'2 000 KGS'},closest:()=>({querySelector:()=>label}),label};};
 const restaurant=input(['BUSINESS','PREMIUM'],true),ai=input(['PREMIUM'],true),multi=input([],true),boxes=[restaurant,ai,multi];
 const form={elements:{package_kind:{value:'BASE'}},querySelectorAll:()=>boxes};
 refresh(form);assert.ok(boxes.every(x=>x.checked&&!x.disabled));
 form.elements.package_kind.value='BUSINESS';refresh(form);assert.equal(restaurant.checked,false);assert.equal(restaurant.disabled,true);assert.equal(restaurant.label.textContent,'Included');assert.ok(ai.checked&&!ai.disabled&&multi.checked&&!multi.disabled);
 form.elements.package_kind.value='PREMIUM';refresh(form);assert.ok(ai.disabled&&!ai.checked);assert.ok(restaurant.disabled&&!restaurant.checked);assert.ok(multi.checked&&!multi.disabled);
 form.elements.package_kind.value='CUSTOM';refresh(form);assert.ok(boxes.every(x=>!x.disabled));assert.ok(!restaurant.checked&&!ai.checked&&multi.checked);assert.equal(restaurant.label.textContent,'2 000 KGS');
 assert.match(src,/for\(const input of extras\)input\.checked=plan\.skus\.includes\(input\.value\);\s*refreshCommercialExtras\(form\);/);
});


test('owner contract modules distinguish included services and paid add-ons without claiming PMS activation',()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const extract=name=>{const start=src.indexOf('function '+name+'('),end=src.indexOf('\n}',start)+2;assert.ok(start>=0&&end>start);return src.slice(start,end);};
 const items=[{sku:'BASE_PMS',monthly_price:'5000.00',currency:'KGS'},{sku:'RESTAURANT',monthly_price:'0.00',currency:'KGS',included_in_package:true},{sku:'WHATSAPP_AI',monthly_price:'5000.00',currency:'KGS',included_in_package:false}];
 for(const [lang,included,extra] of [['ru','Включён в тариф','Дополнительный модуль'],['kg','Тарифке кирет','Кошумча модуль'],['en','Included in package','Add-on']]){
  const render=vm.runInNewContext(extract('commercialModuleLabel')+'\n'+extract('customerContractModules')+'\ncustomerContractModules',{state:{lang},safe:String,t:String,table:(headers,rows)=>headers.join('|')+rows.join(''),money:(x,c)=>x+' '+c,info:String,empty:String,contractBalancesLabels:()=>({scope:'scope'})});
  const html=render(items);assert.equal((html.match(/<tr>/g)||[]).length,3);assert.ok(html.includes(included)&&html.includes(extra)&&html.includes('0.00 KGS')&&html.includes('WhatsApp AI'));assert.ok(!html.includes('WHATSAPP_AI'));
  assert.throws(()=>render([...items,items[0]]));assert.throws(()=>render([{...items[0],currency:'USD'}]));assert.throws(()=>render([{...items[0],monthly_price:null}]));
 }
});


test('owner invoice download scope is limited to the current granted hotel',()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const start=src.indexOf('function documentDownloadScope('),end=src.indexOf('async function downloadInvoicePreview(',start);
 assert.ok(start>=0&&end>start);
 const state={me:{role:'HOTEL_OWNER',subject_id:'owner-A',hotels:['A']},hotelId:'A',view:'subscription',hotelTab:'finance',serial:1,lang:'ru'};
 const scope=vm.runInNewContext('('+src.slice(start,end).trim()+')',{state});
 const b={dataset:{invoicePreview:'p'},isConnected:true,disabled:false};
 assert.equal(scope(b,'B','p','invoicePreview'),null);
 assert.equal(scope(b,'A','p','agreementDocument'),null);
 const current=scope(b,'A','p','invoicePreview');assert.ok(current&&current());
 state.me.hotels=[];assert.equal(current(),false);
 state.me.hotels=['A'];state.me.subject_id='owner-B';assert.equal(current(),false);
});

test('platform expense proxy permits only explicit QA requests',()=>{
 const path='/v1/platform/qa-platform-expenses',id='123e4567-e89b-12d3-a456-426614174000';
 assert.equal(testRouteAllowed(path,new URLSearchParams('period=month&offset=0')),'catalog_admin');
 for(const q of ['period=year&offset=0','period=month&offset=-1','period=month&offset=1000001','period=month&offset=0&hotel_id=x','period=month&offset=0&offset=1','period=month'])assert.equal(testRouteAllowed(path,new URLSearchParams(q)),null);
 const p={event_id:id,kind:'EXPENSE',amount:'125.50',description:' QA expense ',reverses_event_id:null};
 assert.equal(testValidateCatalogAdminAction('qa-platform-expenses',p).description,'QA expense');
 for(const bad of [{...p,amount:'0'},{...p,amount:'0.001'},{...p,kind:'PAYMENT'},{...p,reverses_event_id:id},{...p,kind:'REVERSAL',reverses_event_id:id},{...p,description:' '},{...p,actual:true}])assert.equal(testValidateCatalogAdminAction('qa-platform-expenses',bad),null);
 assert.ok(testValidateCatalogAdminAction('qa-platform-expenses',{...p,kind:'REVERSAL',reverses_event_id:'123e4567-e89b-12d3-a456-426614174001'}));
});
test('platform expense summary reconciles exact cents and never claims profit',()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const extract=name=>{const start=src.indexOf('function '+name+'('),end=src.indexOf('\n}',start)+2;assert.ok(start>=0&&end>start);return src.slice(start,end);};
 const validate=vm.runInNewContext(extract('partnerAmountCents')+'\n'+extract('platformExpenseTotalsValid')+'\nplatformExpenseTotalsValid');
 const r={mode:'SYNTHETIC_QA_ONLY',currency:'KGS',period:'month',offset:0,period_start:'2026-12-01',period_end:'2026-12-10',event_count:0,events:[],expenses:'100.25',reversals:'10.25',net_expenses:'90.00',net_simulated_cash:'50.00',simulated_cash_after_expenses:'-40.00',actual_profit:null,actual_expenses:null,payments_enabled:false,payouts_enabled:false};
 assert.equal(validate(r,'month',0),true);
 for(const bad of [{...r,actual_profit:'0.00'},{...r,simulated_cash_after_expenses:'-39.99'},{...r,net_expenses:'91.00'},{...r,payments_enabled:true},{...r,event_count:1}])assert.equal(validate(bad,'month',0),false);
});

test('expense report preserves period-wide QA provenance and unknown actual profit',()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const start=src.indexOf('function platformExpenseReport('),end=src.indexOf('\n}',start)+2;
 assert.ok(start>=0&&end>start);
 const report=vm.runInNewContext('('+src.slice(start,end)+')',{platformExpenseLabels:()=>({gross:'Expenses',reversed:'Reversed',net:'Net',cash:'Cash',balance:'Balance',profit:'Actual profit',unknown:'Unknown',amount:'Amount'}),t:String});
 const r=report({period:'month',period_start:'2026-12-01',period_end:'2026-12-10',expenses:'100.00',reversals:'0.00',net_expenses:'100.00',net_simulated_cash:'50.00',simulated_cash_after_expenses:'-50.00'},'admin');
 assert.equal(r.subject,'admin');assert.equal(r.rows.length,6);assert.ok(r.rows.every(x=>x[0]==='QA_ONLY'&&x[7]==='QA_ONLY_NOT_BANK_RECONCILED'));assert.equal(r.rows[5][5],'Unknown');
});

test('central commercial expense summary reconciles cash and reversals without inventing profit',()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const extract=name=>{const start=src.indexOf('function '+name+'('),end=src.indexOf('\n}',start)+2;assert.ok(start>=0&&end>start);return src.slice(start,end);};
 const validate=vm.runInNewContext(extract('partnerAmountCents')+'\n'+extract('commercialExpenseReconciles')+'\ncommercialExpenseReconciles');
 const r={cash:{net:'100.00'},expense_summary:{expenses:'150.25',reversals:'10.25',net_expenses:'140.00',simulated_cash_after_expenses:'-40.00',event_count:2}};
 assert.equal(validate(r),true);
 for(const e of [{...r.expense_summary,net_expenses:'139.99'},{...r.expense_summary,simulated_cash_after_expenses:'0.00'},{...r.expense_summary,event_count:0},{...r.expense_summary,expenses:null}])assert.equal(validate({...r,expense_summary:e}),false);
 assert.equal(validate({cash:r.cash}),false);
});

test('SUPER_ADMIN participant roster reports real records, not inferred sign-ins',()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const extract=name=>{const start=src.indexOf('function '+name+'('),end=src.indexOf('\n}',start)+2;assert.ok(start>=0&&end>start);return src.slice(start,end);};
 const counts=vm.runInNewContext(extract('participantRosterCounts')+'\nparticipantRosterCounts');
 assert.equal(JSON.stringify(counts([{agent_id:'a',status:'ACTIVE'},{agent_id:'b',status:'DISABLED'}],'agents')),JSON.stringify({total:2,active:1,disabled:1}));
 assert.equal(JSON.stringify(counts([],'investors')),JSON.stringify({total:0,active:0,disabled:0}));
 assert.equal(JSON.stringify(counts([{subject_id:'p',active:false}],'partners')),JSON.stringify({total:1,active:0,disabled:1}));
 assert.throws(()=>counts([{agent_id:'a',status:'ACTIVE'},{agent_id:'a',status:'DISABLED'}],'agents'));
 assert.throws(()=>counts([{subject_id:'p',active:'true'}],'partners'));
 const tabs=vm.runInNewContext(extract('participantAdminLabels')+'\n'+extract('participantAdminTabs')+'\nparticipantAdminTabs',{state:{lang:'ru'},safe:String,info:String});
 assert.match(tabs('investors'),/data-participant-tab="investors" class="active" aria-pressed="true"/);
});

test('agent statement reconciles exact cents, counts, scope and report dates',()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const extract=name=>{const start=src.indexOf('function '+name+'('),end=src.indexOf('\n}',start)+2;assert.ok(start>=0&&end>start);return src.slice(start,end);};
 const check=vm.runInNewContext(extract('partnerAmountCents')+'\n'+extract('agentStatementReconciles')+'\nagentStatementReconciles');
 const a={role:'SALES_AGENT',actual_paid_kg:null,outstanding_payable_kg:null,data_provenance:'QA_ONLY_NOT_BANK_RECONCILED',period_start:'2026-12-01',period_end:'2026-12-13',qa_assignments:[{hotel_id:'A'}],agent_hotel_earnings:[{hotel_id:'B',gross:'10.25',reversed:'15.50',net:'-5.25',events:2}],events:2,accrued_gross_kg:'10.25',reversed_kg:'15.50',net_accrued_kg:'-5.25'};
 assert.equal(check(a),true);
 assert.equal(check({...a,agent_hotel_earnings:[],events:0,accrued_gross_kg:'0.00',reversed_kg:'0.00',net_accrued_kg:'0.00'}),true);
 for(const bad of [{...a,events:3},{...a,actual_paid_kg:'0.00'},{...a,net_accrued_kg:'-5.24'},{...a,period_end:'2026-11-30'},{...a,qa_assignments:[{hotel_id:'A'},{hotel_id:'A'}]},{...a,agent_hotel_earnings:[{...a.agent_hotel_earnings[0],net:'0.00'}]}])assert.equal(check(bad),false);
});

test('partner period statement separates contract liabilities and recoverables and reconciles opening balances',()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const extract=name=>{const start=src.indexOf('function '+name+'('),end=src.indexOf('\n}',start)+2;assert.ok(start>=0&&end>start);return src.slice(start,end);};
 const calc=vm.runInNewContext(['partnerAmountCents','partnerCentsText','partnerJournalAmounts','partnerPeriodStatement'].map(extract).join('\n')+'\npartnerPeriodStatement');
 const e=(id,revision,action,amount,created_at,source_revision=null)=>({proposal_id:id,revision,action,amount,created_at,source_revision});
 const a={role:'PARTNER',currency:'KGS',as_of:'2026-12-13',data_provenance:'QA_ONLY_NOT_BANK_RECONCILED',actual_paid_kg:null,outstanding_payable_kg:null,payouts_enabled:false,legal_signature_verified:false,proposals:[{id:'a',revision:1},{id:'b',revision:1}],contract_events:[{proposal_id:'a',action:'RECORD_DOCUMENT'},{proposal_id:'b',action:'RECORD_DOCUMENT'}],financial_events:[e('a',1,'ACCRUAL','100.00','2026-11-30T17:59:00Z'),e('a',2,'TEST_PAYOUT','80.00','2026-12-01T00:00:00Z'),e('a',3,'REVERSAL','50.00','2026-12-13T00:00:00Z',1),e('b',1,'ACCRUAL','60.00','2026-11-30T18:00:00Z')]};
 const r=calc(a,'month');
 assert.equal(r.start,'2026-12-01');assert.equal(r.opening,'100.00');assert.equal(r.gross,'60.00');assert.equal(r.reversed,'50.00');assert.equal(r.paid,'80.00');assert.equal(r.closing,'30.00');assert.equal(r.payable,'60.00');assert.equal(r.recoverable,'30.00');assert.equal(r.events,3);
 assert.equal(calc(a,'week').start,'2026-12-07');assert.equal(calc(a,'day').opening,'80.00');
 assert.throws(()=>calc({...a,financial_events:[...a.financial_events,e('unknown',1,'ACCRUAL','1.00','2026-12-13T00:00:00Z')]},'month'));
 assert.throws(()=>calc({...a,actual_paid_kg:'0.00'},'month'));
});

test('investor period statement reconciles principal movements without treating bonus as capital repayment',()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const extract=name=>{const start=src.indexOf('function '+name+'('),end=src.indexOf('\n}',start)+2;assert.ok(start>=0&&end>start);return src.slice(start,end);};
 const calc=vm.runInNewContext(['partnerAmountCents','partnerCentsText','investorPeriodRows'].map(extract).join('\n')+'\ninvestorPeriodRows');
 const a={role:'INVESTOR',currency:'KGS',actual_paid_kg:null,outstanding_payable_kg:null,data_provenance:'QA_ONLY_NOT_BANK_RECONCILED',period:'month',period_start:'2026-12-01',period_end:'2026-12-13',investment_plans:[{id:'p',revision:1,principal:'150000.00',period_statement:{mode:'SYNTHETIC_ONLY',payouts_enabled:false,actual_paid:null,period_start:'2026-12-01',period_end:'2026-12-13',opening:'150000.00',contribution:'0.00',repaid:'150000.00',bonus:'10000.00',recorded_monthly_revenue:'640000.00',closing:'0.00',events:4}}]};
 const r=calc(a);assert.equal(r.repaid,'150000.00');assert.equal(r.bonus,'10000.00');assert.equal(r.closing,'0.00');
 assert.equal(calc({...a,investment_plans:[]}).closing,'0.00');
 for(const change of [{closing:'10000.00'},{actual_paid:'0.00'},{period_end:'2026-12-12'},{contribution:'1.00'}])assert.throws(()=>calc({...a,investment_plans:[{...a.investment_plans[0],period_statement:{...a.investment_plans[0].period_statement,...change}}]}));
});

test('billing ledger validates invoice scope, exact balances, totals and explicit discrepancy status',()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const extract=name=>{const start=src.indexOf('function '+name+'('),end=src.indexOf('\n}',start)+2;assert.ok(start>=0&&end>start);return src.slice(start,end);};
 const check=vm.runInNewContext(['partnerAmountCents','billingLedgerReconciles'].map(extract).join('\n')+'\nbillingLedgerReconciles');
 const totals={amount_due:'100.00',net_confirmed_cash:'80.00',net_applied_to_lines:'75.00',outstanding:'25.00',unapplied_cash_credit:'5.00'};
 const invoice={hotel_id:'h',invoice_id:'i',currency:'KGS',balance_status:'PARTIALLY_PAID',...totals};
 const r={hotel_id:'h',currency:'KGS',invoice_count:1,invoices:[invoice],totals,reconciled:true};
 assert.equal(check(r,'h'),true);
 assert.equal(check(r,'other'),false);
 assert.equal(check({...r,totals:{...totals,outstanding:'24.99'}},'h'),false);
 assert.equal(check({...r,invoices:[{...invoice,hotel_id:'other'}]},'h'),false);
 assert.equal(check({...r,invoices:[{...invoice,balance_status:'PAID'}]},'h'),false);
 assert.equal(check({...r,invoice_count:2,invoices:[invoice,invoice]},'h'),false);
 const bad={...totals,outstanding:'24.99'};
 assert.equal(check({...r,totals:bad,reconciled:false,invoices:[{...invoice,...bad,balance_status:'RECONCILIATION_ERROR'}]},'h'),true);
});

test('daily commercial expense trend reconciles independent day and period totals',()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const extract=name=>{const start=src.indexOf('function '+name+'('),end=src.indexOf('\n}',start)+2;assert.ok(start>=0&&end>start);return src.slice(start,end);};
 const check=vm.runInNewContext(['partnerAmountCents','commercialDailyExpensesReconcile'].map(extract).join('\n')+'\ncommercialDailyExpensesReconcile');
 const a={net:'100.00',expenses:'150.25',expense_reversals:'0.00',net_expenses:'150.25',simulated_cash_after_expenses:'-50.25',expense_event_count:1};
 const b={net:'0.00',expenses:'0.00',expense_reversals:'10.25',net_expenses:'-10.25',simulated_cash_after_expenses:'10.25',expense_event_count:1};
 const r={daily_cash:[a,b],expense_summary:{expenses:'150.25',reversals:'10.25',net_expenses:'140.00',simulated_cash_after_expenses:'-40.00',event_count:2}};
 assert.equal(check(r),true);
 assert.equal(check({...r,daily_cash:[{...a,simulated_cash_after_expenses:'-50.24'},b]}),false);
 assert.equal(check({...r,daily_cash:[a,{...b,expense_event_count:0}]}),false);
 assert.equal(check({...r,expense_summary:{...r.expense_summary,event_count:3}}),false);
 assert.equal(check({...r,daily_cash:[a]}),false);
});

test('central participant analytics separates capital, bonus and non-offset partner balances',()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const extract=name=>{const start=src.indexOf('function '+name+'('),end=src.indexOf('\n}',start)+2;assert.ok(start>=0&&end>start);return src.slice(start,end);};
 const check=vm.runInNewContext(['partnerAmountCents','commercialParticipantReconciles'].map(extract).join('\n')+'\ncommercialParticipantReconciles');
 const r={investor_capital:{opening:'150000.00',contribution:'0.00',repaid:'150000.00',bonus:'10000.00',recorded_monthly_revenue:'640000.00',closing:'0.00'},investor_journal:{contributions:'0.00',payouts:'160000.00'},partner_journal:{accruals:'60.00',reversals:'50.00',payouts:'80.00'},partner_balances:{opening:'100.00',closing:'30.00',payable:'60.00',recoverable:'30.00'}};
 assert.equal(check(r),true);
 assert.equal(check({...r,investor_capital:{...r.investor_capital,bonus:'0.00'}},),false);
 assert.equal(check({...r,partner_balances:{...r.partner_balances,recoverable:'0.00'}}),false);
 assert.equal(check({...r,investor_journal:{...r.investor_journal,payouts:'150000.00'}}),false);
});

test('tariff analytics reconciles all four kinds and distinct hotel counts without double counting',()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const extract=name=>{const start=src.indexOf('function '+name+'('),end=src.indexOf('\n}',start)+2;assert.ok(start>=0&&end>start);return src.slice(start,end);};
 const check=vm.runInNewContext(['partnerAmountCents','commercialTariffsReconcile'].map(extract).join('\n')+'\ncommercialTariffsReconcile');
 const zero={current_terms:0,current_hotels:0,scheduled_terms:0,expired_terms:0,grace_terms:0,expired_grace_terms:0,suspended_terms:0,cancelled_terms:0,monthly_equivalent:'0.00',annualized_equivalent:'0.00'};
 const base={...zero,package_kind:'BASE',current_terms:1,current_hotels:1,monthly_equivalent:'33.33',annualized_equivalent:'399.96'};
 const business={...zero,package_kind:'BUSINESS',current_terms:1,current_hotels:1,monthly_equivalent:'100.00',annualized_equivalent:'1200.00'};
 const r={terms:{...zero,current_terms:2,current_hotels:1,monthly_equivalent:'133.33'},monthly_equivalent:'133.33',annualized_equivalent:'1599.96',tariff_breakdown:[base,business,{...zero,package_kind:'PREMIUM'},{...zero,package_kind:'CUSTOM'}]};
 assert.equal(check(r),true);
 assert.equal(check({...r,annualized_equivalent:'1600.00'}),false);
 assert.equal(check({...r,tariff_breakdown:[base,business,{...zero,package_kind:'BUSINESS'},{...zero,package_kind:'CUSTOM'}]}),false);
 assert.equal(check({...r,terms:{...r.terms,current_terms:3}}),false);
});

test('SUPER_ADMIN access roster validates role data and rejects stale responses',async()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const extract=name=>{const start=src.indexOf('function '+name+'('),end=src.indexOf('\n}',start)+2;assert.ok(start>=0&&end>start);return src.slice(start,end);};
 const asyncExtract=name=>{const start=src.indexOf('async function '+name+'('),end=src.indexOf('\n}',start)+2;assert.ok(start>=0&&end>start);return src.slice(start,end);};
 const valid={mode:'QA_READ_ONLY',payments_enabled:false,payouts_enabled:false,available_hotels:[],members:[{subject_id:'admin-A',role:'SUPER_ADMIN',active:true,created_at:'2026-12-14T00:00:00Z',updated_at:'2026-12-14T00:00:00Z',hotels:[]}]};
 const state={lang:'en',view:'access-roster',serial:1,me:{role:'SUPER_ADMIN',subject_id:'admin-A'}};
 const check=vm.runInNewContext(extract('accessRosterResponseValid')+'\naccessRosterResponseValid');
 assert.equal(check(valid),true);
 for(const bad of [{...valid,payments_enabled:true},{...valid,members:[{...valid.members[0],email:'private@example.invalid'}]},{...valid,members:[{...valid.members[0],hotels:[{hotel_id:'not-uuid',hotel_name:'Hotel'}]}]}])assert.equal(check(bad),false);
 const calls=[];
 const ctx={state,api:async(path)=>{calls.push(path);return valid;},accessRosterLabels:()=>({nav:'Users',title:'Roles and access',note:'Read only',subject:'Member',role:'Role',state:'Access',active:'Active',inactive:'Inactive',hotels:'Hotels',noMembers:'No members',readOnly:'No edits'}),heading:(a,b)=>a+b,info:x=>x,table:(heads,rows)=>'<table>'+heads.join('|')+rows.join('')+'</table>',empty:String,safe:String,t:key=>key,contractBalancesLabels:()=>({scope:'bad scope'})};
 const render=vm.runInNewContext([extract('accessRosterResponseValid'),asyncExtract('accessRoster')].join('\n')+'\naccessRoster',ctx);
 const html=await render();
 assert.match(html,/admin-A/);assert.match(html,/SUPER_ADMIN/);assert.doesNotMatch(html,/<form|<input|data-submit/);
 assert.deepEqual(calls,['/v1/platform/access-roster']);
 state.me.role='HOTEL_OWNER';
 await assert.rejects(render(),/accessDenied/);
 assert.equal(calls.length,1);
 state.me={role:'SUPER_ADMIN',subject_id:'admin-A'};state.view='access-roster';state.serial=3;
 let resolve;ctx.api=()=>new Promise(done=>{resolve=done;});
 const staleRender=vm.runInNewContext([extract('accessRosterResponseValid'),asyncExtract('accessRoster')].join('\n')+'\naccessRoster',ctx)();
 state.view='overview';resolve(valid);assert.equal(await staleRender,'');
});

test('SUPER_ADMIN hotel grant editor is limited to active owners and current session',async()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const extract=name=>{const start=src.indexOf('function '+name+'('),end=src.indexOf('\n}',start)+2;assert.ok(start>=0&&end>start);return src.slice(start,end);};
 const asyncExtract=name=>{const start=src.indexOf('async function '+name+'('),end=src.indexOf('\n}',start)+2;assert.ok(start>=0&&end>start);return src.slice(start,end);};
 const a='00000000-0000-0000-0000-00000000000a',b='00000000-0000-0000-0000-00000000000b';
 const valid={mode:'QA_READ_ONLY',payments_enabled:false,payouts_enabled:false,available_hotels:[{hotel_id:a,hotel_name:'Hotel A'},{hotel_id:b,hotel_name:'Hotel B'}],members:[{subject_id:'owner-A',role:'HOTEL_OWNER',active:true,created_at:'2026-12-14T00:00:00Z',updated_at:'2026-12-14T00:00:00Z',hotels:[{hotel_id:a,hotel_name:'Hotel A'}]}]};
 const state={lang:'en',view:'access-roster',serial:7,status:{qa_catalog_admin_enabled:true},me:{role:'SUPER_ADMIN',subject_id:'admin-A'}};
 const ctx={state,api:async()=>valid,accessRosterLabels:()=>({nav:'Users',title:'Roles and access',note:'Account list',subject:'Member',role:'Role',state:'State',active:'Active',inactive:'Inactive',hotels:'Hotels',noMembers:'No members',readOnly:'Read only',selectHotels:'Available hotels',saveGrants:'Save access'}),heading:(x,y)=>x+y,info:x=>x,table:(h,r)=>r.join(''),empty:String,safe:String,t:key=>key,contractBalancesLabels:()=>({scope:'bad'}),saveQaCatalogAction:async()=>{},render:async()=>{}};
 const render=vm.runInNewContext([extract('accessRosterResponseValid'),asyncExtract('accessRoster')].join('\n')+'\naccessRoster',ctx);
 const html=await render();assert.match(html,/owner-hotel-grants-form/);assert.match(html,new RegExp(a));assert.match(html,new RegExp(b));
 const button={disabled:false,textContent:''},status={textContent:''},form={dataset:{subject:'owner-A',actor:'admin-A',serial:'7'},isConnected:true,elements:{hotel_ids:{selectedOptions:[{value:a},{value:b}]}},querySelector:s=>s==='button[type="submit"]'?button:status};
 const calls=[];ctx.saveQaCatalogAction=async(path,payload)=>{calls.push([path,payload]);return {mode:'QA_ACCESS_UPDATED',subject_id:'owner-A',hotels:[{hotel_id:a},{hotel_id:b}],payments_enabled:false,payouts_enabled:false};};
 const save=vm.runInNewContext([asyncExtract('saveOwnerHotelGrants')].join('\n')+'\nsaveOwnerHotelGrants',{...ctx,saveQaCatalogAction:ctx.saveQaCatalogAction});
 await save(form);assert.deepEqual(JSON.parse(JSON.stringify(calls)),[['access-roster/owners/owner-A/hotel-grants',{hotel_ids:[a,b]}]]);
 state.me={role:'SUPER_ADMIN',subject_id:'admin-B'};await save(form);assert.equal(calls.length,1);
 state.me={role:'SUPER_ADMIN',subject_id:'admin-A'};form.elements.hotel_ids.selectedOptions=[];await save(form);assert.equal(calls.length,1);
});

test('access grant server action accepts only unique existing hotel UUID selections',()=>{
 const a='00000000-0000-0000-0000-00000000000a',b='00000000-0000-0000-0000-00000000000b';
 assert.deepEqual(testValidateCatalogAdminAction('owner-grants',{hotel_ids:[a,b]}),{hotel_ids:[a,b]});
 for(const bad of [{hotel_ids:[]},{hotel_ids:[a,a]},{hotel_ids:['not-a-uuid']},{hotel_ids:[a],role:'SUPER_ADMIN'},null])
  assert.equal(testValidateCatalogAdminAction('owner-grants',bad),null);
});
