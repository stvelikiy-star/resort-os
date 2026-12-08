// Operator-only FLEX QA: audited activation/deactivation of the single HOTEL_OWNER of one named QA hotel.
// Never runs without explicit approval of the exact commit; default is a read-only dry run (ROLLBACK).
// Required environment: FLEX_MIGRATION_DATABASE_URL. No mail, no password, no token handling, no payment tables.
// Usage: node scripts/marina_flex_set_qa_owner_active.mjs --approve-qa <HEAD sha> --hotel-id <id> --admin-email <e> --state active|inactive [--apply]
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';
const require=createRequire(new URL('../apps/flex-console/package.json',import.meta.url));
const {Pool}=require('pg');
const {values}=parseArgs({options:{'approve-qa':{type:'string'},'hotel-id':{type:'string'},'admin-email':{type:'string'},state:{type:'string'},apply:{type:'boolean',default:false}},strict:true});
const root=fileURLToPath(new URL('..',import.meta.url));
const release=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
const clean=execFileSync('git',['status','--porcelain','--','apps/flex-console','scripts/marina_flex_set_qa_owner_active.mjs','docs/flex/sql'],{cwd:root,encoding:'utf8'}).trim();
const adminEmail=values['admin-email']?.trim().toLowerCase();
const validEmail=v=>typeof v==='string' && v.length<=254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const hotels=new Map([['d36a9069-e64e-4655-9776-968ec7eeba65','FLEX QA · Гостиница А'],['f9d9402c-c932-4a94-9165-4133eb60f855','FLEX QA · Гостиница Б']]);
const hotel=values['hotel-id'];
const want=values.state==='active'?true:values.state==='inactive'?false:null;
if(clean || values['approve-qa']!==release || !/^[0-9a-f]{40}$/.test(release) || !hotels.has(hotel) || !validEmail(adminEmail) || want===null) throw Error('Explicit approved QA commit, named QA hotel, existing admin and --state active|inactive required');
const dsn=new URL(process.env.FLEX_MIGRATION_DATABASE_URL||'');
if(dsn.protocol!=='postgresql:' || dsn.username!=='flex_qa_owner' || dsn.pathname!=='/flex_qa' || !/^ep-blue-pine-bapioek5\.[a-z0-9.-]+\.neon\.tech$/.test(dsn.hostname) || !['require','verify-full','verify-ca'].includes(dsn.searchParams.get('sslmode')))throw Error('Wrong QA target');
const pool=new Pool({connectionString:dsn.href,max:1,connectionTimeoutMillis:10000,ssl:{rejectUnauthorized:true}});
const client=await pool.connect();
let committed=false;
try {
 await client.query('BEGIN');
 await client.query("SET LOCAL lock_timeout='5s'");
 await client.query("SET LOCAL statement_timeout='20s'");
 await client.query("SELECT pg_advisory_xact_lock(hashtext('flex:first-identity'))");
 // Same QA guard as the invitation script, but the registry must be complete (>=31 records; currently 37), 0009 frozen, zero confirmed payments.
 const guard=await client.query(`SELECT current_database()='flex_qa' AND current_user='flex_qa_owner' AND
 (SELECT count(*) FROM flex_private.flex_schema_migrations)>=31 AND
 (SELECT disposition FROM flex_private.flex_schema_migrations WHERE migration_id=9)='SKIPPED_PAYMENT_FREEZE' AND
 NOT EXISTS(SELECT 1 FROM flex_private.flex_confirmed_payments) AND
 NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname IN ('auth','storage','realtime','supabase_functions')) AS ok`);
 if(guard.rows[0]?.ok!==true)throw Error('FLEX QA guard rejected');
 const admin=await client.query(`SELECT m.subject_id FROM flex_private.flex_platform_memberships m JOIN flex_auth."user" u ON u.id=m.subject_id
 WHERE m.role='SUPER_ADMIN' AND m.active AND u."emailVerified" AND lower(u.email)=$1`,[adminEmail]);
 if(admin.rowCount!==1)throw Error('Existing verified SUPER_ADMIN required');
 const target=await client.query('SELECT id FROM flex_private.flex_hotels WHERE id=$1 AND display_name=$2',[hotel,hotels.get(hotel)]);
 if(target.rowCount!==1)throw Error('Expected test hotel required');
 // Exactly one HOTEL_OWNER membership with a grant on this hotel, and it must be a QA-provisioned subject.
 const owner=await client.query(`SELECT m.subject_id,m.active FROM flex_private.flex_platform_hotel_grants g JOIN flex_private.flex_platform_memberships m ON m.subject_id=g.subject_id
 WHERE g.hotel_id=$1 AND m.role='HOTEL_OWNER' AND m.subject_id LIKE 'qa-owner:%' FOR UPDATE OF m`,[hotel]);
 if(owner.rowCount!==1)throw Error('Exactly one QA HOTEL_OWNER for this hotel required');
 if(owner.rows[0].active===want)throw Error('Owner already in requested state; nothing changed');
 // An owner may be activated only if its identity is verified (no unverified or missing account).
 if(want){const u=await client.query('SELECT 1 FROM flex_auth."user" WHERE id=$1 AND "emailVerified"',[owner.rows[0].subject_id]);if(u.rowCount!==1)throw Error('Verified owner account required before activation');}
 await client.query('UPDATE flex_private.flex_platform_memberships SET active=$2,updated_at=now() WHERE subject_id=$1 AND role=\'HOTEL_OWNER\'',[owner.rows[0].subject_id,want]);
 await client.query(`INSERT INTO flex_private.flex_audit_events(platform_subject_id,action,resource_type,resource_id,metadata) VALUES($1,$2,'hotel',$3,jsonb_build_object('role','HOTEL_OWNER','subject_id',$4::text,'release_sha',$5::text,'previous_active',$6::boolean,'active',$7::boolean))`,
  [admin.rows[0].subject_id,want?'QA_OWNER_ACTIVATE':'QA_OWNER_DEACTIVATE',hotel,owner.rows[0].subject_id,release,owner.rows[0].active,want]);
 if(values.apply){await client.query('COMMIT');committed=true;console.log('PASS: QA hotel owner membership set to '+(want?'ACTIVE':'INACTIVE')+'; audit event written; sessions untouched');}
 else{await client.query('ROLLBACK');committed=true;console.log('DRY RUN PASS: would set QA hotel owner to '+(want?'ACTIVE':'INACTIVE')+'; nothing written (use --apply with explicit approval)');}
} catch {
 if(!committed)await client.query('ROLLBACK').catch(()=>{});
 console.error('QA owner state change not confirmed. Verify state before retrying; no credentials logged.');
 process.exitCode=1;
} finally {client.release();await pool.end();}
