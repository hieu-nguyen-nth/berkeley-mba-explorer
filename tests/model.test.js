const test=require("node:test"), assert=require("node:assert/strict"), data=require("../src/content.js"), createModel=require("../src/model.js");
const m=createModel(data);
test("unique IDs and valid content references",()=>{
  for(const list of [data.personas,data.phases,data.opportunities,data.questions]) assert.equal(new Set(list.map(x=>x.id)).size,list.length);
  assert.equal(data.personas.length,10); assert.equal(data.phases.length,6);
  for(const o of data.opportunities) {assert.match(o.source,/^https:\/\//);assert.ok(o.description&&o.why&&o.access);}
  for(const p of data.personas){
    for(const id of p.opps) assert.ok(m.opportunityById[id],p.id+":"+id);
    for(const q of data.questions)for(const tag of p.match[q.id]||[])assert.ok(q.options.some(v=>v.id===tag),p.id+":"+tag);
  }
  for(const p of data.phases) for(const id of p.opps) assert.ok(m.opportunityById[id],id);
});
test("all 20 sample weeks have five daily periods, protected core sessions and weekend coursework",()=>{
  for(const p of data.personas){
    const a=m.week(p.id,"fall-a"),b=m.week(p.id,"fall-b");
    for(const w of [a,b]) {
      assert.equal(w.length,7);
      assert.equal(data.periods.length,5);
      assert.ok(w.every(day=>day.length===data.periods.length));
      assert.equal(w.flat().length,35);
      for(const block of w.flat()){assert.ok(m.opportunityById[block.opportunity],p.id+":"+block.opportunity);assert.ok(data.categories.some(c=>c.id===block.category));}
      for(let day=0;day<4;day++) for(const slot of [0,2]){
        assert.equal(w[day][slot].opportunity,"core",p.id+" weekday core");
        assert.equal(w[day][slot].category,"academic");
        assert.equal(w[day][slot].personalized,false);
      }
      assert.equal(w.flat().filter(b=>b.opportunity==="core").length,8);
      assert.ok(w.slice(0,4).some(day=>day[1].opportunity==="study"||day[3].opportunity==="study"));
      for(const day of [5,6]){
        assert.ok(w[day].filter(b=>b.category==="academic").length>=2,p.id+" weekend coursework");
        assert.ok(w[day].some(b=>/homework/i.test(b.title)),p.id+" weekend homework");
      }
      assert.ok(w.flat().filter(b=>b.category==="rest"||b.category==="community").length>=6);
      assert.ok(w.flat().some(b=>b.personalized));
    }
    for(const phaseId of ["fall-a","fall-b"]){
      const week=m.week(p.id,phaseId);
      for(const [slot,overlay] of Object.entries(p.overlays[phaseId])){
        const [day,period]=slot.split("-").map(Number);
        assert.ok(day>=0&&day<7&&period>=0&&period<5);
        assert.ok(!(day<4&&[0,2].includes(period)),"persona overlays must not replace core classes");
        assert.ok(!(day>=1&&day<=4&&period===4),"persona overlays must not replace shared evening rhythm");
        assert.equal(week[day][period].title,overlay.title,"all persona overlays retained");
      }
    }
    // Both terms share Tuesday speakers, optional Thursday BOTW and a free Friday evening.
    for(const [week,community] of [[a,"story-salon"],[b,"cf"]]){
      assert.ok(week[0][4].personalized,p.id+" Monday industry / social focus");
      assert.equal(week[1][4].opportunity,"speaker-series");
      assert.equal(week[2][4].opportunity,community);
      assert.equal(week[2][4].title,community==="story-salon"?"Story Salon (monthly)":"Consumption Function (monthly)");
      assert.equal(week[3][4].opportunity,"botw");
      assert.equal(week[4][4].category,"rest");
      assert.equal(week[4][4].opportunity,"outdoors");
      assert.equal(week.flat().filter(x=>["story-salon","cf","affinity-event"].includes(x.opportunity)).length,1);
      assert.equal(week.flat().filter(x=>x.opportunity==="speaker-series").length,1);
    }
    assert.notDeepEqual(a,b);assert.equal(m.week(p.id,"winter"),null);
    for(const phase of data.phases) assert.ok(m.relevant(p.id,phase.id).length>0);
  }
});
test("recommendation no answers and geography only return browse fallback",()=>{
  assert.deepEqual(m.rank({}),[]);assert.deepEqual(m.rank({geography:["us"]}),[]);assert.deepEqual(m.rank({roles:["unsure"]}),[]);
});
test("role signal outranks industry and explains matches; multi-path preserved",()=>{
  assert.equal(m.rank({roles:["banking"],industries:["tech"]})[0].persona.id,"finance");
  assert.equal(m.rank({roles:["consulting"]})[0].persona.id,"consultant");
  assert.equal(m.rank({roles:["product"]})[0].persona.id,"product");
  const mixed=m.rank({roles:["consulting","banking"]});assert.ok(mixed.some(x=>x.persona.id==="finance"));assert.ok(mixed.some(x=>x.persona.id==="consultant"));assert.ok(mixed[0].reasons.length);
});
test("uncertain toggles are mutually exclusive; bad values are dropped",()=>{
  let a=m.toggleAnswer({},"roles","unsure");a=m.toggleAnswer(a,"roles","product");assert.deepEqual(a.roles,["product"]);a=m.toggleAnswer(a,"roles","consulting");assert.deepEqual(a.roles,["product","consulting"]);a=m.toggleAnswer(a,"roles","unsure");assert.deepEqual(a.roles,["unsure"]);assert.deepEqual(m.normalizeAnswers({roles:["bogus","product","product"]}).roles,["product"]);
});
test("state milestones, unique visits, bookmark toggle, malformed persistence",()=>{
  const s=m.fresh();m.visitPersona(s,"product","fall-b");m.visitPersona(s,"product","fall-a");assert.equal(s.visitedPersonas.length,1);m.visitPersona(s,"consultant","fall-a");assert.ok(s.completed.includes("compare"));m.visitExperience(s,"case");m.visitExperience(s,"case");assert.equal(s.visitedExperiences.length,1);assert.equal(m.toggleSaved(s,"case"),true);assert.equal(m.toggleSaved(s,"case"),false);assert.equal(m.sanitize({lastPersona:"fake",saved:["case","fake","case"]}).lastPersona,null);assert.deepEqual(m.sanitize({saved:["case","fake","case"]}).saved,["case"]);
});
test("suggestions cover multiple selected primary roles before adjacent alternatives",()=>{
  const picked=m.recommend({goals:["switch"],roles:["product","consulting"],industries:["tech"],activities:["projects"],lifestyle:["travel"]});
  assert.equal(picked.length,3);assert.ok(picked.some(x=>x.persona.id==="product"));assert.ok(picked.some(x=>x.persona.id==="consultant"));
  assert.deepEqual(m.recommend({}),[]);
});

test("all ten personas have career club suggestions and unbiased affinity access",()=>{
  const affinity=data.clubs.filter(c=>c.type==="Affinity");
  assert.equal(affinity.length,10);
  for(const p of data.personas){
    const rows=m.clubMatches(p.id,{roles:[p.match.roles[0]],geography:["us"]});
    assert.ok(rows.some(r=>r.score>0&&["Industry","Function"].includes(r.club.type)),p.id);
    const community=m.clubMatches(p.id,{roles:[p.match.roles[0]]},"Affinity");
    assert.equal(community.length,affinity.length);
    assert.ok(community.every(r=>r.score===0&&!r.reasons.length));
  }
  assert.ok(m.clubMatches("product",{},"Industry","technology").some(r=>r.club.id==="tech"));
});

test("experience maps, source links and credited real photos have valid references",()=>{
  const fs=require("node:fs"),path=require("node:path");
  const images=path.join(__dirname,"../src/images");
  assert.equal(new Set(data.locations.map(l=>l.id)).size,data.locations.length);
  for(const l of data.locations){
    assert.ok(l.lat>=37&&l.lat<=39&&l.lon>=-123&&l.lon<=-121);
    assert.match(l.source,/^https:\/\//);
    for(const id of l.opps) assert.ok(m.opportunityById[id],id);
    if(l.photo) assert.ok(data.photoCredits[l.photo]);
  }
  for(const [id,key] of Object.entries(data.photos)){
    assert.ok(m.opportunityById[id]);assert.ok(data.photoCredits[key]);
  }
  for(const [key,p] of Object.entries(data.photoCredits)){
    assert.ok(p.credit&&p.label);assert.match(p.url,/^https:\/\//);
  }
  if(fs.existsSync(images))assert.ok(fs.readdirSync(images).every(name=>["real","licensed"].includes(name)));
  for(const group of data.tripGroups)for(const id of group.ids){
    assert.ok(m.opportunityById[id],id);
    assert.ok(data.locations.some(l=>l.opps.includes(id)),id);
  }
});


test("photos meet quality floor and public assets are licensed and hash-pinned",()=>{
  const path=require("node:path");
  const {selectPhotoAssets,MIN_WIDTH,MIN_HEIGHT}=require("../src/photo-assets");
  const root=path.join(__dirname,"../src/images");
  const local=selectPhotoAssets(root,data);
  const publicBuild=selectPhotoAssets(root,data,{publicOnly:true});
  assert.equal(local.rejected.length,0,JSON.stringify(local.rejected));
  assert.equal(publicBuild.rejected.length,0,JSON.stringify(publicBuild.rejected));
  for(const asset of local.assets)assert.ok(asset.dimensions.width>=MIN_WIDTH&&asset.dimensions.height>=MIN_HEIGHT);
  assert.deepEqual(publicBuild.assets.map(asset=>asset.key),Object.keys(data.publicPhotoCredits).sort());
  assert.ok(publicBuild.assets.every(asset=>asset.licensed&&asset.credit.licenseUrl&&asset.credit.sha256));
  assert.ok(!publicBuild.assets.some(asset=>asset.key==="study"||asset.key==="freehouse"));
});

test("low-resolution, uncredited and hash-mismatched photos cannot enter public build",()=>{
  const fs=require("node:fs"),path=require("node:path"),os=require("node:os");
  const {selectPhotoAssets}=require("../src/photo-assets");
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"mba-photo-test-"));
  try{
    fs.mkdirSync(path.join(dir,"real"));
    fs.mkdirSync(path.join(dir,"licensed"));
    const low=Buffer.alloc(24);
    Buffer.from([137,80,78,71,13,10,26,10]).copy(low);
    low.write("IHDR",12);low.writeUInt32BE(256,16);low.writeUInt32BE(170,20);
    fs.writeFileSync(path.join(dir,"real","study.png"),low);
    const sample=fs.readFileSync(path.join(__dirname,"../src/images/licensed/doe.jpg"));
    fs.writeFileSync(path.join(dir,"licensed","doe.jpg"),Buffer.concat([sample,Buffer.from("changed")]));
    fs.writeFileSync(path.join(dir,"licensed","uncredited.jpg"),sample);
    fs.writeFileSync(path.join(dir,"real","classroom.jpg"),sample);
    const local=selectPhotoAssets(dir,data);
    assert.equal(local.assets.length,1);
    assert.equal(local.assets[0].key,"classroom");
    assert.ok(local.rejected.some(r=>r.reason.includes("resolution")));
    const publicBuild=selectPhotoAssets(dir,data,{publicOnly:true});
    assert.equal(publicBuild.assets.length,0);
    assert.ok(publicBuild.rejected.some(r=>r.reason.includes("hash mismatch")));
    assert.ok(publicBuild.rejected.some(r=>r.reason.includes("no approved credit")));
  } finally {fs.rmSync(dir,{recursive:true,force:true});}
});

test("curated resources are discoverable and use stable valid references",()=>{
  const ids=new Set(data.resources.map(r=>r.id));
  assert.equal(ids.size,data.resources.length);
  for(const r of data.resources){
    assert.ok(r.title&&r.topic&&r.kind&&r.description&&r.where&&r.access);
    assert.match(r.url,/^https:\/\//);
  }
  for(const p of data.personas){
    assert.ok(data.personaResources[p.id]?.length>=3,p.id);
  }
  for(const [mapping,valid] of [
    [data.personaResources,new Set(data.personas.map(p=>p.id))],
    [data.experienceResources,new Set(data.opportunities.map(o=>o.id))],
    [data.clubResources,new Set(data.clubs.map(c=>c.id))]
  ])for(const [id,refs] of Object.entries(mapping)){
    assert.ok(valid.has(id),id);
    for(const ref of refs)assert.ok(ids.has(ref),ref);
  }
  assert.ok(data.resources.some(r=>r.kind==="Watch"&&r.url===data.sources.recordings));
  assert.ok(data.resources.some(r=>r.url===data.sources.bio&&r.kind==="Watch"));
  assert.ok(data.resources.some(r=>r.kind==="Listen"));
});
