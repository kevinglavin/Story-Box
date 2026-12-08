/* A foreground machine in the archive. Coordinates are relative to its floor.
   Both interview rooms use this scene, the same cue times and the original Z artwork. */
(() => {
  'use strict';
  const tau=Math.PI*2;
  const stations=[-38,39,116];
  const colors=['#dca458','#72b6c1','#f5d68c'];
  const mix=(a,b,t)=>a+(b-a)*t;
  function progress(t,a,b){
    const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
    return u*u*(3-2*u);
  }
  function metal(c,x,y,dx,dy,colors){
    const fill=c.createLinearGradient(x,y,x+dx,y+dy);
    colors.forEach((color,i)=>fill.addColorStop(i/(colors.length-1),color));
    return fill;
  }
  function plate(c,points,fill,edge,width=1){
    c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);
    c.closePath();c.fillStyle=fill;c.fill();
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke();}
  }
  function line(c,points,color,width=1){
    c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function oval(c,x,y,rx,ry,fill,edge,width=1){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);
    if(fill){c.fillStyle=fill;c.fill();}if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke();}
  }
  function halo(c,x,y,r,inner){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,inner);g.addColorStop(1,'rgba(255,221,128,0)');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
  function panel(c,x,y,w,h,fill,edge,bevel=3){
    plate(c,[[x+bevel,y],[x+w-bevel,y],[x+w,y+bevel],[x+w,y+h-bevel],
      [x+w-bevel,y+h],[x+bevel,y+h],[x,y+h-bevel],[x,y+bevel]],fill,edge);
  }
  function drawBell(c,x,y,t){
    const dt=t-window.StoryBoxTiming.leverClankMs;
    const ring=dt>=0&&dt<620?Math.exp(-dt/185)*Math.sin(dt/37):0;
    c.save();c.translate(x,y);c.rotate(ring*.32);
    line(c,[[0,-9],[0,-12]],'#e2c999',2);
    oval(c,0,5.6,2.6,2.7,'#dab36b');
    c.beginPath();c.moveTo(-9,4);c.quadraticCurveTo(-6,2,-5.7,-3);
    c.quadraticCurveTo(-4.7,-10,0,-9.3);c.quadraticCurveTo(5.6,-9,5.9,-2);
    c.quadraticCurveTo(6.6,2.4,9,4);c.closePath();
    c.fillStyle=metal(c,-9,0,18,0,['#a47f47','#ffe2a3','#bd8b45']);c.fill();
    line(c,[[-8.5,4.4],[8.5,4.4]],'#f8db96',1.5);c.restore();
    if(dt>=0&&dt<475){
      c.save();c.globalAlpha*=1-progress(dt,145,475);
      for(const d of [-1,1])for(const dist of [13,18]){
        const xx=x+d*(dist+progress(dt,0,475)*5);
        c.beginPath();c.moveTo(xx,y-7);c.quadraticCurveTo(xx+d*3,y-3,xx,y+2);
        c.strokeStyle='#ffe1a0';c.lineWidth=1.4;c.stroke();
      }c.restore();
    }
  }
  function drawCoil(c,x,y,t){
    const dt=t-window.StoryBoxTiming.leverZapMs;
    line(c,[[x-14,y+5],[x-12,y+5],[x-10,y-5],[x+9,y-5],[x+12,y+5],[x+14,y+5]],'#af9a76',1.35);
    for(let i=0;i<5;i++){
      c.beginPath();c.ellipse(x-7+i*3.5,y,2.4,6,-.28,0,tau);
      c.strokeStyle=i%2?'#8abbbe':'#cdab6f';c.lineWidth=1.8;c.stroke();
    }
    if(dt>=0&&dt<370){
      c.save();c.globalAlpha*=1-progress(dt,130,370);
      halo(c,x,y,28,'rgba(136,223,234,.55)');
      line(c,[[x-14,y+2],[x-8,y-5],[x-5,y-1],[x+2,y-8],[x+4,y-3],[x+10,y-6],[x+14,y-4]],'#d5fcff',1.7);
      c.restore();
    }
  }
  function drawBook(c,x,y,t,pulse){
    const light=progress(t,window.StoryBoxTiming.leverRevealMs,window.StoryBoxTiming.leverRevealMs+250);
    const glow=Math.min(1,light+pulse*.45);
    if(glow>0)halo(c,x,y,33+pulse*8,'rgba(255,181,72,'+(.38*glow)+')');
    const paper=light?'#f9dda1':'#a4ad96',reach=8+light*4;
    for(const d of [-1,1]){
      plate(c,[[x,y-5],[x+d*reach*.38,y-8],[x+d*reach,y-8],[x+d*reach,y+5],[x+d*reach*.38,y+5],[x,y+8]],paper,'#705e42',.75);
      line(c,[[x+d*2,y-2],[x+d*reach*.5,y-4],[x+d*(reach-2),y-4]],'#907a53',.8);
    }
    if(light>.02)for(const [dx,dy] of [[-12,-9],[0,-14],[12,-9]]){
      line(c,[[x+dx*.88,y+dy],[x+dx*1.16,y+dy-3]],'#fada91',1.2);
    }
  }
  function pullAmount(t,finish){
    return progress(t,finish-245,finish);
  }
  function knob(x,amount){
    const theta=mix(.39,-1.30,amount);
    return [x+Math.sin(theta)*33,-64-Math.cos(theta)*33];
  }
  function drawMachine(c,t,cues,pulse){
    oval(c,32,2,145,11,'rgba(4,17,24,.49)');
    panel(c,-84,-7,250,10,'#23373d','#7c8c80',2);
    panel(c,-79,-19,240,12,metal(c,0,-19,0,12,['#a38d63','#465455','#293b42']),'#243a41');
    panel(c,-75,-56,232,41,metal(c,-75,-56,212,45,['#45595a','#304348','#52605c']),'#9b9b81',3);
    plate(c,[[-80,-57],[-68,-69],[145,-69],[162,-57],[158,-51],[-77,-51]],
      metal(c,0,-70,0,20,['#d7ba83','#928263','#594f44','#b69a68']),'#c1af88',1.1);
    for(let i=0;i<3;i++){
      const x=stations[i],amount=pullAmount(t,cues[i]),handle=knob(x,amount);
      panel(c,x-29,-50,58,31,'#1d343d','#ac9e7b',3);
      panel(c,x-25,-47,50,25,'#293f46','#72857e',2);
      for(const d of [-1,1])oval(c,x+d*24,-34.5,1,1,'#c3ab7e');
      if(i===0)drawBell(c,x,-34.5,t);else if(i===1)drawCoil(c,x,-34.5,t);else drawBook(c,x,-34.5,t,pulse);
      oval(c,x,-61,14,3,'#4d493e','#9e8f71',.8);
      panel(c,x-8,-70,16,10,'#514c43','#d8bd86',2.1);
      line(c,[[x,-64],handle],'#182c32',6.4);
      line(c,[[x,-64],handle],metal(c,x-8,-83,15,12,['#ae955c','#f2d69b','#8a7756']),4);
      oval(c,x,-64,5,4.8,'#69736b','#cbb17b',1);
      oval(c,x,-64,1.8,1.8,'#222f33');
      oval(c,...handle,6.2,6.2,'#3a4341','#e4c88a',1.1);
      oval(c,handle[0],handle[1]-.45,4.7,4.8,colors[i]);
      oval(c,handle[0]-1.4,handle[1]-2.0,1.55,1.25,'#fff0c9');
    }
    for(const x of [-69,-3,79,150]){
      line(c,[[x,-50],[x,-19]],'#283a3d',1.5);
      oval(c,x,-22,1.1,1.1,'#c3ae82');
    }
  }
  function actorState(t,cues){
    // Z pauses for a look, wanders to each handle, then casually ambles away.
    const stops=stations.map(x=>x-65);
    let x=-270,walk=0,phase=0;
    const trips=[[0,1030,-270,stops[0],1.36],[1890,2320,stops[0],stops[1],.65],
      [3050,3520,stops[1],stops[2],.68],[4050,4770,stops[2],222,1.07]];
    for(const [start,end,from,to,cycles] of trips){
      const f=progress(t,start,end);x+=(to-from)*f;
      phase+=cycles*tau*f;
      if(t>start&&t<end)walk=Math.sin(Math.PI*f);
    }
    const zapAge=t-cues[1];
    const recoil=zapAge>=0&&zapAge<320?Math.sin(Math.PI*zapAge/320):0;
    const lookIn=progress(t,900,1120)-progress(t,1280,1480);
    const doubleTake=progress(t,1730,1850)-progress(t,1960,2120);
    const nod=progress(t,3830,3970)-progress(t,3990,4150);
    let aim=null,reach=0;
    for(let i=0;i<cues.length;i++){
      const end=cues[i],release=i===1?45:165;
      if(t>=end-440 && t<=end+release){
        reach=progress(t,end-440,end-252)*(1-progress(t,end,end+release));
        aim=knob(stations[i],pullAmount(t,end));break;
      }
    }
    return {x,y:-1-recoil*11,phase,walk,recoil,lean:.035*walk-.125*recoil+.025*reach,
      head:.14*lookIn-.145*doubleTake-.22*recoil+.12*nod,aim,reach};
  }
  function drawActor(c,t,cues){
    if(t<0||typeof window.drawFYiTZ!=='function')return;
    const z=actorState(t,cues),scale=.81,walking=z.walk>.01;
    const stride=walking?Math.sin(z.phase):0,rise=walking?-2*Math.abs(stride):0;
    oval(c,z.x+2,2,23-z.recoil*4,4.5,'rgba(4,15,20,.42)');
    c.save();c.translate(z.x,z.y);c.rotate(z.lean);c.scale(scale,scale);c.translate(-84,-150);
    const original=()=>window.drawFYiTZ(c,{x:84,y:150,height:150,walking,phase:z.phase});
    // Preserve the supplied cape, lettering and legs. Pose the head and the
    // working arm independently while the shoulder remains attached to the chest.
    c.save();c.beginPath();c.moveTo(-100,41.7+rise);c.lineTo(119.35,41.7+rise);
    c.lineTo(119.35,83+rise);c.lineTo(180,83+rise);c.lineTo(180,175);c.lineTo(-100,175);
    c.closePath();c.clip();original();c.restore();
    c.save();c.translate(87,42+rise);c.rotate(z.head);c.translate(-87,-42-rise);
    c.beginPath();c.rect(50,-12,80,53.6+rise);c.clip();original();c.restore();
    const shoulder=[118.5,47.2+rise],rest=[127+stride*2,73+rise-stride*3];
    const hand=[...rest];
    if(z.aim){
      const dx=z.aim[0]-z.x,dy=z.aim[1]-z.y;
      hand[0]=mix(rest[0],84+(dx*Math.cos(z.lean)+dy*Math.sin(z.lean))/scale,z.reach);
      hand[1]=mix(rest[1],150+(-dx*Math.sin(z.lean)+dy*Math.cos(z.lean))/scale,z.reach);
    }
    hand[0]-=z.recoil*7;hand[1]-=z.recoil*40;
    c.beginPath();c.moveTo(...shoulder);
    c.quadraticCurveTo(mix(159,(shoulder[0]+hand[0])*.5+3,z.reach),mix(57,hand[1]+15,z.reach),...hand);
    c.strokeStyle='#b5b9a080';c.lineWidth=7.3;c.stroke();
    c.strokeStyle='#0b1011';c.lineWidth=5.6;c.stroke();
    oval(c,...hand,3.8,3.25,'#13191a','#a4ae99',.9);
    c.restore();
    const dt=t-cues[1];
    if(dt>=0&&dt<330){
      const [hx,hy]=knob(stations[1],1);
      c.save();c.globalAlpha*=1-progress(dt,120,330);
      for(const [dx,dy] of [[-17,-10],[1,-18],[13,-9]]){
        const xx=hx+dx*.7,yy=hy+dy*.7;
        line(c,[[xx,yy],[xx+dx*.27,yy+dy*.16],[xx+dx*.20+2,yy+dy*.38],[xx+dx*.6,yy+dy*.65]],'#c9f1f2',1.9);
      }
      const sx=z.x+23,sy=z.y-118;
      line(c,[[sx+1,sy],[sx+5,sy-8],[sx+8,sy-5],[sx+12,sy-13]],'#c9f1f2',1.65);
      c.restore();
    }
  }
  function releaseLight(c,t,at){
    if(t<at||t>=at+820)return;
    const u=progress(t,at,at+570);
    c.save();c.globalAlpha*=1-progress(t,at+310,at+805);
    // The lamp sends its light up to the paper on the writing desk.
    c.beginPath();c.moveTo(116,-38);
    for(let i=1;i<=28;i++){
      const f=i*u/28;
      c.lineTo(116*(1-f)+Math.sin(f*Math.PI)*16,-38-122*f+Math.sin(f*tau)*8);
    }
    c.strokeStyle='#e5be784d';c.lineWidth=4;c.stroke();
    c.strokeStyle='#ffe2a7';c.lineWidth=1.35;c.stroke();
    const x=116*(1-u)+Math.sin(u*Math.PI)*16,y=-38-122*u+Math.sin(u*tau)*8;
    halo(c,x,y,12,'rgba(255,213,119,.65)');oval(c,x,y,2,2,'#fff1bd');c.restore();
  }
  function draw(c,x,y,scale,t,pulse=0){
    if(!(scale>0))return;
    const {leverClankMs,leverZapMs,leverRevealMs}=window.StoryBoxTiming;
    const cues=[leverClankMs,leverZapMs,leverRevealMs];
    c.save();c.translate(x,y);c.scale(scale,scale);c.lineCap='round';c.lineJoin='round';
    drawMachine(c,t,cues,pulse);releaseLight(c,t,leverRevealMs);drawActor(c,t,cues);c.restore();
  }
  window.StoryBoxLevers=Object.freeze({draw});
})();
