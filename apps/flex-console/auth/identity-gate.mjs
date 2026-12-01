// Common response policy: both local HTTP and the Vercel Node entrypoint.
// HSTS only when the configured public origin is HTTPS; never on plain loopback.
export function consoleSecurityHeaders(origin=process.env.FLEX_PUBLIC_ORIGIN || '') {
  return {
    'Cache-Control':'no-store, private',
    'Pragma':'no-cache',
    'X-Content-Type-Options':'nosniff',
    'X-Frame-Options':'DENY',
    'Referrer-Policy':'no-referrer',
    'Permissions-Policy':'camera=(), microphone=(), geolocation=()',
    'Cross-Origin-Resource-Policy':'same-origin',
    'Content-Security-Policy':"default-src 'none'; base-uri 'none'; form-action 'self'; connect-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; frame-ancestors 'none'",
    ...(origin.startsWith('https://')?{'Strict-Transport-Security':'max-age=31536000'}:{})
  };
}
// MARINA SMART FLEX only; disabled until audited Neon auth schema and MFA.
function validDatabase(value, env) {
  try {
    const u=new URL(value);
    const disposableLoopback = env.GITHUB_ACTIONS==='true' && env.CI==='true' &&
      u.hostname==='127.0.0.1' && u.searchParams.get('sslmode')==='verify-full';
    return ['postgres:','postgresql:'].includes(u.protocol) &&
      u.username==='flex_auth_runtime' && u.pathname==='/flex_qa' &&
      (u.hostname.endsWith('.neon.tech') || disposableLoopback) && Boolean(u.password) &&
      ['require','verify-ca','verify-full'].includes(u.searchParams.get('sslmode'));
  } catch { return false; }
}
export function identityReadiness(env=process.env) {
  if(env.FLEX_ENVIRONMENT!=='qa'||env.VERCEL_ENV==='production'||env.FLEX_AUTH_ENABLED!=='true') return {ready:false,reason:'DISABLED'};
  if(env.FLEX_AUTH_SCHEMA_READY!=='true') return {ready:false,reason:'SCHEMA_NOT_ACCEPTED'};
  try {
    const u=new URL(env.BETTER_AUTH_URL);
    if(u.protocol!=='https:'||u.pathname!=='/'||u.search||u.hash) throw Error('origin');
  } catch { return {ready:false,reason:'INVALID_ORIGIN'}; }
  if(typeof env.BETTER_AUTH_SECRET!=='string'||env.BETTER_AUTH_SECRET.length<43)
    return {ready:false,reason:'MISSING_SECRET'};
  if(!validDatabase(env.FLEX_AUTH_DATABASE_URL, env))
    return {ready:false,reason:'INVALID_AUTH_DATABASE'};
  return {ready:true,reason:'STAGING_ONLY'};
}
export async function handleFlexIdentity(req,res,issueSessionCookie) {
  if(!identityReadiness(process.env).ready) {
    res.writeHead(503,{...consoleSecurityHeaders(),'Content-Type':'application/json; charset=utf-8'});
    return res.end('{"error":"FLEX_IDENTITY_NOT_ENABLED"}');
  }
  const {handleEnabledIdentity}=await import('./identity-enabled.mjs');
  return handleEnabledIdentity(req,res,issueSessionCookie);
}
