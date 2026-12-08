/* Rotate the sealed box or explore the room entrances on its exterior. */
window.createStoryBoxOrbit=function({stage,canvas,key,faceLink,turnBox,faceHint,reset,art,reduced,onSettle,enterFace}){
  const full=Math.PI*2,quarter=Math.PI/2;
  const frontPitch=Math.atan2(1.82,5.55);
  const sealed=art?.orbitHome||{yaw:Math.atan2(3.58,4.90),pitch:Math.atan2(1.80,Math.hypot(3.58,4.90))};
  const wrap=r=>(r%full+full)%full;
  const limitPitch=p=>Math.max(-.14,Math.min(1.02,p));
  const outside=()=>stage.dataset.state==='outside';
  const active=()=>outside()||stage.dataset.state==='closed';
  const home=()=>outside()?{yaw:0,pitch:frontPitch}:sealed;
  const title=face=>face==='models'?'Role Models':'How can I be useful?';
  let yaw=sealed.yaw,pitch=sealed.pitch,face=null,drag=null,frame=0,ignoreClickUntil=0;
  function setKeyBounds(bounds) {
    key.hidden=!bounds || Boolean(drag?.moved);
    if(key.hidden)return;
    const {width,height}=canvas.getBoundingClientRect();
    const w=Math.min(width,Math.max(54,(bounds.right-bounds.left)*width+12));
    const h=Math.min(height,Math.max(52,(bounds.bottom-bounds.top)*height+12));
    const x=(bounds.left+bounds.right)*width/2,y=(bounds.top+bounds.bottom)*height/2;
    Object.assign(key.style,{width:w+'px',height:h+'px',
      left:Math.min(width-w/2,Math.max(w/2,x))+'px',
      top:Math.min(height-h/2,Math.max(h/2,y))+'px'});
  }
  function draw(){
    if(!active())return;
    const locked=!outside();
    stage.dataset.yaw=String(yaw);stage.dataset.pitch=String(pitch);
    let view;
    if(locked && yaw===sealed.yaw && pitch===sealed.pitch && art){
      art.paint(canvas,{p:0});view={keyBounds:art.keyBounds(canvas)};
    } else if(art?.paintOrbit){
      view=art.paintOrbit(canvas,{yaw,pitch,locked});
    } else {
      const angle=wrap(yaw);
      view={face:angle<quarter*.5||angle>full-quarter*.5?'opening':angle<quarter*1.5?'models':null};
    }
    if(locked){
      if(art)setKeyBounds(view.keyBounds);
      return;
    }
    face=view.face;
    faceLink.hidden=!face || Boolean(drag?.moved||frame);
    if(face){
      faceLink.textContent=title(face);
      if(view.width){
        faceLink.classList.add('on-plaque');
        faceLink.style.left=(view.x*100)+'%';faceLink.style.top=(view.y*100)+'%';
        faceLink.style.width=(view.width*100)+'%';
      }
    }
    const hint=face==='models'?'Tap the nameplate to enter Role Models.':face==='opening'?'Turn the box to find Role Models.':'Turn the box to find a room.';
    if(faceHint.textContent!==hint)faceHint.textContent=hint;
    document.getElementById('replay').hidden=face!=='opening'||Boolean(drag?.moved||frame);
  }
  function cancel(){
    cancelAnimationFrame(frame);frame=0;drag=null;
    turnBox.removeAttribute('aria-disabled');
    stage.classList.remove('dragging');
  }
  function setView(room,stored){
    cancel();ignoreClickUntil=0;
    const initial=outside()?{yaw:room==='models'?quarter:0,pitch:frontPitch}:sealed;
    yaw=Number.isFinite(stored?.yaw)?wrap(stored.yaw):initial.yaw;
    pitch=Number.isFinite(stored?.pitch)?limitPitch(stored.pitch):initial.pitch;
    draw();
  }
  function settle(){
    draw();onSettle();
    if(outside())document.getElementById('announcer').textContent=face?title(face)+' face.':'Side of the Story Box.';
  }
  function restore(){
    if(!active())return;
    cancel();({yaw,pitch}=home());settle();
    document.getElementById('announcer').textContent='Original box view restored.';
  }
  function turn(keyboard){
    if(!outside()||frame)return;
    cancel();
    const to=face==='models'?0:quarter,from=yaw,fromPitch=pitch;
    const arc=wrap(to-from+Math.PI)-Math.PI,start=performance.now();
    turnBox.setAttribute('aria-disabled','true');
    function step(now){
      const t=reduced()||!art?1:Math.min(1,Math.max(0,(now-start)/580)),u=t*t*(3-2*t);
      yaw=wrap(from+arc*u);pitch=fromPitch+(frontPitch-fromPitch)*u;
      if(t<1){frame=requestAnimationFrame(step);draw();return;}
      frame=0;yaw=to;pitch=frontPitch;turnBox.removeAttribute('aria-disabled');settle();
      if(keyboard && document.activeElement===turnBox)faceLink.focus({preventScroll:true});
    }
    step(start);
  }
  const controlTarget=el=>el===canvas||el===key||el===faceLink;
  stage.addEventListener('pointerdown',e=>{
    if(!active()||!e.isPrimary||e.button!==0||!controlTarget(e.target))return;
    cancel();ignoreClickUntil=0;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,target:e.target,moved:false};
    if(e.target===canvas)canvas.setPointerCapture(e.pointerId);
  });
  // Listen through release even when a mouse leaves the phone frame.
  window.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved && Math.hypot(dx,dy)<5)return;
    if(!drag.moved){drag.moved=true;stage.setPointerCapture(e.pointerId);stage.classList.add('dragging');}
    const scale=Math.PI/Math.max(1,canvas.clientWidth);
    yaw=wrap(drag.yaw-dx*scale);pitch=limitPitch(drag.pitch+dy*scale);
    draw();
  });
  window.addEventListener('pointerup',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const ended=drag;drag=null;stage.classList.remove('dragging');
    if(ended.moved){ignoreClickUntil=performance.now()+400;settle();return;}
    if(ended.target===faceLink && e.pointerType==='touch' && face && document.elementFromPoint(e.clientX,e.clientY)===faceLink){
      enterFace(face,false);
    }
  });
  window.addEventListener('pointercancel',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    yaw=drag.yaw;pitch=drag.pitch;cancel();draw();
  });
  faceLink.addEventListener('click',e=>{
    if(outside()&&face&&!frame&&(e.detail===0||performance.now()>=ignoreClickUntil))enterFace(face,e.detail===0);
  });
  canvas.addEventListener('keydown',e=>{
    if(!active())return;
    if(e.key==='Home'){e.preventDefault();restore();return;}
    const keys={ArrowLeft:[-.25,0],ArrowRight:[.25,0],ArrowUp:[0,.14],ArrowDown:[0,-.14]};
    const change=keys[e.key];if(!change)return;
    e.preventDefault();cancel();yaw=wrap(yaw+change[0]);pitch=limitPitch(pitch+change[1]);settle();
  });
  turnBox.addEventListener('click',e=>turn(e.detail===0));
  reset.addEventListener('click',restore);
  return {draw,setView,cancel,pose:()=>({yaw,pitch}),
    keyAllowed:e=>!drag?.moved&&(e.detail===0||performance.now()>=ignoreClickUntil)};
};
