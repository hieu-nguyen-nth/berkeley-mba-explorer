(() => {
  "use strict";
  const M=createModel(CONTENT), D=CONTENT, $=id=>document.getElementById(id);
  const STORE="berkeley-explorer-v01", esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const icon=name=>'<span class="icon" aria-hidden="true">'+(PIXEL_ICONS[name]||PIXEL_ICONS.star)+'</span>';
  const chip=(label,cls="")=>'<span class="chip '+cls+'">'+esc(label)+'</span>';
  const cat=id=>D.categories.find(c=>c.id===id)||D.categories[0];
  const personaIcons={consultant:"briefcase",product:"sparkle",strategist:"compass",leader:"flag",commercial:"heart",finance:"briefcase",investor:"star",founder:"sun",specialist:"building",explorer:"map"};
  const bearPattern=[
    "..bb........bb....",
    ".bBBb......bBBb...",
    ".bBBbbbbbbbbBBb...",
    "..bBBBBBBBBBBb....",
    "..bBBBBBBBBBBb....",
    ".bBBBBBBBBBBBBb...",
    ".bBBkBBBBBkBBBb...",
    ".bBBktTTTtkBBBb...",
    ".bBBTTTTTTTBBBb...",
    "..bBTTkTkTTBBb....",
    "...bBBBBBBBBb.....",
    "...bggggggggb.....",
    "..bgggGGgggggb....",
    ".bBgggGGgggggBb...",
    ".bBgggGGgggggBb...",
    "..bggggggggggb....",
    "...bNNNNNNNNb.....",
    "...bNNb..bNNb.....",
    "..bBBBb..bBBBb....",
    "..bbbbb..bbbbb...."
  ];
  const palette={b:"#472b20",B:"#9e643a",T:"#e4b47e",t:"#bc8658",k:"#24191a",g:"#003057",G:"#FDB515",N:"#15394e"};
  function bear(size="standard"){return '<div class="bear" role="img" aria-label="Original pixel bear guide inspired by Oski">'+bearPattern.map(row=>row.padEnd(18,".").slice(0,18).split("").map(c=>'<i style="'+(palette[c]?'background:'+palette[c]:'')+'"></i>').join("")).join("")+'</div>';}
  let usableStorage=true, savedState;
  try {savedState=JSON.parse(localStorage.getItem(STORE)||"null");localStorage.setItem(STORE+"-test","1");localStorage.removeItem(STORE+"-test");}catch{usableStorage=false;}
  let state=M.sanitize(savedState), quizIndex=0, personaQuery="", experienceQuery="", ecosystemFilter="all", clubPersona=null, clubType="all", clubQuery="", resourceTopic="all", resourceQuery="", mapLocation="haas", mapLoaded=true, screen={name:"home"}, toastTimer, lastDialogFocus=null, feedbackDraft={rating:"",discovered:"",comment:""};
  function persist(){if(usableStorage){try{localStorage.setItem(STORE,JSON.stringify(state));}catch{usableStorage=false;}}}
  function toast(message){$("toast").textContent=message;$("toast").classList.add("visible");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("visible"),2800);}
  function readRoute(){const parts=location.hash.replace(/^#\/?/,"").split("/");if(parts[0]==="journey"&&M.personaById[parts[1]])return {name:"journey",id:parts[1],phase:M.phaseById[parts[2]]?parts[2]:"fall-a"};if(["home","quiz","personas","results","experiences","haas","trips","map","resources","trail"].includes(parts[0]))return {name:parts[0]};return {name:"home"};}
  function route(name,id,phase){
    const newHash="#/"+name+(id?"/"+id:"")+(phase?"/"+phase:"");
    if(location.hash===newHash){changeRoute(false);return;}location.hash=newHash;
  }
  function changeRoute(scroll=true){
    screen=readRoute();
    if(screen.name==="personas"){M.complete(state,"discover");persist();}
    if(screen.name==="haas"&&clubPersona===null)clubPersona=state.lastPersona||M.recommend(state.answers)[0]?.persona.id||"";
    if(screen.name==="journey"){M.visitPersona(state,screen.id,screen.phase);persist();}
    render();
    if(scroll){window.scrollTo({top:0,behavior:"instant"});$("main-content").focus({preventScroll:true});}
  }
  function btn(label,action,style="",iconName="",extra=""){return '<button type="button" class="btn '+style+'" data-action="'+action+'" '+extra+'>'+(iconName?icon(iconName):"")+esc(label)+'</button>';}
  function navButton(name,label,mobile,iconName){let active=screen.name===name||(name==="haas"&&["experiences","trips","map","resources"].includes(screen.name))||(name==="personas"&&["results","journey","quiz"].includes(screen.name));return '<button type="button" class="'+(active?"active":"")+'" '+(active?'aria-current="page"':'')+' data-action="nav" data-target="'+name+'">'+icon(iconName)+'<span class="desktop-label">'+label+'</span><span class="mobile-label">'+mobile+'</span></button>';}
  function renderHeader(){
    $("header").innerHTML='<div class="header-inner"><button type="button" class="brand" data-action="nav" data-target="home" aria-label="Berkeley Explorer home"><span class="brand-mark">'+icon("compass")+'</span><span><span class="brand-name">Berkeley Explorer</span><span class="brand-sub">Student-created MBA journey</span></span></button><nav class="nav" aria-label="Main navigation">'+navButton("home","Home","Home","home")+navButton("personas","Journeys","Journeys","map")+navButton("haas","Explore Haas","Explore","compass")+navButton("trail","My trail","My trail","flag")+'</nav><button type="button" class="trail-pill" data-action="nav" data-target="trail" aria-label="My trail, '+state.completed.length+' of 5 milestones">'+icon("star")+' <span>'+state.completed.length+'/5</span></button></div>';
  }
  function trailMeter(){return '<div class="progress-inline"><div class="meter" role="progressbar" aria-label="Discovery milestones" aria-valuemin="0" aria-valuemax="5" aria-valuenow="'+state.completed.length+'"><span style="width:'+(state.completed.length/5*100)+'%"></span></div><strong>'+state.completed.length+' of 5</strong></div>';}
  function personaCard(p,reason){
    return '<button type="button" class="persona-card" data-action="persona" data-id="'+p.id+'"><span class="persona-card-top"><span class="persona-icon">'+icon(personaIcons[p.id])+'</span>'+(state.visitedPersonas.includes(p.id)?chip("Explored","match"):"")+'</span><h3>'+esc(p.title)+'</h3><p>'+esc(p.hook)+'</p><span class="chips">'+p.tags.slice(0,3).map(t=>chip(t)).join("")+'</span>'+(reason&&reason.length?'<span class="match-note"><strong>Matches:</strong> '+esc(reason.join(" · "))+'</span>':"")+'<span class="route">Explore this journey '+icon("chevron-right")+'</span></button>';
  }
  function footer(){
    $("footer").innerHTML='<div class="footer-inner"><span>Student-created prototype · Illustrative Fall 2027 journeys based on 2026 patterns · Not an official admissions resource.</span><div class="actions"><button type="button" data-action="about">Sources & prototype notes</button><button type="button" data-action="feedback">Share local feedback</button></div></div>';
  }
  function renderHome(){
    const suggested=M.recommend(state.answers);
    const picks=(suggested.length?suggested.map(x=>x.persona):["product","consultant","explorer"].map(id=>M.personaById[id]));
    const resume=state.lastPersona?'<div class="quick-item">'+icon("bookmark")+'<div><h3>Continue your journey</h3><p>'+esc(M.personaById[state.lastPersona].title)+' · '+esc(M.phaseById[state.lastPhase].label)+'</p><div class="actions" style="margin-top:9px">'+btn("Resume","resume","small secondary","chevron-right")+'</div></div></div>':'<div class="quick-item">'+icon("calendar")+'<div><h3>Your first semester</h3><p>See core classes, company chats, community events and personal time together, from orientation to winter break.</p></div></div>';
    return '<section class="hero"><div class="hero-copy"><div class="eyebrow">A preview of your MBA · Fall 2027</div><h1>Imagine your life <span>at Berkeley.</span></h1><p>Discover the different ways your first semester could unfold, from Haas classes and career exploration to the communities, friendships and adventures beyond campus.</p><div class="actions">'+btn("Find my journey","start-quiz","gold","compass")+btn("Browse all paths","browse","white-outline","map")+btn("Watch student stories","nav","white-outline","book-open",'data-target="resources"')+'</div><small style="color:#cbdbe8">Explore freely, no account or commitment needed.</small></div><div class="hero-art"><div class="pixel-sun"></div><div class="pixel-hills"></div><div class="pixel-path"></div>'+bear()+'<div class="mascot-note">'+icon("flag")+'Hello! Let’s explore Berkeley, one discovery at a time.</div></div></section>'+
    '<div class="quick-bar">'+resume+'<div class="quick-item">'+icon("flag")+'<div style="flex:1"><h3>Your discovery trail</h3><p>Explore at your own pace. Milestones simply help you pick up where you left off.</p><div style="margin-top:10px">'+trailMeter()+'</div></div></div></div>'+
    '<section class="section"><div class="section-heading"><div><h2>Meet your possible MBA selves</h2><p class="muted small">Illustrative student paths. Mix, switch or explore without choosing a persona.</p></div>'+btn("All ten journeys","browse","secondary small","map")+'</div><div class="card-grid">'+picks.map(p=>personaCard(p,suggested.find(x=>x.persona.id===p.id)?.reasons)).join("")+'</div></section>'+
    '<section class="section"><div class="section-heading"><div><h2>Life across three worlds</h2><p class="muted small">Discover the connections that make Berkeley bigger than the classroom.</p></div><div class="actions">'+btn("Explore Haas clubs","nav","gold small","users",'data-target="haas"')+btn("Explore the map","nav","secondary small","map",'data-target="map"')+btn("Resources & recordings","nav","secondary small","book-open",'data-target="resources"')+'</div></div><div class="card-grid">'+[["Haas","Core classes, student clubs, career conversations and community.","book-open","Haas","courtyard"],["UC Berkeley","Interdisciplinary talks, entrepreneurship, culture and new perspectives.","building","Berkeley","doe"],["Bay Area","Company visits, startup communities, San Francisco and outdoors.","compass","Bay Area","ferry"]].map(([title,desc,ic,filter,photoKey])=>'<article class="world-card"><button class="persona-card" type="button" data-action="filter-ecosystem" data-value="'+filter+'">'+(photoById(photoKey)||'<span class="persona-icon">'+icon(ic)+'</span>')+'<h3>'+title+'</h3><p>'+desc+'</p><span class="route">Discover experiences '+icon("chevron-right")+'</span></button><div class="world-credit">'+photoCredit(photoKey)+'</div></article>').join("")+'</div></section><section class="section"><div class="section-heading"><div><h2>A glimpse of life here</h2><p class="muted small">Real photographs of places and previous events.</p></div>'+btn("Explore Bay Area trips","nav","gold small","compass",'data-target="trips"')+'</div><div class="opportunity-grid">'+["lunch","core","study","library","freehouse","tech-week","hike","landsend","napa"].map(id=>opportunityCard(M.opportunityById[id])).join("")+'</div></section>';
  }
  function renderQuiz(){
    const q=D.questions[quizIndex], selected=state.answers[q.id]||[], progress=(quizIndex+1)/D.questions.length*100;
    const guideNotes=["There’s no right answer. Choose what matters to you today.","A function describes the work, not necessarily the industry.","You can explore a field even if it’s new to you.","Berkeley extends far beyond Haas.","Your MBA is also your life. Give personal interests room.","Geography is optional context, not a signal for matching."];
    return '<div class="quiz-layout"><section class="quiz panel"><div class="quiz-top"><span class="eyebrow" style="margin:0">Discover your interests</span><span class="small muted">Question '+(quizIndex+1)+' of '+D.questions.length+'</span></div><div class="meter" role="progressbar" aria-label="Questionnaire progress" aria-valuemin="0" aria-valuemax="'+D.questions.length+'" aria-valuenow="'+(quizIndex+1)+'"><span style="width:'+progress+'%"></span></div><h1>'+esc(q.title)+'</h1><p class="muted">'+esc(q.subtitle)+'</p><div class="quiz-options" role="group" aria-label="'+esc(q.title)+'">'+q.options.map(o=>'<button type="button" class="option '+(selected.includes(o.id)?"selected":"")+'" data-action="answer" data-id="'+o.id+'" aria-pressed="'+selected.includes(o.id)+'"><span class="check-square">'+(selected.includes(o.id)?icon("check"):"")+'</span>'+esc(o.label)+'</button>').join("")+'</div><div class="quiz-bottom"><div class="actions">'+btn("Back","quiz-back","secondary small","chevron-left")+btn("Browse instead","browse","ghost small")+'</div><div class="actions">'+btn("Skip","quiz-skip","ghost small")+btn(quizIndex===D.questions.length-1?"See my journeys":"Continue","quiz-next","gold","chevron-right")+'</div></div></section><aside class="guide">'+bear()+'<h3>Your guide</h3><p>'+guideNotes[quizIndex]+'</p></aside></div>';
  }
  function renderResults(){
    const ranks=M.rank(state.answers),recommended=M.recommend(state.answers);
    const geography=state.answers.geography.filter(x=>x!=="unsure").map(id=>D.questions[5].options.find(x=>x.id===id)?.label).filter(Boolean);
    if(!ranks.length){
      return '<div class="page-head"><div><h1>Explore without a label.</h1><p>No matching answers are required. Start with any of the ten illustrative journeys, and change paths whenever you want.</p></div>'+btn("Edit my interests","start-quiz","secondary","compass")+'</div><div class="card-grid">'+D.personas.map(p=>personaCard(p)).join("")+'</div>';
    }
    return '<div class="page-head"><div><div class="eyebrow">Your suggested journeys</div><h1>Several ways to experience Berkeley.</h1><p>These paths reflect your interests, with different selected roles represented where possible. They are suggestions, not predictions about your career or a fixed assignment.'+(geography.length?' Career geography: '+esc(geography.join(", "))+'.':'')+'</p></div>'+'<div class="actions">'+btn("Explore matched clubs","nav","gold","users",'data-target="haas"')+btn("Edit my interests","start-quiz","secondary","compass")+'</div></div><div class="card-grid">'+recommended.map(r=>personaCard(r.persona,r.reasons)).join("")+'</div><section class="section"><div class="section-heading"><div><h2>Keep exploring</h2><p class="muted small">Every path stays available, whether it matches your answers or not.</p></div>'+btn("Browse all paths","browse","secondary small","map")+'</div><div class="card-grid">'+D.personas.filter(p=>!recommended.some(r=>r.persona.id===p.id)).map(p=>personaCard(p,ranks.find(r=>r.persona.id===p.id)?.reasons)).join("")+'</div></section>';
  }
  function personaResults(){
    const q=personaQuery.trim().toLowerCase();
    const items=D.personas.filter(p=>(p.title+" "+p.tags.join(" ")+" "+p.description+" "+p.hook).toLowerCase().includes(q));
    return '<p class="results-count">'+items.length+' of '+D.personas.length+' journeys</p>'+(items.length?'<div class="card-grid">'+items.map(p=>personaCard(p)).join("")+'</div>':'<div class="empty">No matching journeys. Try a broader search, or clear the search.</div>');
  }
  function renderPersonas(){
    const suggested=M.rank(state.answers);
    return '<div class="page-head"><div><div class="eyebrow">Explore at your own pace</div><h1>Every MBA looks different.</h1><p>Choose one of ten illustrative student characters to see what their first semester could feel like. No persona is better than another.</p></div><div class="actions">'+btn(suggested.length?"View my matches":"Find my journey",suggested.length?"results":"start-quiz","gold","compass")+'</div></div><div class="filterbar"><label class="search-wrap">'+icon("search")+'<input type="search" id="persona-search" placeholder="Search roles, industries or interests" aria-label="Search journeys" value="'+esc(personaQuery)+'"></label>'+btn("Clear","clear-persona","ghost small")+'</div><div id="persona-results" aria-live="polite">'+personaResults()+'</div>';
  }
  function currentPhaseDescription(p,phase){
    if(phase.id==="fall-a")return p.fallA;
    if(phase.id==="fall-b")return p.fallB;
    if(phase.id==="arrival")return "Settle in and connect with admits. "+(p.id==="finance"||p.id==="consultant"?"If recruiting interests you, use early conversations to learn the process before term starts.":"Give yourself permission to explore before committing to a path.");
    if(phase.id==="orientation")return "Meet classmates and learn about career resources. Use early club conversations to discover "+p.tags[0].toLowerCase()+" and related interests.";
    if(phase.id==="break")return "Prioritize exams, then decide between rest, travel, family time and a manageable amount of preparation. "+p.personal;
    return "Finish the academic term and reflect on your interests. "+(["finance","consultant"].includes(p.id)?"Some structured recruiting interviews may come in winter; verify deadlines and protect personal time.":"Use winter for rest, relationships, learning or focused next-step preparation.");
  }
  function phaseTrack(p,phase){
    const phaseIcons=["home","users","book-open","sun","briefcase","flag"];
    return '<section class="trail-map"><div class="section-heading"><div><h2>First semester journey</h2><p class="muted small">Select a chapter to see how life changes through fall. Seasonal windows, not confirmed 2027 dates.</p></div><a href="'+D.sources.academic+'" target="_blank" rel="noopener noreferrer" class="small">2026 academic reference '+icon("external-link")+'</a></div><div class="phase-track" role="group" aria-label="Semester phases">'+D.phases.map((ph,i)=>'<button type="button" class="phase-btn '+(ph.id===phase.id?"selected":"")+'" aria-pressed="'+(ph.id===phase.id)+'" data-action="phase" data-id="'+ph.id+'"><span class="phase-dot">'+icon(phaseIcons[i])+'</span><span class="phase-name">'+esc(ph.label)+'</span><span class="phase-time">'+esc(ph.time)+'</span></button>').join("")+'</div><div class="phase-content"><div><h3>'+esc(phase.title)+'</h3><p>'+esc(phase.description)+'</p><div class="small strong" style="margin-top:10px">'+esc(phase.anchor)+'</div></div><div class="phase-insight"><h3>'+esc(p.title)+' in this phase</h3><p>'+esc(currentPhaseDescription(p,phase))+'</p></div></div></section>';
  }
  const periodLabel=b=>b.period===3&&b.day>=4?"Late afternoon":D.periods[b.period];
  function activityCell(b){
    const c=cat(b.category);
    return '<button type="button" class="activity cat-'+b.category+'" data-action="activity" data-id="'+esc(b.opportunity)+'" data-slot="'+b.day+'-'+b.period+'" aria-label="'+esc(D.days[b.day]+", "+periodLabel(b)+", "+b.title)+ (b.personalized?", persona focus":"")+'"><span class="period">'+periodLabel(b)+'</span><span class="activity-name">'+esc(b.title)+'</span><span class="activity-bottom">'+icon(c.icon)+(b.personalized?'<span class="personalized">Focus</span>':"")+'</span></button>';
  }
  function weekPanel(p,phase){
    const w=M.week(p.id,phase.id);
    if(!w)return '<section class="week-panel" id="week"><div class="section-heading"><div><h2>Representative class weeks</h2><p class="muted small">This phase has a timeline overview, not a detailed week. Explore a Fall A or Fall B class week instead.</p></div><div class="actions">'+btn("See Fall A","phase","secondary small","","data-id=\"fall-a\"")+btn("See Fall B","phase","gold small","","data-id=\"fall-b\"")+'</div></div></section>';
    return '<section class="week-panel" id="week"><div class="section-heading"><div><h2>A week in the life of '+esc(p.title.replace(/^The /,"the "))+'</h2><p class="muted small">'+esc(phase.label)+' · Example week · Click any block to explore the activity.</p></div><div class="actions">'+btn(phase.id==="fall-a"?"Compare Fall B":"Compare Fall A","phase","secondary small","calendar",'data-id="'+(phase.id==="fall-a"?"fall-b":"fall-a")+'" data-scroll-week="true"')+'</div></div><p class="intro">In both Fall A and Fall B, morning and afternoon core classes anchor Monday–Thursday. Lunch can be for club or recruiting events, coffee chats, classmates or study groups. After class, make time for prep, team work or speaker sessions; evenings are flexible for socializing, industry events or rest. Friday is more flexible, though classes or make-ups can occur. Weekends include homework, readings and group assignments alongside personal time. Blocks represent activities, not necessarily full periods or confirmed dates; workload, events and cohort schedules vary.</p><div class="legend">'+D.categories.map(c=>'<span class="legend-item"><i class="legend-swatch cat-'+c.id+'"></i>'+esc(c.label)+'</span>').join("")+'<span class="legend-item"><span class="personalized">Focus</span> Persona-specific choice</span></div><div class="week-grid" aria-label="Example weekly schedule">'+w.map((day,i)=>'<div class="day-col"><div class="day-head">'+D.days[i]+'</div>'+day.map(activityCell).join("")+'</div>').join("")+'</div><div class="callout" style="margin-top:15px;padding:12px;background:#f2f6f9;border-left:4px solid var(--gold);border-radius:5px"><strong>Real-life tradeoff</strong><p class="small" style="margin-top:4px">'+esc(p.tradeoff)+'</p></div></section>';
  }
  function photoById(kind){
    const p=EMBEDDED_PHOTO_CREDITS[kind];if(!p)return "";
    return '<div class="opp-photo" style="background-image:var(--photo-'+esc(kind)+')" role="img" aria-label="'+esc(p.label)+'"><span>'+esc(p.label)+'</span></div>';
  }
  function photo(o){
    return photoById(D.photos[o.id])||'<div class="pixel-fallback cat-'+o.category+'" aria-hidden="true">'+icon(cat(o.category).icon)+'</div>';
  }
  function photoCredit(kind){
    const p=EMBEDDED_PHOTO_CREDITS[kind];
    return p?'<div class="photo-credit">'+sourceLink(p.url,"Photo: "+p.credit,"small")+(p.license?' · '+sourceLink(p.licenseUrl,p.license,"small")+' · resized/cropped in display':"")+'</div>':"";
  }
  function sourceLink(url,label,cls=""){return '<a class="'+cls+'" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' '+icon("external-link")+'</a>';}
  function resourceName(o){
    const names={haasCampus:"Haas campus",chou:"Haas · Chou Hall & courtyard",studentLife:"Haas · MBA Student Life & traditions",barOfWeek:"Haas · historical orientation reference",clubs:"Haas · official club directory",groups:"Haas CampusGroups",cmg:"Haas · Career Management recruiting",career:"Haas · Career Management",techWeek:"Tech Week · official organizer",hiking:"East Bay Regional Parks · official trail guide",bart:"BART · transit information",studyRooms:"Haas · group study room booking",doe:"UC Berkeley · Doe Library",businessLibrary:"UC Berkeley · Long Business Library",freehouse:"Freehouse · venue details",landsend:"National Park Service · Lands End",telegraph:"BART · neighborhood guide",ferry:"SF Travel · Ferry Building",mission:"SF Travel · Mission District",ggpark:"SF Travel · Golden Gate Park",festival:"SF Recreation and Parks · seasonal events",google:"Google · public visitor experience",sanjose:"Visit San Jose · San Pedro Square Market",napa:"Visit Napa Valley · downtown guide"};
    const key=Object.keys(D.sources).find(k=>D.sources[k]===o.source);
    return names[key]||(o.source.includes("haas.berkeley.edu")?"Haas · official resource":new URL(o.source).hostname);
  }
  const resourceById=Object.fromEntries(D.resources.map(r=>[r.id,r]));
  const resourceLinkLabel=r=>r.kind==="Watch"?(r.url===D.sources.recordings?"Find recording on Haas":"Watch / view recordings"):r.kind==="Listen"?"Find podcast on Haas":r.kind==="Register"?"View options & register":r.kind==="Connect"?"Meet current students":"Open official resource";
  function resourceCard(r,compact=false){
    return '<article class="resource-card'+(compact?' compact-resource':'')+'"><div class="chips">'+chip(r.kind,"cat-"+(r.kind==="Watch"||r.kind==="Listen"?"explore":"academic"))+(compact?"":chip(r.topic))+'</div><h3>'+esc(r.title)+'</h3><p>'+esc(r.description)+'</p><div class="resource-detail">'+esc(r.where)+' · '+esc(r.access)+'</div><div class="resource-action">'+sourceLink(r.url,resourceLinkLabel(r))+'</div></article>';
  }
  function resourceCards(ids,compact=false){
    return ids.filter(id=>resourceById[id]).map(id=>resourceCard(resourceById[id],compact)).join("");
  }
  function journeyResources(p,phase){
    const phaseIds=phase.id==="pre-arrival"||phase.id==="arrival"?["bio-webinars","intl-contact"]:phase.id==="orientation"?["first50","ambassador-panel"]:["first50","student-tell"];
    const ids=[...new Set([...(D.personaResources[p.id]||[]),...phaseIds])].slice(0,4);
    return '<section class="section"><div class="section-heading"><div><h2>Go deeper into this journey</h2><p class="muted small">Hear student stories and explore Haas resources relevant to this path.</p></div>'+btn("All resources","nav","secondary small","book-open",'data-target="resources"')+'</div><div class="learning-grid">'+resourceCards(ids)+'</div></section>';
  }
  function resourceResults(){
    const q=resourceQuery.trim().toLowerCase(),items=D.resources.filter(r=>(resourceTopic==="all"||r.topic===resourceTopic)&&(r.title+" "+r.description+" "+r.where+" "+r.kind+" "+r.topic).toLowerCase().includes(q));
    return '<p class="results-count">'+items.length+' resources</p>'+(items.length?'<div class="learning-grid">'+items.map(r=>resourceCard(r)).join("")+'</div>':'<div class="empty">No matching resources. Try a broader search or another topic.</div>');
  }
  function renderResources(){
    const topics=[...new Set(D.resources.map(r=>r.topic))];
    return exploreTabs("resources")+'<div class="page-head"><div><h1>Get to know Haas before you arrive.</h1><p>Watch current students, explore career paths, prepare for international arrival and learn how to participate in Berkeley’s community.</p></div>'+sourceLink(D.sources.recordings,"Haas recordings library","btn secondary")+'</div><div class="filterbar"><label class="search-wrap">'+icon("search")+'<input type="search" id="resource-search" aria-label="Search resources" placeholder="Search videos, podcasts and resources" value="'+esc(resourceQuery)+'"></label><label><span class="small strong">Topic </span><select id="resource-topic" aria-label="Filter resources by topic"><option value="all">All topics</option>'+topics.map(t=>'<option value="'+esc(t)+'" '+(resourceTopic===t?"selected":"")+'>'+esc(t)+'</option>').join("")+'</select></label></div><div id="resource-results" aria-live="polite">'+resourceResults()+'</div>';
  }
  function opportunityCard(o){
    const saved=state.saved.includes(o.id);
    return '<article class="opp-card"><button type="button" class="opp-card-body" data-action="opportunity" data-id="'+o.id+'">'+photo(o)+'<div class="opp-meta"><span class="chip cat-'+o.category+'">'+icon(cat(o.category).icon)+esc(cat(o.category).label)+'</span>'+chip(o.ecosystem)+'</div><h3>'+esc(o.title)+'</h3><p>'+esc(o.description)+'</p></button><div class="opp-source">'+sourceLink(o.source,resourceName(o),"small")+photoCredit(D.photos[o.id])+'</div><div class="opp-footer"><small>'+esc(o.season)+'</small><button class="icon-btn '+(saved?"saved":"")+'" data-action="save" data-id="'+o.id+'" aria-label="'+(saved?"Remove bookmark for ":"Bookmark ")+esc(o.title)+'" aria-pressed="'+saved+'" type="button">'+icon("bookmark")+'</button></div></article>';
  }
  function renderJourney(){
    const p=M.personaById[screen.id], phase=M.phaseById[screen.phase];
    const weekAvailable=["fall-a","fall-b"].includes(phase.id);
    const links=M.relevant(p.id,phase.id);
    return '<div class="actions" style="margin-bottom:13px">'+btn("All journeys","browse","ghost small","chevron-left")+'<span class="small muted">/ '+esc(p.title)+'</span></div><div class="journey-shell"><section class="journey-hero"><div class="journey-copy"><div class="eyebrow">Illustrative student persona</div><h1>'+esc(p.title)+'</h1><p>'+esc(p.description)+'</p><div class="chips">'+p.tags.map(t=>chip(t)).join("")+'</div><div class="actions">'+btn(weekAvailable?"See my representative week":"See example class week","see-week","gold","calendar")+btn("Switch persona","browse","white-outline","map")+'</div></div><aside class="journey-side"><h3>'+icon("sun")+' Life beyond recruiting</h3><p>'+esc(p.personal)+'</p><hr style="border-color:#fff3;margin:3px 0"><div class="small">Your circumstances may look different: international transition, family, career geography, budget and energy all shape the week.</div><button type="button" class="btn white-outline small" data-action="opportunity" data-id="affinity">'+icon("users")+' Explore community</button></aside></section>'+phaseTrack(p,phase)+weekPanel(p,phase)+journeyClubs(p)+journeyResources(p,phase)+'<section><div class="section-heading"><div><h2>Experiences to discover</h2><p class="muted small">Linked to your path and this part of the semester.</p></div>'+btn("Explore all","nav","secondary small","compass",'data-target="experiences"')+'</div><div class="opportunity-grid">'+links.slice(0,6).map(opportunityCard).join("")+'</div></section></div>';
  }
  function exploreTabs(active){
    return '<nav class="explore-tabs" aria-label="Explore views">'+[["haas","Clubs & events","users"],["experiences","All experiences","compass"],["trips","Bay Area trips","sun"],["map","Map & places","map"],["resources","Resources & recordings","book-open"]].map(([id,label,ico])=>btn(label,"nav",active===id?"gold small":"secondary small",ico,'data-target="'+id+'" '+(active===id?'aria-current="page"':""))).join("")+'</nav>';
  }
  function clubCard(row){
    const c=row.club;
    return '<article class="club-card"><div class="club-meta">'+chip(c.type,c.type==="Affinity"?"cat-community":c.type==="Social"?"cat-rest":"cat-career")+'</div><h3>'+esc(c.name)+'</h3><p>'+esc(c.description)+'</p>'+(row.reasons.length?'<p class="club-reason">'+icon("sparkle")+' '+esc(row.reasons.join(" · "))+'</p>':"")+'<div class="club-link">'+sourceLink(c.source,c.source===D.sources.clubs?"Official Haas club directory":"Explore club page")+((D.clubResources[c.id]||[]).slice(0,1).map(id=>'<div class="club-recording">'+sourceLink(resourceById[id].url,resourceById[id].title)+'<span class="small muted">'+esc(resourceById[id].where)+'</span></div>').join(""))+'</div></article>';
  }
  function journeyClubs(p){
    let rows=M.clubMatches(p.id,state.answers).filter(r=>r.club.type==="Industry"||r.club.type==="Function");
    const career=rows.filter(r=>r.score>0).slice(0,3);
    const affinity=D.clubs.filter(c=>c.type==="Affinity");
    return '<section class="journey-clubs"><div class="section-heading"><div><h2>Find your people at Haas</h2><p class="muted small">Clubs to explore as '+esc(p.title.toLowerCase())+'; choose your own community.</p></div>'+btn("Explore all clubs & events","discover-persona","gold small","users",'data-id="'+p.id+'"')+'</div><div class="club-grid">'+(career.length?career:rows.slice(0,3)).map(clubCard).join("")+'</div><div class="affinity-strip"><div><h3>Affinity & community clubs</h3><p class="small muted">Open to explore regardless of career path. Choose the groups that resonate with you.</p><div class="affinity-links">'+affinity.map(c=>sourceLink(c.source,c.name,"affinity-link")).join("")+'</div></div>'+btn("Explore affinity clubs","discover-affinity","secondary small","users",'data-id="'+p.id+'"')+'</div></section>';
  }
  function clubResults(){
    const all=M.clubMatches(clubPersona,state.answers,clubType,clubQuery);
    const matched=all.filter(r=>r.score>0),rest=all.filter(r=>!r.score);
    return '<p class="results-count">'+all.length+' clubs'+(matched.length?' · '+matched.length+' matched to your interests or journey':'')+'</p>'+(all.length?'<div class="club-grid">'+[...matched,...rest].map(clubCard).join("")+'</div>':'<div class="empty">No clubs match these filters. Try another search or category.</div>');
  }
  function eventSuggestions(){
    const p=M.personaById[clubPersona],answers=M.normalizeAnswers(state.answers);
    const tech=p&&["product","founder","investor","specialist"].includes(p.id)||answers.industries.includes("tech");
    const outdoors=answers.lifestyle.includes("outdoors")||answers.lifestyle.includes("travel");
    const first=["story-salon","botw","affinity-event",...(tech?["tech-week","trek"]:["lunch-company","company"]),...(outdoors?["hike"]:[])];
    return [...new Set([...first,...D.eventIds])].map(id=>opportunityCard(M.opportunityById[id])).join("");
  }
  function haasResourceCards(){
    return resourceCards([...(D.personaResources[clubPersona]||["first50","career-panel"]), "intl-contact","community-recordings"].slice(0,4));
  }
  function renderHaas(){
    const matched=M.recommend(state.answers);
    return exploreTabs("haas")+'<div class="page-head"><div><h1>Discover your Haas community.</h1><p>Start with a career path or your interest questionnaire. Try industry and function clubs, then explore affinity groups, social clubs and recurring experiences.</p></div>'+btn(matched.length?"Edit my interests":"Find my interests","start-quiz","secondary","compass")+'</div><section class="panel discover-panel"><div class="filterbar"><label><span class="small strong">Recommend for </span><select id="club-persona" aria-label="Choose a persona for club recommendations"><option value="">All paths</option>'+D.personas.map(p=>'<option value="'+p.id+'" '+(clubPersona===p.id?"selected":"")+'>'+esc(p.title)+'</option>').join("")+'</select></label><label class="search-wrap">'+icon("search")+'<input id="club-search" type="search" placeholder="Search clubs" aria-label="Search clubs" value="'+esc(clubQuery)+'"></label><label><span class="small strong">Type </span><select id="club-type" aria-label="Filter clubs by type">'+["all","Industry","Function","Affinity","Social"].map(t=>'<option value="'+t+'" '+(clubType===t?"selected":"")+'>'+(t==="all"?"All clubs":esc(t))+'</option>').join("")+'</select></label>'+btn("Clear filters","clear-clubs","ghost small")+'</div><p class="small muted club-note">Career match is based on your chosen journey and interests. Affinity clubs are never inferred from your identity. For active membership, fees and dates, check '+sourceLink(D.sources.clubs,"the official directory")+'.</p><div id="club-results" aria-live="polite">'+clubResults()+'</div></section><section class="section"><div class="section-heading"><div><h2>Events worth discovering</h2><p class="muted small">Recurring and seasonal examples, not a confirmed schedule.</p></div>'+sourceLink(D.sources.groups,"Check CampusGroups","btn secondary small")+'</div><div class="opportunity-grid" id="event-suggestions">'+eventSuggestions()+'</div></section><section class="section"><div class="section-heading"><div><h2>Learn from Haas students</h2><p class="small muted">Watch career and club spotlights, student discussions and international transition webinars.</p></div>'+btn("All resources & recordings","nav","gold small","book-open",'data-target="resources"')+'</div><div class="learning-grid" id="haas-resource-suggestions">'+haasResourceCards()+'</div></section>';
  }
  const mapUrl=loc=>"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(loc.address);
  function mapEmbed(loc){
    const delta=loc.id==="sf"?.045:.018;
    return "https://www.openstreetmap.org/export/embed.html?bbox="+[loc.lon-delta,loc.lat-delta/2,loc.lon+delta,loc.lat+delta/2].join("%2C")+"&layer=mapnik&marker="+loc.lat+"%2C"+loc.lon;
  }
  function renderTrips(){
    return exploreTabs("trips")+'<div class="page-head"><div><h1>Life beyond Haas.</h1><p>From a two-hour break close to campus to a full day in the Bay Area, find places to explore with classmates, solo or with family.</p></div>'+btn("Explore the map","nav","secondary","map",'data-target="map"')+'</div>'+D.tripGroups.map(g=>'<section class="section"><div class="section-heading"><div><h2>'+esc(g.name)+'</h2><p class="small muted">'+esc(g.note)+'</p></div></div><div class="opportunity-grid">'+g.ids.map(id=>opportunityCard(M.opportunityById[id])).join("")+'</div></section>').join("");
  }
  function renderMap(){
    const l=D.locations.find(x=>x.id===mapLocation)||D.locations[0];
    const selected=(x)=>x.id===l.id;
    const regions=[...new Set(D.locations.map(x=>x.region))];
    const regionalPins=[["haas","Berkeley",76,25],["sf","SF",25,56],["hills","Hills",86,40],["google","South Bay",74,84],["napa","Napa",64,8]];
    const overview='<div class="schematic-map" aria-label="Schematic regional map of the Bay Area"><div class="map-land"></div><div class="map-water-label">SAN FRANCISCO BAY</div>'+regionalPins.map(([id,label,x,y])=>'<button type="button" class="map-pin '+(id===l.id?"selected":"")+'" data-action="select-map" data-id="'+id+'" style="--x:'+x+'%;--y:'+y+'%" aria-label="'+esc(label)+'">'+icon("flag")+'<span>'+label+'</span></button>').join("")+'</div>';
    const street='<iframe class="street-map" title="Street map for '+esc(l.name)+'" src="'+esc(mapEmbed(l))+'" loading="lazy" referrerpolicy="no-referrer"></iframe><p class="small muted">Street map © OpenStreetMap contributors. Approximate marker; verify using venue directions.</p>';
    const locationList=regions.map(r=>'<div class="location-group"><h3>'+esc(r)+'</h3>'+D.locations.filter(x=>x.region===r).map(x=>'<button type="button" class="location-button '+(selected(x)?"selected":"")+'" data-action="select-map" data-id="'+x.id+'" aria-pressed="'+selected(x)+'">'+icon("map")+'<span><strong>'+esc(x.name)+'</strong><small>'+esc(x.area)+'</small></span></button>').join("")+'</div>').join("");
    return exploreTabs("map")+'<div class="page-head"><div><h1>Discover the Bay Area.</h1><p>See real campus spaces, neighborhoods, trails, tech destinations and day trips. Select any place to locate it and explore related experiences.</p></div>'+btn("All trip ideas","nav","secondary","compass",'data-target="trips"')+'</div><section class="map-layout"><div class="panel map-panel"><div class="map-top"><h2>'+esc(l.name)+'</h2><span class="small muted">'+(mapLoaded?"Street map":"Regional overview · not to scale")+'</span></div>'+(mapLoaded?street:overview)+'<div class="actions" style="margin-top:12px">'+btn(mapLoaded?"Regional overview":"Show street map","toggle-map","secondary small","map")+sourceLink(mapUrl(l),"Open directions","btn secondary small")+'</div><div class="map-place">'+(photoById(l.photo)||'<div class="pixel-fallback cat-explore" aria-hidden="true">'+icon("map")+'</div>')+photoCredit(l.photo)+'<p class="small muted">'+esc(l.address)+'</p><p>'+esc(l.note)+'</p>'+sourceLink(l.source,"Official location resource","source-link")+'</div></div><div class="panel map-detail"><h2>Places to explore</h2><div class="location-list">'+locationList+'</div></div></section><section class="section"><div class="section-heading"><div><h2>Experiences around '+esc(l.area)+'</h2><p class="small muted">Reference locations only; check individual event details.</p></div></div><div class="opportunity-grid">'+l.opps.map(id=>M.opportunityById[id]).filter(Boolean).map(opportunityCard).join("")+'</div></section>';
  }
  function opportunityResults(){
    const q=experienceQuery.trim().toLowerCase();
    const items=D.opportunities.filter(o=>(ecosystemFilter==="all"||o.ecosystem.includes(ecosystemFilter))&&(o.title+" "+o.description+" "+o.ecosystem+" "+o.season+" "+cat(o.category).label).toLowerCase().includes(q));
    return '<p class="results-count">'+items.length+' of '+D.opportunities.length+' experiences</p>'+(items.length?'<div class="opportunity-grid">'+items.map(opportunityCard).join("")+'</div>':'<div class="empty">No experiences match. Try clearing the filters.</div>');
  }
  function renderExperiences(){
    return exploreTabs("experiences")+'<div class="page-head"><div><div class="eyebrow">Discover beyond the weekly calendar</div><h1>What could you explore?</h1><p>Follow your curiosity across Haas, UC Berkeley and the Bay Area. These are opportunities and recurring patterns, not live dated events.</p></div>'+btn("Return to journeys","browse","secondary","map")+'</div><div class="filterbar"><label class="search-wrap">'+icon("search")+'<input id="experience-search" type="search" placeholder="Search experiences" aria-label="Search experiences" value="'+esc(experienceQuery)+'"></label><div class="actions"><label><span class="small strong">Where </span><select id="ecosystem-filter" aria-label="Filter by ecosystem">'+[["all","All ecosystems"],["Haas","Haas"],["Berkeley","UC Berkeley"],["Bay Area","Bay Area"]].map(([id,label])=>'<option value="'+id+'" '+(ecosystemFilter===id?"selected":"")+'>'+label+'</option>').join("")+'</select></label>'+btn("Clear","clear-experience","ghost small")+'</div></div><div id="experience-results" aria-live="polite">'+opportunityResults()+'</div>';
  }
  function renderTrail(){
    const visited=state.visitedPersonas.map(id=>M.personaById[id]);
    return '<div class="page-head"><div><div class="eyebrow">Your discovery trail</div><h1>Make this journey yours.</h1><p>Milestones mark what you’ve explored, not how well you’re doing. Keep discovering whenever you’re ready.</p></div><div class="actions">'+(state.lastPersona?btn("Resume last journey","resume","gold","map"):btn("Find my journey","start-quiz","gold","compass"))+'</div></div>'+
    (!usableStorage?'<div class="warning">Your browser has disabled local storage for this file. Progress is kept during this session only. Use a local HTTP server for more reliable same-device persistence.</div>':'')+
    '<div class="trail-layout"><section class="panel"><div class="section-heading"><div><h2>Discovery milestones</h2><p class="muted small">Your exploration, at your own pace.</p></div>'+bear()+'</div>'+trailMeter()+'<div class="milestone-list">'+M.milestones.map(m=>'<div class="milestone '+(state.completed.includes(m.id)?"done":"")+'"><span class="marker">'+icon(state.completed.includes(m.id)?"check":"flag")+'</span><div><strong>'+esc(m.label)+'</strong><p>'+esc(m.description)+'</p></div></div>').join("")+'</div><div class="actions">'+btn("Explore more paths","browse","secondary small","map")+btn("Edit interests","start-quiz","ghost small","compass")+'</div></section><div class="stack"><section class="panel"><h2>Saved experiences</h2><p class="small muted" style="margin-top:6px">Keep interesting ideas here. No schedule or commitments.</p>'+(state.saved.length?'<div class="saved-list">'+state.saved.map(id=>'<div class="saved-row">'+icon(cat(M.opportunityById[id].category).icon)+'<button class="saved-title" type="button" data-action="opportunity" data-id="'+id+'">'+esc(M.opportunityById[id].title)+'</button><button class="icon-btn saved" type="button" data-action="save" data-id="'+id+'" aria-label="Remove '+esc(M.opportunityById[id].title)+'" aria-pressed="true">'+icon("bookmark")+'</button></div>').join("")+'</div>':'<div class="empty" style="margin-top:12px">Nothing saved yet. Bookmark an experience that interests you.</div>')+'</section><section class="panel"><h2>Journeys you’ve explored</h2><div class="saved-list">'+(visited.length?visited.map(p=>'<div class="saved-row">'+icon(personaIcons[p.id])+'<button type="button" class="saved-title" data-action="persona" data-id="'+p.id+'">'+esc(p.title)+'</button></div>').join(""):'<p class="small muted">Open your first persona to begin.</p>')+'</div></section><section class="panel"><h2>Help improve this prototype</h2><p class="muted small" style="margin:8px 0 13px">Your feedback stays in this browser; nothing is sent to Haas or a server. You can export your own responses.</p><div class="actions">'+btn("Give feedback","feedback","secondary small","message")+(state.feedback.length?btn("Export local feedback","export-feedback","ghost small","external-link"):"")+'</div><hr><div class="actions">'+btn("Reset local exploration","reset-confirm","danger small","reload")+'</div></section></div></div>';
  }
  function render(){
    renderHeader();
    const views={home:renderHome,quiz:renderQuiz,results:renderResults,personas:renderPersonas,journey:renderJourney,experiences:renderExperiences,haas:renderHaas,trips:renderTrips,map:renderMap,resources:renderResources,trail:renderTrail};
    $("main-content").innerHTML=(views[screen.name]||renderHome)();footer();
  }
  function dialogOpen(html){
    const d=$("detail"); lastDialogFocus=document.activeElement;
    d.innerHTML=html;
    if(!d.open)d.showModal();
    d.querySelector("[data-action=close-dialog]")?.focus();
  }
  function dialogHeader(title,subtitle=""){
    return '<div class="dialog-banner"><div><div class="eyebrow">'+esc(subtitle)+'</div><h2 id="dialog-title">'+esc(title)+'</h2></div><button type="button" class="icon-btn" data-action="close-dialog" aria-label="Close dialog">'+icon("close")+'</button></div>';
  }
  function openOpportunity(id,slot){
    const o=M.opportunityById[id];if(!o)return;
    M.visitExperience(state,id);if(slot)M.complete(state,"week");persist();renderHeader();
    let context="";
    if(slot&&screen.name==="journey"){const [di,pi]=slot.split("-").map(Number),b=M.week(screen.id,screen.phase)?.[di]?.[pi];if(b)context='<div class="callout"><h3>Your example calendar</h3><p>'+esc(D.days[di]+" · "+periodLabel(b)+" · "+b.title)+'</p></div>';}
    const saved=state.saved.includes(id);
    dialogOpen(dialogHeader(o.title,o.ecosystem+" · "+cat(o.category).label)+'<div class="dialog-body">'+context+photo(o)+photoCredit(D.photos[o.id])+'<div><h3>What it is</h3><p>'+esc(o.description)+'</p></div><div><h3>Why you might explore it</h3><p>'+esc(o.why)+'</p></div><div class="callout"><h3>'+icon("calendar")+' When</h3><p>'+esc(o.season)+'</p><p class="small muted" style="margin-top:6px">'+esc(o.access)+'</p></div><div class="source-row"><h3>Read more at the source</h3>'+sourceLink(o.source,resourceName(o),"source-link")+(id==="city"?'<div class="actions" style="margin-top:10px">'+btn("Explore all Bay Area trips","open-trips","gold small","compass")+'</div>':"")+(id==="library"?sourceLink(D.sources.businessLibrary,"Long Business Library","source-link"):"")+(id==="sanjose"?sourceLink(D.sources.saigon,"Little Saigon neighborhood guide","source-link"):"")+(D.experienceResources[id]?.length?'<div class="detail-resources"><h3>Explore further</h3>'+resourceCards(D.experienceResources[id],true)+'</div>':"")+(D.locations.some(l=>l.opps.includes(id))?'<div class="actions" style="margin-top:10px">'+btn("See on map","opportunity-map","secondary small","map",'data-id="'+id+'"')+'</div>':"")+'<p class="small muted">The example calendar does not guarantee that an event is offered.</p></div><div class="dialog-actions"><button type="button" class="btn '+(saved?"secondary":"gold")+'" data-action="save-dialog" data-id="'+id+'" aria-pressed="'+saved+'">'+icon("bookmark")+(saved?"Saved · remove":"Save for later")+'</button>'+btn("Back to exploring","close-dialog","secondary")+'</div></div>');
  }
  function openAbout(){
    dialogOpen(dialogHeader("About this prototype","Research & privacy")+'<div class="dialog-body"><p>Berkeley Explorer is a student-created, independent prototype for incoming international MBA students. Personas and calendars are illustrative composites, not actual student records, requirements or promised opportunities. Fall 2027 dates must be verified.</p><div><h3>Research references</h3><div class="stack small">'+[["Haas calendar",D.sources.academic],["Haas core curriculum",D.sources.core],["Haas recruiting guide",D.sources.cmg],["Haas club directory",D.sources.clubs],["MBA Student Life & traditions",D.sources.studentLife],["Haas CampusGroups",D.sources.groups],["Haas campus & courtyard",D.sources.chou],["Tech Week organizer",D.sources.techWeek],["Claremont Canyon Park",D.sources.hiking],["Haas first-semester student experience (GMAC)",D.sources.week],["Banking student perspectives",D.sources.banking],["Consulting recruiting (Yale SOM)",D.sources.consultingPeer],["Haas visual identity",D.sources.branding]].map(([name,url])=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+esc(name)+' '+icon("external-link")+'</a>').join("")+'</div></div><div><h3>Privacy</h3><p>Selections, bookmarks, milestone progress and optional feedback are kept on this device only, when local storage works. No names, accounts, server analytics or admissions data. Clear everything in My trail.</p></div><div><h3>Visual identity</h3><p>Haas-inspired blue and gold. The pixel bear is an original, unofficial guide; pixel interface icons are from Pixelarticons (MIT, Gerrit Halfmann).</p></div>'+btn("Close","close-dialog","secondary")+'</div>');
  }
  function openFeedback(){
    dialogOpen(dialogHeader("Was this helpful?","Optional local feedback")+'<div class="dialog-body"><p>Tell us whether exploring made first-semester life clearer. Responses stay on this device; you can export them from My trail.</p><form class="feedback-form" id="feedback-form"><fieldset style="border:0;margin:0;padding:0"><legend class="strong">How useful was the experience? (required)</legend><div class="ratings" style="margin-top:8px">'+[1,2,3,4,5].map(n=>'<label class="rating-option"><input type="radio" name="rating" value="'+n+'" required '+(String(feedbackDraft.rating)===String(n)?"checked":"")+'>'+n+'</label>').join("")+'</div><div class="small muted">1 = not useful · 5 = very useful</div></fieldset><fieldset style="border:0;margin:0;padding:0"><legend class="strong">Did you find something you hadn’t considered?</legend><div class="radio-row" style="margin-top:10px">'+[["yes","Yes"],["no","No"],["unsure","Not sure"]].map(([v,l])=>'<label><input type="radio" name="discovered" value="'+v+'" '+(feedbackDraft.discovered===v?"checked":"")+'>'+l+'</label>').join("")+'</div></fieldset><label for="feedback-comment">What could improve? (optional)</label><textarea id="feedback-comment" name="comment" maxlength="500" placeholder="Share what was valuable or missing. Please don’t include personal information.">'+esc(feedbackDraft.comment)+'</textarea><div class="actions"><button class="btn gold" type="submit">'+icon("check")+' Save feedback locally</button>'+btn("Cancel","close-dialog","secondary")+'</div></form></div>');
  }
  function openReset(){
    dialogOpen(dialogHeader("Reset your local exploration?","My trail")+'<div class="dialog-body"><p>This clears the selected interests, last journey, saved experiences, milestones and local feedback on this device. You can explore again from the beginning.</p><div class="actions">'+btn("Reset everything","reset","danger","reload")+btn("Cancel","close-dialog","secondary")+'</div></div>');
  }
  function closeDialog(){const d=$("detail");if(d.open)d.close();}
  $("detail").addEventListener("close",()=>{
    const focus=lastDialogFocus, action=focus?.dataset?.action, id=focus?.dataset?.id, slot=focus?.dataset?.slot;
    if(screen.name==="experiences"&&$("experience-results"))$("experience-results").innerHTML=opportunityResults();
    else if(screen.name==="journey"){const cards=document.querySelector(".journey-shell .opportunity-grid");if(cards)cards.innerHTML=M.relevant(screen.id,screen.phase).slice(0,6).map(opportunityCard).join("");}
    else if(screen.name==="trail")render();
    if(focus?.isConnected)focus.focus({preventScroll:true});
    else if(action){const selector='[data-action="'+action+'"]'+(id?'[data-id="'+id+'"]':'')+(slot?'[data-slot="'+slot+'"]':'');document.querySelector(selector)?.focus({preventScroll:true});}
    else $("main-content").focus({preventScroll:true});
  });
  $("detail").addEventListener("click",e=>{if(e.target===$("detail")){const rect=$("detail").getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)closeDialog();}});
  function scrollWeek(){requestAnimationFrame(()=>{const w=$("week");w?.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth",block:"start"});if(w){w.setAttribute("tabindex","-1");w.focus({preventScroll:true});}});}
  function preserveRender(selector){render();document.querySelector(selector)?.focus({preventScroll:true});}
  let afterRouteWeek=false,afterRoutePhase=false;
  window.addEventListener("hashchange",()=>{const keepPosition=afterRouteWeek||afterRoutePhase;changeRoute(!keepPosition);if(afterRouteWeek){afterRouteWeek=false;M.complete(state,"week");persist();renderHeader();scrollWeek();}else if(afterRoutePhase){document.querySelector(".phase-btn.selected")?.focus({preventScroll:true});}afterRoutePhase=false;});
  document.addEventListener("click",event=>{
    if(event.target.closest(".skip")){event.preventDefault();$("main-content").focus();return;}
    const b=event.target.closest("[data-action]");if(!b||b.disabled)return;
    const a=b.dataset.action,id=b.dataset.id;
    switch(a){
      case "nav": if(b.dataset.target==="personas")personaQuery="";if(b.dataset.target==="resources"){resourceTopic="all";resourceQuery="";}if(b.dataset.target==="experiences"){ecosystemFilter="all";experienceQuery="";}route(b.dataset.target);break;
      case "discover-persona":clubPersona=id;clubType="all";clubQuery="";route("haas");break;
      case "discover-affinity":clubPersona=id;clubType="Affinity";clubQuery="";route("haas");break;
      case "clear-clubs":clubType="all";clubQuery="";render();$("club-search")?.focus();break;
      case "select-map":if(D.locations.some(x=>x.id===id)){mapLocation=id;mapLoaded=true;preserveRender('.location-button[data-id="'+id+'"]');}break;
      case "toggle-map":mapLoaded=!mapLoaded;render();document.querySelector('[data-action="toggle-map"]')?.focus({preventScroll:true});break;
      case "open-trips":closeDialog();route("trips");break;
      case "opportunity-map":{const loc=D.locations.find(l=>l.opps[0]===id)||D.locations.find(l=>l.opps.includes(id));if(loc){mapLocation=loc.id;mapLoaded=true;closeDialog();route("map");}break;}
      case "browse": personaQuery="";route("personas");break;
      case "results":route("results");break;
      case "start-quiz":quizIndex=0;route("quiz");break;
      case "answer":state.answers=M.toggleAnswer(state.answers,D.questions[quizIndex].id,id);persist();preserveRender('[data-action="answer"][data-id="'+id+'"]');break;
      case "quiz-back":if(quizIndex>0){quizIndex--;render();$("main-content").focus();}else route("home");break;
      case "quiz-skip":state.answers[D.questions[quizIndex].id]=[];persist(); // fall through
      case "quiz-next":if(quizIndex<D.questions.length-1){quizIndex++;render();$("main-content").focus();}else{M.complete(state,"discover");persist();route("results");}break;
      case "persona":route("journey",id,"fall-a");break;
      case "resume":if(state.lastPersona)route("journey",state.lastPersona,state.lastPhase);else route("personas");break;
      case "phase":if(screen.name==="journey"&&M.phaseById[id]){
        afterRouteWeek=b.dataset.scrollWeek==="true";afterRoutePhase=!afterRouteWeek&&screen.phase!==id;if(screen.phase===id&&afterRouteWeek){afterRouteWeek=false;M.complete(state,"week");persist();renderHeader();scrollWeek();}else route("journey",screen.id,id);
      }break;
      case "see-week":if(screen.name==="journey"){if(!["fall-a","fall-b"].includes(screen.phase)){afterRouteWeek=true;route("journey",screen.id,"fall-a");}else{M.complete(state,"week");persist();renderHeader();scrollWeek();}}break;
      case "activity":openOpportunity(id,b.dataset.slot);break;
      case "opportunity":openOpportunity(id);break;
      case "save":{const added=M.toggleSaved(state,id);persist();renderHeader();if(screen.name==="experiences")$("experience-results").innerHTML=opportunityResults();else if(["journey","trail","haas","trips","map","home"].includes(screen.name))render();document.querySelector('[data-action="save"][data-id="'+id+'"]')?.focus({preventScroll:true});toast(added?"Experience saved to My trail.":"Experience removed.");break;}
      case "save-dialog":{const added=M.toggleSaved(state,id);persist();b.setAttribute("aria-pressed",String(added));b.className="btn "+(added?"secondary":"gold");b.innerHTML=icon("bookmark")+(added?"Saved · remove":"Save for later");renderHeader();toast(added?"Experience saved to My trail.":"Experience removed.");break;}
      case "filter-ecosystem":ecosystemFilter=b.dataset.value;experienceQuery="";route("experiences");break;
      case "clear-persona":personaQuery="";render();$("persona-search")?.focus();break;
      case "clear-experience":experienceQuery="";ecosystemFilter="all";render();$("experience-search")?.focus();break;
      case "close-dialog":closeDialog();break;
      case "about":openAbout();break;
      case "feedback":openFeedback();break;
      case "reset-confirm":openReset();break;
      case "reset":state=M.fresh();quizIndex=0;feedbackDraft={rating:"",discovered:"",comment:""};persist();closeDialog();route("home");toast("Local exploration reset.");break;
      case "export-feedback":{const blob=new Blob([JSON.stringify({prototype:"Berkeley Explorer v0.2",responses:state.feedback},null,2)],{type:"application/json"});const url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="berkeley-explorer-feedback.json";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);break;}
    }
  });
  document.addEventListener("input",e=>{
    if(e.target.id==="resource-search"){resourceQuery=e.target.value;$("resource-results").innerHTML=resourceResults();}
    if(e.target.id==="persona-search"){personaQuery=e.target.value;$("persona-results").innerHTML=personaResults();}
    if(e.target.id==="club-search"){clubQuery=e.target.value;$("club-results").innerHTML=clubResults();}
    if(e.target.id==="experience-search"){experienceQuery=e.target.value;$("experience-results").innerHTML=opportunityResults();}
    if(e.target.closest("#feedback-form")){const f=new FormData(e.target.closest("form"));feedbackDraft={rating:f.get("rating")||"",discovered:f.get("discovered")||"",comment:f.get("comment")||""};}
  });
  document.addEventListener("change",e=>{if(e.target.id==="resource-topic"){resourceTopic=e.target.value;$("resource-results").innerHTML=resourceResults();}if(e.target.id==="club-persona"){clubPersona=e.target.value;$("club-results").innerHTML=clubResults();$("event-suggestions").innerHTML=eventSuggestions();$("haas-resource-suggestions").innerHTML=haasResourceCards();}if(e.target.id==="club-type"){clubType=e.target.value;$("club-results").innerHTML=clubResults();}if(e.target.id==="ecosystem-filter"){ecosystemFilter=e.target.value;$("experience-results").innerHTML=opportunityResults();}});
  document.addEventListener("submit",e=>{
    if(e.target.id!=="feedback-form")return;e.preventDefault();
    const f=new FormData(e.target), rating=Number(f.get("rating"));if(!Number.isInteger(rating)||rating<1||rating>5)return;
    state.feedback.push({rating,discovered:f.get("discovered")||"unsure",comment:String(f.get("comment")||"").trim().slice(0,500),time:new Date().toISOString()});state.feedback=state.feedback.slice(-15);feedbackDraft={rating:"",discovered:"",comment:""};persist();closeDialog();if(screen.name==="trail")render();toast(usableStorage?"Feedback saved on this device.":"Feedback saved for this current session.");
  });
  changeRoute(false);
})();
