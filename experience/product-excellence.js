/* Additive product shell. Existing experiment factories own all scientific state. */
var PhysicsExcellence=(function(){
  'use strict';
  var core=window.EntelloqScience,active=!!(core&&core.enabled()),items=[],foreign=[],book=null,current=null,returnTrigger=null,dialog=null,pendingRestore=null,routing=false,booting=true,lastProductURL=null,emptyReturnView=null;
  if(!active)return (window.PhysicsExcellence={enabled:false});
  document.documentElement.classList.add('science-excellence');
  function safeStorage(){try{return localStorage;}catch(e){return null;}}
  book=core.createNotebook(safeStorage(),'entelloq.science.notebook.physics.v1');
  function text(value){return String(value==null?'':value).replace(/<[^>]+>/g,'').trim();}
  function node(tag,cls,content){var e=document.createElement(tag);if(cls)e.className=cls;if(content!==undefined)e.textContent=content;return e;}
  function href(type,id){return '#science:'+type+':'+encodeURIComponent(id||'all');}
  function fullURL(type,id){return 'https://physics.entelloq.com/?excellence=1'+href(type,id);}
  function peerURL(value){try{return core.resolveSubjectURL({subject:'biology',url:value});}catch(e){return null;}}
  function modelFor(id){
    var models={
      projectile:{classification:'illustrative',assumptions:['Screen-scaled point projectile with constant downward acceleration; drag and wind omitted.'],limitations:['The speed slider and elapsed frames are not SI measurements. Saved controls do not save elapsed time or trajectories.']},
      refraction:{classification:'analytical',
        assumptions:['Angles are in degrees from the dashed normal. The index n is dimensionless. Air is approximated as n₂ = 1.',
          'At this flat boundary, Snell’s law gives sin θ₂ = n sin θ₁. The critical angle θc = arcsin(1/n). At θc the refracted ray runs along the surface. At 0° it continues straight.'],
        limitations:['The canvas rounds angles to whole degrees. The readout distinguishes near-grazing rays. The diagram shows directions only. It omits partial reflections, absorption, dispersion and wave effects.']},
      spring:{classification:'analytical',assumptions:['Linear spring, ideal mass, harmonic motion.'],limitations:['No physical apparatus measurement; displayed motion is a model.']},
      pendulum:{classification:'numerical',assumptions:['Coupled planar double pendulum with stated idealized parameters.'],limitations:['Chaotic trajectories are sensitive to initial conditions and numerical error.']},
      lever:{classification:'analytical',assumptions:['Held-horizontal, weightless first-class lever with a frictionless fulcrum and perpendicular downward forces.','Balance follows effort × effort arm = load × load arm; moment calculations use metres and newtons.'],limitations:['Ideal apparatus rehearsal, not a calibrated instrument or a dynamics simulation.','Effort is rounded to 0.01 N; the residual moment is disclosed. Simulated observations do not replace supervised school measurements.']},
      orbit:{classification:'illustrative',assumptions:['An ellipse is drawn with adjustable eccentricity.'],limitations:['This legacy preview advances its angle uniformly; it does not establish Kepler timing or orbital energy conservation. Use the numerical Sandbox for dynamics.']}
    };
    return models[id]||{classification:'illustrative',assumptions:['Educational model; consult the experiment-specific equations and assumptions.'],limitations:['Not a physical measurement. This catalog classification is conservative until a per-model numerical review is complete.']};
  }
  function build(){
    var out=[];
    function add(type,id,title,kind,description,tags,model){if(!id||!title)return;out.push({id:'physics:'+type+':'+id,title:text(title),subject:'physics',kind:kind,description:text(description),tags:tags||[],url:fullURL(type,id),route:href(type,id),type:type,target:String(id),model:model});}
    Object.keys(SIM_META).forEach(function(id){if(typeof SIMS[id]==='function')add('sim',id,SIM_META[id].n,'Experiment',SIM_META[id].d,['simulation','interactive',id],modelFor(id));});
    DB.forEach(function(t){add('lesson',t.id,t.name,'Lesson',t.summary,[t.domain,'concept',t.id]);});
    DOMAINS.forEach(function(d){add('domain',d.k,d.n,'Concept collection',topicsOf(d.k).length+' connected lessons',[d.k]);});
    [['theory',Theory,'Numerical workspace'],['research',Research,'Measurement bench'],['investigate',Investigate,'Investigation'],['deep',Deep,'Course'],['adv',Adv,'Advanced treatment']].forEach(function(group){try{group[1].list().forEach(function(t){add(group[0],t.id,t.name||t.title||t.short,group[2],t.q||t.description||t.method||t.summary,[t.domain||'',group[0],t.id]);});}catch(e){}});
    try{Object.keys(JOURNEYS).forEach(function(id){add('journey',id,JOURNEYS[id].title,'Learning journey',JOURNEYS[id].desc,['guided learning']);});}catch(e){}
    var scenes=[['solar','Solar system'],['binary','Binary stars'],['figure8','Three-body figure eight'],['springs','Spring chain'],['dpendulum','Double pendulum'],['cradle',"Newton’s cradle"],['atwood','Atwood machine'],['wavestring','Wave string'],['hangrope','Hanging rope'],['catcradle',"Cat’s cradle"],['gas','Gas in a box'],['dipole','Charges and field'],['cyclotron','Cyclotron'],['velselect','Velocity selector'],['massspec','Mass spectrometer'],['cycloid','Charge in gravity and magnetic field'],['magorbit','Magnetized orbit'],['exbdrift','E × B drift'],['counter','Counterfactual gravity'],['clear','Empty sandbox']];
    scenes.forEach(function(s){add('scene',s[0],s[1],'Sandbox scene','Build and manipulate this existing Sandbox scene. Mouse, touch and keyboard controls; camera remains optional.',['sandbox','build',s[0]]);});
    ['reality','discovery','robotics','reason','proof'].forEach(function(id){var t=ScientificLabs.get(id);if(t)add('scientific',id,t.name,'Scientific tool',t.copy+' '+t.note,[id,t.label]);});
    ['equations','graphs','circuits','sketches','animations','review','notebook','search'].forEach(function(id){var t=LearningTools.get(id);if(t)add('learning',id,t.title,'Learning tool',t.copy+' '+t.note,[id,t.label]);});
    if(window.PeqPracticalGuides)PeqPracticalGuides.entries.forEach(function(t){add('practical-guide',t.id,t.title,'Preparation guide','Class '+t.year+' · '+t.kind+'. '+t.principle,['CBSE',String(t.year),'practical',t.apparatus||'']);});
    [['vernier-calipers','Vernier calipers','measurement'],['screw-gauge','Screw gauge','measurement'],['spherometer','Spherometer','spherometer'],['lamina','Irregular lamina','lamina'],['pulse','Pulse speed on a string','pulse']].forEach(function(t){add('bench',t[0],t[1],'Interactive practical','Simulated apparatus, checked observations and the existing dedicated measurement notebook.',['CBSE','measurement',t[0],t[2]]);});
    add('bench','lever','Lever measurement bench','Interactive practical','Ideal first-class lever: vary load and effort about a fulcrum, compare moments (torque), and measure mechanical advantage with zero-corrected simulated force readings.',['CBSE','Class 9','lever','first class','fulcrum','mechanical advantage','moment','torque','load','effort'],modelFor('lever'));
    [['home','Explore'],['learn','Learn'],['lab','Labs'],['sandbox','Sandbox'],['adv','Advanced Studio'],['universe','Concept universe'],['solve','Solve'],['practice','Practice'],['research','Research'],['progress','Your Physics Map'],['settings','Settings'],['cbse','CBSE sections']].forEach(function(v){add('view',v[0],v[1],'Workspace','Open '+v[1]+'.',[v[0]]);});
    items=out;return out;
  }
  function catalog(){if(!items.length)build();return items.concat(foreign).concat(book.list().map(function(e){return {id:'saved:'+e.id,title:e.title,subject:'physics',kind:'Saved observation',description:e.observations,tags:['notebook','saved',e.experimentId||''],url:fullURL('saved',e.id),type:'saved',target:e.id};}));}
  function loadForeign(){fetch('assets/entelloq-biology-catalog.json').then(function(r){if(!r.ok)throw Error('catalog');return r.json();}).then(function(data){var list=Array.isArray(data)?data:data.items;foreign=(list||[]).filter(function(e){return e&&e.subject==='biology'&&typeof e.id==='string'&&typeof e.title==='string'&&/^https:\/\/biology\.entelloq\.com\//.test(e.url);});}).catch(function(){foreign=[];});}
  function find(id){return catalog().find(function(e){return e.id===id;});}
  function navigateHash(type,id){var route=href(type,id);if(location.hash!==route)history.pushState(null,'',route);}
  function openById(id){var item=find(id);if(item)open(item);}
  function open(item,restoring,replaying){
    if(!item)return;if(item.subject==='biology'){var target=peerURL(item.url);if(target)location.assign(target);return;}
    if(item.type==='saved'){var entry=book.list().find(function(e){return e.id===item.target;});if(entry)resume(entry,replaying);return;}
    if(dialog&&dialog.open)dialog.close();if($('#lab-full.on'))closeLabFull();
    if(!replaying&&!location.hash)emptyReturnView=find('physics:view:'+curView)||find('physics:view:home');
    current=item;var type=item.type,id=item.target,push=history.pushState,replace=history.replaceState;routing=true;
    try{
      // Attach newly created child frames to the destination history entry.
      if(!replaying)navigateHash(type,id);
      // These synchronous legacy renderers also own legacy URL aliases. The product
      // adapter owns science-route history, so rendering must not rewrite its entries.
      history.pushState=history.replaceState=function(){};
      if(type==='sim'){go('lab');openLabFull(id);}
      else if(type==='scene'){window.__peqNextPreset=id;go('sandbox');}
      else if(type==='scientific')ScientificLabs.open(id);
      else if(type==='learning')LearningTools.open(id);
      else if(type==='theory'){labMode='theory';window.__thJump=id;go('lab');}
      else if(type==='research'||type==='investigate'){labMode=type;go('lab');var section=type==='research'?Research:Investigate,entry=section.list().find(function(e){return e.id===id;});var pick=main.querySelector(type==='research'?'#rs-pick':'#nb-pick'),host=main.querySelector(type==='research'?'#rs-work':'#nb-work');if(entry&&host){if(pick)pick.hidden=true;section.open(host,entry);}}
      else if(type==='bench'){var routes={'vernier-calipers':['measurement','vernier-calipers'],'screw-gauge':['measurement','screw-gauge'],spherometer:['spherometer'],lamina:['lamina'],pulse:['pulse'],lever:['lever']};if(routes[id])go(routes[id][0],routes[id][1]);}
      else go(type==='view'?id:type,type==='view'?undefined:id);
      current=item;if(!restoring)pendingRestore=null;
    }finally{history.pushState=push;history.replaceState=replace;routing=false;}
    lastProductURL=location.href;
    if(curView==='home')renderExplore();decorateWorkspace();
  }
  function parseRoute(){var m=/^#science:([a-z-]+):([^#]+)$/.exec(location.hash);if(!m)return null;try{return {type:m[1],target:decodeURIComponent(m[2])};}catch(e){return null;}}
  function route(){if(location.href===lastProductURL)return;var r=parseRoute();if(!r){if(!location.hash&&lastProductURL)open(emptyReturnView||find('physics:view:home'),false,true);else lastProductURL=null;return;}if(r.type==='notebook'){showNotebook();lastProductURL=location.href;return;}var item=r.type==='saved'?{type:'saved',target:r.target,subject:'physics'}:catalog().find(function(e){return e.type===r.type&&e.target===r.target;});if(item)open(item,false,true);}
  function card(item){var b=node('button','science-card');b.type='button';b.dataset.scienceId=item.id;b.append(node('small','',(item.subject==='biology'?'Biology · ':'')+item.kind),node('strong','',item.title),node('span','',item.description.slice(0,155)));b.addEventListener('click',function(){open(item);});return b;}
  function discovery(host,full){
    var section=node('section','science-discover');section.setAttribute('aria-label','Find an experiment');
    section.innerHTML='<div class="science-heading"><div><p class="science-eyebrow">EXPLORE / PHYSICS</p><h'+(full?'1':'2')+'>'+(full?'What will you discover?':'Find your experiment')+'</h'+(full?'1':'2')+'><p>Change one thing. Observe what happens. Keep your evidence.</p></div><button type="button" data-notebook>My notebook</button></div>'+
      (full?'<div class="science-feature"><div><small>TRY IT NOW · NO ACCOUNT</small><h2>When does light turn back?</h2><p>Change the angle where light meets air. Find the point where refraction becomes total internal reflection.</p><button type="button" data-featured>Try the experiment →</button></div><div class="science-feature-art" aria-hidden="true">↗<span>ANGLE → REFRACTION → EVIDENCE</span></div></div>':'')+
      '<div class="science-filters"><label>Find experiments, concepts and tools<input type="search" placeholder="Try pendulum, electric current, or how plants grow" data-find></label><label>Show<select data-kind><option value="interactive">Experiments & tools</option><option value="all">Everything</option><option value="lesson">Lessons & courses</option><option value="practical">Practical preparation</option></select></label></div><p class="science-result-status" role="status" data-count></p><div class="science-catalog"></div><p class="science-search-hint">Ctrl / ⌘ K searches both subjects. Biology opens in its own app; notes remain local to each subject.</p>';
    section.querySelector('[data-notebook]').onclick=showNotebook;var featured=section.querySelector('[data-featured]');if(featured)featured.onclick=function(){openById('physics:sim:refraction');};
    var input=section.querySelector('[data-find]'),kind=section.querySelector('[data-kind]'),grid=section.querySelector('.science-catalog'),count=section.querySelector('[data-count]');
    function results(){var all=catalog().filter(function(e){if(e.type==='view'||e.type==='saved')return false;if(kind.value==='interactive')return ['experiment','sandbox scene','scientific tool','learning tool','interactive practical','numerical workspace','measurement bench','investigation','lab','tool'].indexOf(String(e.kind).toLowerCase())>=0;if(kind.value==='lesson')return /Lesson|Course|Concept|treatment|journey/i.test(e.kind);if(kind.value==='practical')return /practical|guide/i.test(e.kind);return true;});var q=input.value.trim(),result=q?core.search(all,q,full?24:8):kind.value!=='interactive'?all.slice(0,full?24:8):all.filter(function(e){return ['physics:sim:projectile','physics:sim:spring','physics:scene:catcradle','physics:scientific:reality','physics:learning:graphs','physics:bench:vernier-calipers'].indexOf(e.id)>=0;});grid.replaceChildren();result.forEach(function(e){grid.appendChild(card(e));});count.textContent=result.length?(q?result.length+' matching resources':kind.value==='interactive'?'Start with a familiar experiment':'Showing '+result.length+' of '+all.length+' resources. Search to narrow the list.'):'No matches. Try a concept such as gravity, waves or cells; or choose Everything.';}
    input.addEventListener('input',results);kind.addEventListener('change',results);results();host.appendChild(section);return section;
  }
  function renderExplore(){main.innerHTML='';var wrap=node('div','wrap science-explore');discovery(wrap,true);var footer=node('div','science-explore-links');[['universe','Concept universe'],['cbse','Your CBSE path'],['progress','Your Physics Map']].forEach(function(v){var b=node('button','',v[1]);b.type='button';b.onclick=function(){go(v[0]);};footer.appendChild(b);});wrap.appendChild(footer);main.appendChild(wrap);setCrumb([{t:'Explore'}]);}
  function enhanceLab(){if(curView!=='lab'||labMode!=='labs'||main.querySelector('.science-lab-entry'))return;var lead=node('div','science-lab-entry');discovery(lead,false);main.prepend(lead);offerResume(false);var extras=node('details','science-original-library');extras.appendChild(node('summary','','More laboratory tools and preparation'));Array.from(main.querySelectorAll('.practical-discovery,.sci-lab-tools,.lt-entry')).forEach(function(e){extras.appendChild(e);});if(extras.children.length>1)main.appendChild(extras);}
  function selectionLabel(el){var label=el.getAttribute('aria-label');if(!label){var container=el.labels&&el.labels.length?el.labels[0]:el.parentElement,copy=container.cloneNode(true);copy.querySelectorAll('input,select,button,output,b,canvas').forEach(function(n){n.remove();});label=copy.textContent;}return text(label).replace(/\s+/g,' ').slice(0,120);}
  function controlScope(){var lab=$('#lab-full.on');if(lab)return {root:$('#lf-ctl'),source:'legacy-controls'};var frame=main.querySelector('.sci-frame,.lt-frame');if(frame){try{return {root:frame.contentDocument,source:'embedded-controls'};}catch(e){return null;}}return {root:main,source:'page-controls'};}
  function capture(){var scope=controlScope(),controls=[];if(scope&&scope.root)Array.from(scope.root.querySelectorAll('input[type=range],input[type=number],select')).filter(function(e){return !e.disabled&&!e.closest('.science-save-dialog,.science-discover');}).slice(0,60).forEach(function(el,index){controls.push({index:index,label:selectionLabel(el),type:el.type||el.tagName.toLowerCase(),value:el.value});});return {schema:'entelloq-visible-controls-v1',scope:scope?scope.source:'none',controls:controls,restoration:'Named controls only. Does not restore elapsed time, uploaded media, hidden engine state or camera input.'};}
  // One temporary shortcut, owned by this page. Never retain notebook or response text.
  var startingSliders=null, lastSetup=null;
  function sliders(){
    var config=capture();
    config.controls=config.controls.filter(function(c){return c.type==='range'&&c.label;});
    return config;
  }
  function rememberSetup(){
    if(!startingSliders||!$('#lab-full.on')||!current||current.type!=='sim')return false;
    var config=sliders(), initial=startingSliders;
    startingSliders=null;
    if(!config.controls.length||JSON.stringify(config.controls)===JSON.stringify(initial.controls))return false;
    lastSetup={experimentId:current.id,title:current.title,config:config};
    return true;
  }
  function offerResume(focus){
    var discovery=main.querySelector('.science-lab-entry .science-discover');
    if(!discovery)return;
    var old=discovery.querySelector('.pe-last-setup'), heading=discovery.querySelector('.science-heading');
    if(old)old.remove();
    heading.classList.toggle('pe-has-setup',!!lastSetup);
    if(!lastSetup)return;
    var entry=lastSetup, row=node('div','pe-last-setup');
    var action=node('button'), dismiss=node('button','','×');
    action.type=dismiss.type='button';
    action.id='pe-resume-experiment';
    dismiss.id='pe-forget-experiment';
    dismiss.setAttribute('aria-label','Dismiss resume shortcut');
    var caption='Slider settings · This tab only';
    if(entry.experimentId==='physics:sim:refraction'){
      var angle=entry.config.controls.find(function(c){return c.label==='Angle';});
      var index=entry.config.controls.find(function(c){return c.label==='Index n';});
      if(angle&&index)caption=angle.value+'° · n = '+(Number(index.value)/100).toFixed(2)+' · This tab only';
    }
    var arrow=node('span','','→');
    arrow.setAttribute('aria-hidden','true');
    action.append(node('strong','','Resume '+entry.title),node('small','',caption),arrow);
    action.onclick=function(){resume(entry);};
    dismiss.onclick=function(){
      lastSetup=null;
      offerResume(false);
      discovery.querySelector('[data-find]').focus({preventScroll:true});
    };
    row.append(action,dismiss);
    heading.after(row);
    if(focus)action.focus();
  }

  function applyControls(entry){var cfg=entry.config;if(!cfg||cfg.schema!=='entelloq-visible-controls-v1')return;var scope=controlScope();if(!scope||!scope.root)return;var nodes=Array.from(scope.root.querySelectorAll('input[type=range],input[type=number],select')).filter(function(e){return !e.disabled&&!e.closest('.science-save-dialog,.science-discover');});var restored=0;(cfg.controls||[]).forEach(function(c){var el=nodes[c.index];if(!el||selectionLabel(el)!==c.label||(el.type||el.tagName.toLowerCase())!==c.type)return;if(el.tagName==='SELECT'&&!Array.from(el.options).some(function(o){return o.value===c.value;}))return;if(el.type==='range'||el.type==='number'){var number=Number(c.value);if(!Number.isFinite(number)||el.min!==''&&number<Number(el.min)||el.max!==''&&number>Number(el.max))return;}el.value=c.value;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));restored++;});var msg=restored+' named control'+(restored===1?'':'s')+' restored. The experiment starts a new run; saved observations remain in your notebook.';if(entry===lastSetup)msg=restored===cfg.controls.length?'Slider settings restored for a new run.':'Some slider settings could not be restored.';announce(msg);pendingRestore=null;}
  function resume(entry,replaying){var item=find(entry.experimentId);if(!item){announce('This experiment is unavailable in this build. Your saved observation remains in the notebook.');return;}pendingRestore=entry;open(item,true,replaying);var frame=main.querySelector('.sci-frame,.lt-frame');if(frame){var tries=0;function retry(){if(pendingRestore!==entry||!frame.isConnected)return;var scope=controlScope(),ready=scope&&scope.root&&scope.root.querySelector('input[type=range],input[type=number],select');if(ready){applyControls(entry);return;}if(++tries<40)setTimeout(retry,250);else{pendingRestore=null;announce('The tool opened, but its saved controls are not available yet. Your observation remains in the notebook.');}}frame.addEventListener('load',retry,{once:true});}else applyControls(entry);}
  function captureGraph(){var scope=controlScope(),canvas=scope&&scope.root&&scope.root.querySelector('canvas');if($('#lab-full.on'))canvas=$('#lf-stage canvas');if(!canvas||!canvas.width||!canvas.height)return {kind:'not-captured',note:'No readable canvas was exposed. Use the tool’s own graph or data export.'};try{var image=document.createElement('canvas'),ratio=Math.min(1,640/canvas.width);image.width=Math.round(canvas.width*ratio);image.height=Math.round(canvas.height*ratio);image.getContext('2d').drawImage(canvas,0,0,image.width,image.height);return {kind:'canvas-observation',image:image.toDataURL('image/png'),note:'Raster capture of the actual displayed canvas, not raw numerical data. WebGL canvases may not retain their last frame.'};}catch(e){return {kind:'not-captured',note:'Canvas capture unavailable. Use the tool’s own graph or data export.'};}}
  function announce(message){var el=document.getElementById('science-status'),host=document.querySelector('#lab-full.on .science-context')||main.querySelector('.sci-workspace')||main;if(!el){el=node('div','science-inline-status');el.id='science-status';el.setAttribute('role','status');}host.prepend(el);el.textContent=message;clearTimeout(announce.timer);announce.timer=setTimeout(function(){el.textContent='';},8000);}
  function download(name,body,mime){var url=URL.createObjectURL(new Blob([body],{type:mime})),a=node('a');a.href=url;a.download=name;a.click();setTimeout(function(){URL.revokeObjectURL(url);},1000);}
  function makeDialog(title){if(dialog){dialog.remove();dialog=null;}returnTrigger=document.activeElement;dialog=node('dialog','science-dialog');dialog.setAttribute('aria-label',title);var head=node('header','science-dialog-head');head.append(node('h2','',title));var close=node('button','','Close');close.type='button';close.onclick=function(){dialog.close();};head.appendChild(close);dialog.appendChild(head);dialog.addEventListener('close',function(){if(returnTrigger&&returnTrigger.isConnected)returnTrigger.focus({preventScroll:true});});document.body.appendChild(dialog);return dialog;}
  function saveObservation(){
    var item=current||inferCurrent();if(!item){announce('Open an experiment or scientific tool before saving an observation.');return;}
    var config=capture(),graph=captureGraph(),d=makeDialog('Save your observation');d.classList.add('science-save-dialog');
    d.innerHTML+='<p>Local notebook · cloud sync is not connected. Saves the named controls and your observations. Engine time, camera input and uploaded media are not captured.</p><form><label>Observation title<input name="title" maxlength="300" required></label><label>What did you change, measure or notice?<textarea name="observations" rows="5" maxlength="50000" required placeholder="I changed… I observed… My evidence is…"></textarea></label><div class="science-measurement-fields"><label>Measurement name<input name="measurement" maxlength="100" placeholder="Range"></label><label>Value<input name="value" maxlength="100" placeholder="From the experiment"></label><label>Unit<input name="unit" maxlength="40" placeholder="m"></label></div><p class="science-caption">Only enter readings you actually observed. A blank measurement is allowed.</p><details><summary>Model and saved settings</summary><pre data-config></pre><p data-model></p></details><p role="status" data-save-status></p><button type="submit">Save on this device</button></form>';
    // innerHTML above recreates the close button; restore its handler explicitly.
    d.querySelector('header button').onclick=function(){d.close();};var form=d.querySelector('form');form.elements.title.value=item.title+' observation';d.querySelector('[data-config]').textContent=JSON.stringify(config.controls,null,2);var model=item.model||modelFor(item.target);d.querySelector('[data-model]').textContent=model.classification+' model. '+(model.assumptions||[]).concat(model.limitations||[]).join(' ');var status=d.querySelector('[data-save-status]');status.textContent=book.status().available?'Ready to save locally.':book.status().error||'Storage unavailable; you can export this observation.';
    form.onsubmit=function(e){e.preventDefault();var measurement=form.elements.measurement.value.trim(),value=form.elements.value.value.trim();var entry={title:form.elements.title.value,subject:'physics',experimentId:item.id,catalogId:item.id,route:item.route,url:item.url,kind:item.kind,config:config,graph:graph,measurements:measurement&&value?[{name:measurement,value:value,unit:form.elements.unit.value.trim()}]:[],observations:form.elements.observations.value,model:model,provenance:{source:'User observation from an educational simulation',capturedAt:new Date().toISOString(),deviceOnly:true}};var result=book.save(entry);if(result.ok){status.textContent='Saved on this device. Cloud sync is not connected.';var submit=form.querySelector('[type=submit]');submit.disabled=true;submit.textContent='Saved on this device';announce('Observation saved on this device.');}else{status.textContent='Not saved: '+result.error+' Export a copy before leaving.';var rescue=d.querySelector('[data-rescue]');if(!rescue){rescue=node('button','','Download unsaved observation');rescue.type='button';rescue.dataset.rescue='';rescue.onclick=function(){download('physics-unsaved-observation.json',JSON.stringify(entry,null,2),'application/json');};form.appendChild(rescue);}}};d.showModal();form.elements.observations.focus();
  }
  function showNotebook(){var d=makeDialog('My scientific notebook'),entries=book.list(),state=book.status();d.appendChild(node('p','',state.available?'Saved on this device only · cloud sync is not connected.':state.error||'Local storage unavailable.'));var actions=node('div','science-notebook-actions');[['CSV',function(){download('physics-notebook.csv',book.exportCSV(entries),'text/csv');}],['JSON',function(){download('physics-notebook.json',book.exportJSON(entries),'application/json');}],['Print / Save PDF',function(){var w=window.open('','_blank');if(!w){announce('Allow a new window to print or save the notebook as PDF.');return;}w.document.write(book.reportHTML(entries));w.document.close();w.focus();w.print();}]].forEach(function(pair){var b=node('button','',pair[0]);b.type='button';b.disabled=!entries.length;b.onclick=pair[1];actions.appendChild(b);});d.appendChild(actions);if(!entries.length)d.appendChild(node('p','science-empty','No observations yet. Open an experiment, change a control and choose Save observation.'));
    entries.forEach(function(e){var article=node('article','science-notebook-entry');article.append(node('h3','',e.title),node('p','',e.observations),node('small','',new Date(e.updatedAt).toLocaleString()+' · '+(e.model&&e.model.classification||'model classification unavailable')));var buttons=node('div','science-notebook-actions'),resumeButton=node('button','','Resume settings');resumeButton.type='button';resumeButton.onclick=function(){d.close();resume(e);};buttons.appendChild(resumeButton);var remove=node('button','','Delete this observation');remove.type='button';remove.onclick=function(){if(!confirm('Delete only this saved observation?'))return;var result=book.remove(e.id,e.updatedAt);if(result.ok)showNotebook();else announce('Not deleted: '+result.error);};buttons.appendChild(remove);article.appendChild(buttons);d.appendChild(article);});d.showModal();}
  function inferCurrent(){var r=parseRoute();if(r)return items.find(function(e){return e.type===r.type&&e.target===r.target;});var h=/^#(scientific|learning):([a-z]+)$/.exec(location.hash);if(h)return items.find(function(e){return e.type===h[1]&&e.target===h[2];});return null;}
  function decorateWorkspace(){
    document.body.classList.toggle('science-workspace-open',!!main.querySelector('.sci-workspace,.lt-workspace'));
    if(!current)current=inferCurrent();
    var shell=main.querySelector('.sci-workspace');if(shell&&!shell.dataset.scienceCompact){shell.dataset.scienceCompact='true';var head=shell.querySelector('.sci-workspace-head'),details=node('details','science-workspace-about'),summary=node('summary','','About this workspace');details.appendChild(summary);var boundary=shell.querySelector('.sci-boundary'),source=shell.querySelector('.sci-source'),footer=shell.querySelector('.sci-workspace-foot');[boundary,source,footer].forEach(function(e){if(e)details.appendChild(e);});head.after(details);var save=node('button','science-save-workspace','Save observation');save.type='button';save.onclick=saveObservation;head.appendChild(save);var frame=shell.querySelector('iframe');if(frame){frame.addEventListener('load',function(){var status=shell.querySelector('#scientific-status');if(status&&!status.classList.contains('sci-load-error'))status.classList.add('science-visually-hidden');});} }
    var learning=main.querySelector('.lt-workspace .lt-toolbar');if(learning&&!learning.querySelector('[data-science-save]')){var b=node('button','','Save observation');b.type='button';b.dataset.scienceSave='';b.onclick=saveObservation;learning.appendChild(b);}
  }
  function decorateExperiment(sim){current=items.find(function(e){return e.type==='sim'&&e.target===sim;});var bar=$('#lab-full .lf-top');if(!bar)return;var save=node('button','lf-ask','Save observation');save.type='button';save.id='science-save-observation';save.onclick=saveObservation;bar.insertBefore(save,$('#lf-close'));var hint=node('section','science-context');hint.innerHTML='<strong>Try → observe → save</strong><p>Change one control. Compare the motion or readout. Save what you notice.</p><details><summary>Model & limitations</summary><p></p></details>';var model=modelFor(sim);hint.querySelector('details p').textContent=model.classification+' model. '+model.assumptions.concat(model.limitations).join(' ');$('#lf-ctl').after(hint);}
  function navigation(){var primary=[['home','Explore'],['learn','Learn'],['lab','Labs'],['sandbox','Sandbox'],['adv','Advanced']];var side=document.querySelector('.side-scroll');primary.forEach(function(p){var b=side.querySelector('[data-go="'+p[0]+'"]');if(b){b.dataset.sciencePrimary='';b.innerHTML=AppDesign.icon(p[0])+'<span>'+p[1]+'</span>';side.appendChild(b);}});var anchor=side.querySelector('#nav-cmdk');primary.slice().reverse().forEach(function(p){var b=side.querySelector('[data-go="'+p[0]+'"]');if(b)anchor.after(b);});var mobile=document.querySelector('.mtab');mobile.innerHTML=primary.map(function(p){return '<button type="button" data-go="'+p[0]+'">'+AppDesign.icon(p[0])+'<span>'+p[1]+'</span></button>';}).join('');var more=$('#pe-explore');if(more){more.innerHTML=AppDesign.icon('explore')+'<span>More</span>';more.setAttribute('aria-label','More Physics workspaces');}var grid=document.querySelector('.pe-explore-grid');[['home','Explore'],['universe','Concept universe'],['progress','Your Physics Map']].forEach(function(r){var b=node('button');b.type='button';b.dataset.exploreGo=r[0];b.innerHTML=AppDesign.icon(r[0])+'<span><b>'+r[1]+'</b><small>Open this existing workspace.</small></span>';grid.appendChild(b);});var notebook=node('button','science-notebook-trigger','My notebook');notebook.type='button';notebook.onclick=showNotebook;document.querySelector('.topbar').insertBefore(notebook,more);var switcher=node('a','science-subject-switch','Biology ↗');switcher.href='https://biology.entelloq.com/?excellence=1';switcher.setAttribute('aria-label','Switch to Biology Entelloq');document.querySelector('.pe-explore-sheet footer').prepend(switcher);}
  var originalInit=AppDesign.init;AppDesign.init=function(){originalInit();build();navigation();loadForeign();var peer=document.querySelector('.science-subject-switch');if(peer)peer.href=peerURL(peer.href);if(core.classroomEnabled()&&window.EntelloqClassroom){var b=node('button','','Classroom pilot');b.type='button';b.id='science-classroom';b.onclick=function(){var more=$('#pe-explore-sheet');if(more&&more.open)more.close();$('#pe-explore').focus();EntelloqClassroom.open({catalog:catalog(),notebook:book,openExperiment:open});};document.querySelector('.pe-explore-grid').appendChild(b);}};
  var originalAfter=AppDesign.afterView;AppDesign.afterView=function(){originalAfter();if(!routing)current=inferCurrent();if(curView==='home'&&!routing)renderExplore();enhanceLab();decorateWorkspace();};
  var originalLab=viewLab;viewLab=function(){originalLab();enhanceLab();};
  var originalOpen=openLabFull;openLabFull=function(sim){originalOpen(sim);document.body.classList.add('science-lab-open');decorateExperiment(sim);startingSliders=sliders();};
  var originalClose=closeLabFull;closeLabFull=function(){
    var changed=rememberSetup();
    originalClose();document.body.classList.remove('science-lab-open');
    if(changed)offerResume(true);
  };
  var originalLanding=Landing.show;Landing.show=function(callback){originalLanding(callback);var launch=$('#lnd');if(launch){var button=launch.querySelector('.obs-primary');if(button){button.textContent='Try an experiment →';button.dataset.enter='science-featured';}var note=launch.querySelector('.obs-copy>p');if(note)note.textContent='Try an experiment without an account. Change one control, follow the science, and keep your observations.';}};
  var originalGo=go;go=function(v,id){if(!booting&&!routing){if(location.href===lastProductURL)lastProductURL=null;if(parseRoute()){history.replaceState(null,'',location.pathname+location.search);current=null;}}originalGo(v,id);};
  var originalPending=Landing.pending;Landing.pending=function(){return parseRoute()?false:originalPending();};
  // Every product destination changes the hash. Replay once, after legacy cleanup;
  // popstate plus hashchange would render twice and can reset freshly opened tools.
  window.addEventListener('hashchange',function(){if(!routing)route();});
  setTimeout(function(){build();if(parseRoute())route();booting=false;},0);
  return (window.PhysicsExcellence={enabled:true,catalog:catalog,localCatalog:function(){return items.slice();},open:open,openById:openById,notebook:book,showNotebook:showNotebook,saveObservation:saveObservation,capture:capture,modelFor:modelFor,peerURL:peerURL});
})();

/* Mobile workspace. Reuse the real controls and restore their original places on desktop. */
(function () {
  // A prediction belongs to one run. Read the same sliders as the ray renderer.
  function readRay(angle, index) {
    const degrees = Number(angle.value);
    const n = Number(index.value) / 100;
    const sine = n * Math.sin(degrees * Math.PI / 180);
    // At n = 2 and 30° the exact sine is 1. Floating-point evaluation can miss by one ulp.
    const grazing = Math.abs(sine - 1) <= 4 * Number.EPSILON;
    const reflected = !grazing && sine > 1;
    let label;
    if (reflected) label = 'Total internal reflection';
    else if (grazing) label = 'Critical angle · 90° along the surface';
    else if (degrees === 0) label = 'Refracted angle 0° · straight through';
    else {
      const transmitted = Math.asin(sine) * 180 / Math.PI;
      // A rounded 90° can conceal transmission just below the critical angle.
      label = 'Refracted angle ' + (transmitted >= 89.5 ? '≈ ' + transmitted.toFixed(1) : transmitted.toFixed(0)) + '°';
    }
    return { degrees, n, reflected, label };
  }
  function criticalText(value) {
    const nearest = Math.round(value);
    if (Math.abs(value - nearest) < 1e-10) return nearest + '°';
    if (Number(value.toFixed(2)) === nearest) return (value > nearest ? 'just above ' : 'just below ') + nearest + '°';
    return 'about ' + value.toFixed(2) + '°';
  }
  // In reduced motion the canvas is drawn only on input. Redraw it at the actual
  // stage dimensions on expand, rotation and layout changes, preserving both sliders.
  let rayLayout;
  function fitRay(shell, angle) {
    if (!window.ResizeObserver) return;
    const stage = shell.querySelector('#lf-stage');
    const canvas = stage.querySelector('canvas');
    if (!canvas) return;
    // The offline fallback font can be wider than the room to the right of the normal.
    // Fit the caption by adjusting text spacing only. Never rescale the ray geometry.
    function fitCaption() {
      if (!canvas.isConnected || canvas.clientWidth === 0) return;
      const ctx = canvas.getContext('2d');
      if (!ctx || !('letterSpacing' in ctx)) return;
      const caption = 'TOTAL INTERNAL REFLECTION';
      const room = canvas.clientWidth / 2 - 12 - 4;
      ctx.save();
      ctx.letterSpacing = '0px';
      ctx.font = 'bold 10px JetBrains Mono';
      const metrics = ctx.measureText(caption);
      const extent = Math.max(metrics.width, metrics.actualBoundingBoxRight || 0);
      ctx.restore();
      const gap = Math.max(-0.7, Math.min(0, (room - extent) / (caption.length - 1)));
      ctx.letterSpacing = gap + 'px';
      if (typeof STILL !== 'undefined' && STILL && angle.oninput) angle.oninput();
    }
    if (document.fonts) document.fonts.ready.then(fitCaption);

    if (rayLayout) rayLayout.disconnect();
    rayLayout = new ResizeObserver(([entry]) => {
      const {width, height} = entry.contentRect;
      if (width < 1 || height < 1 || !canvas.isConnected) return;
      canvas.style.width = Math.floor(width) + 'px';
      canvas.style.height = Math.floor(height) + 'px';
      if (typeof STILL !== 'undefined' && STILL && angle.oninput) angle.oninput();
      requestAnimationFrame(fitCaption);
    });
    rayLayout.observe(stage);
  }
  function rayChallenge(shell, angle, index) {
    const panel = document.createElement('details');
    panel.id = 'pe-ray-challenge';
    panel.innerHTML = [
      '<summary>Predict the next ray</summary>',
      '<div id="pe-ray-prompt">',
        '<p id="pe-ray-question"></p>',
        '<div class="pe-ray-picks" role="group" aria-labelledby="pe-ray-question">',
          '<button type="button" data-ray-pick="air">Some enters</button>',
          '<button type="button" data-ray-pick="reflect">All reflects</button>',
        '</div>',
        '<button type="button" id="pe-ray-test" disabled></button>',
      '</div>',
      '<div id="pe-ray-feedback" hidden>',
        '<div id="pe-ray-review">',
        '<strong tabindex="-1" id="pe-ray-verdict" role="status" aria-describedby="pe-ray-explain"></strong>',
        '<dl class="pe-ray-evidence"><dt></dt><dd></dd><dt></dt><dd></dd></dl>',
        '<p id="pe-ray-explain"></p>',
        '</div>',
        '<div id="pe-ray-comparison" hidden>',
          '<p id="pe-ray-threshold"></p>',
          '<div role="group" aria-label="Replay the simulated readings" aria-describedby="pe-ray-threshold">',
            '<button type="button" id="pe-ray-below"><b></b><span></span></button>',
            '<button type="button" id="pe-ray-above"><b></b><span></span></button>',
          '</div>',
        '</div>',
        '<div class="pe-ray-actions">',
          '<button type="button" id="pe-ray-compare"></button>',
          '<button type="button" id="pe-ray-retry">Try again</button>',
        '</div>',
      '</div>'
    ].join('');
    const get = selector => panel.querySelector(selector);
    const picks = Array.from(panel.querySelectorAll('[data-ray-pick]'));
    const check = get('#pe-ray-test');
    const feedback = get('#pe-ray-feedback');
    const prompt = get('#pe-ray-prompt');
    const verdict = get('#pe-ray-verdict');
    const evidence = get('.pe-ray-evidence').children;
    const question = get('#pe-ray-question');
    const review = get('#pe-ray-review');
    const replay = get('#pe-ray-compare');
    const comparison = get('#pe-ray-comparison');
    const readings = [get('#pe-ray-below'), get('#pe-ray-above')];
    let pair, sampling = false;
    let start, target, choice, finished, critical;
    function setAngle(value) {
      angle.value = String(value);
      angle.dispatchEvent(new Event('input', { bubbles: true }));
      angle.dispatchEvent(new Event('change', { bubbles: true }));
    }
    function highlight(degrees) {
      readings.forEach((button, i) => button.setAttribute('aria-pressed', String(pair[i] === degrees)));
    }
    // Use the existing simulation and visible readout for both samples. An exactly
    // critical integer angle is neither below nor above the transition.
    replay.onclick = () => {
      const now = readRay(angle, index);
      if (!finished || now.n !== start.n) return ask(now);
      sampling = true;
      try {
        for (const i of now.reflected ? [1, 0] : [0, 1]) {
          if (Number(angle.value) !== pair[i]) setAngle(pair[i]);
          const [incidence, result] = readings[i].children;
          incidence.textContent = angle.value + '°';
          result.textContent = shell.querySelector('#pe-ray-result').value;
        }
      } finally {
        sampling = false;
      }
      get('#pe-ray-threshold').textContent = 'Model at n = ' + now.n.toFixed(2) +
        ' · Critical angle ' + criticalText(critical) + '. Choose a reading to replay it.';
      review.hidden = replay.hidden = true;
      comparison.hidden = false;
      get('summary').textContent = 'Compare the rays';
      highlight(Number(angle.value));
      readings[now.reflected ? 0 : 1].focus({ preventScroll: true });
      const body = shell.querySelector('.lf-body');
      if (window.matchMedia('(max-width:768px)').matches && body.clientHeight >= 450) {
        body.scrollTo({ top: 0, behavior: 'instant' });
      } else comparison.scrollIntoView({ block: 'nearest' });
    };
    readings.forEach((button, i) => {
      button.onclick = () => setAngle(pair[i]);
    });
    function select(value) {
      choice = value;
      for (const pick of picks) pick.setAttribute('aria-pressed', String(pick.dataset.rayPick === value));
      check.disabled = !choice;
    }
    function ask(now) {
      if (!comparison.hidden) {
        comparison.hidden = true;
        review.hidden = replay.hidden = false;
        get('summary').textContent = 'Predict the next ray';
      }
      start = now;
      critical = Math.asin(1 / start.n) * 180 / Math.PI;
      // Both targets lie strictly on one side of the critical angle, even for n = 2.
      target = start.reflected ? Math.floor(critical - 1) : Math.floor(critical) + 1;
      question.textContent = 'Change ' + start.degrees + '° to ' + target + '° with n = ' + start.n.toFixed(2) + '. Will any light enter air?';
      check.textContent = 'Test at ' + target + '°';
      select(null);
      finished = false;
      prompt.hidden = false;
      feedback.hidden = true;
    }
    function compare(now, fromButton) {
      const boundary = Math.abs(critical - Math.round(critical)) < 1e-10 ? Math.round(critical) : critical;
      pair = [Math.ceil(boundary) - 1, Math.floor(boundary) + 1];
      replay.textContent = 'Compare ' + pair[0] + '° & ' + pair[1] + '°';
      const answer = now.reflected ? 'reflect' : 'air';
      verdict.textContent = answer === choice ? 'Your prediction matched.' :
        (choice === 'air' ? 'You predicted transmission. All the light reflected.' : 'You predicted full reflection. Some light entered air.');
      evidence[0].textContent = start.degrees + '°';
      evidence[1].textContent = start.label;
      evidence[2].textContent = now.degrees + '°';
      evidence[3].textContent = now.label;
      get('#pe-ray-explain').textContent = 'From n = ' + now.n.toFixed(2) + ' into air, the critical angle is ' +
        criticalText(critical) + '. ' + (now.reflected ?
          'Above it, no ray can travel into air. The reflection angle is ' + now.degrees + '°.' :
          'Below it, light can enter air. The diagram omits partial reflection.');
      finished = true;
      prompt.hidden = true;
      feedback.hidden = false;
      if (fromButton) {
        verdict.focus({ preventScroll: true });
        get('#pe-ray-explain').scrollIntoView({ block: 'nearest' });
      }
    }
    for (const pick of picks) pick.onclick = () => select(pick.dataset.rayPick);
    check.onclick = () => {
      if (!choice || finished) return;
      if (Number(index.value) / 100 !== start.n) return ask(readRay(angle, index));
      setAngle(target);
    };
    get('#pe-ray-retry').onclick = () => {
      ask(readRay(angle, index));
      picks[0].focus();
    };
    function update() {
      if (!panel.open || sampling) return;
      const now = readRay(angle, index);
      if (!comparison.hidden) {
        if (now.n === start.n && pair.includes(now.degrees)) return highlight(now.degrees);
        return ask(now);
      }
      if (finished && now.n === start.n && now.degrees === target) return;
      if (finished || !choice || now.n !== start.n) return ask(now);
      if (now.degrees === target) compare(now, document.activeElement === check);
    }
    for (const control of [angle, index]) {
      control.addEventListener('input', update);
      control.addEventListener('change', update);
    }
    shell.querySelector('#lf-ctl').after(panel);
    panel.ontoggle = () => { if (panel.open) ask(readRay(angle, index)); };
    fitRay(shell, angle);
    ask(readRay(angle, index));
    panel.open = new URLSearchParams(location.search).get('challenge') === 'refraction';
  }

  function install() {
    const phone = window.matchMedia('(max-width: 768px)');
    const switcher = document.getElementById('eqx-fab');
    const top = document.querySelector('.topbar');
    const grid = document.querySelector('#pe-explore-sheet .pe-explore-grid');
    const shell = document.querySelector('#lab-full .lf-shell');
    if (!switcher || !top || !grid || !shell) return;
    const anchor = document.createComment('Entelloq app switcher');
    switcher.before(anchor);
    const help = document.createElement('button');
    help.type = 'button';
    help.id = 'pe-mobile-tutor';
    help.innerHTML = AppDesign.icon('tutor') + '<span><b>Ask Entelloq</b><small>Get help with a physics question.</small></span>';
    grid.prepend(help);
    help.onclick = function () {
      const sheet = document.getElementById('pe-explore-sheet');
      sheet.addEventListener('close', () => {
        const tutor = document.getElementById('tutor');
        document.getElementById('tutor-fab').click();
        const focusReturn = new MutationObserver(() => {
          if (tutor.classList.contains('on')) return;
          focusReturn.disconnect();
          const button = document.getElementById('pe-explore');
          if (button && (tutor.contains(document.activeElement) || document.activeElement === document.body)) button.focus();
        });
        focusReturn.observe(tutor, {attributes:true,attributeFilter:['class']});
      }, {once:true});
      sheet.close();
    };
    // Only the duplicate offline toast competes with the persistent status.
    const toastNode = document.getElementById('toast');
    if (toastNode) {
      const markOfflineToast = () => toastNode.classList.toggle('pe-offline-toast',
        toastNode.firstChild?.textContent === 'You are offline' &&
        toastNode.querySelector('.xp')?.textContent === 'sims still run');
      markOfflineToast();
      new MutationObserver(markOfflineToast).observe(toastNode, { childList: true });
    }

    let observedNotice;
    function navigation() {
      // The offline notice is mounted lazily, and can wrap when the screen rotates.
      const notice = document.getElementById('off-bar');
      if (notice && notice !== observedNotice && window.ResizeObserver) {
        observedNotice = notice;
        new ResizeObserver(() => {
          document.body.style.setProperty('--pe-offline-height', Math.ceil(notice.getBoundingClientRect().height) + 'px');
        }).observe(notice);
      }
      if (!phone.matches) {
        if (switcher.previousSibling !== anchor) anchor.after(switcher);
        return;
      }
      const destination = document.querySelector('#lnd .obs-account') || top;
      if (switcher.parentElement !== destination) destination.prepend(switcher);
    }
    function workspace() {
      const bar = shell.querySelector('.lf-top');
      const side = shell.querySelector('.lf-side');
      const close = shell.querySelector('#lf-close');
      if (!bar || !side || !close) return;
      const save = bar.querySelector('#science-save-observation');
      if (save) save.setAttribute('aria-label', 'Save observation');
      if (!phone.matches) {
        if (!bar.contains(close)) bar.append(close);
      }
      // Back and Close both call closeLabFull. Keep one at each end of the investigation.
      if (phone.matches && !side.contains(close)) side.append(close);
      const angle = shell.querySelector('#lf-ctl input.sl[min="0"][max="89"]');
      const index = shell.querySelector('#lf-ctl input.sl[min="110"][max="250"]');
      if (!angle || !index || angle.parentElement.classList.contains('pe-ray-value')) return;
      // Mirror the refraction renderer's medium-to-air result when its canvas text clips.
      const result = document.createElement('output');
      result.id = 'pe-ray-result';
      result.setAttribute('aria-label', 'Ray result');
      const describeRay = () => {
        const label = readRay(angle, index).label;
        if (result.value !== label) result.value = label;
      };
      shell.querySelector('#lf-ctl').prepend(result);
      for (const control of [angle, index]) {
        control.addEventListener('input', describeRay);
        control.addEventListener('change', describeRay);
      }
      describeRay();
      rayChallenge(shell, angle, index);

      for (const control of [angle, index]) {
        const row = control.parentElement;
        row.classList.add('pe-ray-value');
        const value = document.createElement('span');
        value.setAttribute('aria-hidden', 'true');
        row.append(value);
        const update = () => {
          value.textContent = control === angle ? control.value + '°' : (Number(control.value) / 100).toFixed(2);
          control.setAttribute('aria-valuetext', value.textContent);
        };
        control.addEventListener('input', update);
        control.addEventListener('change', update);
        update();
      }
    }
    navigation();
    workspace();
    // Landing is removed on entry. Each experiment replaces the shell's children.
    new MutationObserver(navigation).observe(document.body, {childList:true});
    new MutationObserver(workspace).observe(shell, {childList:true});
    phone.addEventListener('change', () => { navigation(); workspace(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install, {once:true});
  else install();
})();
