/* A sealed story box and the archive beyond it share one perspective camera.
   Coordinates are in box widths, with the entrance at z = 0. */
(() => {
  'use strict';
  const tau = Math.PI * 2;
  const near = .075;
  const timing = Object.freeze({
    insertStartMs:520, insertEndMs:1380, turnStartMs:1550, turnDegrees:380,
    latchMs:3100, doorMs:3250, sceneStartMs:5100,
    leverClankMs:1700, leverZapMs:2750, leverRevealMs:3870,
    deskStartMs:9030, durationMs:9900
  });
  window.StoryBoxTiming = timing;
  const lerp = (a,b,t) => a+(b-a)*t;
  function ramp(x,a,b) {
    const t=Math.max(0,Math.min(1,(x-a)/(b-a)));
    return t*t*(3-2*t);
  }
  const add = (a,b) => a.map((n,i)=>n+b[i]);
  const sub = (a,b) => a.map((n,i)=>n-b[i]);
  const mul = (v,s) => v.map(n=>n*s);
  const dot = (a,b) => a.reduce((sum,n,i)=>sum+n*b[i],0);
  const unit = v => mul(v,1/Math.hypot(...v));
  const between = (a,b,t) => a.map((n,i)=>lerp(n,b[i],t));
  function circle(cx,cy,rx,ry=rx,n=32,start=0,end=tau) {
    return Array.from({length:n+1},(_,i)=>{
      const a=start+(end-start)*i/n;
      return [cx+rx*Math.cos(a),cy+ry*Math.sin(a)];
    });
  }
  function bevel(x,y,w,h,cut) {
    return [[x+cut,y],[x+w-cut,y],[x+w,y+cut],[x+w,y+h-cut],[x+w-cut,y+h],
      [x+cut,y+h],[x,y+h-cut],[x,y+cut]];
  }
  function plane(o,u,v) {
    return (x,y)=>[o[0]+x*u[0]+y*v[0],o[1]+x*u[1]+y*v[1],o[2]+x*u[2]+y*v[2]];
  }
  function dimensions(canvas) {
    const rect=canvas.getBoundingClientRect();
    return {w:Math.max(1,rect.width||canvas.clientWidth||390),h:Math.max(1,rect.height||canvas.clientHeight||520)};
  }
  function camera(w,h,elapsed,lift=0,ambient=0) {
    // Show the mouth and the side of the blade in one stationary shot.
    const closeUp=ramp(elapsed,0,420);
    const leaveLock=ramp(elapsed,timing.doorMs,3950),travel=ramp(elapsed,3730,5070);
    let eye=between([-3.58,2.95,-4.25],[-2.04,1.82,-3.45],closeUp);
    eye=between(eye,[-.36,1.46,-3.92],leaveLock);
    eye=between(eye,[.035,2.25,4.95],travel);
    let look=between([0,1.15,.65],[keyOrigin[0],keyOrigin[1],-.75],closeUp);
    look=between(look,[0,1.31,.65],leaveLock);
    look=between(look,[.02,2.16,13.45],travel);
    const sway=travel>=1 && ambient>0 ? Math.sin(ambient*.42)*.038 : 0;
    const breathY=travel>=1 && ambient>0 ? Math.sin(ambient*.64)*.018 : 0;
    if(travel>=1 && (lift>0 || sway!==0 || breathY!==0)) {
      eye=[eye[0]+sway,eye[1]+lift*.22+breathY,eye[2]-lift*.18];
      look=[look[0]+sway*.45,look[1]+lift*.42+breathY*.6,look[2]];
    }
    const zoom=closeUp*(1-leaveLock);
    const focal=lerp(Math.min(w*(1.40+.37*zoom),h*(.99+.35*zoom)),Math.min(w*.91,h*.77),travel);
    const mid=lerp(.53,.45,travel)-lift*(travel>=1?.095:0);
    return perspective(w,h,eye,look,focal,mid);
  }
  function perspective(w,h,eye,look,focal,mid) {
    const f=unit(sub(look,eye)), r=unit([f[2],0,-f[0]]);
    const u=[r[2]*f[1],r[0]*f[2]-r[2]*f[0],-r[0]*f[1]];
    function view(position) {
      const d=sub(position,eye);
      return [dot(d,r),dot(d,u),dot(d,f)];
    }
    const pixel=v=>[w*.5+v[0]*focal/v[2],h*mid-v[1]*focal/v[2]];
    return {eye,view,pixel,project:v=>pixel(view(v))};
  }
  function clipPolygon(points) {
    const result=[];
    let a=points[points.length-1];
    for(const b of points) {
      if((a[2]>=near)!==(b[2]>=near)) result.push(between(a,b,(near-a[2])/(b[2]-a[2])));
      if(b[2]>=near)result.push(b);
      a=b;
    }
    return result;
  }
  function painter(ctx,cam,w,h) {
    const weight=Math.max(.65,Math.min(w,h)/410);
    function polygonPath(pts) {
      const clipped=clipPolygon(pts.map(cam.view));
      ctx.beginPath();
      if(clipped.length<3)return false;
      const first=cam.pixel(clipped[0]);
      ctx.moveTo(...first);
      for(const pt of clipped.slice(1))ctx.lineTo(...cam.pixel(pt));
      ctx.closePath();return true;
    }
    function poly(pts,fill,edge,width=1) {
      if(!polygonPath(pts))return;
      if(fill){ctx.fillStyle=fill;ctx.fill();}
      if(edge){ctx.strokeStyle=edge;ctx.lineWidth=width*weight;ctx.stroke();}
    }
    function line(pts,color,width=1) {
      ctx.beginPath();
      let last=null, connected=false;
      for(const pos of pts) {
        const current=cam.view(pos);
        if(last && (last[2]>=near || current[2]>=near)) {
          let a=last,b=current;
          if(a[2]<near) a=between(last,current,(near-last[2])/(current[2]-last[2]));
          if(b[2]<near) b=between(last,current,(near-last[2])/(current[2]-last[2]));
          if(!connected)ctx.moveTo(...cam.pixel(a));
          ctx.lineTo(...cam.pixel(b));connected=current[2]>=near;
        } else connected=false;
        last=current;
      }
      ctx.strokeStyle=color;ctx.lineWidth=width*weight;ctx.stroke();
    }
    function grad(a,b,c0,c1) {
      const av=cam.view(a),bv=cam.view(b);
      if(av[2]<near || bv[2]<near)return c1;
      const g=ctx.createLinearGradient(...cam.pixel(av),...cam.pixel(bv));g.addColorStop(0,c0);g.addColorStop(1,c1);return g;
    }
    const shape=(s,pts,fill,edge,width)=>poly(pts.map(([x,y])=>s(x,y)),fill,edge,width);
    const stroke=(s,pts,color,width)=>line(pts.map(([x,y])=>s(x,y)),color,width);
    const panel=(s,x,y,width,height,fill,edge,thickness,cut=.03)=>shape(s,bevel(x,y,width,height,cut),fill,edge,thickness);
    return {ctx,cam,w,h,weight,polygonPath,poly,line,grad,shape,stroke,panel};
  }
  function halo(c,x,y,r,inner,outer='rgba(0,0,0,0)') {
    if(!(r>0))return;
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,inner);g.addColorStop(1,outer);
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
  function engraved(e,s,kind,cx,cy,size,color,thickness=1.35) {
    const line=points=>e.stroke(s,points.map(([x,y])=>[cx+x*size,cy+y*size]),color,thickness);
    const ring=(x,y,rx,ry=rx,start=0,end=tau)=>line(circle(x,y,rx,ry,24,start,end));
    if(kind===0) {
      ring(0,.18,.24,.26);line([[-.57,-.47],[-.45,-.25],[-.20,-.12],[0,-.17],[.20,-.12],[.45,-.25],[.57,-.47]]);
    } else if(kind===1) {
      line([[-.56,-.38],[-.56,.41],[.50,.41],[.50,-.38],[-.56,-.38]]);line([[-.14,-.21],[-.14,.24],[.22,.02],[-.14,-.21]]);
    } else if(kind===2) {
      line([[-.59,-.42],[-.59,.38],[-.29,.44],[0,.26],[.31,.43],[.59,.37],[.59,-.42],[.30,-.34],[0,-.51],[-.28,-.34],[-.59,-.42]]);line([[0,.26],[0,-.5]]);
    } else if(kind===3) {
      for(const x of [-.31,.25]){ring(x,.03,.18,.21);line([[x+.16,-.03],[x+.13,-.28],[x-.03,-.44]]);}
    } else {
      line([[-.3,-.56],[.06,-.16],[.24,.17]]);line([[-.26,-.4],[-.47,-.24],[-.52,.02],[-.18,.04],[.02,-.14],[.02,-.28]]);
      line([[.04,-.15],[.01,.12],[.25,.41],[.56,.5],[.53,.22],[.31,-.01],[.04,-.15]]);
    }
  }
  function star(e,s,x,y,r,fill) {
    e.shape(s,[[x,y+r],[x+r*.25,y+r*.23],[x+r*.76,y],[x+r*.25,y-r*.22],
      [x,y-r],[x-r*.25,y-r*.22],[x-r*.76,y],[x-r*.25,y+r*.23]],fill);
  }
  function exteriorBackdrop(e,p) {
    const {ctx:c,w,h}=e;
    const bg=c.createLinearGradient(0,0,w*.6,h);bg.addColorStop(0,'#101925');bg.addColorStop(.42,'#142332');bg.addColorStop(1,'#060f1a');
    c.fillStyle=bg;c.fillRect(0,0,w,h);
    halo(c,w*.48,h*.39,Math.max(w*.62,h*.49),'rgba(113,174,183,.18)');
    const beam=c.createLinearGradient(0,0,0,h*.96);beam.addColorStop(0,'rgba(150,197,195,.12)');beam.addColorStop(.66,'rgba(128,182,186,.03)');beam.addColorStop(1,'rgba(128,182,186,0)');
    c.fillStyle=beam;c.beginPath();c.moveTo(w*.42,-5);c.lineTo(w*.57,-5);c.lineTo(w*.95,h*.91);c.lineTo(w*.06,h*.91);c.closePath();c.fill();
    for(let i=0;i<45;i++) {
      const x=((i*173+97)%577)/577*w, y=((i*121+19)%389)/389*h*.82;
      c.fillStyle=i%4?'#98bdc02d':'#eed6a45b';c.fillRect(x,y,Math.max(.7,e.weight),Math.max(.7,e.weight));
    }
    if(p<.50){
      const g=c.createRadialGradient(w*.50,h*.78,0,w*.50,h*.78,w*.55);g.addColorStop(0,'#2b4950');g.addColorStop(.6,'#1a3038');g.addColorStop(1,'#14212a00');
      c.save();c.translate(0,h*.78);c.scale(1,.17);c.translate(0,-h*.78);c.fillStyle=g;c.fillRect(0,h*.78-w*.55,w,w*1.1);c.restore();
    }
  }
  function block(e,x,y,z,w,h,d,colors,stroke) {
    const [ex,ey,ez]=e.cam.eye,top=y+h;
    if(ex<x || ex>x+w){
      const sx=ex<x?x:x+w;
      e.poly([[sx,y,z],[sx,top,z],[sx,top,z+d],[sx,y,z+d]],colors[1],stroke,.65);
    }
    if(ez<z || ez>z+d){
      const sz=ez<z?z:z+d;
      e.poly([[x,y,sz],[x+w,y,sz],[x+w,top,sz],[x,top,sz]],colors[0],stroke,.65);
    }
    if(ey>top || ey<y){
      const sy=ey>top?top:y;
      e.poly([[x,sy,z],[x+w,sy,z],[x+w,sy,z+d],[x,sy,z+d]],ey>top?colors[2]:colors[0],stroke,.65);
    }
  }
  function crystal(e,x,y,z,r,height,glowBoost=0) {
    const bottom=[x,y,z],top=[x,y+height,z];
    const ring=[[x-r,y+height*.43,z],[x,y+height*.43,z-r*.66],[x+r,y+height*.43,z],[x,y+height*.43,z+r*.66]];
    const upper=['#8ee6d8','#c6fff1','#91c9c2','#5eafa8'],lower=['#4fadaf','#85dcd0','#5baba8','#3e8e93'];
    const facets=[];
    for(let i=0;i<4;i++){
      const a=ring[i],b=ring[(i+1)%4];
      for(const [apex,ink] of [[top,upper[i]],[bottom,lower[i]]]){
        const pts=[a,b,apex];
        facets.push({pts,ink,depth:e.cam.view(a)[2]+e.cam.view(b)[2]+e.cam.view(apex)[2]});
      }
    }
    facets.sort((a,b)=>b.depth-a.depth);
    for(const f of facets)e.poly(f.pts,f.ink,f.ink,.32);
    const [gx,gy]=e.cam.project([x,y+height*.48,z]);
    const alpha=Math.min(.55,.28+glowBoost);
    if(e.cam.view(top)[2]>near)halo(e.ctx,gx,gy,Math.max(6,Math.min(e.w,e.h)*r*(.57+glowBoost*.45)),'rgba(113,236,222,'+alpha.toFixed(3)+')');
  }
  const sideFace=plane([-1.141,0,1.84],[0,0,-1],[0,1,0]);
  function cameo(e,s,x,y,r,portrait,highlighted=false,glow=0) {
    const colors=['#bf9465','#afc4b0','#c5a685'];
    const plate=plane(s(x,y),sub(s(x+r,y),s(x,y)),sub(s(x,y+r),s(x,y)));
    if(highlighted){
      const center=e.cam.project(s(x,y));
      const edgePt=e.cam.project(s(x+r,y));
      const pxR=Math.max(14,Math.abs(edgePt[0]-center[0])*2.05);
      halo(e.ctx,center[0],center[1],pxR,'rgba(255,181,72,'+(.26+glow*.16).toFixed(3)+')');
    }
    const outerEdge=highlighted?'#FFB548':'#c8ac76';
    const midEdge=highlighted?'#ffe5a5':'#ead4a2';
    const innerFill=highlighted?'#2a5a68':'#224753';
    for(const [scale,fill,edge,w] of [[1,'#253c46',outerEdge,highlighted?1.55:1],[.88,highlighted?'#8b7754':'#776a53',midEdge,1],[.78,innerFill,'#182e37',1]]) {
      e.shape(plate,circle(0,0,scale,1.19*scale,40),fill,edge,w);
    }
    const silhouette=[
      [[-.48,-.57],[-.32,-.36],[-.12,-.27],[-.14,-.09],[-.24,.01],[-.32,.22],[-.29,.41],[-.13,.56],[.08,.59],[.25,.47],[.28,.24],[.38,.11],[.26,.06],[.26,-.05],[.12,-.14],[.05,-.13],[.07,-.27],[.32,-.37],[.51,-.57]],
      [[-.49,-.57],[-.38,-.37],[-.13,-.23],[-.13,-.13],[-.27,-.02],[-.30,.20],[-.23,.43],[-.10,.54],[.10,.56],[.27,.44],[.32,.22],[.25,-.01],[.13,-.12],[.13,-.23],[.38,-.37],[.49,-.57]],
      [[-.48,-.57],[-.32,-.37],[-.06,-.27],[-.03,-.13],[-.17,-.12],[-.25,-.02],[-.25,.09],[-.36,.12],[-.25,.24],[-.26,.40],[-.13,.53],[.05,.57],[.24,.52],[.33,.36],[.32,.19],[.43,.07],[.45,-.11],[.32,-.22],[.13,-.19],[.15,-.28],[.36,-.39],[.49,-.57]]
    ];
    e.shape(plate,silhouette[portrait],colors[portrait],highlighted?'#fff0c5':'#dccfa5',highlighted?.95:.7);
    e.stroke(plate,[[-.41,-.52],[-.16,-.37],[0,-.48],[.15,-.37],[.39,-.51]],'#746749',.68);
  }
  function portraits(e,s,x,y,r,activePortrait=0,glow=0) {
    cameo(e,s,x-r*2.10,y-r*.20,r*.88,0,activePortrait===1,glow);
    cameo(e,s,x+r*2.10,y-r*.20,r*.88,2,activePortrait===3,glow);
    cameo(e,s,x,y+r*.15,r*1.12,1,activePortrait===2,glow);
  }
  function nameplate(e,s,cx,y,width) {
    e.panel(s,cx-width/2,y-.225,width,.45,'#a08a60','#e2c48b',1.15,.075);
    e.panel(s,cx-width/2+.031,y-.19,width-.062,.38,e.grad(s(cx,y+.20),s(cx,y-.20),'#1e3e44','#0e2734'),'#384d4c',.8,.05);
    for(const dx of [-1,1])e.shape(s,circle(cx+dx*(width/2-.070),y,.018), '#dcc391');
  }
  function outsideStructure(e) {
    block(e,-1.27,-.13,-.13,2.54,.15,2.08,['#14242a','#263a40','#385052'],'#29464d');
    portraitSide(e);
    crown(e);
  }
  function portraitSide(e) {
    const side=sideFace;
    e.panel(side,0,0,1.84,2.05,e.grad(side(.15,1.83),side(1.72,.56),'#294652','#101f2c'),'#6c999d',1,.025);
    e.panel(side,.07,.095,1.70,1.80,null,'#698681',.7,.05);
    e.panel(side,.12,.72,1.60,1.05,e.grad(side(.31,1.74),side(1.28,.78),'#395962','#1b3441'),'#aaa388',1,.11);
    e.panel(side,.16,.765,1.52,.96,null,'#607e79',.85,.08);
    for(const d of [-1,1]){
      e.stroke(side,[[.92+d*.72,1.55],[.92+d*.61,1.65],[.92+d*.27,1.65]],'#b7ad88',.8);
      e.stroke(side,[[.92+d*.72,.90],[.92+d*.61,.81],[.92+d*.24,.81]],'#b7ad88',.8);
    }
    portraits(e,side,.92,1.25,.217);
    star(e,side,.92,1.627,.07,'#d9cc92');
    nameplate(e,side,.92,.436,1.60);
    for(const y of [.11,.153,1.83,1.88,1.978])e.stroke(side,[[.02,y],[1.82,y]],y===1.978?'#98d5ca':'#628888',.8);
  }
  function crown(e){
    const roof=plane([-1.14,2.07,-.01],[1,0,0],[0,0,1]);
    e.panel(roof,0,0,2.28,1.86,e.grad(roof(0,0),roof(2.28,1.86),'#405e65','#203a45'),'#89b8b5',1.15);
    for(let i=0;i<3;i++) {
      const n=.11+i*.066;e.panel(roof,n,n,2.28-2*n,1.86-2*n,null,i===1?'#57858a':'#769d9a',.72,.07);
    }
    block(e,-.72,2.07,.40,1.43,.10,1.02,['#233942','#39565a','#34555d'],'#72989b');
    const plinth=plane([0,2.174,.91],[1,0,0],[0,0,1]);
    e.shape(plinth,circle(0,0,.46,.32),null,'#7fa7a6',.95);
    e.shape(plinth,circle(0,0,.31,.23),null,'#d2bc85',.75);
    crystal(e,0,2.17,.91,.115,.50);
    crystal(e,-1.06,2.08,.07,.055,.19);crystal(e,1.06,2.08,.07,.055,.19);
  }
  const front=plane([0,0,-.012],[1,0,0],[0,1,0]);
  const longArch=[[-.955,.07],[.955,.07],[.955,1.63],[.73,1.91],[-.73,1.91],[-.955,1.63]];
  function frontRim(e) {
    const rim='#38505a';
    for(const direction of [-1,1]) {
      const d=direction;
      e.shape(front,[[d*.955,.01],[d*1.14,.01],[d*1.14,2.07],[d*.74,2.07],[d*.74,1.91],[d*.955,1.63]],rim,'#70918d',.75);
      e.stroke(front,[[d*1.07,.11],[d*1.07,1.84],[d*.90,2.0]],'#a2c3b5',1);
      e.stroke(front,[[d*.99,.09],[d*.99,1.66],[d*.76,1.94]],'#91c6c3',1.4);
      for(const y of [.22,.30,1.30,1.38,1.55]){
        e.stroke(front,[[d*1.095,y],[d*1.045,y+.03]],'#c5a36b',.9);
      }
    }
    e.shape(front,[[-.75,1.91],[.75,1.91],[.89,2.07],[-.89,2.07]],'#3b5559','#759496',.7);
    e.stroke(front,[[-.68,1.958],[.68,1.958]],'#cab071',1);
    e.panel(front,-1.105,.005,2.21,.079,'#58655b','#8b9477',.7,.015);
  }
  function roomArch(e,z,w,base,topY,band,fill,edge) {
    const pts=[[-w,base],[-w,topY-.92],[-w*.73,topY-.26],[-w*.36,topY],[w*.36,topY],[w*.73,topY-.26],[w,topY-.92],[w,base]];
    const inner=pts.map(([x,y])=>[x*(1-band/w),y===base?base:y-band]);
    const s=plane([0,0,z],[1,0,0],[0,1,0]);
    for(let i=0;i<pts.length-1;i++)e.shape(s,[pts[i],pts[i+1],inner[i+1],inner[i]],fill,edge,.68);
    e.stroke(s,inner,'#779291',.9);
  }
  function rosette(e,s,cx,cy,r,ambient=0) {
    e.shape(s,circle(cx,cy,r,r,64),'#183644','#bb9b65',1.5);
    e.shape(s,circle(cx,cy,r*.93,r*.93,60),'#234c57','#80a59f',1);
    e.shape(s,circle(cx,cy,r*.78,r*.78,60),'#203f4b','#76938c',.9);
    const spin=ambient*.045;
    for(let i=0;i<12;i++){
      const a=i*tau/12+spin,point=(radius,offset=0)=>[cx+radius*Math.cos(a+offset),cy+radius*Math.sin(a+offset)];
      e.shape(s,[point(r*.13),point(r*.54,-.19),point(r*.80),point(r*.54,.19)],i%2?'#4e7c7c':'#71978f','#bab88d',.65);
      e.stroke(s,[point(r*.84),point(r*.93)],'#d9be84',1);
    }
    star(e,s,cx,cy,r*.28,'#ffe2a2');
  }
  function wall(e,side,z,ambient=0) {
    const x=side*3.30;
    const s=plane([x,-.54,z],[0,0,1],[0,1,0]);
    const w=2.16,h=5.27;
    e.panel(s,.03,.08,w-.06,h-.13,e.grad(s(.05,.10),s(w,4.8),'#132c39','#39555c'),'#516d70',.8,.10);
    e.panel(s,.16,.26,w-.32,1.02,'#142b39','#738077',.75,.03);
    for(let i=0;i<3;i++)e.panel(s,.26+i*.53,.38,.41,.74,null,'#4f6c6d',.67,.05);
    e.panel(s,.23,1.52,w-.46,2.78,'#0a1d29','#ad9269',1,.18);
    e.panel(s,.33,1.63,w-.66,2.55,e.grad(s(.4,2),s(w-.4,3.9),'#0d2536','#365661'),'#58767a',.8,.11);
    // Shelves house five collections, each repeated around the room.
    for(let row=0;row<3;row++){
      const y=1.70+row*.56;
      e.panel(s,.36,y,1.4,.048,'#a38c68',null,0,.01);
      e.panel(s,.36,y+.048,1.4,.050,'#0a1c25',null,0,.006);
      for(let i=0;i<7;i++) {
        const n=(Math.round(z*7)+i*13+row*9+side+10)%7;
        const x0=.41+i*.18;
        const bh=.27+n*.032;
        const colors=['#6a8581','#465f6a','#785c52','#69746a','#957c5e','#3b6769','#546774'];
        e.panel(s,x0,y+.065,.12,bh,colors[n],null,0,.006);
        e.stroke(s,[[x0+.02,y+.13],[x0+.10,y+.13]],'#b8ac88',.55);
      }
    }
    const med=3.71;e.shape(s,circle(w/2,med,.29), '#27414a','#a58f65',.95);
    engraved(e,s,Math.abs(Math.floor(z*2)+side)%5,w/2,med,.32,'#d0c69a',1);
    e.stroke(s,[[.10,4.54],[w-.09,4.54]],'#8a9989',1.4);
    e.stroke(s,[[.13,4.64],[w-.12,4.64]],'#577f81',.75);
    const pilaster=plane([side*3.20,0,z],[0,0,1],[0,1,0]);
    e.panel(pilaster,-.03,-.52,.14,5.33,'#3d5458','#668280',1,.02);
    e.stroke(pilaster,[[.03,-.4],[.03,4.68]],'#baa475',1.5);
    const pulse=ambient>0?.06*Math.sin(ambient*1.15+z*.7+side):0;
    crystal(e,side*3.02,2.65,z+.10,.10,.47,pulse);
  }
  function archiveMotes(e,ambient,pulse) {
    if(!(ambient>0))return;
    const {ctx:c,w,h}=e;
    c.save();
    for(let i=0;i<18;i++) {
      const speed=.032+(i%5)*.008;
      const frac=((i*.173)+ambient*speed)%1;
      const drift=Math.sin(ambient*(.55+(i%4)*.15)+i*1.9)*(.022*w);
      const x=((i*197+43)%311)/311*w+drift;
      const y=h*(.86-frac*.78);
      const fade=Math.sin(Math.PI*frac);
      const warm=i%3!==0;
      const r=Math.max(1.1,(1.1+(i%3)*.65)*e.weight);
      const alpha=(warm?.34+pulse*.18:.24)*fade;
      if(alpha<=.01)continue;
      halo(c,x,y,r*4.6,warm?'rgba(255,181,72,'+(alpha*.65).toFixed(3)+')':'rgba(104,162,185,'+(alpha*.55).toFixed(3)+')');
      c.fillStyle=warm?'rgba(255,232,175,'+Math.min(.85,alpha*1.45).toFixed(3)+')':'rgba(182,232,240,'+Math.min(.75,alpha*1.3).toFixed(3)+')';
      c.beginPath();c.arc(x,y,r,0,tau);c.fill();
    }
    c.restore();
  }
  function archive(e,chapter,leverElapsed=-1,living={}) {
    const {ctx:c,cam,w,h}=e;
    const ambient=living.ambient||0;
    const pulse=living.pulse||0;
    const activePortrait=living.activePortrait||0;
    const showGalleryZ=Boolean(living.showGalleryZ);
    const bg=c.createLinearGradient(0,0,w*.15,h);bg.addColorStop(0,'#102331');bg.addColorStop(.48,'#284752');bg.addColorStop(1,'#122530');
    c.fillStyle=bg;c.fillRect(0,0,w,h);
    const far=plane([0,0,13.39],[1,0,0],[0,1,0]);
    e.panel(far,-3.35,-.54,6.70,5.40,e.grad(far(0,4.86),far(0,-.54),'#38565e','#1e3542'),null);
    // Amber oculus, compact vaulted rails and an illuminated writing recess.
    roomArch(e,13.26,2.92,-.54,4.58,.20,'#253c46','#98a599');
    roomArch(e,13.21,2.54,-.54,4.22,.08,'#b49c76','#dbc092');
    rosette(e,far,0,3.47,.84,ambient);
    for(const d of [-1,1]){
      for(let i=0;i<3;i++){
        const x=d*(1.25+i*.28);e.stroke(far,[[x,.10],[x,2.60],[x+d*.18,2.91]],'#78928a',.8);
      }
    }
    const floor=plane([0,-.54,0],[1,0,0],[0,0,1]);
    e.shape(floor,[[-3.35,.05],[3.35,.05],[3.35,13.4],[-3.35,13.4]],'#223d46');
    for(let iz=12;iz>=0;iz-=2){
      for(let ix=-3;ix<3;ix++){
        const x=ix*1.1,col=(ix+iz/2)%2===0?'#304952':'#2b454d';
        e.panel(floor,x,iz,1.09,1.99,col,'#587071',.55,.03);
      }
    }
    for(const x of [-1.23,-1.16,1.16,1.23])e.stroke(floor,[[x,.20],[x,13.3]],'#bca778',1.25);
    for(let z=1.4;z<13;z+=1.8) e.shape(floor,[[0,z-.30],[.25,z],[0,z+.30],[-.25,z]],null,'#829a92',.8);
    const roof=plane([0,4.8,0],[1,0,0],[0,0,1]);
    e.shape(roof,[[-3.30,.1],[3.3,.1],[3.3,13.4],[-3.3,13.4]],'#122937');
    for(const x of [-2.65,-1.65,-.83,.83,1.65,2.65]) e.stroke(roof,[[x,1.2],[x,13.35]],'#7e9086',1.2);
    for(let z=12.15;z>1;z-=2.15) {
      e.shape(roof,[[-1.24,z],[0,z+.63],[1.24,z],[0,z-.58]],e.grad(roof(0,z+.63),roof(0,z-.58),'#2c4c57','#122936'),'#6e8d88',.9);
      e.shape(roof,[[-.98,z],[0,z+.49],[.98,z],[0,z-.43]],null,'#51757a',.7);
      for(const side of [-1,1]){
        e.shape(roof,[[side*1.55,z+.37],[side*2.54,z+.37],[side*2.54,z+1.63],[side*1.55,z+1.63]],
          e.grad(roof(side*1.55,z+.37),roof(side*2.54,z+1.63),'#1c3743','#112633'),'#47656a',.7);
      }
    }
    for(let i=5;i>=0;i--){
      const z=.44+i*2.16;
      wall(e,-1,z,ambient);wall(e,1,z,ambient);
    }
    // Repeated roof ribs and lamps provide the depth cue when the camera crosses the threshold.
    for(const z of [12.5,10.0,7.45,4.78,2.45]){
      roomArch(e,z,3.28,-.52,4.77,.095,'#304950','#728b88');
      for(const side of [-1,1]){
        e.line([[side*3.20,-.48,z],[side*3.20,3.83,z],[side*2.36,4.52,z]],'#172f3d',3);
        e.line([[side*3.16,1.71,z],[side*3.16,3.78,z],[side*2.33,4.51,z]],'#b99c6d',.75);
      }
      e.line([[0,4.73,z],[0,4.18,z]],'#b19465',1);
      const lamp=plane([0,0,z],[1,0,0],[0,1,0]);e.shape(lamp,[[0,4.26],[-.16,4.10],[-.24,4.07],[0,3.98],[.24,4.07],[.16,4.10]],'#c9ab74','#eed3a0',1);
      if(cam.view([0,4.02,z])[2]>.8){
        const [x,y]=cam.project([0,4.02,z]);
        const lampAlpha=.24+(ambient>0?.045*Math.sin(ambient*1.05+z*.5):0)+pulse*.06;
        halo(c,x,y,Math.min(w*.19,Math.max(4,240/cam.view([0,4.02,z])[2])),'rgba(255,215,135,'+lampAlpha.toFixed(3)+')');
      }
    }
    // Oblique shafts of warm light break up the polished metal walls.
    const beamBreath=.10+(ambient>0?.028*Math.sin(ambient*.78):0)+pulse*.05;
    for(const side of [-1,1]){
      const source=[side*2.72,3.70,9.45], landing=[side*.25,-.52,11.05];
      const beam=e.grad(source,landing,'rgba(255,196,105,'+beamBreath.toFixed(3)+')','rgba(238,196,117,0)');
      e.poly([[side*2.78,3.72,9.04],[side*2.78,3.72,9.62],[side*.04,-.52,12.11],[side*.60,-.52,10.43]],beam);
    }
    e.shape(floor,circle(.12,11.11,1.86,.71,45),'#152c35');
    block(e,-1.62,-.54,10.80,3.24,.19,1.23,['#2c424b','#243b44','#4b6265'],'#798d83');
    block(e,-1.42,-.35,10.92,2.84,.99,.72,['#4a4840','#373c3c','#564d3e'],'#ad956d');
    const deskface=plane([0,0,10.90],[1,0,0],[0,1,0]);
    for(let i=0;i<3;i++)e.panel(deskface,-1.34+i*.91,-.27,.84,.79,'#3c4644','#8f8a70',.85,.07);
    block(e,-1.61,.64,10.69,3.22,.14,1.02,['#91724d','#715a40','#b18e61'],'#e4bb7b');
    const writing=plane([0,.795,11.09],[1,0,0],[0,0,1]);
    e.shape(writing,[[-.53,-.22],[-.08,-.24],[0,-.16],[.12,-.24],[.58,-.19],[.48,.31],[.09,.32],[0,.24],[-.11,.30],[-.58,.29]],pulse>.05?'#f8e6bd':'#e7d5a9','#cbb48b',1);
    if(pulse>.02){
      const [bx,by]=cam.project([0,.86,11.09]);
      halo(c,bx,by,Math.min(w*.28,96),'rgba(255,181,72,'+(.26*pulse).toFixed(3)+')');
    }
    const deskGlow=ambient>0?.06*Math.sin(ambient*1.35)+pulse*.10:pulse*.10;
    crystal(e,-1.24,.78,11.10,.10,.38,deskGlow);crystal(e,1.23,.78,11.10,.10,.38,deskGlow);
    for(const x of [-2.49,2.49]) {
      block(e,x-.18,-.53,8.15,.36,1.64,.39,['#344e55','#233f49','#4b6568'],'#64827e');
      block(e,x-.23,1.10,8.12,.46,.11,.44,['#806e54','#5f6657','#a68d64'],'#bbac7c');
      crystal(e,x,1.21,8.33,.15,.55,ambient>0?.07*Math.sin(ambient*1.2+x):0);
    }
    if(chapter==='models'){
      // The same three cameos hang above the desk reached through the portrait door.
      const sway=ambient>0?Math.sin(ambient*.72)*.018:0;
      const gallery=plane([sway,3.58,8.82],[1,0,0],[0,1,0]);
      for(const x of [-.81,.81])e.stroke(gallery,[[x,1.17],[x,.47]],'#bea577',1.35);
      e.panel(gallery,-1.09,-.43,2.18,.91,e.grad(gallery(0,.46),gallery(0,-.43),'#38565e','#213c47'),'#bfa173',1.3,.12);
      e.panel(gallery,-1.04,-.38,2.08,.80,null,'#92a195',.8,.08);
      const cameoBreath=ambient>0?.35+.25*Math.sin(ambient*1.35)+pulse*.4:pulse*.4;
      portraits(e,gallery,0,-.001,.296,activePortrait,cameoBreath);
    } else pendant(e,ambient,pulse);
    if(typeof window.drawFYiTZ==='function') {
      // Z keeps watch from the archivist's gallery, above the writing surface.
      for(const z of [9.24,9.94]) e.poly([[3.12,2.52,z],[3.12,3.31,z],[1.65,3.31,z]],
        '#263d45','#8c896c',1.2);
      block(e,1.38,3.30,9.12,1.83,.09,.93,['#77634f','#635744','#ab9069'],'#c3a57a');
      const foot=[1.69,3.395,9.45],pix=cam.project(foot),head=cam.project(add(foot,[0,.58,0]));
      if(!window.StoryBoxLevers || showGalleryZ) {
        const nod=pulse>.04 ? .11*Math.sin(pulse*Math.PI) : 0;
        window.drawFYiTZ(c,{x:pix[0],y:pix[1],height:Math.max(2,pix[1]-head[1]),facing:-1,idle:ambient,nod});
      }
      e.line([[2.13,3.63,9.25],[3.16,3.63,9.25]],'#c6a977',1.5);
      for(const x of [2.16,2.64,3.14])e.line([[x,3.40,9.25],[x,3.64,9.25]],'#958864',1.25);
    }
    const backGlow=cam.project([0,2.98,13.19]);
    halo(c,...backGlow,Math.min(w*.76,h*.43),'rgba(230,184,101,'+(.105+(ambient>0?.025*Math.sin(ambient*.85):0)+pulse*.05).toFixed(3)+')');
    for(const side of [-1,1]){
      const light=cam.project([side*2.95,2.82,9.16]);
      halo(c,...light,w*.18,'rgba(255,188,89,'+(.17+(ambient>0?.035*Math.sin(ambient*1.1+side):0)).toFixed(3)+')');
    }
    if(window.StoryBoxLevers){
      const ground=cam.project([0,-.52,9.17]);
      const scale=Math.min(w/348,(cam.project([1,-.52,9.17])[0]-ground[0])/84);
      window.StoryBoxLevers.draw(c,ground[0],Math.min(ground[1],h*.77),scale,leverElapsed,pulse);
    }
    archiveMotes(e,ambient,pulse);
  }
  function pendant(e,ambient=0,pulse=0) {
    // A miniature of the box's crown becomes a suspended armillary lamp inside.
    const z=8.82,y=3.58;
    const sway=ambient>0?Math.sin(ambient*.85)*.055:0;
    const hover=ambient>0?Math.sin(ambient*1.45)*.024:0;
    e.line([[0,4.78,z],[sway*.75,y+.56,z]],'#e7bf7b',1.8);
    for(let n=0;n<4;n++) {
      const yy=y+.51+n*.045;
      e.poly(circle(0,0,.08,.08,22).map(([x,d])=>[x+sway*.75,yy,z+d]),'#c0a16c','#594b38',.8);
    }
    const ring=(rx,ry,rz,slant,ink,thick,phase=0)=>{
      const spin=ambient>0?ambient*phase:0;
      const cs=Math.cos(spin),sn=Math.sin(spin);
      const pts=circle(0,0,1,1,72).map(([a,b])=>{
        const ra=a*cs-b*sn,rb=a*sn+b*cs;
        return [sway+ra*rx,y+rb*ry+ra*slant,z+rb*rz];
      });
      e.line(pts,'#4a4538',thick+1.9);e.line(pts,ink,thick);
    };
    ring(.63,.15,.51,.08+sway*.25,'#e4c28a',2.2,.18);
    ring(.43,.44,.14,-.18,'#ad925d',1.65,-.24);
    ring(.20,.49,.29,.12,'#c9ac77',1.25,.32);
    for(const side of [-1,1]){
      e.line([[sway*.85,y+.53,z],[sway+side*.21,y+.28,z],[sway+side*.12,y+.17,z]],'#d4bc91',1.15);
      e.poly(circle(0,0,.048,.048,16).map(([x,t])=>[sway+side*.62+x,y+side*.08+t,z]),'#e2c185','#f0d395',.8);
    }
    const [x,yy]=e.cam.project([sway,y+hover,z]);
    const size=Math.max(5,Math.abs(e.cam.project([sway+.54,y+hover,z])[0]-x));
    const glowAlpha=.33+(ambient>0?.07*Math.sin(ambient*1.25):0)+pulse*.15;
    halo(e.ctx,x,yy,size*(1.35+pulse*.24),'rgba(255,196,105,'+Math.min(.62,glowAlpha).toFixed(3)+')');
    crystal(e,sway,y-.28+hover,z,.135,.59,(ambient>0?.06*Math.sin(ambient*1.4):0)+pulse*.12);
  }
  function leaf(direction,angle) {
    const x=direction*.948;
    return (t,y,offset=0)=>[x-direction*t*Math.cos(angle),y,-.036+t*Math.sin(angle)+offset];
  }
  function faceLeaves(e,angle) {
    for(const d of [-1,1]) {
      const s=leaf(d,angle);
      const shape=[[0,.08],[.949,.08],[.949,1.906],[.216,1.906],[0,1.627]];
      e.shape(s,shape,e.grad(s(0,1.90),s(.8,.35),d<0?'#385963':'#375560',d<0?'#142734':'#1b2b38'),'#809a97',1.1);
      // The inner corners catch a thin warm line; the channel below it is in shadow.
      e.shape(s,[[.05,.115],[.89,.115],[.84,.17],[.10,.17],[.10,1.55],[.05,1.59]],'#112431');
      e.stroke(s,[[.07,1.61],[.235,1.83],[.88,1.83]],'#acb3a0',.82);
      e.stroke(s,[[.04,.14],[.90,.14],[.90,1.85],[.25,1.85],[.04,1.59],[.04,.14]],'#668c8b',.8);
      e.panel(s,.10,.22,.69,.40,'#223e49','#607b7d',1,.041);
      engraved(e,s,d<0?2:4,.445,.42,.28,'#8ca6a6',1.2);
      for(let i=0;i<4;i++){
        const y=.72+i*.048;e.stroke(s,[[.13,y],[.71,y]],i===0?'#ac9c77':'#486a72',.7);
      }
      e.panel(s,.095,1.03,.73,.60,e.grad(s(.21,1.55),s(.78,1.05),'#11212d','#304954'),'#6b807d',.85,.08);
      e.stroke(s,[[.09,1.69],[.28,1.79],[.79,1.79]],'#778d83',1);
      if(d===-1) {
        e.shape(s,circle(.455,1.322,.19),null,'#8d9d8f',1.15);
        star(e,s,.455,1.322,.14,'#9eae9e');
      }
    }
  }
  const keyOrigin=[.31,1.28,-.066];
  // All key dimensions use the same frame: u and v lie in the lock face;
  // positive d points out of the box toward the person holding the key.
  const bladeProfile=[
    [-.073,-.113],[.025,-.113],[.025,-.069],[.083,-.069],[.083,-.018],
    [.046,-.018],[.046,.089],[.016,.117],[-.065,.117],[-.065,.065],
    [-.097,.065],[-.097,.022],[-.073,.022]
  ];
  const bowOutline=[
    [.705,-.059],[.768,-.098],[.80,-.186],[.883,-.238],[1.020,-.239],
    [1.117,-.186],[1.173,-.080],[1.175,.080],[1.119,.189],[1.015,.242],
    [.883,.240],[.80,.185],[.768,.098],[.705,.059]
  ];
  const bowAperture=[
    [.799,-.028],[.825,-.059],[.851,-.124],[.913,-.161],[1.006,-.161],
    [1.067,-.124],[1.104,-.051],[1.104,.051],[1.067,.124],[1.006,.161],
    [.913,.161],[.851,.124],[.825,.059],[.799,.028]
  ];
  function keyPose(turn,angle,insertion) {
    const base=leaf(1,angle)(.948-keyOrigin[0],keyOrigin[1]);
    const c=Math.cos(angle),s=Math.sin(angle);
    const twist=turn*timing.turnDegrees*Math.PI/180;
    const ct=Math.cos(twist),st=Math.sin(twist);
    function mount(x,y,d=0) {
      const distance=.080+d;
      return [base[0]+x*c-distance*s,base[1]+y,base[2]-x*s-distance*c];
    }
    const rotated=(x,y,d)=>mount(x*ct-y*st,x*st+y*ct,d);
    const tip=lerp(.32,-.53,insertion);
    return {mount,rotated,tip,metal:(x,y,d)=>rotated(x,y,d+tip)};
  }
  function lockPlate(e,pose) {
    const {mount,rotated}=pose;
    const face=(x,y)=>mount(x,y,-.054), plug=(x,y)=>rotated(x,y,-.002);
    e.shape(face,circle(0,-.012,.369), '#14222b','#7d785c',1.1);
    e.shape((x,y)=>mount(x,y,-.025),circle(0,0,.359), '#766349','#d3b476',1.4);
    const bezel=(x,y)=>mount(x,y,0);
    e.shape(bezel,circle(0,0,.339),e.grad(bezel(-.30,.30),bezel(.25,-.32),'#e9c77c','#785e3c'),'#6c5433',.85);
    e.shape(bezel,circle(0,0,.307),'#273239','#f4dfa6',1.0);
    e.shape(plug,circle(0,0,.245),e.grad(plug(-.18,.22),plug(.2,-.22),'#ad935c','#536264'),'#171f23',1.65);
    for(let n=0;n<24;n++){
      const a=tau*n/24,r=n%3===0?.269:.284;
      e.stroke(bezel,[[r*Math.cos(a),r*Math.sin(a)],[.296*Math.cos(a),.296*Math.sin(a)]],
        n%3===0?'#ecce88':'#91a49b',n%3===0?1.55:.8);
    }
    // A brass witness mark belongs to the plug; the engraved scale belongs to the case.
    e.shape(plug,[[0,.239],[-.021,.205],[0,.180],[.021,.205]],'#ffe0a0','#77683e',.7);
    const mouth=bladeProfile.map(([x,y])=>[x*1.13,y*1.13]);
    const rim=bladeProfile.map(([x,y])=>[x*1.31,y*1.31]);
    e.shape(plug,rim,'#ebc881','#56462f',.7);
    const entry=mouth.map(([x,y])=>rotated(x,y,0));
    if(e.polygonPath(entry)){
      e.ctx.save();e.ctx.clip();e.ctx.fillStyle='#071217';e.ctx.fill();
      // The far wall is actually recessed. Only interior faces visible through
      // the profiled opening get painted.
      for(let i=0;i<mouth.length;i++){
        const a=mouth[i],b=mouth[(i+1)%mouth.length];
        const lit=(b[0]-a[0])*.54-(b[1]-a[1])*.72;
        e.poly([rotated(...a,0),rotated(...b,0),rotated(...b,-.035),rotated(...a,-.035)],
          lit>0?'#574e3e':'#293336');
      }
      e.ctx.restore();
    }
    e.line([...entry,entry[0]],'#1a2223',.9);
  }
  function drawKey(e,turn,angle,visible,insertion) {
    const pose=keyPose(turn,angle,insertion);
    lockPlate(e,pose);
    if(visible<=0)return;
    const faces=[];
    const light=unit([-.45,.75,-.48]);
    function facet(points,material='brass') {
      const verts=points.map(p=>pose.metal(...p));
      const a=sub(verts[1],verts[0]),b=sub(verts[2],verts[0]);
      const normal=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
      const size=Math.hypot(...normal);if(size<1e-7)return;
      const n=mul(normal,1/size);
      if(dot(n,sub(e.cam.eye,verts[0]))<0)for(let k=0;k<3;k++)n[k]*=-1;
      const shade=Math.max(0,dot(n,light));
      const half=unit(add(light,unit(sub(e.cam.eye,verts[0]))));
      const glint=Math.pow(Math.max(0,dot(n,half)),material==='gem'?18:10);
      const palette=material==='dark'?[[64,46,34],[164,121,65]]:
        material==='edge'?[[123,80,41],[255,222,150]]:
        material==='gem'?[[83,170,163],[130,244,221]]:[[83,63,47],[228,182,104]];
      const rgb=palette[0].map((v,i)=>Math.round(Math.min(255,lerp(v,palette[1][i],shade)+glint*(i===2?75:62))));
      const color='rgb('+rgb.join(',')+')';
      faces.push({verts,color,z:verts.reduce((sum,p)=>sum+e.cam.view(p)[2],0)/verts.length});
    }
    function extrusion(profile,rings,material) {
      const [first]=rings,last=rings[rings.length-1];
      // Discard the portion that has passed behind the mouth. The keyway
      // supplies a real opening rather than painting a blade across the door.
      const cut=-pose.tip;
      if(last[0]<=cut)return;
      const pattern=(pt,z,scale)=>[pt[0]*scale,pt[1]*scale,z];
      if(first[0]>=cut)facet(profile.map(p=>pattern(p,...first)),material);
      for(let j=1;j<rings.length;j++) {
        let [d0,r0]=rings[j-1];const [d1,r1,surface]=rings[j];
        if(d1<=cut)continue;
        if(d0<cut){r0=lerp(r0,r1,(cut-d0)/(d1-d0));d0=cut;}
        for(let i=0;i<profile.length;i++){
          const a=profile[i],b=profile[(i+1)%profile.length];
          facet([pattern(a,d0,r0),pattern(b,d0,r0),pattern(b,d1,r1),pattern(a,d1,r1)],surface||material);
        }
      }
      facet(profile.map(p=>pattern(p,...last)),material);
    }
    // A pair of machined bands makes the length being swallowed visible.
    extrusion(bladeProfile,[[0,.86],[.035,1,'edge'],[.139,1],[.151,.96,'dark'],
      [.166,1,'edge'],[.303,1],[.316,.96,'dark'],[.328,1,'edge'],[.535,1]],'brass');
    const round=circle(0,0,1,1,32).slice(0,-1);
    extrusion(round,[[.53,.139],[.544,.160,'edge'],[.569,.160],[.590,.133],
      [.598,.096,'dark'],[.620,.084],[.696,.067],[.716,.098,'edge'],
      [.744,.098],[.761,.070]],'brass');
    // The key bow is a pierced casting in the longitudinal plane of the blade,
    // with two visible cheeks, edge bevels, and a real hole through the middle.
    const vertex=(x,[d,y])=>[x,y,d];
    for(let i=0;i<bowOutline.length;i++) {
      const j=(i+1)%bowOutline.length;
      const a=bowOutline[i],b=bowOutline[j],ai=bowAperture[i],bi=bowAperture[j];
      facet([vertex(-.04,a),vertex(-.04,b),vertex(.04,b),vertex(.04,a)],'edge');
      facet([vertex(-.04,ai),vertex(-.04,bi),vertex(.04,bi),vertex(.04,ai)],'dark');
      for(const x of [-.04,.04]){
        const inset=pt=>[lerp(pt[0],.965,.05),pt[1]*.93];
        const outer=x<0?-.05:.05;
        facet([vertex(x,a),vertex(x,b),vertex(outer,inset(b)),vertex(outer,inset(a))],'edge');
        facet([vertex(outer,inset(a)),vertex(outer,inset(b)),vertex(outer,bi),vertex(outer,ai)]);
        // An inlaid line on either cheek follows the rim through the axial turn.
        const fillet=(outside,inside,t)=>[lerp(outside[0],inside[0],t),lerp(outside[1],inside[1],t)];
        const filletX=outer*1.04;
        facet([vertex(filletX,fillet(a,ai,.34)),vertex(filletX,fillet(b,bi,.34)),
          vertex(filletX,fillet(b,bi,.42)),vertex(filletX,fillet(a,ai,.42))],'edge');
      }
    }
    // A raised, through-set jewel makes the direction of the twist legible
    // from either cheek and when the bow is briefly edge-on.
    const stone=[],setting=[];
    for(let i=0;i<8;i++){
      const a=tau*i/8,c=Math.cos(a),s=Math.sin(a);
      stone.push([.072*c,.204+.073*s,1.083]);
      setting.push([.086*c,.204+.087*s,1.067]);
    }
    for(let i=0;i<stone.length;i++){
      const j=(i+1)%stone.length;
      facet([setting[i],setting[j],stone[j],stone[i]],'edge');
      facet([stone[i],stone[j],[0,.204,1.148]],'gem');
      facet([setting[i],setting[j],[0,.204,1.030]],'brass');
    }
    e.ctx.save();e.ctx.globalAlpha*=visible;
    faces.sort((a,b)=>b.z-a.z);
    for(const f of faces)e.poly(f.verts,f.color,f.color,.48);
    e.ctx.restore();
  }
  function beginDrawing(canvas) {
    const {w,h}=dimensions(canvas),ratio=Math.min(2,window.devicePixelRatio||1);
    const bw=Math.round(w*ratio),bh=Math.round(h*ratio);
    if(canvas.width!==bw||canvas.height!==bh){canvas.width=bw;canvas.height=bh;}
    const c=canvas.getContext('2d',{alpha:false});
    if(!c)return;
    c.save();c.setTransform(ratio,0,0,ratio,0,0);c.lineJoin='round';c.lineCap='round';
    return {c,w,h};
  }
  function finishDrawing(c,w,h,inside) {
    const vig=c.createRadialGradient(w*.50,h*.46,Math.min(w,h)*.23,w*.5,h*.5,Math.max(w,h)*.77);
    vig.addColorStop(0,'rgba(4,13,24,0)');vig.addColorStop(1,inside?'rgba(5,11,22,.28)':'rgba(5,11,22,.35)');
    c.fillStyle=vig;c.fillRect(0,0,w,h);c.restore();
  }
  function paintConsole(canvas,{elapsed=0,chapter='models',activePortrait=0}={}) {
    const time=Math.max(0,Math.min(timing.durationMs-timing.sceneStartMs,elapsed));
    paint(canvas,{p:(timing.sceneStartMs+time)/timing.durationMs,chapter,activePortrait});
  }
  function paint(canvas,{p=0,chapter='opening',quiet=false,ambient=0,pulse=0,activePortrait=0,scrollLift=0,showGalleryZ=false}={}) {
    if(!canvas)return;
    p=Math.max(0,Math.min(1,Number(p)||0));
    const frame=beginDrawing(canvas);
    if(!frame)return;
    const {c,w,h}=frame;
    const elapsed=p*timing.durationMs;
    const liveAmbient=quiet?0:Math.max(0,Number(ambient)||0);
    const liveLift=p>=1?Math.max(0,Math.min(1,Number(scrollLift)||0)):0;
    const cam=camera(w,h,elapsed,liveLift,liveAmbient),e=painter(c,cam,w,h);
    const inside=cam.eye[2]>=-.085;
    if(inside) {
      archive(e,chapter,elapsed-timing.sceneStartMs,{
        ambient:liveAmbient,
        pulse:Math.max(0,Math.min(1,Number(pulse)||0)),
        activePortrait:Number(activePortrait)||0,
        showGalleryZ:Boolean(showGalleryZ)
      });
    } else {
      exteriorBackdrop(e,p);
      outsideStructure(e);
      const opening=ramp(elapsed,timing.doorMs,3890);
      if(opening>.002){
        c.save();
        if(e.polygonPath(longArch.map(([x,y])=>front(x,y)))){c.clip();archive(e,chapter);}
        c.restore();
      }
      faceLeaves(e,opening*Math.PI*.49);
      frontRim(e);
      const turn=ramp(elapsed,timing.turnStartMs,timing.latchMs);
      const insertion=ramp(elapsed,timing.insertStartMs,timing.insertEndMs);
      drawKey(e,turn,opening*Math.PI*.49,1-ramp(elapsed,timing.doorMs,3500),insertion);
    }
    finishDrawing(c,w,h,inside);
  }
  const backFace=plane([1.14,0,1.848],[-1,0,0],[0,1,0]);
  const rightFace=plane([1.141,0,0],[0,0,1],[0,1,0]);
  function fixedPanel(e,s,w,rear) {
    const cx=w/2;
    e.panel(s,0,0,w,2.07,e.grad(s(0,2),s(w,0),'#354e57','#152c36'),'#709493',1,.024);
    for(const m of [.07,.115])e.panel(s,m,m,w-2*m,2.07-2*m,null,m===.07?'#789591':'#435d62',.8,.06);
    for(const y of [.17,.205,1.87,1.91])e.stroke(s,[[.13,y],[w-.13,y]],y===1.91?'#b6a27d':'#627e7b',.8);
    if(rear){
      // The back carries the maker's wind rose and the two hinges of the lid.
      rosette(e,s,cx,1.07,.51);
      for(const x of [.32,w-.32]){
        e.panel(s,x-.09,1.62,.18,.42,'#776e55','#b9a27a',.9,.035);
        for(const y of [1.69,1.95])e.shape(s,circle(x,y,.025),'#243538','#d0b681',.6);
        for(const y of [1.78,1.82,1.86])e.panel(s,x-.113,y,.226,.033,'#928369','#d7bc8c',.52,.012);
      }
      for(const d of [-1,1])e.stroke(s,[[cx+d*.90,.38],[cx+d*.71,.38],[cx+d*.54,.54],
        [cx+d*.43,.54]],'#9e9379',1);
    } else {
      // The fixed side is fluted. A narrow gold wire follows each successive arch.
      for(let n=0;n<5;n++){
        const l=.20+n*.122,r=w-l,apex=1.72-n*.114,base=.31+n*.035;
        const points=[[l,base],[l,apex-.37],[cx-.12,apex-.04],[cx,apex],
          [cx+.12,apex-.04],[r,apex-.37],[r,base]];
        e.stroke(s,points,'#102630',3);
        e.stroke(s,points,n%2?'#9c9379':'#709897',1.1);
      }
      star(e,s,cx,.81,.113,'#a7cbbd');
    }
    for(const x of [.19,w-.19])for(const y of [.32,1.75])
      e.shape(s,circle(x,y,.023),'#a99773','#384d50',.55);
  }
  const orbitHome=Object.freeze({yaw:Math.atan2(3.58,4.90),pitch:Math.atan2(1.80,Math.hypot(3.58,4.90))});
  const outsidePitch=Math.atan2(1.82,5.55);
  function paintOrbit(canvas,{yaw=0,pitch=outsidePitch,locked=false}={}) {
    const frame=beginDrawing(canvas);
    if(!frame)return {face:null,x:.5,y:.60,width:.45,height:.06,keyBounds:null};
    const {c,w,h}=frame;
    pitch=Math.max(-.14,Math.min(1.02,pitch));
    const center=locked?[0,1.15,.65]:[0,1.16,.92];
    const radius=locked?Math.hypot(3.58,1.80,4.90):Math.hypot(5.55,1.82);
    const sy=Math.sin(yaw),cy=Math.cos(yaw),horizontal=radius*Math.cos(pitch);
    const eye=[-sy*horizontal,center[1]+radius*Math.sin(pitch),center[2]-cy*horizontal];
    const clearance=1-.065*Math.sin(2*yaw)**2;
    const focal=locked?Math.min(w*1.40,h*.99):Math.min(w*1.48,h*.92)*clearance;
    const mid=locked?.53:.51;
    let cam=perspective(w,h,eye,center,focal,mid);
    if(locked){
      // The withdrawn key projects furthest sideways between the front and side
      // views. Give its bow just enough room without changing the home framing.
      const reach=projectKeyBounds(cam,w,h);
      const span=Math.max(.5-reach.left,reach.right-.5)-5/w;
      if(span>.485)cam=perspective(w,h,eye,center,focal*.485/span,mid);
    }
    const e=painter(c,cam,w,h);
    exteriorBackdrop(e,0);
    block(e,-1.27,-.13,-.13,2.54,.15,2.08,['#14242a','#263a40','#385052'],'#29464d');
    const frontVisible=eye[2]<-.036,high=eye[1]>2.07;
    const plateY=.436,openingWidth=1.90,modelsWidth=1.60;
    function frontHardware(){
      faceLeaves(e,0);frontRim(e);drawKey(e,0,0,1,locked?0:1);
      if(!locked)nameplate(e,front,0,plateY,openingWidth);
    }
    // Drawing the protruding key before the nearer panel at the corner keeps the
    // part of the bow outside the body's silhouette, while the panel hides the rest.
    if(!frontVisible)frontHardware();
    if(!high)crown(e);
    if(eye[0]<-1.14)portraitSide(e);
    if(eye[0]>1.14)fixedPanel(e,rightFace,1.84,false);
    if(eye[2]>1.848)fixedPanel(e,backFace,2.28,true);
    if(high)crown(e);
    if(frontVisible)frontHardware();
    finishDrawing(c,w,h,false);
    const face=!locked && cy>.73?'opening':!locked && sy>.73?'models':null;
    const side=face==='models'?sideFace:front,cx=face==='models'?.92:0,width=face==='models'?modelsWidth:openingWidth;
    const [x,y]=cam.project(side(cx,plateY));
    const [left]=cam.project(side(cx-width/2,plateY));
    const [right]=cam.project(side(cx+width/2,plateY));
    const [,top]=cam.project(side(cx,plateY+.225));
    const [,bottom]=cam.project(side(cx,plateY-.225));
    const keyHit=locked && frontVisible && cy>.30?projectKeyBounds(cam,w,h):null;
    return {face,x:x/w,y:y/h,width:Math.abs(right-left)/w,height:Math.abs(bottom-top)/h,keyBounds:keyHit};
  }
  function paintExterior(canvas,{turn=0}={}) {
    return paintOrbit(canvas,{yaw:Math.max(0,Math.min(1,turn))*Math.PI/2,pitch:outsidePitch});
  }
  function keyPoint(canvas) {
    const {w,h}=dimensions(canvas),cam=camera(w,h,0);
    const pose=keyPose(0,0,0);
    const [x,y]=cam.project(pose.metal(0,.19,1.08));
    return {x:x/w,y:y/h};
  }
  function keyBounds(canvas) {
    const {w,h}=dimensions(canvas);
    return projectKeyBounds(camera(w,h,0),w,h);
  }
  function projectKeyBounds(cam,w,h) {
    const pose=keyPose(0,0,0);
    const points=bladeProfile.map(([x,y])=>cam.project(pose.metal(x,y,0)));
    for(const [d,y] of bowOutline)for(const x of [-.06,.06])
      points.push(cam.project(pose.metal(x,y,d)));
    points.push(cam.project(pose.mount(0,0,0)));
    return {
      left:(Math.min(...points.map(a=>a[0]))-5)/w,top:(Math.min(...points.map(a=>a[1]))-5)/h,
      right:(Math.max(...points.map(a=>a[0]))+5)/w,bottom:(Math.max(...points.map(a=>a[1]))+5)/h
    };
  }
  window.StoryBoxWorld=Object.freeze({paint,paintExterior,paintOrbit,orbitHome,keyPoint,keyBounds,paintConsole});
})();
