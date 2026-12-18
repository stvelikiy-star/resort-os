import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

test('isolated Vercel QA uses Node HTTP entrypoint and fails closed without backend',()=>{
  const config=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8'));
  assert.equal(config.functions['server.js'].includeFiles,'{public,auth}/**');
  assert.ok(!config.rewrites,'No unexpected rewrites to external systems');
  const h=config.headers[0].headers;
  assert.ok(h.some(x=>x.key==='Cache-Control'&&x.value.includes('no-store')));
  assert.ok(h.some(x=>x.key==='Content-Security-Policy'&&x.value.includes("connect-src 'self'")));
  const server=readFileSync(new URL('../server.js',import.meta.url),'utf8');
  assert.ok(server.includes('createServer(handler)'));
  assert.ok(server.includes("from './server.mjs'"));
  assert.ok(!server.includes('.listen('), 'Vercel must own the listener');
  assert.ok(!server.includes('/v1/payments'));
});

test('importing QA handler for Vercel does not start an accidental TCP listener',()=>{
  const dir=new URL('..',import.meta.url).pathname;
  const cmd=spawnSync(process.execPath,['--input-type=module','-e',
   "import('./server.mjs').then(()=>process.stdout.write('OK'))"],{
    cwd:dir,timeout:5000,encoding:'utf8',
    env:{...process.env,NODE_ENV:'production',PORT:'0',FLEX_ENVIRONMENT:'qa'}
  });
  assert.equal(cmd.error?.code,undefined,'Import must exit without live TCP server');
  assert.equal(cmd.status,0,cmd.stderr);
  assert.equal(cmd.stdout,'OK');
});

test('Vercel production entrypoint exports a server but never binds to TCP',()=>{
  const dir=new URL('..',import.meta.url).pathname;
  const cmd=spawnSync(process.execPath,['--input-type=module','-e',
   "import('./server.js').then(({default:server})=> { if(server.listening)process.exit(2); process.stdout.write('UNBOUND') })"],{
    cwd:dir,timeout:5000,encoding:'utf8',
    env:{...process.env,NODE_ENV:'production',PORT:'0',FLEX_ENVIRONMENT:'qa'}
  });
  assert.equal(cmd.error?.code,undefined,'Vercel import must not keep the Node event loop alive');
  assert.equal(cmd.status,0,cmd.stderr);
  assert.equal(cmd.stdout,'UNBOUND');
});

test('QA flag matrix rejects conflicting production configuration and missing backend',async()=>{
  const {generateKeyPairSync}=await import('node:crypto');
  const {privateKey}=generateKeyPairSync('ed25519');
  const fake={
    FLEX_PUBLIC_ORIGIN:'https://flex-ci.example.invalid',
    FLEX_API_ORIGIN:'https://api-ci.example.invalid',
    FLEX_ONBOARDING_API_ORIGIN:'https://api-ci.example.invalid',
    FLEX_CATALOG_ADMIN_API_ORIGIN:'https://api-ci.example.invalid',
    FLEX_SESSION_KEY:Buffer.alloc(32,1).toString('base64'),
    FLEX_AUTH_ENABLED:'true',FLEX_AUTH_SCHEMA_READY:'true',
    BETTER_AUTH_URL:'https://flex-ci.example.invalid',BETTER_AUTH_SECRET:'K'.repeat(44),
    FLEX_AUTH_DATABASE_URL:'postgresql://flex_auth_runtime:fixture@ci.neon.tech/flex_qa?sslmode=require',
    FLEX_MFA_BRIDGE_ENABLED:'true',FLEX_MFA_PRIVATE_KEY:privateKey.export({format:'pem',type:'pkcs8'}),
    FLEX_MFA_KEY_ID:'ci-key',FLEX_API_AUDIENCE:'flex-ci',
    FLEX_OIDC_ISSUER:'https://issuer-ci.example.invalid',FLEX_OIDC_CLIENT_ID:'ci-console'
  };
  const keys=[...Object.keys(fake),'FLEX_ENVIRONMENT','VERCEL_ENV','FLEX_QA_PASSWORD_LOGIN','FLEX_ENABLE_QA_ONBOARDING','FLEX_ENABLE_QA_LINKING','FLEX_ENABLE_QA_CATALOG_DRAFTS','FLEX_SETTLEMENT_MODE'];
  const saved=Object.fromEntries(keys.map(k=>[k,process.env[k]]));
  const {identityReadiness}=await import('../auth/identity-gate.mjs');
  const {createMfaSigner}=await import('../auth/mfa-bridge.mjs');
  const readStatus=async(handler,path='/api/status')=>{
    let status,body;
    await handler({url:path,method:'GET',headers:{}},{writeHead(s){status=s},end(v){body=JSON.parse(v)}});
    return {status,body};
  };
  let n=0;
  try{
    Object.assign(process.env,fake);
    for(const flex of ['qa','production',''])for(const vercel of ['preview','production',''])
    for(const password of ['false','true'])for(const onboard of ['false','true'])
    for(const link of ['false','true'])for(const catalog of ['false','true'])
    for(const settlement of ['', 'CI_DISPOSABLE_ONLY']){
      Object.assign(process.env,{FLEX_ENVIRONMENT:flex,VERCEL_ENV:vercel,FLEX_QA_PASSWORD_LOGIN:password,
        FLEX_ENABLE_QA_ONBOARDING:onboard,FLEX_ENABLE_QA_LINKING:link,FLEX_ENABLE_QA_CATALOG_DRAFTS:catalog,FLEX_SETTLEMENT_MODE:settlement});
      const expected=flex==='qa'&&vercel!=='production',production=flex==='production'||vercel==='production';
      const {handler}=await import('../server.mjs?flag-matrix='+n++);
      const {status,body:s}=await readStatus(handler);
      const context=JSON.stringify({flex,vercel,password,onboard,link,catalog,settlement});
      assert.equal(status,200,context);
      assert.equal(s.qa_onboarding_enabled,expected&&onboard==='true',context);
      assert.equal(s.qa_linking_enabled,expected&&onboard==='true'&&link==='true',context);
      assert.equal(s.qa_catalog_admin_enabled,expected&&catalog==='true',context);
      assert.equal(s.qa_catalog_read_only_enabled,expected,context);
      assert.equal(s.password_login,expected&&vercel==='preview'&&password==='true',context);
      assert.equal(s.identity_ready,expected,context);
      assert.equal(identityReadiness(process.env).ready,expected,context);
      assert.equal(Boolean(createMfaSigner(process.env)),expected,context);
      assert.equal(s.payments_enabled,false,context);assert.equal(s.payouts_enabled,false,context);
      if(production){assert.equal(s.configured,false,context);assert.equal((await readStatus(handler,'/api/data/v1/hotels')).status,503,context);}
    }
    Object.assign(process.env,{FLEX_ENVIRONMENT:'qa',VERCEL_ENV:'preview',FLEX_API_ORIGIN:'',
      FLEX_ONBOARDING_API_ORIGIN:'',FLEX_CATALOG_ADMIN_API_ORIGIN:'',FLEX_SESSION_KEY:''});
    const {handler}=await import('../server.mjs?flag-matrix-incomplete');
    const {body:s}=await readStatus(handler);
    assert.equal(s.configured,false);assert.equal(s.qa_onboarding_enabled,false);
    assert.equal(s.qa_catalog_admin_enabled,false);assert.equal(s.password_login,false);
    assert.equal((await readStatus(handler,'/api/data/v1/hotels')).status,503);
    console.log('PASS '+n+' Console flag combinations and incomplete backend refusal');
  }finally{
    for(const k of keys)if(saved[k]===undefined)delete process.env[k];else process.env[k]=saved[k];
  }
});
