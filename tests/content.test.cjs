const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const C=require('../core.js');const ctx={window:{}};vm.runInNewContext(fs.readFileSync('content.js','utf8'),ctx);const content=JSON.parse(JSON.stringify(ctx.window.JUNIPURRR_CONTENT));
test('comfort recommendations retain creator credits through backups without entering Juni’s catalog',()=>{
 const old=C.clone(content);delete old.comfort;assert.deepEqual(C.normalize(old).comfort,[]);
 const draft=C.clone(content);draft.comfort=[{id:'test-favorite',title:'A favorite',creator:'Another creator',url:'https://example.com/bot',creatorUrl:'https://example.com/creator',note:'A personal recommendation.',image:''}];
 const restored=C.normalize(JSON.parse(JSON.stringify(draft)));
 assert.deepEqual(restored.comfort,draft.comfort);
 assert.deepEqual(C.mainStories(restored),C.mainStories(content));
 assert.deepEqual(C.publicContent(restored).comfort,draft.comfort);
 restored.comfort[0].adult=true;assert.deepEqual(C.publicContent(restored).comfort,[]);
});
test('comfort imports require creator credit and a safe bot link',()=>{
 const pick={id:'test-favorite',title:'A favorite',creator:'Another creator',url:'https://example.com/bot'};
 for(const change of [{creator:''},{creator:' '},{url:''},{url:'javascript:alert(1)'},{creatorUrl:'javascript:alert(1)'},{image:'data:text/html,test'},{note:7}]){
  const draft=C.clone(content);draft.comfort=[{...pick,...change}];assert.equal(C.valid(draft),false,JSON.stringify(change));
 }
 const duplicate=C.clone(content);duplicate.comfort=[pick,pick];assert.equal(C.valid(duplicate),false);
});
test('published data validates and all world/story references resolve',()=>{assert.ok(C.valid(content));for(const s of content.worlds){if(s.worldId)assert.ok(content.collections.some(w=>w.id===s.worldId));}assert.ok(content.worlds.some(s=>s.id===content.home.featuredId));});
test('local artwork exists, including nested portraits and project previews',()=>{const check=x=>{if(x?.image?.startsWith('assets/'))assert.ok(fs.existsSync(x.image),x.image)};for(const list of [content.worlds,content.collections,content.notes])for(const row of list){check(row);(row.cast||[]).forEach(check)}});
test('v1 backups preserve original data and gain optional fields without inventing lore',()=>{const old={profileUrl:content.profileUrl,discord:'Juni',about:'About',worlds:[{id:'old',title:'Old',description:'Original text',category:'original',tags:[],url:'https://example.com/a'}],notes:[]};const v=C.normalize(old);assert.equal(v.worlds[0].description,'Original text');assert.deepEqual(v.worlds[0].cast,[]);assert.deepEqual(v.collections,[]);assert.equal(v.worlds[0].url,old.worlds[0].url);assert.equal(old.schemaVersion,undefined)});
test('rejects executable and traversal URLs',()=>{for(const bad of ['javascript:alert(1)','data:text/html,bad','http://example.com','assets/../secret','//example.com/a'])assert.equal(C.safeUrl(bad,true),'');assert.equal(C.safeUrl('assets/cricket.svg',true),'assets/cricket.svg')});
test('invalid import cannot silently remove the required content structure',()=>{for(const bad of [null,{}, {...content,worlds:null},{...content,worlds:[content.worlds[0],content.worlds[0]]},{...content,profileUrl:'javascript:void(0)'}])assert.equal(C.valid(bad),false)});
test('nested story links are validated',()=>{const v=C.clone(content);v.worlds[0].starts=[{title:'Bad',text:'bad',url:'javascript:alert(1)'}];assert.equal(C.valid(v),false);v.worlds[0].starts=[];v.worlds[0].cast=[{name:'Test',role:'Test',image:'data:x'}];assert.equal(C.valid(v),false)});
test('type, search, genre, and saved filters combine',()=>{const esme=content.worlds.find(s=>s.id==='esme-morcant');assert.ok(C.matches(esme,{kind:'character',query:'ESME',category:'original',saved:['esme-morcant']}));assert.equal(C.matches(esme,{kind:'scenario'}),false);assert.equal(C.matches(esme,{saved:[]}),false);assert.ok(C.matches(content.worlds.find(s=>s.id==='wolves-old-blood'),{category:'fantasy'}))});
test('mood picker gives exact matches before partial matches',()=>{const r=C.recommend(content.worlds,{setting:'modern',connection:'established',intensity:'devastating'});assert.equal(r.exact,true);assert.deepEqual(r.results.map(r=>r.story.id),['esme-morcant']);assert.equal(r.results[0].matched.length,3)});
test('gentle selection never silently labels a devastating story an exact match',()=>{const r=C.recommend(C.mainStories(content),{setting:'modern',intensity:'gentle'});assert.equal(r.exact,true);assert.deepEqual(r.results.map(r=>r.story.id),['isaiah-bennett','back-stairs']);assert.ok(r.results.every(({story})=>story.moods.intensity==='gentle'))});
test('partial matches are labeled and zero matches return an empty set',()=>{const r=C.recommend(content.worlds,{setting:'fantasy',connection:'established',intensity:'gentle'});assert.equal(r.exact,false);assert.ok(r.results.every(x=>!x.exact));const none=C.recommend([content.worlds.find(s=>s.id==='esme-morcant')],{connection:'strangers'});assert.equal(none.results.length,0);assert.equal(none.exact,false)});
test('skipped questions still produce suggestions; unknown choices are ignored',()=>{assert.equal(C.recommend(content.worlds,{setting:'any'}).chosen,0);assert.equal(C.recommend(content.worlds,{}).results.length,3)});
test('JSON export roundtrip retains extended data',()=>{const v=C.normalize(JSON.parse(JSON.stringify(content)));assert.deepEqual(v.worlds,content.worlds);assert.deepEqual(v.home,content.home);assert.deepEqual(v.graveyard,content.graveyard)});
test('Spotify share links resolve only to the official playlist player',()=>{const id='3n5ioFxaOK3Pct2NUO63lJ';for(const path of ['playlist/','embed/playlist/','intl-en/playlist/']){const p=C.spotifyPlaylist('https://open.spotify.com/'+path+id+'?si=share#test');assert.equal(p.url,'https://open.spotify.com/playlist/'+id);assert.equal(p.embedUrl,'https://open.spotify.com/embed/playlist/'+id+'?theme=0')}for(const bad of ['','javascript:alert(1)','http://open.spotify.com/playlist/'+id,'https://open.spotify.com.evil.test/playlist/'+id,'https://user@open.spotify.com/playlist/'+id,'https://open.spotify.com/track/'+id,'https://open.spotify.com/playlist/short'])assert.equal(C.spotifyPlaylist(bad),null)});
test('older home settings gain an empty Spotify slot without changing the original note',()=>{const old=C.clone(content);delete old.home.spotifyTitle;delete old.home.spotifyNote;delete old.home.spotifyUrl;const normalized=C.normalize(old);assert.equal(normalized.home.spotifyUrl,'');assert.equal(normalized.home.note,old.home.note);assert.ok(C.valid(normalized))});
test('invalid Spotify imports fail while an intentionally empty playlist is valid',()=>{const draft=C.clone(content);draft.home.spotifyUrl='https://example.com/playlist';assert.equal(C.valid(draft),false);draft.home.spotifyUrl='';assert.equal(C.valid(draft),true)});
test('story and world companion links reject unsafe imports',()=>{for(const key of ['worlds','collections']){const draft=C.clone(content);draft[key][0].websiteUrl='javascript:alert(1)';assert.equal(C.valid(draft),false);draft[key][0].websiteUrl='https://s0ftreset.github.io/afterpages/#/';assert.equal(C.valid(draft),true)}});
test('dated milestones and companion links survive backup normalization',()=>{const restored=C.normalize(JSON.parse(JSON.stringify(content)));const n=restored.worlds.find(s=>s.id==='no-saints-here');assert.equal(n.chatMilestone,'54k chats');assert.ok(n.statsNote.includes('2026'));assert.equal(n.cast.length,6);assert.equal(n.websiteUrl,'https://s0ftreset.github.io/afterpages/#/');const old=C.clone(content);delete old.worlds[0].chatMilestone;delete old.worlds[0].statsNote;delete old.worlds[0].websiteUrl;assert.ok(C.valid(old));});
test('scene requests stay unavailable until an inbox is configured, and pauses take precedence',()=>{assert.equal(C.requestMode({requestStatus:'open'}),'unconnected');assert.equal(C.requestMode({requestFormUrl:'https://tally.so/r/example'}),'hosted');assert.equal(C.requestMode({requestEndpoint:'https://formspree.io/f/example'}),'inline');assert.equal(C.requestMode({requestStatus:'paused',requestEndpoint:'https://formspree.io/f/example'}),'paused');for(const endpoint of ['https://formspree.io.evil.test/f/abc','https://user:secret@formspree.io/f/abc','https://formspree.io/api/0/forms','javascript:alert(1)'])assert.equal(C.requestEndpoint(endpoint),'')});
test('request delivery never attempts network access while unconfigured or paused',async()=>{const send=()=>{throw new Error('Network should not run')};await assert.rejects(C.submitRequest({}, {subject:'Bot',scene:'A scene'},send),/Inbox unavailable/);await assert.rejects(C.submitRequest({requestStatus:'paused',requestEndpoint:'https://formspree.io/f/example'}, {subject:'Bot',scene:'A scene'},send),/Inbox unavailable/)});
test('request delivery distinguishes confirmed acceptance, rejection, and network failure',async()=>{const home={requestEndpoint:'https://formspree.io/f/example'},payload={subject:'Bot',scene:'A scene'};assert.equal(await C.submitRequest(home,payload,async()=>({ok:true,json:async()=>({ok:true})})),true);await assert.rejects(C.submitRequest(home,payload,async()=>({ok:false})),/not confirmed/);await assert.rejects(C.submitRequest(home,payload,async()=>({ok:true,json:async()=>({errors:[{}]})})),/not confirmed/);await assert.rejects(C.submitRequest(home,payload,async()=>{throw new Error('Offline')}),/Offline/)});
test('anime is isolated from the main shelf without hiding book fandoms',()=>{const anime=C.animeStories(content);assert.deepEqual(anime.map(s=>s.id),['musutafu-heights','naruto-timeline-breaker']);const main=C.mainStories(content);assert.equal(main.length,C.publicContent(content).worlds.length-anime.length);assert.ok(main.some(s=>s.id==='fourth-wing-let-canon-bleed'));assert.ok(main.some(s=>s.id==='restoration-season'));for(const story of anime){assert.ok(!main.some(s=>s.id===story.id));assert.ok(!content.collections.filter(C.onMain).some(w=>w.id===story.worldId));}assert.ok(content.collections.filter(C.onMain).some(w=>w.id==='anime'));assert.ok(C.recommend(main,{setting:'fandom'}).results.every(r=>C.onMain(r.story)));});
test('folder placement survives exports and existing story URLs stay available',()=>{const restored=C.normalize(JSON.parse(JSON.stringify(content)));assert.deepEqual(C.animeStories(restored),C.animeStories(content));for(const s of C.animeStories(restored))assert.ok(restored.collections.some(w=>w.id===s.worldId));assert.equal(restored.collections.find(w=>w.id==='anime').folderUrl,'https://dreamjourneyai.com/app/folder/d826bdf6-3a5d-427e-953c-990b4d231db8');const old=C.clone(content);old.worlds.forEach(s=>delete s.shelf);assert.equal(C.mainStories(C.normalize(old)).length,C.publicContent(content).worlds.length);});
test('folder imports reject unknown placement and unsafe external links',()=>{const v=C.clone(content);v.worlds[0].shelf='other';assert.equal(C.valid(v),false);delete v.worlds[0].shelf;v.collections.find(w=>w.id==='anime').folderUrl='javascript:alert(1)';assert.equal(C.valid(v),false);});

test('uploaded catalog edits and new links are preserved together',()=>{const get=id=>content.worlds.find(s=>s.id===id);for(const id of ['after-hours','feedback','hollowmere'])assert.equal(get(id),undefined);assert.equal(get('back-stairs').cast.length,3);assert.ok(get('back-stairs').image.endsWith('/Names.png'));assert.equal(get('yours-privately').artworkRatio,'3 / 2');for(const [id,uuid] of Object.entries({'dead-kings':'69ece87b-fa82-4ac9-8bb9-c7f914dad69b','wolves-old-blood':'ab34c0cf-74f8-47c6-b977-fe4cc4125df3','orchard-house':'f52436fd-cd8d-46e7-92b6-2d6d8019b0b4','until-death-my-darling':'3bb96b90-9a48-4fda-bff1-b88cbb9be22c','kang-jae-min':'a78784d6-63b8-4e87-bb6d-b14b4e442df1','elyndor-living-realm':'8024efc5-5a05-4e04-a414-5350b621de3e'}))assert.equal(get(id).url,'https://dreamjourneyai.com/app/creation/'+uuid);assert.equal(get('elyndor-living-realm').worldId,'elyndor');assert.equal(content.collections.find(w=>w.id==='elyndor').websiteUrl,'https://s0ftreset.github.io/HouseOfNyxandJuni/#home');});

test('gallery photos survive export, older backups open, and invalid photo records are rejected',()=>{
  const backup=C.clone(content);
  delete backup.gallery;
  assert.deepEqual(C.normalize(backup).gallery,[]);
  assert.deepEqual(C.normalize(content).gallery,content.gallery);
  for(const photo of content.gallery) if(photo.image.startsWith('assets/')) assert.ok(fs.existsSync(photo.image),photo.image);
  for(const invalid of [{image:'data:image/svg+xml,bad'},{storyId:'missing-story'},{alt:' '}]) {
    const draft=C.clone(content);
    Object.assign(draft.gallery[0],invalid);
    assert.equal(C.valid(draft),false);
  }
});

test('a large camera roll can contain standalone photos and linked story photos together', () => {
  const draft = C.clone(content);
  for (let index = 0; index < 250; index++) {
    draft.gallery.push({...draft.gallery[0], id: 'standalone-' + index, storyId: ''});
  }
  assert.deepEqual(C.normalize(draft).gallery, draft.gallery);
});

test('adult content and inherited adult worlds stay out of public browsing and linked previews',()=>{
 const draft=C.normalize(content);
 draft.worlds.find(s=>s.id==='rhydan-dunmere').adult=true;
 draft.collections.find(w=>w.id==='elyndor').adult=true;
 draft.worlds.find(s=>s.id==='musutafu-heights').adult=true;
 draft.notes.push({id:'adult-note',title:'Private preview',description:'Preview',storyId:'rhydan-dunmere'});
 const restored=C.normalize(JSON.parse(JSON.stringify(draft)));
 const publicData=C.publicContent(restored);
 assert.ok(!C.mainStories(restored).some(s=>s.id==='rhydan-dunmere'||s.worldId==='elyndor'));
 assert.ok(!C.animeStories(restored).some(s=>s.id==='musutafu-heights'));
 assert.ok(!publicData.gallery.some(p=>p.storyId==='rhydan-dunmere'||p.storyId==='rhaevor-veyr'));
 assert.ok(!publicData.notes.some(n=>n.id==='adult-note'));
 assert.ok(!publicData.collections.some(w=>w.id==='elyndor'));
 assert.ok(C.isAdult(restored.worlds.find(s=>s.id==='rhaevor-veyr'),restored));
 const wrong=C.clone(draft);wrong.worlds[0].adult='false';assert.equal(C.valid(wrong),false);
});


test('optional FictionLab profile survives exports and rejects unsafe links',()=>{const draft=C.clone(content);assert.equal(C.normalize(draft).fictionLabUrl,content.fictionLabUrl);delete draft.fictionLabUrl;assert.ok(C.valid(draft));draft.fictionLabUrl='';assert.ok(C.valid(draft));draft.fictionLabUrl='javascript:alert(1)';assert.equal(C.valid(draft),false)});

test('the private inbox accepts bot requests and notes and rejects blank or unknown mail', async()=>{
 const home={requestEndpoint:'https://formspree.io/f/example'};
 const sent=[];
 const send=async(url,options)=>{
  assert.equal(url,home.requestEndpoint);
  sent.push(JSON.parse(options.body));
  return {ok:true,json:async()=>({ok:true})};
 };
 for(const subject of ['Bot request','Just yapping']){
  const payload={subject,message:'Hello Juni',handle:''};
  await C.submitRequest(home,payload,send);
  assert.deepEqual(sent.at(-1),payload);
  await assert.rejects(C.submitRequest(home,{subject,message:'   '},send));
  await assert.rejects(C.submitRequest({...home,requestStatus:'paused'},payload,send));
 }
 await assert.rejects(C.submitRequest(home,{subject:'Unknown',message:'hello'},send));
 assert.equal(sent.length,2);
});

test('the Hemlock Ridge series links all four releases in volume order',()=>{
 const volumes=C.mainStories(content).filter(s=>s.worldId==='hemlock-ridge');
 assert.deepEqual(volumes.map(s=>s.id),['cody-hensley','garrett-briggs','isaiah-bennett','jesse-callahan']);
 assert.equal(new Set(volumes.map(s=>s.url)).size,4);
 assert.ok(volumes.every(s=>s.image && s.url.startsWith('https://dreamjourneyai.com/creation/')));
});
test('After dark releases stay off public shelves, including saved results and request choices',()=>{
 const visible=C.publicContent(content), main=C.mainStories(content);
 for(const id of ['itsuki-shiranui','reika-shiranui','ronan-khoury']){
  const s=content.worlds.find(s=>s.id===id);
  assert.ok(s?.url && s.image && C.isAdult(s,content));
  assert.ok(!visible.worlds.some(w=>w.id===id));
  assert.ok(!main.some(w=>C.matches(w,{saved:[id]})));
  assert.ok(!C.animeStories(content).some(w=>w.id===id));
 }
});
