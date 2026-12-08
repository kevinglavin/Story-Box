/* The exterior, passage and writing room share a single camera on the same canvas. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const stage = byId('stage'), canvas = byId('world');
  const room = byId('interior'), key = byId('key-button'), skip = byId('skip');
  const faceLink=byId('face-link'), turnBox=byId('turn-box'), faceHint=byId('face-hint');
  const settings = document.querySelector('.settings');
  const sound = byId('sound'), haptics = byId('haptics'), motion = byId('motion');
  const art = window.StoryBoxWorld, feedback = window.StoryBoxFeedback;
  const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const timing=window.StoryBoxTiming;
  const draftKey = 'fyit-story-box-room-v1', prefsKey = 'fyit-story-box-effects-v1';
  let frame = 0, ambientFrame = 0, progress = 0, keyboardEntry = false, committed = false;
  let ambientOrigin = 0, lastAmbientTick = 0, writingPulse = 0, cameraLift = 0;
  let writingActive = false, blurTimer = 0, baselineStageHeight = 0;
  function read(name) {
    try { return JSON.parse(sessionStorage.getItem(name)) || {}; } catch { return {}; }
  }
  const preferences = read(prefsKey);
  const draft = read(draftKey);
  const responses = draft.responses && typeof draft.responses==='object' ? draft.responses : {};
  let opened = draft.opened === true;
  let chapter = draft.chapter === 'models' ? 'models' : 'opening';
  let seenModels=draft.seenModels===true || (opened && chapter==='models' && draft.location!=='outside') ||
    Object.keys(responses).some(id=>/^rm_[123]_/.test(id) && responses[id]);
  let portrait = [1,2,3].includes(draft.portrait) ? draft.portrait : 1;
  let quiet = preferences.motion === true;
  function reduced() {return quiet || systemMotion.matches;}
  const orbit=window.createStoryBoxOrbit({stage,canvas,key,faceLink,turnBox,faceHint,art,reduced,
    reset:byId('reset-view'),onSettle:()=>{if(opened)saveDraft()},enterFace});
  function animating(){return stage.dataset.state==='travel'||stage.dataset.state==='levers';}
  function supportsHaptics() {
    return Boolean(feedback?.supportsHaptics?.());
  }
  function syncPreferences() {
    sound.checked=preferences.sound!==false;
    haptics.checked=supportsHaptics() && preferences.haptics!==false;
    haptics.disabled=!supportsHaptics();
    byId('haptic-note').hidden=!haptics.disabled;
    byId('haptic-note').textContent=haptics.disabled?'Unavailable in this browser.':'';
    motion.checked=reduced();motion.disabled=systemMotion.matches;
    byId('motion-note').hidden=!systemMotion.matches;
    byId('replay-levers').hidden=stage.dataset.state!=='inside'||reduced();
    if(stage.dataset.state==='inside'){
      if(reduced()){stopAmbient();draw(1);}
      else startAmbient();
    }
  }
  function store(name,data) {
    try {sessionStorage.setItem(name,JSON.stringify(data));return true;} catch {return false;}
  }
  function progressSummary() {
    if(chapter==='models') {
      const started=[1,2,3].filter(n=>Object.keys(responses).some(k=>k.startsWith('rm_'+n+'_') && responses[k]?.trim())).length;
      if(started>0) return started===1?'1 of 3 portraits started.':started+' of 3 portraits started.';
      return '';
    }
    const openingCount=['Challenge','Useful'].filter(k=>responses[k]?.trim()).length;
    if(openingCount===1) return '1 of 2 opening prompts started.';
    if(openingCount===2) return 'Both opening prompts started.';
    return '';
  }
  function updateSaveNote(ok) {
    const anyFilled=Object.values(responses).some(v=>Boolean(v && String(v).trim()));
    if(!anyFilled) {
      byId('save-note').textContent='Use fictional entries in this preview.';
      return;
    }
    const base=ok?'Practice draft saved in this tab.':'Practice draft available while this page is open.';
    const extra=progressSummary();
    byId('save-note').textContent=extra ? base+' '+extra : base;
  }
  function saveDraft() {
    const ok=store(draftKey,{opened,chapter,portrait,responses,seenModels,location:stage.dataset.state,view:orbit.pose()});
    updateSaveNote(ok);
  }
  function targetLift() {
    if(stage.dataset.state!=='inside') return 0;
    const scrollHint=Math.min(1,room.scrollTop/140);
    if(stage.classList.contains('keyboard-open')) return 1;
    if(writingActive) return Math.max(.72,scrollHint);
    return scrollHint*.45;
  }
  function paintInsideFrame(now) {
    if(!art || stage.dataset.state!=='inside') return;
    const isQuiet=reduced();
    const ambientSec=isQuiet?0:Math.max(0,(now-ambientOrigin)/1000);
    const dt=lastAmbientTick?Math.min(.1,(now-lastAmbientTick)/1000):.016;
    lastAmbientTick=now;
    writingPulse=Math.max(0,writingPulse-dt*.72);
    const desired=targetLift();
    cameraLift=isQuiet?desired:cameraLift+(desired-cameraLift)*Math.min(1,dt*5.5);
    stage.style.setProperty('--writing-glow',writingPulse.toFixed(3));
    art.paint(canvas,{
      p:1,
      quiet:isQuiet,
      chapter,
      ambient:ambientSec,
      pulse:isQuiet?0:writingPulse,
      activePortrait:chapter==='models'?portrait:0,
      scrollLift:cameraLift,
      showGalleryZ:true
    });
  }
  function stopAmbient() {
    cancelAnimationFrame(ambientFrame);
    ambientFrame=0;
    lastAmbientTick=0;
  }
  function startAmbient() {
    if(stage.dataset.state!=='inside' || reduced() || document.hidden || !art) {
      stopAmbient();
      return;
    }
    if(ambientFrame) return;
    if(!ambientOrigin) ambientOrigin=performance.now();
    lastAmbientTick=performance.now();
    function tick(now) {
      if(stage.dataset.state!=='inside' || reduced() || document.hidden) {
        ambientFrame=0;
        return;
      }
      paintInsideFrame(now);
      ambientFrame=requestAnimationFrame(tick);
    }
    ambientFrame=requestAnimationFrame(tick);
  }
  function draw(value=progress) {
    progress=value;stage.dataset.progress=String(Math.round(value*1000)/1000);
    if(stage.dataset.state==='outside'||stage.dataset.state==='closed'){orbit.draw();return;}
    if(!art)return;
    if(stage.dataset.state==='inside'){
      paintInsideFrame(performance.now());
      return;
    }
    const consoleOnly=stage.dataset.state==='levers';
    const elapsed=consoleOnly?timing.sceneStartMs+value*(timing.durationMs-timing.sceneStartMs):value*timing.durationMs;
    if(animating() && elapsed>=timing.deskStartMs) {
      // The last lever lights the stationary desk. Its real form appears in place.
      const u=Math.min(1,(elapsed-timing.deskStartMs)/(timing.durationMs-timing.deskStartMs));
      const eased=u*u*(3-2*u);
      room.hidden=false;
      room.style.setProperty('--dock-light',String(eased));
      room.style.setProperty('--dock-y',(10*(1-eased)).toFixed(2)+'px');
    }
    const activePortrait=chapter==='models'?portrait:0;
    if(consoleOnly)art.paintConsole(canvas,{elapsed:elapsed-timing.sceneStartMs,chapter,activePortrait});
    else art.paint(canvas,{p:value,quiet:reduced(),chapter,activePortrait});
  }
  function setWritingState(active) {
    writingActive=Boolean(active);
    stage.classList.toggle('writing-active',writingActive);
    if(!writingActive) {
      stage.classList.remove('keyboard-open');
    } else {
      syncKeyboardState();
    }
    if(stage.dataset.state==='inside' && reduced()) draw(1);
  }
  function isEditableField(el) {
    return Boolean(el && (el.tagName==='TEXTAREA' || (el.tagName==='INPUT' && el.type!=='checkbox' && el.type!=='radio')));
  }
  function ensureFieldVisible(el) {
    if(!isEditableField(el) || stage.dataset.state!=='inside') return;
    const field=el.closest('.field') || el;
    const roomRect=room.getBoundingClientRect();
    const fieldRect=field.getBoundingClientRect();
    // Preserve the top skylight window (~20% of stage) while keeping label and active input cleanly in view.
    const skylight=Math.min(104,Math.max(54,roomRect.height*.20));
    const safeTop=roomRect.top+skylight;
    const safeBottom=roomRect.bottom-16;
    if(fieldRect.top<safeTop) {
      room.scrollBy({top:fieldRect.top-safeTop-8,behavior:reduced()?'auto':'smooth'});
    } else if(fieldRect.bottom>safeBottom) {
      const delta=fieldRect.bottom-safeBottom+12;
      const maxShift=Math.max(0,fieldRect.top-safeTop);
      room.scrollBy({top:Math.min(delta,maxShift),behavior:reduced()?'auto':'smooth'});
    }
  }
  function syncKeyboardState() {
    const stageH=stage.getBoundingClientRect().height;
    if(!writingActive && stageH>baselineStageHeight) baselineStageHeight=stageH;
    const vvHeight=window.visualViewport?window.visualViewport.height:window.innerHeight;
    const compressedByViewport=baselineStageHeight>0 && stageH<baselineStageHeight-110;
    const compressedByVV=window.visualViewport && window.innerHeight-vvHeight>110;
    const compactHeight=stageH>0 && stageH<520;
    const kbOpen=writingActive && (compressedByViewport || compressedByVV || compactHeight);
    stage.classList.toggle('keyboard-open',kbOpen);
    if(kbOpen && isEditableField(document.activeElement)) {
      requestAnimationFrame(()=>ensureFieldVisible(document.activeElement));
    }
  }
  function setScene(state) {
    stage.dataset.state=state;
    if(state!=='inside'){
      stopAmbient();
      setWritingState(false);
    }
    stage.setAttribute('aria-label',state==='inside'||state==='levers'?'Inside the Story Box':state==='outside'?'Outside the Story Box':'Entrance to the Story Box');
    const canRotate=state==='closed'||state==='outside';
    byId('outside-title').hidden=byId('reset-view').hidden=!canRotate;
    canvas.tabIndex=canRotate?0:-1;
    if(canRotate)canvas.removeAttribute('aria-hidden');else canvas.setAttribute('aria-hidden','true');
    byId('enter-controls').hidden=state!=='closed';
    byId('replay-levers').hidden=state!=='inside'||reduced();
    byId('face-controls').hidden=faceHint.hidden=faceLink.hidden=state!=='outside';
    key.hidden=state!=='closed';skip.hidden=!animating();room.hidden=state!=='inside';
    room.inert=state!=='inside';
    if(animating())room.setAttribute('aria-hidden','true');else room.removeAttribute('aria-hidden');
  }
  function renderPortrait() {
    const nav=byId('portraits'), host=byId('portrait-fields');
    nav.replaceChildren();host.replaceChildren();
    for(let n=1;n<=3;n++){
      const b=document.createElement('button');b.type='button';b.textContent='Portrait '+n;b.dataset.index=String(n);
      if(n===portrait)b.setAttribute('aria-current','page');
      nav.append(b);
    }
    const schema=window.FYiTCoreStudy;
    const page=schema.pages.find(p=>p.id==='role-model-'+portrait);
    for(const name of page.fieldNames){
      const spec=schema.field(name);
      const group=document.createElement('div'),label=document.createElement('label');
      group.className='field';label.htmlFor=name;label.textContent=schema.labelFor(spec);
      const input=document.createElement(spec.type==='textarea'?'textarea':'input');
      input.name=name;input.id=name;input.maxLength=spec.maxLength;input.value=responses[name] || '';
      if(spec.type==='textarea')input.rows=2;else input.type='text';
      group.append(label,input);host.append(group);
    }
    if(stage.dataset.state==='inside') draw(1);
  }
  function selectChapter(which) {
    chapter=which;byId('opening').hidden=which!=='opening';byId('models').hidden=which!=='models';
    if(which==='models')renderPortrait();
    room.scrollTop=0;
  }
  function inside({focus=false, keyboard=false, which='opening', writing=false}={}) {
    cancelAnimationFrame(frame);frame=0;committed=true;
    setScene('inside');selectChapter(which);
    ambientOrigin=performance.now();
    cameraLift=0;
    draw(1);
    startAmbient();
    if(chapter==='models')seenModels=true;
    opened=true;saveDraft();
    if(focus){
      const target=chapter==='models'?(writing?byId('portrait-fields').querySelector('input,textarea'):byId('models-title')):
        (keyboard?byId('challenge'):byId('question'));
      target.focus({preventScroll:true});
      if(keyboard)target.scrollIntoView({block:'nearest'});
      byId('announcer').textContent=chapter==='models'?'Inside the Role Models room.':'Inside the Story Box.';
    }
  }
  function runScene(which,keyboard,leversOnly=false) {
    orbit.cancel();stopAmbient();settings.open=false;keyboardEntry=keyboard;committed=false;
    const short=reduced(),start=performance.now();
    if(!leversOnly || (!short && art?.paintConsole)){
      feedback?.start({sound:sound.checked,haptics:haptics.checked,short,leversOnly});
    }
    if(short || !art || (leversOnly && !art.paintConsole)){
      inside({focus:true,keyboard,which});return;
    }
    selectChapter(which);setScene(leversOnly?'levers':'travel');draw(0);
    byId('announcer').textContent=leversOnly?'Z is trying three levers.':'The Story Box opens. Z will try the levers.';
    skip.focus({preventScroll:true});
    const duration=leversOnly?timing.durationMs-timing.sceneStartMs:timing.durationMs;
    function travel(time){
      if(committed)return;
      const t=Math.min(1,Math.max(0,(time-start)/duration));
      if(t>=1){inside({focus:true,keyboard:keyboardEntry,which});return;}
      draw(t);frame=requestAnimationFrame(travel);
    }
    frame=requestAnimationFrame(travel);
  }
  function open(event){
    if(stage.dataset.state==='closed' && (event.currentTarget!==key||orbit.keyAllowed(event)))runScene('opening',event.detail===0);
  }
  function enterFace(which,keyboard) {
    if(stage.dataset.state!=='outside')return;
    if(which==='models' && !seenModels)runScene('models',keyboard,true);
    else inside({focus:true,keyboard,which});
  }
  function immediate(keyboard=false,writing=false) {
    const which=animating()?chapter:'opening';
    feedback?.stop();settings.open=false;orbit.cancel();
    inside({focus:true,keyboard,which,writing});
  }
  function exterior(focus=false) {
    cancelAnimationFrame(frame);frame=0;stopAmbient();feedback?.stop();committed=false;
    settings.open=false;setScene('closed');progress=0;stage.dataset.progress='0';orbit.setView();
    if(opened)saveDraft();
    if(focus)key.focus({preventScroll:true});
  }
  function outside(focus=false,view) {
    cancelAnimationFrame(frame);frame=0;stopAmbient();feedback?.stop();settings.open=false;
    setScene('outside');progress=0;stage.dataset.progress='0';orbit.setView(chapter,view);saveDraft();
    if(focus)turnBox.focus({preventScroll:true});
  }
  key.addEventListener('click',open);
  byId('enter').addEventListener('click',open);
  byId('direct').addEventListener('click',e=>immediate(e.detail===0));
  skip.addEventListener('click',e=>immediate(e.detail===0));
  byId('leave-room').addEventListener('click',()=>outside(true));
  byId('replay-levers').addEventListener('click',e=>{if(stage.dataset.state==='inside')runScene(chapter,e.detail===0,true)});
  byId('replay').addEventListener('click',()=>{if(stage.dataset.state==='outside' && !byId('replay').hidden)exterior(true)});
  byId('portraits').addEventListener('click',e=>{
    const b=e.target.closest('[data-index]');if(!b)return;
    portrait=Number(b.dataset.index);
    writingPulse=Math.min(1,writingPulse+.45);
    renderPortrait();saveDraft();
    byId('portraits').querySelector('[aria-current]').focus({preventScroll:true});
  });
  byId('desk').addEventListener('input',e=>{
    if(!e.target.name)return;
    responses[e.target.name]=e.target.value;
    writingPulse=Math.min(1,writingPulse+.35);
    saveDraft();
    ensureFieldVisible(e.target);
  });
  byId('desk').addEventListener('focusin',e=>{
    if(blurTimer){clearTimeout(blurTimer);blurTimer=0;}
    if(!isEditableField(e.target))return;
    setWritingState(true);
    setTimeout(()=>ensureFieldVisible(e.target),80);
  });
  byId('desk').addEventListener('focusout',()=>{
    if(blurTimer)clearTimeout(blurTimer);
    blurTimer=setTimeout(()=>{
      blurTimer=0;
      if(!isEditableField(document.activeElement))setWritingState(false);
    },120);
  });
  room.addEventListener('scroll',()=>{
    if(stage.dataset.state==='inside' && reduced()) draw(1);
  },{passive:true});
  settings.addEventListener('change',e=>{
    if(e.target===sound){preferences.sound=sound.checked;if(!sound.checked)feedback?.stopSound();}
    if(e.target===haptics){preferences.haptics=haptics.checked;if(!haptics.checked)feedback?.stopHaptics();}
    if(e.target===motion){quiet=motion.checked;preferences.motion=quiet;syncPreferences();}
    store(prefsKey,preferences);
    if(animating() && reduced())immediate();
  });
  document.addEventListener('pointerdown',e=>{if(settings.open && !settings.contains(e.target))settings.open=false;});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && settings.open){settings.open=false;byId('prefs').focus();return;}
    if(!animating() || settings.contains(e.target))return;
    if(e.key==='Escape'){immediate(true);return;}
    if(e.target!==skip || e.isComposing || e.altKey || e.metaKey || e.ctrlKey || e.key.length!==1 || e.key===' ')return;
    // Typing can interrupt the passage without dropping the first character.
    immediate(true,true);
  });
  systemMotion.addEventListener('change',()=>{
    syncPreferences();if(animating() && reduced())immediate();
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)stopAmbient();
    else if(stage.dataset.state==='inside')startAmbient();
  });
  if(window.visualViewport){
    window.visualViewport.addEventListener('resize',()=>{syncKeyboardState();draw();});
  }
  window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);stopAmbient();orbit.cancel();feedback?.stop();});
  window.addEventListener('pageshow',e=>{
    if(!e.persisted)return;
    if(animating())inside({which:chapter});
    else if(stage.dataset.state==='inside'){draw(1);startAmbient();}
    else if(stage.dataset.state==='outside'||stage.dataset.state==='closed')draw();
  });
  new ResizeObserver(()=>{syncKeyboardState();draw();}).observe(stage);
  syncPreferences();
  byId('challenge').value=responses.Challenge||'';byId('useful').value=responses.Useful||'';
  if(opened && draft.location==='outside')outside(false,draft.view);
  else if(opened && draft.location!=='closed')inside({which:chapter});
  else exterior();
})();
