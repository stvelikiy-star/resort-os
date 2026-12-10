import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {identityReadiness,handleFlexIdentity} from '../auth/identity-gate.mjs';
test('no identity access without explicit QA gates',()=>{
  for(const cfg of [{},{FLEX_ENVIRONMENT:'qa',FLEX_AUTH_ENABLED:'false'},
    {FLEX_ENVIRONMENT:'production',FLEX_AUTH_ENABLED:'true'},
    {FLEX_ENVIRONMENT:'qa',FLEX_AUTH_ENABLED:'true'}])
      assert.equal(identityReadiness(cfg).ready,false);
});
test('auth rejects PMS owner, insecure URLs and unmigrated schema',()=>{
  const ok={FLEX_ENVIRONMENT:'qa',FLEX_AUTH_ENABLED:'true',FLEX_AUTH_SCHEMA_READY:'true',
    BETTER_AUTH_SECRET:'K'.repeat(44),
    BETTER_AUTH_URL:'https://flex-qa.example.org',
    FLEX_AUTH_DATABASE_URL:'postgresql://flex_auth_runtime:masked@host.neon.tech/flex_qa?sslmode=require'};
  assert.equal(identityReadiness(ok).ready,true);
  for(const change of [
    {FLEX_ENVIRONMENT:'production'},
    {BETTER_AUTH_URL:'http://flex-qa.example.org'},
    {BETTER_AUTH_URL:'https://flex-qa.example.org/another-path'},
    {BETTER_AUTH_SECRET:'weak'},
    {FLEX_AUTH_SCHEMA_READY:'false'},
    {FLEX_AUTH_DATABASE_URL:'postgresql://flex_qa_owner:masked@host.neon.tech/flex_qa?sslmode=require'},
    {FLEX_AUTH_DATABASE_URL:'postgresql://flex_auth_runtime:masked@host.neon.tech/pms?sslmode=require'},
    {FLEX_AUTH_DATABASE_URL:'postgresql://flex_auth_runtime:masked@host.neon.tech/flex_qa?sslmode=disable'}])
      assert.equal(identityReadiness({...ok,...change}).ready,false,JSON.stringify(change));
});
test('disabled identity route is fail-closed without importing auth package',async()=>{
  const state={code:0,body:'',headers:{}};
  const res={writeHead(c,h){state.code=c;state.headers=h},end(x){state.body=x}};
  const prev=process.env.FLEX_AUTH_ENABLED;
  try {
    process.env.FLEX_AUTH_ENABLED='false';
    await handleFlexIdentity({},res);
    assert.equal(state.code,503);
    assert.match(state.body,/FLEX_IDENTITY_NOT_ENABLED/);
    assert.match(state.headers['Cache-Control'],/no-store/);
  }finally{
    if(prev===undefined)delete process.env.FLEX_AUTH_ENABLED;
    else process.env.FLEX_AUTH_ENABLED=prev;
  }
});
test('no platform token issuance, public signups or implicit admin grants',()=>{
 const s=readFileSync(new URL('../auth/identity-enabled.mjs',import.meta.url),'utf8');
 assert.match(s,/disableSignUp:true/);
 assert.match(s,/requireEmailVerification:true/);
 assert.match(s,/twoFactor\(/);
 assert.doesNotMatch(s,/amr\s*:|SUPER_ADMIN\s*=|signJWT\(|createAccessToken\(/);
});

test('pinned Better Auth TOTP staging module can import without creating sessions',async()=>{
  const staging=await import('../auth/identity-enabled.mjs');
  assert.equal(typeof staging.handleEnabledIdentity,'function');
});

test('Neon pooled runtime never sends unsupported startup options, validates auth scope',()=>{
 const s=readFileSync(new URL('../auth/identity-enabled.mjs',import.meta.url),'utf8');
 assert.doesNotMatch(s,/options\s*:\s*['"`]-c\s+search_path/);
 assert.match(s,/current_schema\(\) AS schema/);
 assert.match(s,/row\.schema!=='flex_auth'/);
 assert.match(s,/row\.role!=='flex_auth_runtime'/);
 assert.match(s,/row\.commercial_access!==false/);
});

test('schema generator imports the canonical Better Auth config, no drift',()=>{
 const s=readFileSync(new URL('../auth/schema-config.mjs',import.meta.url),'utf8');
 assert.match(s,/createFlexAuthConfig/);
 assert.match(s,/FLEX_AUTH_SCHEMA_DRY_RUN/);
 assert.doesNotMatch(s,/\bcreate\s+table\b/i);
});

test('identity sign-in UI uses Better Auth TOTP but does not grant platform roles',()=>{
  const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
  assert.match(src,/identity_ready/);
  assert.match(src,/sign-in\/email/);
  assert.match(src,/two-factor\/verify-totp/);
  assert.match(src,/trustDevice:false/);
  assert.match(src,/identitySession=await identitySession\(\)/);
  assert.match(src,/Never set state\.me/);
  assert.doesNotMatch(src,/state\.me\s*=\s*state\.identitySession/);
  assert.doesNotMatch(src,/state\.me\s*=\s*\{[^}]*SUPER_ADMIN/);
});


test('password-only QA never loops a verified identity back to a second password form',()=>{
  const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
  const begin=src.indexOf('function cabinetAccessNotice(');
  const end=src.indexOf('\nfunction savedUiChoice(',begin);
  assert.ok(begin>=0&&end>begin,'Identity panel and access notice extraction boundary');
  const state={lang:'ru',status:{password_login:true},identityStep:'email',platformAccessStatus:null,identitySession:{user:{id:'qa-user'}}};
  const panel=vm.runInNewContext(src.slice(begin,end)+'\nidentityPanel', {
    state,identityText:key=>key,recoveryText:key=>key,safe:String
  });
  for(const lang of ['ru','kg','en']){
    state.lang=lang;
    const messages=new Set();
    for(const status of [null,401,403,503]){
      state.platformAccessStatus=status;
      const html=panel();
      assert.match(html,/data-identity-logout="yes"/);
      assert.match(html,/data-retry-cabinet="1"/);
      assert.doesNotMatch(html,/type="password"/);
      messages.add(html.match(/<p role="status">([^<]+)<\/p>/)?.[1]);
    }
    assert.equal(messages.size,4,'Distinct access status messages: '+lang);
    assert.ok(!messages.has(undefined),'Readable status message: '+lang);
  }
  state.identitySession=null;
  assert.match(panel(),/type="password"/);
  assert.match(src,/if\(state\.me\)/);
  assert.doesNotMatch(src,/state\.me\s*=\s*state\.identitySession/);
});

test('recovery feedback distinguishes safe error categories without rendering raw backend text',()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const begin=src.indexOf('function recoveryFailure('),end=src.indexOf('\nlet recoveryToken=',begin);
 const classify=vm.runInNewContext('('+src.slice(begin,end)+')');
 assert.equal(classify({identityCode:'INVALID_TOKEN',status:400},true),'invalidLink');
 assert.equal(classify({identityCode:'PASSWORD_TOO_SHORT',status:400},true),'passwordPolicy');
 assert.equal(classify({status:429},true),'tooMany');
 assert.equal(classify({status:503},true),'unavailable');
 assert.equal(classify({identityCode:'arbitrary backend detail',status:400},true),'error');
 assert.equal(classify({identityCode:'INVALID_TOKEN',status:400},false),'error');
});

test('identity initialization retries transient failures without caching invalid scope or bypassing gates',async()=>{
 const src=readFileSync(new URL('../auth/identity-enabled.mjs',import.meta.url),'utf8');
 const code=src.slice(src.indexOf('let handlerPromise;'),src.indexOf('export async function currentIdentitySession('));
 let opened=0,closed=0,ready=true,mode='failure';
 const row={db:'flex_qa',role:'flex_auth_runtime',schema:'flex_auth',commercial_access:false};
 const context={identityReadiness:()=>({ready}),process:{env:{}},pg:{Pool:class{
  constructor(){opened++;}
  async query(){if(mode==='failure')throw Error('temporary');return {rows:[mode==='wrong-scope'?{...row,commercial_access:true}:row]};}
  async end(){closed++;}
 }},createFlexAuthConfig:()=>({handler:()=>{}}),toNodeHandler:x=>x,secureIdentityResponse:x=>x};
 const get=vm.runInNewContext(code+';getHandler',context);
 await assert.rejects(get(),/temporary/);assert.equal(opened,1);assert.equal(closed,1);
 mode='wrong-scope';await assert.rejects(get(),/FLEX_AUTH_DATABASE_SCOPE_INVALID/);assert.equal(opened,2);assert.equal(closed,2);
 mode='ok';const [a,b]=await Promise.all([get(),get()]);assert.equal(a,b);assert.equal(opened,3);assert.equal(closed,2);
 ready=false;await assert.rejects(get(),/FLEX_IDENTITY_NOT_READY/);assert.equal(opened,3);
});
