const fs=require('node:fs');
const assert=require('node:assert/strict');
const path = require('node:path');
const dir = path.resolve(__dirname, '../apps/staff');
const ts=require(path.join(dir, 'node_modules/typescript'));
const jsx=require(path.join(dir, 'node_modules/react/jsx-runtime'));
const compile = file => ts.transpile(fs.readFileSync(path.join(dir, 'components', file), 'utf8'), {
 module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX,
});
function find(node, predicate) {
 if (Array.isArray(node)) return node.map(child => find(child, predicate)).find(Boolean);
 if (!node || typeof node !== 'object') return;
 return predicate(node) ? node : find(node.props.children, predicate);
}
async function workspace(identity){
 const values=[], effects=[];
 let cursor=0;
 const hooks={
  useState(initial){const i=cursor++; if(!(i in values)) values[i]=initial;return [values[i],v=>{values[i]=v;}];},
  useRef(initial){const i=cursor++; if(!(i in values)) values[i]={current:initial};return values[i];},
  useCallback(fn){return fn;},
  useEffect(fn){effects.push(fn);},
 };
 const pane=(..._args)=>null, dining=(..._args)=>null;
 const exports={};
 const mockRequire=id=>id==='react'?hooks:id==='react/jsx-runtime'?jsx:id.endsWith('StaffShiftV2')?{default:pane}:id.endsWith('SharedDiningShift')?{default:dining}:{default:()=>null};
 const fetch=async url=>{
  assert.ok(['/core/api/v1/auth/mode','/core/api/v1/auth/me'].includes(url));
  return {ok:true,json:async()=>url.endsWith('/mode')?{mode:'shared_auth_preview'}:identity};
 };
 new Function('require','exports','fetch','window',compile('StaffRoleGateway.tsx'))(mockRequire,exports,fetch,{});
 const render=()=>{cursor=0;return exports.default();};
 render();
 effects[0]();
 await new Promise(setImmediate);
 const view=render();
 return view.type===pane?['ops',view.props.sharedSession.user.property_id]:
        view.type===dining?['dining',view.props.user.property_id]:
        ['none',find(view,node=>node.props.className==='shift-error')?.props.children ?? null];
}
async function refreshRevokedShift(user) {
 const values = [], effects = [];
 let cursor = 0, denied = false, ended;
 const hooks = {
  useState(initial) {
   const index = cursor++;
   if (!(index in values)) values[index] = initial;
   return [values[index], value => { values[index] = value; }];
  },
  useEffect(fn) { effects.push(fn); },
  useCallback(fn) { return fn; },
  useMemo(fn) { return fn(); },
 };
 const session = { user, onEnd: reason => { ended = reason; } };
 const fetch = async url => {
  assert.match(url, /^\/core\/api\/v1\/ops\/tasks\?/);
  return { status: denied ? 403 : 200, ok: !denied, json: async () => ({
   items: [{ id: 'test-task', title: 'Synthetic task', status: 'IN_PROGRESS', assigned_to_id: user.id }],
  }) };
 };
 const exports = {};
 new Function('require', 'exports', 'fetch', 'window', compile('StaffShiftV2.tsx'))(
  id => id === 'react' ? hooks : jsx, exports, fetch, {},
 );
 const render = () => { cursor = 0; effects.length = 0; return exports.default({ sharedSession: session }); };
 render();
 effects[1]();
 await new Promise(setImmediate);
 assert.ok(find(render(), node => node.props.children === 'Synthetic task'));
 denied = true;
 await find(render(), node => node.type === 'button' && node.props.children === 'Обновить').props.onClick();
 assert.equal(ended, 'ops-denied');
 assert.ok(!find(render(), node => node.props.children === 'Synthetic task'));
}

(async()=>{
 const a = { id:'staff-a',role:'MAID',property_id:'property-a',tenant_id:'tenant-a',module_permissions:['OPS'] };
 const b = { id:'staff-b',role:'COOK',property_id:'property-b',tenant_id:'tenant-b',module_permissions:['DINING'] };
 assert.deepEqual(await workspace(a),['ops','property-a']);
 assert.deepEqual(await workspace(b),['dining','property-b']);
 assert.deepEqual(await workspace({...b,role:'MAID',module_permissions:[]}),
  ['none','В этой гостинице нет доступа к задачам смены. Уточните права у владельца.']);
 await refreshRevokedShift(a);
 assert.deepEqual(await workspace({...a,tenant_id:undefined}),['none',null]);
 console.log('PASS scoped Staff surfaces: A OPS, B dining, B without OPS hidden');
})().catch(e=>{console.error(e);process.exitCode=1;});
