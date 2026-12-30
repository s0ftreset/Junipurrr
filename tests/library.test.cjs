const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../core.js'),L=require('../library.js');
const context={window:{}};
require('node:vm').runInNewContext(require('node:fs').readFileSync('content.js','utf8'),context);
const content=C.normalize(JSON.parse(JSON.stringify(context.window.JUNIPURRR_CONTENT)));
const main=C.mainStories(content);
const find=options=>L.select(main,content.collections,options).map(s=>s.id);
test('shelves divide public stories and exclude gated and anime saves',()=>{
 assert.equal(find({shelf:'characters'}).length+find({shelf:'scenarios'}).length,main.length);
 assert.deepEqual(find({shelf:'saved',saved:['itsuki-shiranui','musutafu-heights','saevrik-ithraen']}),['saevrik-ithraen']);
 assert.ok(find({shelf:'fandom'}).includes('fourth-wing-let-canon-bleed'));
});
test('search finds cast, connected series and names with accents',()=>{
 assert.deepEqual(find({query:'jett maddox'}),['no-saints-here']);
 assert.equal(find({query:'dead end social club'}).length,4);
 assert.deepEqual(find({query:'alcazar'}),['mordecai-alcazar']);
});
test('different groups combine while options within a group are alternatives',()=>{
 const ids=find({filters:['Small town','Modern',L.damage[0],L.damage[3]]});
 assert.ok(ids.includes('isaiah-bennett')&&ids.includes('garrett-briggs'));
 assert.ok(!ids.includes('cody-hensley')&&!ids.includes('saevrik-ithraen'));
 assert.ok(find({filters:['Arranged marriage','Political marriage','Fantasy']}).includes('rhaevor-veyr'));
});
test('recorded rankings skip missing counts and sort numerically',()=>{
 assert.equal(find({sort:'chats'})[0],'no-saints-here');
 const set=['900 chats','12k chats','','1.2M chats'].map(chatMilestone=>({...main[0],chatMilestone}));
 assert.deepEqual(L.select(set,[],{sort:'chats'}).map(x=>x.chatMilestone),['1.2M chats','12k chats','900 chats']);
});
test('newest, oldest and updates use library dates with unknown dates last',()=>{
 const entries=[undefined,'2026-02-11','2026-01-01'].map(added=>({...main[0],added,updated:added==='2026-01-01'?'2026-12-02':undefined}));
 for(const [sort,expected] of [['newest',1],['oldest',2],['updated',2]]){
  const result=L.select(entries,[],{sort});
  assert.equal(result[0],entries[expected]);assert.equal(result.at(-1),entries[0]);
 }
 assert.ok(find({shelf:'updated'}).includes('no-saints-here'));
});
test('Cricket keeps the same story until Monday UTC',()=>{
 const monday=Date.UTC(2026,11,28);
 assert.equal(L.weekly(main,monday),L.weekly(main,monday+604799999));
 assert.notEqual(L.weekly(main,monday),L.weekly(main,monday+604800000));
});
test('editor imports reject malformed optional fields',()=>{
 for(const change of [{facets:3},{flag:7},{pick:'yes'},{added:'2026-02-31'}]){
  const draft=C.clone(content);Object.assign(draft.worlds[0],change);assert.equal(C.valid(draft),false);
 }
});
