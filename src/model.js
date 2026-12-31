/* Pure domain model, separated for testing and future adapters. */
function createModel(data) {
  const personaById=Object.fromEntries(data.personas.map(p=>[p.id,p]));
  const opportunityById=Object.fromEntries(data.opportunities.map(o=>[o.id,o]));
  const phaseById=Object.fromEntries(data.phases.map(p=>[p.id,p]));
  const uniq = a => [...new Set(a)];
  const milestones = [
    {id:"discover",label:"Choose your route",description:"Browse paths or finish interest discovery."},
    {id:"persona",label:"Meet a possible you",description:"Open any persona."},
    {id:"week",label:"See a week in your life",description:"Explore a Fall A or Fall B representative week."},
    {id:"experience",label:"Find something new",description:"Open an experience from a journey."},
    {id:"compare",label:"Explore another route",description:"Open a second, different persona."}
  ];
  function normalizeAnswers(input={}) {
    if(!input||typeof input!=="object") input={};
    return Object.fromEntries(data.questions.map(q=>{
      const allowed=new Set(q.options.map(o=>o.id));
      const values=Array.isArray(input[q.id])?uniq(input[q.id].filter(x=>allowed.has(x))):[];
      return [q.id,values.length>1?values.filter(x=>x!=="unsure"):values];
    }));
  }
  function toggleAnswer(input,qid,value){
    const answers=normalizeAnswers(input), question=data.questions.find(q=>q.id===qid);
    if(!question||!question.options.some(o=>o.id===value)) return answers;
    const current=answers[qid];
    answers[qid]=current.includes(value)?current.filter(x=>x!==value):value==="unsure"?["unsure"]:[...current.filter(x=>x!=="unsure"),value];
    return answers;
  }
  function rank(input){
    const answers=normalizeAnswers(input), meaningful=data.questions.filter(q=>q.weight>0).some(q=>answers[q.id].some(v=>v!=="unsure"));
    if(!meaningful) return [];
    const rows=data.personas.map(persona=>{
      let score=0; const matches=[];
      for(const q of data.questions){
        const selected=answers[q.id].filter(v=>v!=="unsure");
        const intersection=selected.filter(tag=>(persona.match[q.id]||[]).includes(tag));
        if(q.weight>0&&intersection.length){
          score+=q.weight*intersection.length/selected.length;
          matches.push(...intersection.map(id=>({label:q.options.find(o=>o.id===id).label,weight:q.weight,question:q.id})));
        }
      }
      if(persona.id==="explorer"&&answers.roles.includes("unsure")){score+=3;matches.push({label:"Still exploring",weight:3,question:"roles"});}
      return {persona,score,reasons:uniq(matches.sort((a,b)=>b.weight-a.weight).map(m=>m.label)).slice(0,3)};
    }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score||data.personas.indexOf(a.persona)-data.personas.indexOf(b.persona));
    return rows;
  }
  // Intentionally diversify the first recommendations across explicitly selected main roles.
  // Keep full scored results available; this is a presentation policy, not an aptitude measure.
  function recommend(input,limit=3){
    const ranked=rank(input),answers=normalizeAnswers(input);
    const primary=ranked.filter(r=>answers.roles.includes(r.persona.match.roles[0]));
    const first=[],covered=new Set();
    for(const row of primary){
      const role=row.persona.match.roles[0];
      if(!covered.has(role)&&first.length<limit){covered.add(role);first.push(row);}
    }
    for(const row of ranked){if(first.length>=limit)break;if(!first.includes(row))first.push(row);}
    return first;
  }
  function week(personaId,phaseId) {
    const p=personaById[personaId]; if(!p||!["fall-a","fall-b"].includes(phaseId)) return null;
    const overlay=p.overlays[phaseId]||{};
    return data.base.map((day,di)=>day.map((block,pi)=>{
      let shared=block;
      if(di===2&&pi===4&&phaseId==="fall-b")shared={title:"Affinity gathering if held",category:"community",opportunity:"affinity-event"};
      if(di===4&&pi===4&&phaseId==="fall-b")shared={title:"CF if held / dinner",category:"community",opportunity:"cf"};
      // Protect both weekday core sessions even if content adds a conflicting overlay.
      const coreSlot=di<4&&(pi===0||pi===2);
      const custom=coreSlot?null:overlay[di+"-"+pi];
      return {...shared,...(custom||{}),day:di,period:pi,personalized:!!custom};
    }));
  }
  function relevant(personaId,phaseId) {
    const p=personaById[personaId], phase=phaseById[phaseId];
    let ids=phase?.opps||[];
    if(p&&["fall-a","fall-b"].includes(phaseId)){
      const custom=Object.values(p.overlays[phaseId]||{}).map(b=>b.opportunity);
      ids=uniq([...custom,...p.opps,...ids,"lunch","lunch-company","story-salon","botw","affinity-event","cf","tech-week","hike","city"]);
    } else if(p) ids=uniq([...ids,"affinity"]);
    return ids.map(id=>opportunityById[id]).filter(Boolean);
  }
  function clubMatches(personaId,input={},type="all",query=""){
    const p=personaById[personaId],answers=normalizeAnswers(input);
    const interest=new Set(Object.entries(answers).filter(([key])=>key!=="geography").flatMap(([,values])=>values).filter(x=>x!=="unsure"));
    const q=String(query).trim().toLowerCase();
    return data.clubs.filter(c=>(type==="all"||c.type===type)&&(!q||(c.name+" "+c.description+" "+c.type).toLowerCase().includes(q))).map((club,index)=>{
      const pathMatch=!!p&&club.personas.includes(p.id);
      const matched=club.type==="Affinity"?[]:club.tags.filter(t=>interest.has(t));
      const reasons=[...(pathMatch?[p.title]:[]),...matched.map(t=>data.questions.flatMap(q=>q.options).find(o=>o.id===t)?.label||t)];
      return {club,score:(pathMatch?5:0)+matched.length*3,reasons:uniq(reasons).slice(0,3),index};
    }).sort((a,b)=>b.score-a.score||a.index-b.index);
  }
  function fresh(){
    return {answers:normalizeAnswers(),lastPersona:null,lastPhase:"fall-a",saved:[],visitedPersonas:[],visitedExperiences:[],completed:[],feedback:[]};
  }
  function sanitize(input) {
    const s=fresh();if(!input||typeof input!=="object")return s;
    s.answers=normalizeAnswers(input.answers);
    s.lastPersona=personaById[input.lastPersona]?input.lastPersona:null;
    s.lastPhase=phaseById[input.lastPhase]?input.lastPhase:"fall-a";
    const valid=(arr,map)=>Array.isArray(arr)?uniq(arr.filter(x=>typeof x==="string"&&map[x])):[];
    s.saved=valid(input.saved,opportunityById);
    s.visitedPersonas=valid(input.visitedPersonas,personaById);
    s.visitedExperiences=valid(input.visitedExperiences,opportunityById);
    s.completed=Array.isArray(input.completed)?uniq(input.completed.filter(x=>milestones.some(m=>m.id===x))):[];
    s.feedback=Array.isArray(input.feedback)?input.feedback.slice(-15).filter(f=>f&&Number.isInteger(f.rating)&&f.rating>=1&&f.rating<=5).map(f=>({rating:f.rating,discovered:["yes","no","unsure"].includes(f.discovered)?f.discovered:"unsure",comment:String(f.comment||"").slice(0,500),time:String(f.time||"")})):[];
    return s;
  }
  function complete(s,id){ if(milestones.some(m=>m.id===id)&&!s.completed.includes(id))s.completed.push(id); }
  function visitPersona(s,id,phase){
    if(!personaById[id])return;
    s.lastPersona=id;s.lastPhase=phaseById[phase]?phase:"fall-a";
    s.visitedPersonas=uniq([...s.visitedPersonas,id]);complete(s,"discover");complete(s,"persona");
    if(s.visitedPersonas.length>1)complete(s,"compare");
  }
  function visitExperience(s,id){if(opportunityById[id]){s.visitedExperiences=uniq([...s.visitedExperiences,id]);complete(s,"experience");}}
  function toggleSaved(s,id){if(!opportunityById[id])return false;const exists=s.saved.includes(id);s.saved=exists?s.saved.filter(x=>x!==id):[...s.saved,id];return !exists;}
  return {data,personaById,opportunityById,phaseById,milestones,normalizeAnswers,toggleAnswer,rank,recommend,week,relevant,clubMatches,fresh,sanitize,complete,visitPersona,visitExperience,toggleSaved};
}
if(typeof module!=="undefined") module.exports=createModel;
