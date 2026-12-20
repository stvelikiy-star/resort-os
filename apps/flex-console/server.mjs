import { createServer } from 'node:http';
import { handleFlexIdentity, identityReadiness, consoleSecurityHeaders } from './auth/identity-gate.mjs';
import {createMfaSigner} from './auth/mfa-bridge.mjs';
import { readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes, createHash, createCipheriv, createDecipheriv, createPublicKey, verify, timingSafeEqual } from 'node:crypto';

const root = dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 3407);
const host = process.env.HOST || '127.0.0.1';
const publicOrigin = (process.env.FLEX_PUBLIC_ORIGIN || '').replace(/\/$/, '');
const issuer = (process.env.FLEX_OIDC_ISSUER || '').replace(/\/$/, '');
const clientId = process.env.FLEX_OIDC_CLIENT_ID || '';
const apiAudience = process.env.FLEX_API_AUDIENCE || '';
const apiOrigin = (process.env.FLEX_API_ORIGIN || '').replace(/\/$/, '');
const partnerApiOrigin = (process.env.FLEX_PARTNER_API_ORIGIN || apiOrigin).replace(/\/$/, '');
const rawSecret = process.env.FLEX_SESSION_KEY || '';
const productionEnvironment = process.env.FLEX_ENVIRONMENT === 'production' || process.env.VERCEL_ENV === 'production';
const qaEnvironment = process.env.FLEX_ENVIRONMENT === 'qa' && !productionEnvironment;
const onboardingApiOrigin = (process.env.FLEX_ONBOARDING_API_ORIGIN || '').replace(/\/$/, '');
const qaOnboarding = qaEnvironment && process.env.FLEX_ENABLE_QA_ONBOARDING === 'true' && Boolean(onboardingApiOrigin);
const qaLinking = qaOnboarding && process.env.FLEX_ENABLE_QA_LINKING === 'true';
const catalogAdminApiOrigin = (process.env.FLEX_CATALOG_ADMIN_API_ORIGIN || '').replace(/\/$/, '');
const qaCatalogAdmin = qaEnvironment && process.env.FLEX_ENABLE_QA_CATALOG_DRAFTS === 'true' && Boolean(catalogAdminApiOrigin);

const secret = rawSecret ? Buffer.from(rawSecret, 'base64') : null;
const oidcConfigured = !productionEnvironment && Boolean(publicOrigin && issuer && clientId && apiAudience && apiOrigin && partnerApiOrigin && secret?.length === 32);
const mfaSigner=createMfaSigner(process.env);
const bridgeConfigured=Boolean(mfaSigner && identityReadiness(process.env).ready &&
  publicOrigin===new URL(process.env.BETTER_AUTH_URL).origin && apiOrigin && secret?.length===32);
const configured=!productionEnvironment && (oidcConfigured || bridgeConfigured);
const localOrigin = publicOrigin === 'http://127.0.0.1:' + port || publicOrigin === 'http://localhost:' + port;
if (configured && (!publicOrigin.startsWith('https://') && !localOrigin)) throw new Error('FLEX_PUBLIC_ORIGIN must use HTTPS outside localhost');
if (configured && (![...(oidcConfigured?[issuer]:[]), apiOrigin, partnerApiOrigin].every(v => v.startsWith('https://') || (localOrigin && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(v))))) {
  throw new Error('OIDC and FLEX backend endpoints require HTTPS outside localhost');
}
if (qaOnboarding && !(onboardingApiOrigin.startsWith('https://') || (localOrigin && /^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/.test(onboardingApiOrigin)))) {
  throw new Error('FLEX QA onboarding origin must use HTTPS');
}
if (qaCatalogAdmin && !(catalogAdminApiOrigin.startsWith('https://') ||
   (localOrigin && /^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/.test(catalogAdminApiOrigin))))
  throw new Error('FLEX QA catalog admin requires a trusted HTTPS origin');
const secureCookie = publicOrigin.startsWith('https://');
const cookies = { login: 'flex_login', session: 'flex_session' };
const noStore = consoleSecurityHeaders(publicOrigin);

function json(res, status, body, headers={}) { res.writeHead(status, { ...noStore, 'Content-Type':'application/json; charset=utf-8', ...headers }); res.end(JSON.stringify(body)); }
function redirect(res, location, headers={}) { res.writeHead(302, { ...noStore, Location:location, ...headers }); res.end(); }
function cookie(name, value, maxAge=900, path='/') { return name + '=' + encodeURIComponent(value) + '; HttpOnly; SameSite=Lax; Path=' + path + '; Max-Age=' + maxAge + (secureCookie?'; Secure':''); }
function cookiesFrom(req) {
  const result=Object.create(null);
  for(const part of (req.headers.cookie || '').split(';')){
    const p=part.trim(), i=p.indexOf('=');
    if(i<=0)continue;
    const name=p.slice(0,i);
    try { result[name]=decodeURIComponent(p.slice(i+1)); } catch { /* Ignore malformed cookie values. */ }
  }
  return result;
}
function seal(obj) {
  const iv=randomBytes(12), cipher=createCipheriv('aes-256-gcm',secret,iv);
  const input=Buffer.from(JSON.stringify(obj));
  const enc=Buffer.concat([cipher.update(input),cipher.final()]);
  return Buffer.concat([iv,cipher.getAuthTag(),enc]).toString('base64url');
}
function unseal(value) {
  try {
    if (!configured || !value) return null;
    const raw=Buffer.from(value,'base64url'); if(raw.length < 29) return null;
    const decipher=createDecipheriv('aes-256-gcm',secret,raw.subarray(0,12));
    decipher.setAuthTag(raw.subarray(12,28));
    const o=JSON.parse(Buffer.concat([decipher.update(raw.subarray(28)),decipher.final()]).toString());
    return Number.isFinite(o.exp) && o.exp > Date.now() ? o : null;
  } catch { return null; }
}
async function commercialSession(req,res) {
  const session = unseal(cookiesFrom(req)[cookies.session]);
  if (!session?.identityBinding) return session;
  if (!bridgeConfigured) return null;
  const {currentIdentitySession, passwordMode} = await import('./auth/identity-enabled.mjs');
  if (session.method === 'password' && !passwordMode()) return null;
  const identity = await currentIdentitySession(req.headers.cookie);
  if (!identity?.user?.emailVerified || identity.user.id !== session.subject ||
      !identity.session?.token || !fixedEqual(sha256(identity.session.token), session.identityBinding)) return null;
  // Renew only a still-valid, verified, exactly bound QA session.
  // The commercial cookie must never extend beyond the identity expiry.
  const identityExpiry = new Date(identity.session.expiresAt).getTime();
  const now = Date.now();
  if (!Number.isFinite(identityExpiry) || identityExpiry <= now) return null;
  const expiry = Math.min(identityExpiry, now + 3600000);
  if (qaEnvironment && res && expiry > session.exp + 60000) {
    const lifetime = Math.floor((expiry - now) / 1000);
    res.setHeader('Set-Cookie', cookie(cookies.session, seal({...session, exp:expiry}), lifetime));
  }
  return {...mfaSigner(session.subject, session.method), csrf:session.csrf};
}
function fixedEqual(a,b) { const x=Buffer.from(String(a)), y=Buffer.from(String(b)); return x.length===y.length && timingSafeEqual(x,y); }
function b64u(b) { return Buffer.from(b).toString('base64url'); }
function sha256(text) { return b64u(createHash('sha256').update(text).digest()); }
async function discover() {
  const url=issuer + '/.well-known/openid-configuration';
  const res=await fetch(url,{signal:AbortSignal.timeout(8000)});
  if(!res.ok) throw new Error('OIDC discovery failed');
  const doc=await res.json();
  if(doc.issuer!==issuer) throw new Error('OIDC issuer mismatch');
  for(const key of ['authorization_endpoint','token_endpoint','jwks_uri']) {
    const u=new URL(doc[key]); if(u.protocol!=='https:' && !localOrigin) throw new Error('Insecure OIDC endpoint');
  }
  return doc;
}
async function verifyJwt(token, doc, audience, nonce) {
  if(typeof token!=='string'||token.split('.').length!==3) throw new Error('Expected signed JWT');
  const [h,p,s] = token.split('.');
  const header=JSON.parse(Buffer.from(h,'base64url').toString());
  const claims=JSON.parse(Buffer.from(p,'base64url').toString());
  if(!['RS256','EdDSA'].includes(header.alg) || !header.kid) throw new Error('Unsupported JWT signature');
  const aud=Array.isArray(claims.aud)?claims.aud:[claims.aud];
  const now=Math.floor(Date.now()/1000);
  if(claims.iss!==issuer||!aud.includes(audience)||!(claims.exp>now)|| (claims.nbf && claims.nbf>now+30)) throw new Error('Invalid issuer/audience/lifetime');
  if(nonce && !fixedEqual(claims.nonce,nonce)) throw new Error('OIDC nonce mismatch');
  const keysResponse=await fetch(doc.jwks_uri,{signal:AbortSignal.timeout(8000)});
  if(!keysResponse.ok) throw new Error('JWKS not available');
  const keys=(await keysResponse.json()).keys || [];
  const jwk=keys.find(k=>k.kid===header.kid && (!k.alg||k.alg===header.alg));
  if(!jwk) throw new Error('Unknown JWT signing key');
  const key=createPublicKey({key:jwk,format:'jwk'});
  const ok=verify(header.alg==='EdDSA'?null:'RSA-SHA256',Buffer.from(h+'.'+p),key,Buffer.from(s,'base64url'));
  if(!ok) throw new Error('JWT signature invalid');
  return claims;
}
async function authLogin(res) {
  if(!oidcConfigured) return json(res,503,{error:'QA_IDENTITY_NOT_CONFIGURED'});
  const doc=await discover();
  const state=b64u(randomBytes(32)),nonce=b64u(randomBytes(32)),verifier=b64u(randomBytes(32));
  const query=new URLSearchParams({ response_type:'code',client_id:clientId, redirect_uri:publicOrigin+'/api/auth/callback',scope:'openid profile',state,nonce,code_challenge:sha256(verifier),code_challenge_method:'S256' });
  redirect(res,doc.authorization_endpoint+'?'+query,{ 'Set-Cookie':cookie(cookies.login,seal({state,nonce,verifier,exp:Date.now()+600000}),600,'/api/auth') });
}
async function authCallback(req,res,url) {
  if(!oidcConfigured)return json(res,503,{error:'QA_IDENTITY_NOT_CONFIGURED'});
  const payload=unseal(cookiesFrom(req)[cookies.login]);
  if(!payload || !fixedEqual(payload.state,url.searchParams.get('state') || '')) return json(res,401,{error:'OIDC_STATE_INVALID'});
  if(!url.searchParams.get('code')||url.searchParams.get('error')) return json(res,401,{error:'OIDC_AUTH_DENIED'});
  const doc=await discover();
  const params=new URLSearchParams({ grant_type:'authorization_code',code:url.searchParams.get('code'),redirect_uri:publicOrigin+'/api/auth/callback',client_id:clientId,code_verifier:payload.verifier });
  if(process.env.FLEX_OIDC_CLIENT_SECRET) params.set('client_secret',process.env.FLEX_OIDC_CLIENT_SECRET);
  const reply=await fetch(doc.token_endpoint,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:params,signal:AbortSignal.timeout(8000)});
  if(!reply.ok) return json(res,401,{error:'OIDC_TOKEN_EXCHANGE_FAILED'});
  const data=await reply.json();
  if(!data.id_token || !data.access_token) return json(res,401,{error:'OIDC_TOKENS_MISSING'});
  const identity=await verifyJwt(data.id_token,doc,clientId,payload.nonce);
  const claims=await verifyJwt(data.access_token,doc,apiAudience);
  if(!identity.sub||!claims.sub||!fixedEqual(identity.sub,claims.sub))
    return json(res,401,{error:'OIDC_IDENTITY_ACCESS_TOKEN_SUBJECT_MISMATCH'});
  const expiresMs=Math.min(Number(data.expires_in||900)*1000,(claims.exp*1000)-Date.now(),900000);
  if(expiresMs<10000) return json(res,401,{error:'OIDC_TOKEN_EXPIRED'});
  const session=seal({ token:data.access_token, csrf:b64u(randomBytes(32)), exp:Date.now()+expiresMs });
  redirect(res,'/',{ 'Set-Cookie':[cookie(cookies.login,'',0,'/api/auth'),cookie(cookies.session,session,Math.floor(expiresMs/1000))] });
}
const hotelPattern=/^\/v1\/hotels\/[0-9a-fA-F-]{36}\/(subscription|invoices)$/;
function validateHotelRegistration(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  if(Object.keys(body).some(k=>!['display_name','currency'].includes(k)))return null;
  const displayName=typeof body.display_name==='string'?body.display_name.trim():'';
  if(displayName.length<2 || displayName.length>180 || /[\u0000-\u001F\u007F]/.test(displayName) || body.currency!=='KGS')return null;
  return {display_name:displayName,currency:'KGS'};
}
function isSameOrigin(req) {
  const origin=req.headers.origin;
  const site=req.headers['sec-fetch-site'];
  return Boolean(origin && origin===publicOrigin && (!site || site==='same-origin'));
}
async function registration(req,res) {
  if(!configured || !qaOnboarding)return json(res,503,{error:'QA_ONBOARDING_NOT_ENABLED'});
  if(!isSameOrigin(req))return json(res,403,{error:'ORIGIN_NOT_ALLOWED'});
  if(!String(req.headers['content-type']||'').startsWith('application/json'))return json(res,415,{error:'JSON_REQUIRED'});
  const session=await commercialSession(req,res);
  if(!session)return json(res,401,{error:'LOGIN_REQUIRED'});
  if(!session.csrf || !fixedEqual(session.csrf,req.headers['x-flex-csrf']||''))return json(res,403,{error:'CSRF_INVALID'});
  const idem=req.headers['idempotency-key'];
  if(typeof idem!=='string'||idem.length<12||idem.length>128||!/^[A-Za-z0-9._:-]+$/.test(idem))return json(res,422,{error:'IDEMPOTENCY_KEY_REQUIRED'});
  let raw='';
  for await(const part of req){
    raw+=part.toString();
    if(Buffer.byteLength(raw,'utf8')>2048)return json(res,413,{error:'BODY_TOO_LARGE'});
  }
  let parsed;
  try{parsed=JSON.parse(raw)}catch{return json(res,400,{error:'INVALID_JSON'});}
  const payload=validateHotelRegistration(parsed);
  if(!payload)return json(res,422,{error:'HOTEL_NAME_OR_CURRENCY_INVALID'});
  const upstream=await fetch(onboardingApiOrigin+'/v1/onboarding/hotels',{
    method:'POST',
    headers:{Authorization:'Bearer '+session.token,'Idempotency-Key':idem,'Content-Type':'application/json','Accept':'application/json'},
    body:JSON.stringify(payload),redirect:'manual',signal:AbortSignal.timeout(10000)
  });
  if(upstream.status>=300&&upstream.status<400)return json(res,502,{error:'UNEXPECTED_UPSTREAM_REDIRECT'});
  if(!(upstream.headers.get('content-type')||'').includes('application/json'))return json(res,502,{error:'UPSTREAM_NON_JSON'});
  const rawResponse=await upstream.text();
  if(rawResponse.length>10000)return json(res,502,{error:'UPSTREAM_TOO_LARGE'});
  if(!upstream.ok)return json(res,upstream.status,{error:'QA_HOTEL_REGISTRATION_FAILED',detail:upstream.status===409?'IDEMPOTENCY_CONFLICT':upstream.status===403?'ROLE_OR_MFA_REQUIRED':'BACKEND_REJECTED'});
  let result;
  try{result=JSON.parse(rawResponse)}catch{return json(res,502,{error:'UPSTREAM_INVALID_JSON'});}
  if(result.billable!==false ||result.status!=='PENDING'||!result.hotel_id)return json(res,502,{error:'UNEXPECTED_REGISTRATION_RESULT'});
  return json(res,upstream.status,{hotel_id:result.hotel_id,status:'PENDING',billable:false,idempotent_replay:Boolean(result.idempotent_replay)});
}

/**
 * Trusted-PMS link workflow: two tightly scoped actions only.
 * The signature is minted by a separately registered trusted MARINA SMART signer.
 * Never generate a signature in the browser/BFF or accept an untrusted deployment key.
 * This does not change subscriptions, payments or any PMS data.
 */
const flexUuidRe=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const linkHotelRoute=/^\/api\/actions\/hotels\/([0-9a-fA-F-]{36})\/challenge$/;
const linkConfirmRoute=/^\/api\/actions\/challenges\/([0-9a-fA-F-]{36})\/confirm$/;

const hotelNameRoute=/^\/api\/actions\/hotels\/([0-9a-fA-F-]{36})\/name$/;
async function hotelNameAction(req,res,url) {
  if(!configured||!qaOnboarding)return json(res,503,{error:'QA_ONBOARDING_NOT_ENABLED'});
  if(!isSameOrigin(req))return json(res,403,{error:'ORIGIN_NOT_ALLOWED'});
  if(!/^application\/json(?:\s*;|$)/i.test(String(req.headers['content-type']||'')))return json(res,415,{error:'JSON_REQUIRED'});
  const session=await commercialSession(req,res);
  if(!session)return json(res,401,{error:'LOGIN_REQUIRED'});
  if(!session.csrf||!fixedEqual(session.csrf,req.headers['x-flex-csrf']||''))return json(res,403,{error:'CSRF_INVALID'});
  const id=url.pathname.match(hotelNameRoute)?.[1];
  if(!id||!flexUuidRe.test(id))return json(res,404,{error:'ACTION_NOT_ALLOWED'});
  let raw='';for await(const part of req){raw+=part.toString();if(Buffer.byteLength(raw,'utf8')>4096)return json(res,413,{error:'BODY_TOO_LARGE'});}
  let body;try{body=JSON.parse(raw)}catch{return json(res,400,{error:'INVALID_JSON'});}
  if(!body||Object.keys(body).length!==2||typeof body.display_name!=='string'||typeof body.expected_name!=='string'||
     body.display_name.trim().length<2||body.display_name.length>180||body.expected_name.length<1||body.expected_name.length>180||
     /[\u0000-\u001f\u007f]/.test(body.display_name))return json(res,422,{error:'INVALID_HOTEL_NAME'});
  const upstream=await fetch(onboardingApiOrigin+'/v1/onboarding/hotels/'+id+'/name',{
    method:'POST',headers:{Authorization:'Bearer '+session.token,'Content-Type':'application/json','Accept':'application/json'},
    body:JSON.stringify({display_name:body.display_name.trim(),expected_name:body.expected_name}),redirect:'manual',signal:AbortSignal.timeout(10000)});
  if(!upstream.ok)return json(res,upstream.status>=300&&upstream.status<400?502:upstream.status,{error:upstream.status===409?'HOTEL_NAME_CHANGED':'HOTEL_UPDATE_FAILED'});
  const result=await upstream.json();
  if(result.hotel_id!==id.toLowerCase()||typeof result.name!=='string'||!['PENDING','ACTIVE'].includes(result.status))return json(res,502,{error:'UNEXPECTED_HOTEL_RESULT'});
  return json(res,200,{hotel_id:result.hotel_id,name:result.name,status:result.status});
}

function validateLinkPayload(kind,payload) {
  if(!payload||typeof payload!=='object'||Array.isArray(payload))return null;
  if(kind==='challenge') {
    if(Object.keys(payload).some(k=>!['deployment_id','property_external_id'].includes(k)))return null;
    const deployment=payload.deployment_id,property=payload.property_external_id;
    if(typeof deployment!=='string'||!(/^[A-Za-z0-9][A-Za-z0-9_.-]{3,99}$/.test(deployment)))return null;
    if(typeof property!=='string'||!property.trim()||property.length>180||/[\u0000-\u001F\u007F]/.test(property))return null;
    return {deployment_id:deployment,property_external_id:property.trim()};
  }
  if(kind==='confirm') {
    if(Object.keys(payload).length!==1||!Object.hasOwn(payload,'signature_b64'))return null;
    const signature=payload.signature_b64;
    if(typeof signature!=='string'||signature.length<64||signature.length>256||!/^[A-Za-z0-9_\-+/=]+$/.test(signature))return null;
    return {signature_b64:signature};
  }
  return null;
}
async function trustedLinkAction(req,res,url) {
  if(!configured||!qaLinking)return json(res,503,{error:'QA_TRUSTED_LINK_NOT_ENABLED'});
  if(!isSameOrigin(req))return json(res,403,{error:'ORIGIN_NOT_ALLOWED'});
  if(!/^application\/json(?:\s*;|$)/i.test(String(req.headers['content-type']||'')))
    return json(res,415,{error:'JSON_REQUIRED'});
  const session=await commercialSession(req,res);
  if(!session)return json(res,401,{error:'LOGIN_REQUIRED'});
  if(!session.csrf||!fixedEqual(session.csrf,req.headers['x-flex-csrf']||''))return json(res,403,{error:'CSRF_INVALID'});
  const hotelMatch=url.pathname.match(linkHotelRoute);
  const confirmMatch=url.pathname.match(linkConfirmRoute);
  const kind=hotelMatch?'challenge':confirmMatch?'confirm':null;
  const id=hotelMatch?.[1]||confirmMatch?.[1];
  if(!kind||!flexUuidRe.test(id))return json(res,404,{error:'ACTION_NOT_ALLOWED'});
  let raw='';
  for await(const part of req) {
    raw+=part.toString();
    if(Buffer.byteLength(raw,'utf8')>4096)return json(res,413,{error:'BODY_TOO_LARGE'});
  }
  let parsed;try{parsed=JSON.parse(raw)}catch{return json(res,400,{error:'INVALID_JSON'});}
  const payload=validateLinkPayload(kind,parsed);
  if(!payload)return json(res,422,{error:'INVALID_TRUSTED_LINK_REQUEST'});
  const endpoint=kind==='challenge'?'/v1/onboarding/hotels/'+id+'/challenge':'/v1/onboarding/challenges/'+id+'/confirm';
  const upstream=await fetch(onboardingApiOrigin+endpoint,{
    method:'POST',headers:{Authorization:'Bearer '+session.token,'Content-Type':'application/json','Accept':'application/json'},
    body:JSON.stringify(payload),redirect:'manual',signal:AbortSignal.timeout(10000),
  });
  if(upstream.status>=300&&upstream.status<400)return json(res,502,{error:'UNEXPECTED_UPSTREAM_REDIRECT'});
  if(!(upstream.headers.get('content-type')||'').includes('application/json'))return json(res,502,{error:'UPSTREAM_NON_JSON'});
  const body=await upstream.text();
  if(body.length>12000)return json(res,502,{error:'UPSTREAM_TOO_LARGE'});
  if(!upstream.ok)return json(res,upstream.status,{
    error:'TRUSTED_LINK_REJECTED',code:upstream.status===403?'ROLE_MFA_OR_SIGNATURE_INVALID':
      upstream.status===404?'PENDING_HOTEL_OR_DEPLOYMENT_NOT_FOUND':
      upstream.status===409?'LINK_ALREADY_USED_OR_CONFLICT':
      upstream.status===410?'LINK_CHALLENGE_EXPIRED':'REJECTED_BY_BACKEND',
  });
  let reply;try{reply=JSON.parse(body)}catch{return json(res,502,{error:'UPSTREAM_INVALID_JSON'});}
  if(kind==='challenge'){
    if(reply.status!=='AWAITING_TRUSTED_PMS_SIGNATURE'||!flexUuidRe.test(reply.challenge_id)||
       typeof reply.signed_message!=='string'||reply.signed_message.length>2000||
       !/^\d{4}-\d{2}-\d{2}T/.test(reply.expires_at||'')){
      return json(res,502,{error:'UNEXPECTED_CHALLENGE_RESULT'});
    }
    return json(res,201,{challenge_id:reply.challenge_id,signed_message:reply.signed_message,expires_at:reply.expires_at,
      status:'AWAITING_TRUSTED_PMS_SIGNATURE'});
  }
  if(reply.link_status!=='VERIFIED'||reply.subscription_activated!==false||
     !flexUuidRe.test(reply.hotel_id)||!reply.deployment_id||!reply.property_external_id){
    return json(res,502,{error:'UNEXPECTED_LINK_CONFIRMATION'});
  }
  return json(res,200,{hotel_id:reply.hotel_id,deployment_id:reply.deployment_id,
    property_external_id:reply.property_external_id,link_status:'VERIFIED',subscription_activated:false});
}


/* Every commercial administration action is append-only and QA-scoped.
 * No generic reverse proxy, paid state, live subscription or entitlement writes.
 */
const catalogSkuAction=/^\/api\/actions\/catalog\/skus$/;
const catalogPriceAction=/^\/api\/actions\/catalog\/skus\/([A-Z][A-Z0-9_]{1,79})\/prices$/;
const configurationDraftAction=/^\/api\/actions\/subscription-drafts$/;
const tariffPackageAction=/^\/api\/actions\/tariff-packages$/;
// A browser encodes ':' and '@' in opaque identity subjects. Accept only
// their encoded forms in addition to the original subject alphabet.
const ownerHotelGrantsAction=/^\/api\/actions\/access-roster\/owners\/((?:[A-Za-z0-9_.:@-]|%3[Aa]|%40){2,180})\/hotel-grants$/;
const customerActions=new Map([['/api/actions/qa-platform-expenses','qa-platform-expenses'],['/api/actions/investor-financial-events','investor-financial-events'],['/api/actions/partner-financial-events','partner-financial-events'],['/api/actions/partner-contract-events','partner-contract-events'],['/api/actions/qa-subscription-lifecycle','qa-subscription-lifecycle'],['/api/actions/documented-acceptances','documented-acceptances'],['/api/actions/synthetic-activations','synthetic-activations'],['/api/actions/customer-profile','customer-profile'],['/api/actions/agreement-drafts','agreement-drafts'],['/api/actions/invoice-previews','invoice-previews'],['/api/actions/agreement-internal-approvals','agreement-internal-approvals'],['/api/actions/customer-agreement-acceptances','customer-agreement-acceptances'],['/api/actions/finance-simulation','finance-simulation'],['/api/actions/synthetic-cash-journal','synthetic-cash-journal'],['/api/actions/agent-assignments','agent-assignments'],['/api/actions/agent-employment','agent-employment'],['/api/actions/investor-plans','investor-plans'],['/api/actions/partner-proposals','partner-proposals']]);
const installationTrialPath='/api/actions/installation-trial';
const commercialPolicyPath='/api/actions/commercial-policy';
const tariffTemplatePath='/api/actions/tariff-templates';
const catalogVersionsRead=/^\/v1\/platform\/catalog\/skus\/([A-Z][A-Z0-9_]{1,79})\/versions$/;
const catalogReadOnly=new Set(['/v1/platform/catalog','/v1/platform/subscription-drafts']);
const amountPattern=/^(?:0|[1-9]\d{0,11})(?:\.\d{1,2})?$/;
function validateCatalogAdminAction(kind,body) {
  if(!body || typeof body!=='object'||Array.isArray(body))return null;
  const keys=Object.keys(body);
  const exact=allowed=>keys.length===allowed.length && allowed.every(k=>keys.includes(k));
  if(kind==='owner-grants')return exact(['hotel_ids'])&&Array.isArray(body.hotel_ids)&&body.hotel_ids.length>=1&&body.hotel_ids.length<=50&&new Set(body.hotel_ids).size===body.hotel_ids.length&&body.hotel_ids.every(x=>typeof x==='string'&&flexUuidRe.test(x))?{hotel_ids:body.hotel_ids}:null;
  if(kind==='qa-platform-expenses')return exact(['event_id','kind','amount','description','reverses_event_id'])&&typeof body.event_id==='string'&&flexUuidRe.test(body.event_id)&&['EXPENSE','REVERSAL'].includes(body.kind)&&typeof body.amount==='string'&&amountPattern.test(body.amount)&&Number(body.amount)>0&&typeof body.description==='string'&&body.description.trim().length>=1&&body.description.trim().length<=500&&(body.kind==='EXPENSE'?body.reverses_event_id===null:typeof body.reverses_event_id==='string'&&flexUuidRe.test(body.reverses_event_id)&&body.reverses_event_id!==body.event_id)?{...body,description:body.description.trim()}:null;
  if(kind==='partner-financial-events')return exact(['proposal_id','hotel_id','expected_revision','action','amount','basis','source_revision'])&&[body.proposal_id,body.hotel_id].every(v=>typeof v==='string'&&flexUuidRe.test(v))&&Number.isInteger(body.expected_revision)&&body.expected_revision>=0&&body.expected_revision<=999&&['ACCRUAL','REVERSAL','TEST_PAYOUT'].includes(body.action)&&typeof body.amount==='string'&&amountPattern.test(body.amount)&&Number(body.amount)>0&&typeof body.basis==='string'&&body.basis.trim().length>=1&&body.basis.trim().length<=500&&(body.action==='REVERSAL'?Number.isInteger(body.source_revision)&&body.source_revision>=1&&body.source_revision<=1000:body.source_revision===null)?{...body,basis:body.basis.trim()}:null;
  if(kind==='partner-contract-events')return exact(['proposal_id','hotel_id','expected_revision','action','document_ref','effective_on'])&&[body.proposal_id,body.hotel_id].every(v=>typeof v==='string'&&flexUuidRe.test(v))&&Number.isInteger(body.expected_revision)&&body.expected_revision>=0&&body.expected_revision<=2147483646&&['RECORD_DOCUMENT','END'].includes(body.action)&&typeof body.document_ref==='string'&&body.document_ref.trim().length>=1&&body.document_ref.trim().length<=180&&typeof body.effective_on==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(body.effective_on)?{...body,document_ref:body.document_ref.trim()}:null;
  if(kind==='partner-proposals')return exact(['partner_subject_id','hotel_id','expected_revision','title','terms_text'])&&typeof body.partner_subject_id==='string'&&body.partner_subject_id.length>=2&&body.partner_subject_id.length<=180&&typeof body.hotel_id==='string'&&flexUuidRe.test(body.hotel_id)&&Number.isInteger(body.expected_revision)&&body.expected_revision>=0&&body.expected_revision<=2147483646&&typeof body.title==='string'&&body.title.trim().length>=2&&body.title.length<=120&&typeof body.terms_text==='string'&&body.terms_text.trim().length>=2&&body.terms_text.length<=2000?{...body,title:body.title.trim(),terms_text:body.terms_text.trim()}:null;
  if(kind==='investor-financial-events')return exact(['plan_id','expected_revision','action','amount','month_start','reference'])&&typeof body.plan_id==='string'&&flexUuidRe.test(body.plan_id)&&Number.isInteger(body.expected_revision)&&body.expected_revision>=0&&body.expected_revision<=999&&['TEST_CONTRIBUTION','MONTHLY_REVENUE','TEST_PAYOUT'].includes(body.action)&&typeof body.amount==='string'&&amountPattern.test(body.amount)&&typeof body.reference==='string'&&body.reference.trim().length>=1&&body.reference.trim().length<=500&&(body.action==='TEST_CONTRIBUTION'?body.month_start===null:typeof body.month_start==='string'&&/^\d{4}-\d{2}-01$/.test(body.month_start))?{...body,reference:body.reference.trim()}:null;
  if(kind==='investor-plans')return exact(['investor_id','expected_revision','principal_kg','hotel_ids'])&&typeof body.investor_id==='string'&&flexUuidRe.test(body.investor_id)&&Number.isInteger(body.expected_revision)&&body.expected_revision>=0&&body.expected_revision<=2147483646&&[150000,250000,400000].includes(body.principal_kg)&&Array.isArray(body.hotel_ids)&&body.hotel_ids.length>=1&&body.hotel_ids.length<=50&&new Set(body.hotel_ids).size===body.hotel_ids.length&&body.hotel_ids.every(v=>typeof v==='string'&&flexUuidRe.test(v))?body:null;
  if(kind==='agent-employment')return exact(['agent_id','expected_revision','action'])&&typeof body.agent_id==='string'&&flexUuidRe.test(body.agent_id)&&Number.isInteger(body.expected_revision)&&body.expected_revision>=0&&body.expected_revision<=2147483646&&['START','STOP'].includes(body.action)?body:null;
  if(kind==='agent-assignments')return exact(['hotel_id','agent_id','expected_revision','action'])&&[body.hotel_id,body.agent_id].every(v=>typeof v==='string'&&flexUuidRe.test(v))&&Number.isInteger(body.expected_revision)&&body.expected_revision>=0&&body.expected_revision<=2147483646&&['ASSIGN','RELEASE'].includes(body.action)?body:null;
  if(kind==='synthetic-cash-journal'){
    const e=body.event,key=/^[a-zA-Z0-9_-]{1,64}$/;
    return exact(['hotel_id','agreement_id','expected_sequence','event'])&&[body.hotel_id,body.agreement_id].every(v=>typeof v==='string'&&flexUuidRe.test(v))&&Number.isInteger(body.expected_sequence)&&body.expected_sequence>=0&&body.expected_sequence<=100&&e&&typeof e==='object'&&!Array.isArray(e)&&Object.keys(e).every(k=>['kind','event_id','amount','payment_id'].includes(k))&&['PAYMENT','REFUND','CREDIT_APPLY'].includes(e.kind)&&typeof e.event_id==='string'&&key.test(e.event_id)&&typeof e.amount==='string'&&amountPattern.test(e.amount)&&(e.kind==='PAYMENT'?e.payment_id==null:typeof e.payment_id==='string'&&key.test(e.payment_id))?body:null;
  }
  if(kind==='qa-subscription-lifecycle')return exact(['hotel_id','agreement_id','expected_revision','action','reason','grace_end_exclusive'])&&[body.hotel_id,body.agreement_id].every(v=>typeof v==='string'&&flexUuidRe.test(v))&&Number.isInteger(body.expected_revision)&&body.expected_revision>=0&&body.expected_revision<=2147483646&&['GRACE','SUSPEND','RESUME','CANCEL'].includes(body.action)&&typeof body.reason==='string'&&body.reason.trim().length>=1&&body.reason.trim().length<=500&&(body.action==='GRACE'?typeof body.grace_end_exclusive==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(body.grace_end_exclusive):body.grace_end_exclusive===null)?{...body,reason:body.reason.trim()}:null;
  if(kind==='finance-simulation'){
    const keyPattern=/^[a-zA-Z0-9_-]{1,64}$/;
    return exact(['hotel_id','agreement_id','events'])&&[body.hotel_id,body.agreement_id].every(v=>typeof v==='string'&&flexUuidRe.test(v))&&Array.isArray(body.events)&&body.events.length<=100&&body.events.every(e=>e&&typeof e==='object'&&!Array.isArray(e)&&Object.keys(e).every(k=>['kind','event_id','amount','payment_id'].includes(k))&&['PAYMENT','REFUND','CREDIT_APPLY'].includes(e.kind)&&typeof e.event_id==='string'&&keyPattern.test(e.event_id)&&typeof e.amount==='string'&&amountPattern.test(e.amount)&&(e.kind==='PAYMENT'?e.payment_id==null:typeof e.payment_id==='string'&&keyPattern.test(e.payment_id)))?body:null;
  }
  if(kind==='customer-profile'){
    const fields={contact_name:180,contact_email:254,contact_phone:40,responsible_name:180};
    return exact(['hotel_id','expected_version',...Object.keys(fields)])&&typeof body.hotel_id==='string'&&flexUuidRe.test(body.hotel_id)&&Number.isInteger(body.expected_version)&&body.expected_version>=0&&body.expected_version<=2147483646&&Object.entries(fields).every(([k,n])=>typeof body[k]==='string'&&body[k].length<=n)?body:null;
  }
  if(kind==='documented-acceptances'||kind==='synthetic-activations'){
    const keys=['hotel_id','agreement_id','terms_digest'];
    if(![body.hotel_id,body.agreement_id].every(x=>typeof x==='string'&&flexUuidRe.test(x))||typeof body.terms_digest!=='string'||!/^[a-f0-9]{64}$/.test(body.terms_digest))return null;
    if(kind==='synthetic-activations')return exact(keys)?body:null;
    if(!exact([...keys,'signed_on','document_ref'])||typeof body.document_ref!=='string'||!body.document_ref.trim()||body.document_ref.trim().length>180||typeof body.signed_on!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(body.signed_on))return null;
    return {...body,document_ref:body.document_ref.trim()};
  }
  if(kind==='agreement-internal-approvals'||kind==='customer-agreement-acceptances'){
    return exact(['hotel_id','agreement_id','terms_digest','acknowledged'])&&[body.hotel_id,body.agreement_id].every(x=>typeof x==='string'&&flexUuidRe.test(x))&&typeof body.terms_digest==='string'&&/^[a-f0-9]{64}$/.test(body.terms_digest)&&body.acknowledged===true?body:null;
  }
  if(kind==='agreement-drafts'||kind==='invoice-previews'){
    const key=kind==='agreement-drafts'?'offer_id':'agreement_id';
    return exact(['hotel_id',key])&&[body.hotel_id,body[key]].every(x=>typeof x==='string'&&flexUuidRe.test(x))?body:null;
  }
  if(kind==='installation')return exact(['hotel_id'])&&typeof body.hotel_id==='string'&&flexUuidRe.test(body.hotel_id)?{hotel_id:body.hotel_id}:null;
  if(kind==='commercial') {
    if(!exact(['expected_version','price_kind','code','monthly_price'])||!Number.isInteger(body.expected_version)||body.expected_version<1||body.expected_version>2147483646||!['PACKAGE','MODULE'].includes(body.price_kind)||typeof body.code!=='string'||!/^[A-Z][A-Z0-9_]{1,79}$/.test(body.code)||typeof body.monthly_price!=='string'||!amountPattern.test(body.monthly_price)||Number(body.monthly_price)<=0)return null;
    return body;
  }
  if(kind==='sku') {
    if(!exact(['sku','title','capability_key']))return null;
    if(typeof body.sku!=='string'||!(/^[A-Z][A-Z0-9_]{1,79}$/.test(body.sku)))return null;
    if(typeof body.title!=='string'||body.title.trim().length<2||body.title.trim().length>160)return null;
    if(typeof body.capability_key!=='string'||!(/^[a-z][a-z0-9_.:-]{2,119}$/.test(body.capability_key)))return null;
    return {sku:body.sku,title:body.title.trim(),capability_key:body.capability_key};
  }
  if(kind==='price') {
    if(!exact(['monthly_price','currency','valid_from']))return null;
    if(typeof body.monthly_price!=='string'||!amountPattern.test(body.monthly_price)||body.currency!=='KGS')return null;
    if(typeof body.valid_from!=='string'||!(/(?:Z|[+-]\d{2}:\d{2})$/.test(body.valid_from)))return null;
    const when=Date.parse(body.valid_from),now=Date.now();
    if(!Number.isFinite(when)||when<=now+86400000||when>now+366*86400000)return null;
    return {monthly_price:body.monthly_price,currency:'KGS',valid_from:new Date(when).toISOString()};
  }
  if(kind==='template') {
    return exact(['package_id']) && typeof body.package_id==='string' && flexUuidRe.test(body.package_id)
      ? {package_id:body.package_id} : null;
  }
  if(kind==='package') {
    const source='source_template_id' in body;
    const commercial='commercial_policy_version' in body;
    const termFields=['term_months','include_implementation','standard_term_discount'].filter(k=>k in body);
    if('launch_offer' in body && (typeof body.launch_offer!=='boolean'||!commercial))return null;
    if(termFields.length&&(!commercial||termFields.length!==3||![1,3,6,12].includes(body.term_months)||typeof body.include_implementation!=='boolean'||typeof body.standard_term_discount!=='boolean'))return null;
    if(commercial&&(!Number.isInteger(body.commercial_policy_version)||body.commercial_policy_version<1||source))return null;
    if(source && (typeof body.source_template_id!=='string'||!flexUuidRe.test(body.source_template_id)))return null;
    if(!exact(['hotel_id','package_kind','title','period_start','skus','discount_pct','trial_days','custom_monthly_price',...(source?['source_template_id']:[]),...(commercial?['commercial_policy_version']:[]),...termFields,...('launch_offer' in body?['launch_offer']:[])]))return null;
    if(typeof body.hotel_id!=='string'||!flexUuidRe.test(body.hotel_id))return null;
    if(!['BASE','BUSINESS','PREMIUM','CUSTOM'].includes(body.package_kind))return null;
    if(typeof body.title!=='string'||body.title.trim().length<2||body.title.trim().length>120)return null;
    if(typeof body.period_start!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(body.period_start)||
       !Number.isFinite(Date.parse(body.period_start))||
       new Date(body.period_start).toISOString().slice(0,10)!==body.period_start)return null;
    if(!Array.isArray(body.skus)||(!commercial&&body.skus.length<1)||body.skus.length>50||
       new Set(body.skus).size!==body.skus.length||
       !body.skus.every(x=>typeof x==='string'&&/^[A-Z][A-Z0-9_]{1,79}$/.test(x)))return null;
    if(typeof body.discount_pct!=='string'||!amountPattern.test(body.discount_pct)||
       Number(body.discount_pct)>100)return null;
    if(!Number.isInteger(body.trial_days)||body.trial_days<0||body.trial_days>90)return null;
    if(body.custom_monthly_price!==null&&(typeof body.custom_monthly_price!=='string'||
       !amountPattern.test(body.custom_monthly_price)))return null;
    if(body.custom_monthly_price!==null&&(body.package_kind!=='CUSTOM'||Number(body.discount_pct)!==0))return null;
    return {hotel_id:body.hotel_id,package_kind:body.package_kind,title:body.title.trim(),
      period_start:body.period_start,skus:body.skus,discount_pct:body.discount_pct,
      trial_days:body.trial_days,custom_monthly_price:body.custom_monthly_price,
      ...(source?{source_template_id:body.source_template_id}:{}),...(commercial?{commercial_policy_version:body.commercial_policy_version}:{}),...('launch_offer' in body?{launch_offer:body.launch_offer}:{}),...(termFields.length?{term_months:body.term_months,include_implementation:body.include_implementation,standard_term_discount:body.standard_term_discount}:{})};
  }
  if(kind==='draft') {
    if(!exact(['hotel_id','title','period_start','period_end','skus']))return null;
    if(typeof body.hotel_id!=='string'||!flexUuidRe.test(body.hotel_id))return null;
    if(typeof body.title!=='string'||body.title.trim().length<2||body.title.trim().length>120)return null;
    const datere=/^\d{4}-\d{2}-\d{2}$/;
    if(![body.period_start,body.period_end].every(x=>typeof x==='string'&&datere.test(x)&&
      Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x))return null;
    if(body.period_end<body.period_start)return null;
    if(!Array.isArray(body.skus)||body.skus.length<1||body.skus.length>50||
       new Set(body.skus).size!==body.skus.length||!body.skus.every(x=>typeof x==='string'&&/^[A-Z][A-Z0-9_]{1,79}$/.test(x)))return null;
    return {hotel_id:body.hotel_id,title:body.title.trim(),period_start:body.period_start,
      period_end:body.period_end,skus:body.skus};
  }
  return null;
}
async function catalogAdminPost(req,res,url) {
  if(!configured||!qaCatalogAdmin)return json(res,503,{error:'QA_CATALOG_ADMIN_NOT_ENABLED'});
  if(!isSameOrigin(req))return json(res,403,{error:'ORIGIN_NOT_ALLOWED'});
  if(!/^application\/json(?:\s*;|$)/i.test(String(req.headers['content-type']||'')))
    return json(res,415,{error:'JSON_REQUIRED'});
  const session=await commercialSession(req,res);
  if(!session)return json(res,401,{error:'LOGIN_REQUIRED'});
  if(!session.csrf||!fixedEqual(session.csrf,req.headers['x-flex-csrf']||''))return json(res,403,{error:'CSRF_INVALID'});
  const priceMatch=url.pathname.match(catalogPriceAction);
  const ownerGrantsMatch=url.pathname.match(ownerHotelGrantsAction);
  const ownerGrantsSubject=ownerGrantsMatch?decodeURIComponent(ownerGrantsMatch[1]):null;
  const kind=catalogSkuAction.test(url.pathname)?'sku':priceMatch?'price':
    ownerGrantsMatch?'owner-grants':configurationDraftAction.test(url.pathname)?'draft':tariffPackageAction.test(url.pathname)?'package':url.pathname===tariffTemplatePath?'template':url.pathname===commercialPolicyPath?'commercial':url.pathname===installationTrialPath?'installation':customerActions.get(url.pathname)||null;
  if(!kind)return json(res,404,{error:'ACTION_NOT_ALLOWED'});
  let raw='';
  for await(const part of req) {
    raw+=part.toString();
    if(Buffer.byteLength(raw,'utf8')>4096)return json(res,413,{error:'BODY_TOO_LARGE'});
  }
  let parsed;
  try{parsed=JSON.parse(raw)}catch{return json(res,400,{error:'INVALID_JSON'})}
  const payload=validateCatalogAdminAction(kind,parsed);
  if(!payload)return json(res,422,{error:'INVALID_QA_CONFIGURATION'});
  const path=ownerGrantsMatch?'/v1/platform/access-roster/'+encodeURIComponent(ownerGrantsSubject)+'/hotel-grants':customerActions.has(url.pathname)?'/v1/platform/'+kind:kind==='installation'?'/v1/platform/installation-trial':kind==='commercial'?'/v1/platform/commercial-policy':kind==='sku'?'/v1/platform/catalog/skus':
    kind==='price'?'/v1/platform/catalog/skus/'+priceMatch[1]+'/prices':
    kind==='template'?'/v1/platform/tariff-templates':kind==='package'?'/v1/platform/tariff-packages':'/v1/platform/subscription-drafts';
  const upstream=await fetch(catalogAdminApiOrigin+path,{
    method:kind==='owner-grants'?'PUT':'POST',
    headers:{Authorization:'Bearer '+session.token,'Content-Type':'application/json','Accept':'application/json'},
    body:JSON.stringify(payload),redirect:'manual',signal:AbortSignal.timeout(10000)
  });
  if(upstream.status>=300&&upstream.status<400)return json(res,502,{error:'UNEXPECTED_UPSTREAM_REDIRECT'});
  if(!(upstream.headers.get('content-type')||'').includes('application/json'))return json(res,502,{error:'UPSTREAM_NON_JSON'});
  const response=await upstream.text();
  if(response.length>(kind==='synthetic-cash-journal'?100000:12000))return json(res,502,{error:'UPSTREAM_TOO_LARGE'});
  let result;
  try{result=JSON.parse(response)}catch{return json(res,502,{error:'UPSTREAM_INVALID_JSON'})}
  if(!upstream.ok)return json(res,upstream.status,{error:'FLEX_QA_ADMIN_REJECTED',detail:
    typeof result.detail==='string'?result.detail:'Backend rejected the request'});
  if(kind==='documented-acceptances'||kind==='synthetic-activations'){
    const sameVersion=result.agreement_id===payload.agreement_id&&result.hotel_id===payload.hotel_id&&result.terms_digest===payload.terms_digest;
    const expected=kind==='documented-acceptances'?result.document_ref===payload.document_ref&&result.signed_on===payload.signed_on:result.state==='ACTIVE_SYNTHETIC'&&Boolean(result.activated_at);
    if(!sameVersion||!expected||result.payments_enabled!==false)return json(res,502,{error:'UNEXPECTED_AGREEMENT_STATE'});
  }
  if(kind==='qa-subscription-lifecycle' && !(result.hotel_id===payload.hotel_id&&result.agreement_id===payload.agreement_id&&result.revision===payload.expected_revision+1&&result.action===payload.action&&result.reason===payload.reason&&result.grace_end_exclusive===payload.grace_end_exclusive&&result.enforcement==='OFF'&&result.payments_enabled===false))return json(res,502,{error:'UNEXPECTED_LIFECYCLE_STATE'});
  if(kind==='qa-platform-expenses' && !(result.mode==='SYNTHETIC_QA_ONLY'&&result.payments_enabled===false&&result.payouts_enabled===false&&result.event?.event_id===payload.event_id&&result.event.kind===payload.kind&&Number(result.event.amount)===Number(payload.amount)&&result.event.description===payload.description&&result.event.reverses_event_id===payload.reverses_event_id))return json(res,502,{error:'UNEXPECTED_EXPENSE_STATE'});
  if(kind==='partner-financial-events' && !(result.proposal_id===payload.proposal_id&&result.hotel_id===payload.hotel_id&&result.revision===payload.expected_revision+1&&result.action===payload.action&&result.basis===payload.basis&&result.source_revision===payload.source_revision&&Number(result.amount)===Number(payload.amount)&&result.payouts_enabled===false))return json(res,502,{error:'UNEXPECTED_PARTNER_FINANCE_STATE'});
  if(kind==='partner-contract-events' && !(result.proposal_id===payload.proposal_id&&result.hotel_id===payload.hotel_id&&result.revision===payload.expected_revision+1&&result.action===payload.action&&result.document_ref===payload.document_ref&&result.effective_on===payload.effective_on&&result.payouts_enabled===false&&result.legal_signature_verified===false))return json(res,502,{error:'UNEXPECTED_PARTNER_CONTRACT_STATE'});
  if(kind==='owner-grants'&&!(result.mode==='QA_ACCESS_UPDATED'&&result.subject_id===ownerGrantsSubject&&result.payments_enabled===false&&result.payouts_enabled===false&&Array.isArray(result.hotels)&&result.hotels.length===payload.hotel_ids.length&&result.hotels.every(h=>payload.hotel_ids.includes(h.hotel_id))))return json(res,502,{error:'UNEXPECTED_ACCESS_STATE'});
  if(kind==='partner-proposals' && !(result.partner_subject_id===payload.partner_subject_id&&result.hotel_id===payload.hotel_id&&result.revision===payload.expected_revision+1&&result.title===payload.title&&result.terms_text===payload.terms_text&&result.state==='DRAFT'&&result.payouts_enabled===false))return json(res,502,{error:'UNEXPECTED_PARTNER_PROPOSAL'});
  if(kind==='investor-financial-events' && !(result.plan_id===payload.plan_id&&result.revision===payload.expected_revision+1&&result.action===payload.action&&Number(result.amount)===Number(payload.amount)&&result.month_start===payload.month_start&&result.reference===payload.reference&&result.payouts_enabled===false))return json(res,502,{error:'UNEXPECTED_INVESTOR_FINANCE_STATE'});
  if(kind==='investor-plans' && !(result.investor_id===payload.investor_id&&result.revision===payload.expected_revision+1&&Number(result.principal)===payload.principal_kg&&result.state==='DRAFT'&&result.payouts_enabled===false&&result.principal_received_kg===null&&result.principal_repaid_kg===null&&result.bonus_end===null&&Array.isArray(result.hotels)&&result.hotels.length===payload.hotel_ids.length&&payload.hotel_ids.every(id=>result.hotels.some(h=>h.hotel_id===id))))return json(res,502,{error:'UNEXPECTED_INVESTOR_PLAN'});
  if(kind==='agent-employment' && !(result.agent_id===payload.agent_id&&result.revision===payload.expected_revision+1&&result.action===payload.action&&result.payouts_enabled===false))return json(res,502,{error:'UNEXPECTED_EMPLOYMENT_STATE'});
  if(kind==='agent-assignments' && !(result.hotel_id===payload.hotel_id&&result.agent_id===payload.agent_id&&result.revision===payload.expected_revision+1&&result.action===payload.action&&result.payments_enabled===false&&result.payouts_enabled===false))return json(res,502,{error:'UNEXPECTED_ASSIGNMENT_STATE'});
  if(kind==='synthetic-cash-journal' && !(result.hotel_id===payload.hotel_id&&result.agreement_id===payload.agreement_id&&result.journal==='SYNTHETIC_QA_ONLY'&&result.persisted===true&&result.payments_enabled===false&&result.subscription_activated===false&&result.launch_offer_finalized===false&&result.events?.some(e=>e.event_id===payload.event.event_id)))return json(res,502,{error:'UNEXPECTED_JOURNAL_STATE'});
  if(kind==='finance-simulation' && !(result.hotel_id===payload.hotel_id&&result.agreement_id===payload.agreement_id&&result.mode==='SYNTHETIC_ONLY'&&result.persisted===false&&result.payments_enabled===false&&result.subscription_activated===false&&result.launch_offer_finalized===false))return json(res,502,{error:'UNEXPECTED_SIMULATION_STATE'});
  if(kind==='customer-profile' && !(result.hotel_id===payload.hotel_id&&result.version===payload.expected_version+1))return json(res,502,{error:'UNEXPECTED_PROFILE_STATE'});
  if(kind==='customer-agreement-acceptances' && !(result.hotel_id===payload.hotel_id&&result.agreement_id===payload.agreement_id&&result.terms_digest===payload.terms_digest&&result.state==='CUSTOMER_ACCEPTED'&&result.client_signed===false&&result.subscription_activated===false&&result.payments_enabled===false))return json(res,502,{error:'UNEXPECTED_CUSTOMER_ACCEPTANCE_STATE'});
  if(kind==='agreement-internal-approvals' && !(result.hotel_id===payload.hotel_id&&result.agreement_id===payload.agreement_id&&result.terms_digest===payload.terms_digest&&result.state==='INTERNALLY_APPROVED'&&result.client_signed===false&&result.subscription_activated===false&&result.payments_enabled===false))return json(res,502,{error:'UNEXPECTED_APPROVAL_STATE'});
  if(kind==='agreement-drafts' && !(result.hotel_id===payload.hotel_id&&result.source_offer_id===payload.offer_id&&result.state==='DRAFT'&&result.signed_at===null))return json(res,502,{error:'UNEXPECTED_AGREEMENT_STATE'});
  if(kind==='invoice-previews' && !(result.hotel_id===payload.hotel_id&&result.agreement_version_id===payload.agreement_id&&result.status==='NON_ISSUABLE'&&result.tax_status==='NOT_CALCULATED'))return json(res,502,{error:'UNEXPECTED_PREVIEW_STATE'});
  if(kind==='commercial' && !(result.version===payload.expected_version+1&&result.entitlement_changed===false&&result.payment_collected===false))return json(res,502,{error:'UNEXPECTED_PRICE_STATE'});
  if(kind==='sku' && !(result.status==='PLANNED'&&result.published===false&&result.entitlement_changed===false))
    return json(res,502,{error:'UNEXPECTED_SKU_STATE'});
  if(kind==='price' && !(result.entitlement_changed===false&&result.payment_collected===false))
    return json(res,502,{error:'UNEXPECTED_PRICE_STATE'});
  if(kind==='package' && !(result.state==='DRAFT'&&result.enforcement==='OFF'&&
     result.subscription_activated===false&&result.payments_enabled===false))
    return json(res,502,{error:'UNEXPECTED_PACKAGE_STATE'});
  if(kind==='draft' && !(result.state==='DRAFT'&&result.enforcement==='OFF'&&
     result.subscription_activated===false&&result.payments_enabled===false))
    return json(res,502,{error:'UNEXPECTED_DRAFT_STATE'});
  return json(res,201,result);
}

function routeAllowed(path, search) {
  if(path==='/v1/hotels'&&search.size)return search.size===1&&/^(0|[1-9][0-9]{0,6})$/.test(search.get('offset')||'')&&Number(search.get('offset'))<=1000000?'core':null;
  if(path==='/v1/platform/qa-platform-expenses')return search.size===2&&['day','week','month'].includes(search.get('period'))&&/^(0|[1-9][0-9]{0,6})$/.test(search.get('offset')||'')&&Number(search.get('offset'))<=1000000?'catalog_admin':null;
  if(path==='/v1/platform/commercial-analytics')return search.size===1&&['day','week','month'].includes(search.get('period'))?'catalog_admin':null;
  if(path==='/v1/platform/pms-link-status')return search.size===1&&flexUuidRe.test(search.get('hotel_id')||'')?'catalog_admin':null;
  if(path==='/v1/platform/billing-review')return !search.size||(search.size===1&&flexUuidRe.test(search.get('hotel_id')||''))?'catalog_admin':null;
  if(path==='/v1/platform/access-roster')return search.size===0?'catalog_admin':null;
  if(path==='/v1/platform/agent-commission-review')return search.size===1&&flexUuidRe.test(search.get('hotel_id')||'')?'catalog_admin':null;
  if(path==='/v1/platform/subscription-notices')return !search.size?'catalog_admin':null;
  if(path==='/v1/platform/commercial-center')return search.size===1&&/^(0|[1-9][0-9]{0,6})$/.test(search.get('offset')||'')&&Number(search.get('offset'))<=1000000?'catalog_admin':null;
  if(path==='/v1/platform/partner-proposals')return !search.size?'catalog_admin':null;
  if(path==='/v1/partner/me/proposals')return !search.size?'partner':null;
  if(['/v1/platform/investment-projection','/v1/partner/me/investment-projection'].includes(path)){
    const valid=search.size===4&&flexUuidRe.test(search.get('plan_id')||'')&&amountPattern.test(search.get('monthly_revenue')||'')&&/^20[0-9]{2}-[0-9]{2}-01$/.test(search.get('start_month')||'')&&/^(0|[1-9][0-9]{0,2})$/.test(search.get('elapsed_months')||'')&&Number(search.get('elapsed_months'))<=120;
    return valid?(path.startsWith('/v1/platform/')?'catalog_admin':'partner'):null;
  }
  if(path==='/v1/platform/investor-plans')return !search.size?'catalog_admin':null;
  if(path==='/v1/platform/agent-employment')return !search.size?'catalog_admin':null;
  if(path==='/v1/platform/agent-assignments')return search.size===1&&flexUuidRe.test(search.get('hotel_id')||'')?'catalog_admin':null;
  if(path==='/v1/platform/synthetic-cash-journal')return search.size===2&&flexUuidRe.test(search.get('hotel_id')||'')&&flexUuidRe.test(search.get('agreement_id')||'')?'catalog_admin':null;
  if(search && [...search.keys()].some(k=>!['period','hotel_id'].includes(k)))return null;
  if(search.has('hotel_id')&&!['/v1/platform/subscription-drafts','/v1/platform/tariff-packages','/v1/platform/installation-trial','/v1/platform/customer-profile','/v1/platform/agreement-drafts','/v1/platform/financial-reconciliation','/v1/platform/subscription-plans','/v1/platform/customer-agreement-acceptances','/v1/platform/customer-invoice-previews'].includes(path))return null;
  if(search.has('period')&&!['/v1/partner/me/earnings','/v1/platform/partner-earnings-summary'].includes(path))return null;
  if(['/v1/me','/v1/hotels','/v1/catalog'].includes(path) && !search.size) return 'core';
  if((path==='/v1/platform/catalog'||path==='/v1/platform/commercial-policy'||path==='/v1/platform/launch-offer'||path==='/v1/platform/tariff-templates'||catalogVersionsRead.test(path))&&!search.size)return 'catalog_admin';
  if((path==='/v1/platform/tariff-packages'||path==='/v1/platform/installation-trial'||path==='/v1/platform/customer-profile'||path==='/v1/platform/agreement-drafts'||path==='/v1/platform/financial-reconciliation'||path==='/v1/platform/subscription-plans'||path==='/v1/platform/customer-agreement-acceptances'||path==='/v1/platform/customer-invoice-previews')&&search.size===1&&
     flexUuidRe.test(search.get('hotel_id')||''))return 'catalog_admin';
  if(path==='/v1/platform/subscription-drafts'&&
     (!search.size||(search.size===1&&flexUuidRe.test(search.get('hotel_id')||''))))
    return 'catalog_admin';
  if(hotelPattern.test(path) && !search.size) return 'core';
  if(['/v1/partner/me/earnings','/v1/platform/partner-earnings-summary'].includes(path)
     && (!search.size || (search.size===1 && ['day','week','month'].includes(search.get('period'))))) return 'partner';
  return null;
}
async function proxy(req,res,url) {
  if(!configured) return json(res,503,{error:'QA_BACKEND_NOT_CONFIGURED'});
  const session=await commercialSession(req,res);
  if(!session) return json(res,401,{error:'LOGIN_REQUIRED'});
  const path=url.pathname.replace(/^\/api\/data/,'');
  const target=routeAllowed(path,url.searchParams);
  if(!target) return json(res,404,{error:'READ_ONLY_ENDPOINT_NOT_AVAILABLE'});
  const readOnlyCatalog=qaEnvironment&&(catalogReadOnly.has(path)||catalogVersionsRead.test(path));
  if(target==='catalog_admin'&&!qaCatalogAdmin&&!readOnlyCatalog)return json(res,503,{error:'QA_CATALOG_ADMIN_NOT_ENABLED'});
  const backend=(target==='partner'?partnerApiOrigin:target==='catalog_admin'&&qaCatalogAdmin?catalogAdminApiOrigin:apiOrigin)+path+url.search;
  const headers={Authorization:'Bearer '+session.token,Accept:'application/json'};
  if(qaEnvironment && process.env.VERCEL_ENV==='preview' && new URL(backend).origin===apiOrigin && process.env.FLEX_QA_API_SERVICE_SECRET)
    headers['x-vercel-protection-bypass']=process.env.FLEX_QA_API_SERVICE_SECRET;
  const upstream=await fetch(backend,{method:'GET',headers,redirect:'manual',signal:AbortSignal.timeout(10000)});
  if(upstream.status>=300 && upstream.status<400) return json(res,502,{error:'UNEXPECTED_UPSTREAM_REDIRECT'});
  const contentType=upstream.headers.get('content-type')||'';
  if(!contentType.includes('application/json')) return json(res,502,{error:'UPSTREAM_NON_JSON'});
  const body=await upstream.text();
  if(body.length>500000) return json(res,502,{error:'UPSTREAM_TOO_LARGE'});
  res.writeHead(upstream.status,{...noStore,'Content-Type':'application/json; charset=utf-8'}); res.end(body);
}
async function staticFile(res, pathname) {
  const files={'/':'index.html','/app.js':'app.js','/styles.css':'styles.css','/enroll':'enroll.html','/enroll.js':'enroll.js'};
  const f=files[pathname]; if(!f) return json(res,404,{error:'NOT_FOUND'});
  const data=await readFile(join(root,'public',f));
  const mime=f.endsWith('.js')?'application/javascript; charset=utf-8':f.endsWith('.css')?'text/css; charset=utf-8':'text/html; charset=utf-8';
  res.writeHead(200,{...noStore,'Content-Type':mime});
  res.end(data);
}
export async function handler(req,res) {
  try {
    const url=new URL(req.url,'http://localhost');
    // Only browser entry pages on Preview aliases redirect to the configured
    // QA origin. Never redirect API requests, POST bodies or credentials.
    const requestHost=String(req.headers.host||'').toLowerCase();
    if(qaEnvironment&&bridgeConfigured&&process.env.VERCEL_ENV==='preview'&&req.method==='GET'&&
       (url.pathname==='/'||url.pathname==='/enroll')&&requestHost.endsWith('.vercel.app')&&
       requestHost!==new URL(publicOrigin).host){
      return redirect(res,publicOrigin+url.pathname);
    }
    if(url.pathname==='/api/identity' || url.pathname.startsWith('/api/identity/')) return await handleFlexIdentity(req,res,bridgeConfigured?(subject,method,identityToken)=>{
      const lifetimeSeconds = 3600;
      const session = {subject, method, identityBinding:sha256(identityToken), csrf:b64u(randomBytes(32)),
        exp:Date.now() + lifetimeSeconds * 1000};
      return cookie(cookies.session,seal(session),lifetimeSeconds);
    }:null);
    if(req.method!=='GET' && !(req.method==='POST'&&(url.pathname==='/api/actions/hotels'||hotelNameRoute.test(url.pathname)||linkHotelRoute.test(url.pathname)||linkConfirmRoute.test(url.pathname)||catalogSkuAction.test(url.pathname)||catalogPriceAction.test(url.pathname)||ownerHotelGrantsAction.test(url.pathname)||configurationDraftAction.test(url.pathname)||tariffPackageAction.test(url.pathname)||url.pathname===tariffTemplatePath||url.pathname===commercialPolicyPath||url.pathname===installationTrialPath||customerActions.has(url.pathname)))) return json(res,405,{error:'ACTION_NOT_ALLOWED'});
    if(url.pathname==='/api/status') return json(res,200,{build_sha:/^[0-9a-f]{40}$/.test(process.env.VERCEL_GIT_COMMIT_SHA||'')?process.env.VERCEL_GIT_COMMIT_SHA:null,configured,mode:'SAFE_QA',qa_onboarding_enabled:configured&&qaOnboarding,qa_linking_enabled:configured&&qaLinking,qa_catalog_admin_enabled:configured&&qaCatalogAdmin,qa_catalog_read_only_enabled:configured&&qaEnvironment,password_login:bridgeConfigured && process.env.VERCEL_ENV==='preview' && process.env.FLEX_QA_PASSWORD_LOGIN==='true',identity_ready:identityReadiness(process.env).ready,payments_enabled:false,payouts_enabled:false});
    if(url.pathname==='/api/session') { const s=await commercialSession(req,res);return s?json(res,200,{authenticated:true,csrf:s.csrf||null,qa_onboarding_enabled:qaOnboarding}):json(res,401,{error:'LOGIN_REQUIRED'}); }
    if(url.pathname==='/api/actions/hotels' && req.method==='POST')return await registration(req,res);
    if(req.method==='POST'&&hotelNameRoute.test(url.pathname))return await hotelNameAction(req,res,url);
    if(req.method==='POST'&&(linkHotelRoute.test(url.pathname)||linkConfirmRoute.test(url.pathname)))return await trustedLinkAction(req,res,url);
    if(req.method==='POST'&&(catalogSkuAction.test(url.pathname)||catalogPriceAction.test(url.pathname)||ownerHotelGrantsAction.test(url.pathname)||configurationDraftAction.test(url.pathname)||tariffPackageAction.test(url.pathname)||url.pathname===tariffTemplatePath||url.pathname===commercialPolicyPath||url.pathname===installationTrialPath||customerActions.has(url.pathname)))return await catalogAdminPost(req,res,url);
    if(url.pathname==='/api/auth/login') return await authLogin(res);
    if(url.pathname==='/api/auth/callback') return await authCallback(req,res,url);
    if(url.pathname==='/api/auth/logout') return redirect(res,'/',{'Set-Cookie':cookie(cookies.session,'',0)});
    if(url.pathname.startsWith('/api/data/')) return await proxy(req,res,url);
    return await staticFile(res,url.pathname);
  } catch(e) { console.error('FLEX console error:',e.message); return json(res,502,{error:'QA_SERVICE_UNAVAILABLE'}); }
}
const launchedDirectly = Boolean(process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url));
if(process.env.NODE_ENV!=='test' && launchedDirectly) createServer(handler).listen(port,host,()=>console.log('MARINA FLEX Console READ-ONLY listening on http://'+host+':'+port));
export const testRouteAllowed=routeAllowed;
export const testValidateHotelRegistration=validateHotelRegistration;
export const testValidateLinkPayload=validateLinkPayload;
export const testValidateCatalogAdminAction=validateCatalogAdminAction;
