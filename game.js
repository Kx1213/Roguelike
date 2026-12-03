const el=id=>document.getElementById(id);
const clonePos=obj=>Object.fromEntries(Object.entries(obj).map(([k,v])=>[k,[...v]]));
let positions=clonePos(basePositions),acc=0,scene,run=null,mode='trial',current=newTrial(positions,false,'iron-ram'),logLines=[],ready=false;
let tiles=[];
const labelTime=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
// World-space framing. The HTML tiles and the painted actors share the same play area.
const stageView={width:1520,height:820};
const playArea={left:.025,top:.16,width:.95,height:.80};
const coords=u=>({x:stageView.width*(playArea.left+playArea.width*(u.x+.5)/boardCols),
 y:stageView.height*(playArea.top+playArea.height*(u.y+.89)/boardRows)});
function rangeLabel(spec){return spec.stats[9]===1?'Melee · 1 tile':'Ranged · '+spec.stats[9]+' tiles'}
const lookup=id=>allHeroes[id];
const characters=allHeroes;
const assetPath=path=>window.SECOND_MOVE_ART?.[path]||path;
const spritePath=(id,stars=1)=>animals[id]?assetPath('assets/animals/'+id+'-'+Math.min(3,stars||1)+'.webp'):assetPath('assets/'+(bossBook[id]?'bosses':['wicker-hatchling','drowned-deckhand'].includes(id)?'summons':'characters')+'/'+id+'.png');
const animalImages=new Map();
function unitImage(id,stars=1){
 if(!animals[id])return scene.textures.get(id).getSourceImage();
 const src=spritePath(id,stars);let img=animalImages.get(src);
 if(!img){img=new Image();animalImages.set(src,img);img.onload=()=>{if(ready)renderStage()};img.src=src}
 return img.complete&&img.naturalWidth?img:null;
}
function curUnits(){return [...current.units,...current.enemies]}
// Paint the cutouts as flexible paper puppets. Feet stay planted through the wind-up;
// the upper silhouette and weapon lead through contact and settle independently.
const clamp01=n=>Math.max(0,Math.min(1,n));
const smooth=n=>n*n*(3-2*n);
const leftFacingArt=new Set(['brindle','toll','umber','vesper','kei','halden']);
const paintFX=[];
let stageCanvas,stageTexture,stageImage,tailTime=0;
function mapPoint(u,t){
 let x=u.x,y=u.y,stride=0;
 if(u.walk&&t<u.walk.end){
  const f=clamp01((t-u.walk.start)/(u.walk.end-u.walk.start)),e=smooth(f);
  x=u.walk.from.x+(x-u.walk.from.x)*e;y=u.walk.from.y+(y-u.walk.from.y)*e;stride=Math.sin(f*Math.PI*2);
 }
 const p=coords({x,y});return {...p,stride};
}
function poseOf(u,t){
 const act=u.pose,profile=techniques[u.id],p=mapPoint(u,t),d=act?coords(act.target):p;
 const dx=d.x-p.x,dy=d.y-p.y,dist=Math.hypot(dx,dy)||1,melee=u.range===1;
 let strike=0,lift=0,bend=0,tilt=0;
 if(act&&t>=act.start&&t<act.end){
  const casting=act.type==='cast';
  const wind=clamp01((t-act.start)/(act.contact-act.start)),rest=clamp01((t-act.contact)/(act.end-act.contact));
  const recoil=wind<.65?-Math.sin(wind/.65*Math.PI/2):-.85+1.85*smooth((wind-.65)/.35);
  const swing=t<act.contact?recoil:Math.pow(1-rest,2);
  const ranged=!melee||casting;
  strike=ranged?-swing*.8*profile[3]:swing*Math.min(profile[3],dist*.68);
  if(casting)strike=swing*12;
  bend=swing*profile[5]*(casting?.8:1);
  lift=(casting?22:profile[4])*(t<act.contact?Math.sin(wind*Math.PI*.62):Math.cos(rest*Math.PI*.5));
  tilt=(ranged?-1:1)*swing*(casting?.10:.13);
 }
 const recoil=u.recoilAt==null?0:1-clamp01((t-u.recoilAt)/.20);
 const hit=u.hitAt==null||u.hitAt>t?0:1-clamp01((t-u.hitAt)/.17);
 const dir=u.facing||1;
 return {x:p.x+dx/dist*strike-dir*(recoil*12+hit*6),y:p.y+dy/dist*strike,
  floorX:p.x,floorY:p.y,lift:lift+Math.abs(p.stride)*10,tilt:dir*(tilt+p.stride*.055-hit*.075),
  bend:bend-recoil*12,stride:p.stride,dir,hit,artFacing:leftFacingArt.has(u.id)?-1:1};
}
function cutout(ctx,im,cx,cy,size,pose,alpha=1){
 const {dir,bend,tilt,lift,stride}=pose;
 ctx.save();ctx.globalAlpha=alpha;ctx.translate(cx,cy-lift);ctx.rotate(tilt);const artFacing=pose.artFacing||1;ctx.scale(dir*artFacing,1);
 const bands=20;
 for(let i=0;i<bands;i++){
  const y=i/bands,upper=Math.pow(1-y,1.28);
  const shift=artFacing*(bend*upper+stride*4*Math.sin(y*Math.PI));
  const top=Math.floor(im.height*i/bands),bottom=Math.floor(im.height*(i+1)/bands);
  const off=-size*.94+size*y,dh=size/bands+.38;
  if(Math.abs(stride)>.02&&y>.72){
   const kick=stride*7*(y-.72)/.28;
   for(let half=0;half<2;half++)ctx.drawImage(im,half*im.width/2,top,im.width/2,bottom-top,
    -size/2+half*size/2+shift+(half?kick:-kick),off+(half?-.2:.2)*kick,size/2+.3,dh);
  }else ctx.drawImage(im,0,top,im.width,bottom-top,-size/2+shift,off,size,dh);
 }
 ctx.restore();
}
function strokePath(g,pts,ink,width=3){
 g.strokeStyle=ink;g.lineWidth=width;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
}
function ring(g,x,y,r,ink,w=3,aspect=1){
 g.strokeStyle=ink;g.lineWidth=w;g.beginPath();g.ellipse(x,y,Math.max(.1,r),Math.max(.1,r*aspect),0,0,Math.PI*2);g.stroke();
}
function starburst(g,x,y,ink,r){
 g.fillStyle=ink;g.beginPath();for(let i=0;i<12;i++){const a=i*Math.PI/6,l=i%2?r*.22:r;const px=x+Math.cos(a)*l,py=y+Math.sin(a)*l;i?g.lineTo(px,py):g.moveTo(px,py)}g.closePath();g.fill();
}
function slash(g,x,y,r,ink,turn=0){
 g.save();g.translate(x,y);g.rotate(turn);g.fillStyle=ink;g.beginPath();g.moveTo(-r,-r*.40);
 g.quadraticCurveTo(r*.22,-r*.84,r,r*.33);g.quadraticCurveTo(r*.13,-r*.40,-r,-r*.40);g.fill();g.restore();
}
function effectPaint(g,fx,t){
 const p=clamp01((t-fx.start)/fx.life);if(t<fx.start||p>=1)return;
 const {a,b,id,kind}=fx,[weapon,ink]=techniques[id],travel=clamp01(p/.69);
 g.save();g.globalAlpha=Math.min(1,(1-p)*5);g.lineCap='round';g.lineJoin='round';
 const dx=b.x-a.x,dy=b.y-a.y,ang=Math.atan2(dy,dx),dir=dx>=0?1:-1;
 const x=a.x+dx*travel,y=a.y+dy*travel,fade=1-p;
 if(kind==='animal-skill'||kind==='animal-basic'){paintAnimalImpact(g,fx,p)}else if(kind==='hatch'||kind==='shade'){
  const art=scene.textures.get(kind==='hatch'?'wicker-hatchling':'drowned-deckhand').getSourceImage();
  const jump=Math.sin(p*Math.PI)*33+Math.abs(Math.sin(p*Math.PI*5))*7;
  g.translate(x,y+30-jump);g.rotate(dir*.12*Math.sin(p*22));g.scale(dir,1);g.drawImage(art,-27,-35,54,54);
 }else if(['heal','shield','tempo','echo','hive','guard'].includes(kind)){
  const tint=kind==='tempo'?'#efc878':kind==='heal'?'#94e5bb':kind==='hive'?'#e1bb73':'#9ee5de';
  ring(g,b.x,b.y+34,12+46*p,tint,3*(1-p)+1,.42);
  if(kind==='hive')for(const side of [-1,1])strokePath(g,[[b.x+side*8,b.y-14],[b.x+side*(16+10*p),b.y-39],[b.x+side*25,b.y-53]],tint,2);
  if(kind==='guard'){g.strokeStyle=tint;g.lineWidth=3;g.beginPath();g.arc(b.x,b.y,29+10*p,-1.18,1.18);g.stroke()}
 }else if(kind==='melee'){
  g.translate(b.x,b.y);g.scale(dir,1);
  const r=25+22*p;const ix=-24+12*p;
  switch(weapon){
   case 'bash':case 'gate':case 'vault':case 'ram':case 'piston':
    for(let k=0;k<(weapon==='gate'?3:2);k++)strokePath(g,[[ix-r*.7-k*8,-r*.68],[ix-k*8,0],[ix-r*.63-k*8,r*.7]],ink,3+2*fade);
    if(weapon==='vault')ring(g,ix-17,1,11,ink,2);break;
   case 'bell':for(let k=0;k<3;k++)ring(g,ix,0,r*(.48+k*.28),ink,2,.73);break;
   case 'ribbon':for(let k=0;k<2;k++){g.strokeStyle=ink;g.lineWidth=4-k;g.beginPath();g.moveTo(-85,-7+k*5);g.bezierCurveTo(-60,-80+36*p,1,45,12,-22);g.stroke()}break;
   case 'coil':for(let k=0;k<3;k++)slash(g,ix+k*4,k*7,r,ink,(k-1)*.48);break;
   case 'door':strokePath(g,[[-57,13],[-34,-25],[-8,-31],[ix+10,3]],ink,3);slash(g,ix,0,r,ink,-.63);break;
   case 'sand':for(let k=0;k<5;k++)ring(g,ix-16+k*6,k%2*9,2+p*2,ink,2);slash(g,ix,0,r,ink,.8);break;
   case 'rift':strokePath(g,[[-65,14],[-37,5],[-29,12],[-13,-6],[3,-3],[16,-24]],ink,5);break;
   case 'tide':for(let k=0;k<2;k++)slash(g,ix,k*9,r,ink,-.45);break;
   case 'foil':case 'oar':strokePath(g,[[-85,weapon==='foil'?9:-22],[6,-2]],ink,weapon==='foil'?3:7);break;
   case 'hook':slash(g,ix,-5,r,ink,1.0);slash(g,ix+7,4,r*.67,ink,-.3);break;
   default:slash(g,ix,0,r,ink,-.85);
  }
  if(p<.55)starburst(g,ix+4,0,'#fff1cf',14*fade);
 }else{
  if(p<.32&&['rifle','round','fletching','chalk','harpoon'].includes(weapon))starburst(g,a.x,a.y,'#fff2b7',29*(1-p*2.4));
  if(['rifle','round','fletching','chalk','harpoon','glass'].includes(weapon)){
   g.save();g.translate(x,y);g.rotate(ang);
   strokePath(g,[[-(weapon==='chalk'?68:weapon==='harpoon'?42:30),0],[2,0]],ink,weapon==='rifle'?3:4);
   if(weapon==='fletching'||weapon==='harpoon'||weapon==='glass')strokePath(g,[[-8,-5],[3,0],[-8,5]],ink,2);
   if(weapon==='round')ring(g,-18,0,6,ink,2);g.restore();
  }else if(weapon==='thread'){
   g.strokeStyle=ink;g.lineWidth=2.5;g.beginPath();g.moveTo(a.x,a.y);g.quadraticCurveTo((a.x+x)/2,a.y-32*Math.sin(p*Math.PI),x,y);g.stroke();ring(g,x,y,5,ink,2);
  }else if(weapon==='ink'){
   for(let k=0;k<4;k++){g.fillStyle=ink;g.beginPath();g.arc(x-dir*k*6,y-Math.sin(p*Math.PI)*20+k*2,Math.max(2,8-k*2),0,Math.PI*2);g.fill()}
  }else if(weapon==='dial'){ring(g,x,y,13,ink,2.5);strokePath(g,[[x-6,y+3],[x,y],[x+6*Math.cos(p*12),y+7*Math.sin(p*12)]],ink,2);
  }else if(weapon==='slip'){g.translate(x,y);g.rotate(p*7);g.fillStyle=ink;g.fillRect(-10,-6,20,12);strokePath(g,[[-6,1],[4,1]],'#573e42',2);g.restore();return;
  }else{for(let k=0;k<3;k++){g.globalAlpha=.85-k*.18;starburst(g,x-dir*k*7,y+Math.sin(p*10+k)*6,ink,11-k*2)}}
  if(p>.65)starburst(g,b.x,b.y,'#ffebcc',18*(1-p)/.35);
 }
 g.restore();
}
function fitBattleView(){
 if(!stageTexture)return;
 const board=el('board'),width=board.clientWidth,height=board.clientHeight;
 if(!width||!height)return;
 // CSS adjusts the framing with the layout. The same projection still drives
 // art, hit targets and drops after a rotation or browser toolbar resize.
 const boardStyle=getComputedStyle(board);
 const cameraWidth=Math.max(Number(boardStyle.getPropertyValue('--camera-min-width'))||1080,Math.min(1540,width+190));
 const cameraHeight=Number(boardStyle.getPropertyValue('--camera-min-height'))||1030;
 const zoom=Math.min(width/cameraWidth,height/cameraHeight);
 const w=Math.round(width/zoom),h=Math.round(height/zoom);
 if(w===stageView.width&&h===stageView.height)return;
 stageView.width=w;stageView.height=h;
 scene.scale.resize(w,h);stageTexture.setSize(w,h);stageImage.setSizeToFrame();
 paintFX.length=0;renderStage();
}
function createScene(){
 scene=this;this.cameras.main.setBackgroundColor('rgba(0,0,0,0)');
 const ids=[...ROSTER.map(u=>u.id),...Object.keys(bossBook),'wicker-hatchling','drowned-deckhand'];
 Promise.all(ids.map(id=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>{scene.textures.addImage(id,img);resolve()};img.onerror=()=>reject(Error(id));img.src=spritePath(id)}))).then(()=>{
  stageTexture=scene.textures.createCanvas('puppet-stage',stageView.width,stageView.height);stageCanvas=stageTexture.getContext();
  stageImage=scene.add.image(0,0,'puppet-stage').setOrigin(0);ready=true;
  new ResizeObserver(fitBattleView).observe(el('board'));fitBattleView();renderStage();if(!el('trial').hidden)syncBattle();
 }).catch(e=>{el('outcome').hidden=false;el('outcome-title').textContent='Artwork unavailable';el('result').textContent=e.message});
}
function updateScene(_,ms){
 if(!ready||el('trial').hidden||(el('overlay').open&&!el('shop-window').open)||(!current.on&&!current.done)||(current.done&&tailTime>=1.25))return;
 if(current.on&&!current.done){
  let frame=Math.min(ms,120);
  // Split a frame that spans the 20-second boundary in wall-clock time.
  const normal=Math.min(frame,Math.max(0,(balance.overtime-current.t)*1000-acc));
  acc+=normal+(frame-normal)*2;
  while(acc>=100&&!current.done){acc-=100;advanceTrial(current);showEvents(current.events);reactTo(current.events);
   if(current.done){current.on=false;tailTime=0;el('phase').textContent=current.done;el('result').textContent=current.done;finishBattle();syncBattle()}
  }
  el('speed').hidden=combatSpeed(current.t)===1;healthHUD();el('time').textContent=labelTime(current.t);el('brood').textContent=current.hatch;el('cover').textContent=current.shots;
 }else if(current.done)tailTime=Math.min(1.25,tailTime+ms/1000*combatSpeed(current.t));
 renderStage();
}
function renderStage(){
 if(!ready)return;
 const g=stageCanvas,t=current.t+(current.done?tailTime:current.on?acc/1000:0);g.clearRect(0,0,stageView.width,stageView.height);
 const all=curUnits().map(u=>({u,p:poseOf(u,t)})).sort((a,b)=>a.p.floorY-b.p.floorY);
 syncHeroTargets(all);
 if(!current.on&&!current.done){
  const bell=current.units.find(u=>u.id==='toll'),front=bell&&current.units.find(u=>directlyAhead(bell,u));
  if(front){const a=coords(bell),b=coords(front);strokePath(g,[[a.x,a.y+10],[b.x,b.y+10]],'#eacb88',2)}
 }
 for(const {u,p} of all){
  if(u.hp<=0)continue;const foe=u.enemy;
  g.fillStyle='#0b151f83';g.beginPath();g.ellipse(p.floorX,p.floorY-1,foe?48:37,8,0,0,Math.PI*2);g.fill();
  ring(g,p.floorX,p.floorY-1,foe?45:34,foe?'#d388695f':'#92c4ac66',2,.19);
 }
 for(const {u,p} of all){
  const foe=u.enemy,dead=u.hp<=0;
  if(dead&&u.fellAt==null)u.fellAt=t;
  const fall=dead?clamp01((t-u.fellAt)/.5):0;
  if(fall>=1)continue;
  const art=unitImage(u.id,u.stars),size=149;if(!art)continue;
  if(animals[u.id])paintAnimal(g,art,u,p,t,fall,size);else cutout(g,art,p.x,p.y+12*fall,size,{...p,tilt:p.tilt+.75*fall*p.dir},1-fall);
  if(dead)continue;
  const x=p.floorX-30,y=p.floorY+4;
  g.fillStyle='#13262b';g.fillRect(x-1,y-1,62,foe?6:9);g.fillStyle=foe?'#ee997b':'#9de3b4';g.fillRect(x,y,60*u.hp/u.maxHP,4);
  if(!foe){g.fillStyle='#8dc8ee';g.fillRect(x,y+5,60*Math.min(1,u.mana/u.cap),2);
   if(Object.values(u.shields).some(sh=>sh.value>0))ring(g,p.x,p.y-50,41,'#bde4d4ad',2,1.12);
  }
 }
 for(let i=paintFX.length-1;i>=0;i--)if(t>=paintFX[i].start+paintFX[i].life)paintFX.splice(i,1);
 for(const fx of paintFX)effectPaint(g,fx,t);stageTexture.refresh();
}
function showEvents(events){
 for(const ev of events){
  if(ev.text)appendLog(ev.text,ev.t);
  const u=unitByKey(current,ev.actor),v=unitByKey(current,ev.target);if(!u||!v)continue;
  const pos=poseOf(u,ev.t),dest=poseOf(v,ev.t),dir=u.facing||1;
  const a={x:pos.x+dir*28,y:pos.y-pos.lift-77},b={x:dest.x,y:dest.y-70-dest.lift};
  let kind=ev.kind==='portal'?'echo':ev.kind,life=.37;
  if(animals[u.id]&&['basic','enemy','cast'].includes(kind)){
   paintFX.push({id:u.id,stars:u.stars||1,kind:kind==='cast'?'animal-skill':'animal-basic',a,b,start:ev.t,life:kind==='cast'?.62:.30});
   continue;
  }
  if(kind==='cast'){
   if(['mara','edda'].includes(u.id))continue;
   if(['brindle','cog','toll','lockbox','wisp'].includes(u.id)){kind='guard';Object.assign(b,{x:pos.x,y:pos.y-65})}
   else kind=u.range===1?'melee':'ranged';life=.50;
  }else if(['enemy','basic','cover','shadehit'].includes(kind)){kind=kind==='cover'?'ranged':u.range===1?'melee':'ranged';if(kind==='ranged')life=.32}
  else if(['hatch','shade'].includes(kind))life=.50;
  else if(['tempo','hive','shield','heal','echo'].includes(kind)){life=.68;if(kind==='hive')Object.assign(b,{x:pos.x,y:pos.y-74})}
  else continue;
  paintFX.push({id:u.id,kind,a,b,start:ev.t,life});
 }
}
function cleanFx(){paintFX.length=0;tailTime=0}

function appendLog(message,t){
 logLines.unshift({message,t});logLines=logLines.slice(0,55);
 const li=document.createElement('li'),time=document.createElement('time');time.textContent=labelTime(t);li.append(time,document.createTextNode(message));el('feed').prepend(li);while(el('feed').children.length>55)el('feed').lastChild.remove();
}

function refillUI(){
 acc=0;el('speed').hidden=true;cleanFx();el('time').textContent='00:00';el('phase').textContent='Formation';el('result').textContent='';el('brood').textContent='0';el('cover').textContent='0';el('feed').innerHTML='<li>Position your crew and start the fight.</li>';logLines=[];
 el('fight').disabled=!ready;el('boss').disabled=mode==='run';el('star').disabled=mode==='run';
 drawControls();renderStage();if(typeof syncBattle==='function')syncBattle();
}
function resetTrial(){current=newTrial(positions,el('star').checked,el('boss').value);refillUI()}
function placePiece(key,x,y){
 if(current.on||current.done||!canDeployAt(x,y))return;
 const occupant=current.units.find(u=>u.x===x&&u.y===y);
 if(mode==='run'&&run.bench.includes(key)){deployOnTile(key,x,y,occupant);return}
 const piece=current.units.find(u=>u.key===key);
 if(!piece||occupant===piece)return;
 if(occupant){
  positions[occupant.key]=[piece.x,piece.y];
  occupant.x=piece.x;occupant.y=piece.y;
 }
 piece.x=x;piece.y=y;positions[key]=[x,y];
 saveFormation();drawControls();renderStage();syncBattle();
}
function drawControls(){
 const locked=current.on||Boolean(current.done);
 el('party').replaceChildren();for(const u of current.units){
  const spec=lookup(u.id),btn=document.createElement('button');btn.className='member';
  btn.innerHTML='<img alt="" src="'+spritePath(u.id,u.stars)+'"><strong>'+u.name+(mode==='run'||u.rank?' '+'★'.repeat(u.stars):'')+'</strong><small>'+(spec.stats[9]===1?'Melee':'Ranged')+'</small>';if(!locked)btn.dataset.pieceKey=u.key;btn.title=spec.faction+' · '+spec.role+' · '+rangeLabel(spec);btn.onclick=()=>inspectHero(u.id,{unit:u});el('party').append(btn);
 }
 const roleCounts={};for(const u of current.units){let role=characters[u.id].role;roleCounts[role]=(roleCounts[role]||0)+1}
 el('bonuses').replaceChildren();for(const [r,n] of Object.entries(roleCounts)){if(n<2)continue;let tag=document.createElement('span');tag.textContent=r+' ×'+n;tag.title=r==='Marksman'?'Attack speed +10% for allies, +40% for Marksmen':r==='Bastion'?'HP, armor and resistance +5% for allies, +15% for Bastions. Grants an opening shield.':'A shared role bonus is active.';el('bonuses').append(tag)}
}
const grid=el('grid');
grid.style.gridTemplateColumns='repeat('+boardCols+',1fr)';
grid.style.setProperty('--row-height',100/boardRows+'%');
grid.style.gridTemplateRows='repeat('+boardRows+',1fr)';
grid.style.left=playArea.left*100+'%';grid.style.top=playArea.top*100+'%';
grid.style.width=playArea.width*100+'%';grid.style.height=playArea.height*100+'%';
for(let i=0;i<boardCols*boardRows;i++){
 const tile=document.createElement('div');tile.className='tile';
 if(canDeployAt(i%boardCols,Math.floor(i/boardCols)))tile.dataset.deployable='true';
 grid.append(tile);tiles.push(tile);
}
function fight(){if((tutorialActive&&!practiceFrontReady())||!ready||current.on||current.done||!current.units.length)return;clearPieceDrag();if(mode==='run'&&!tutorialActive)commandFormation(current,run);bindFormation(current,mode==='run'&&run.gear.includes('metronome'));if(mode==='run'&&run.gear.includes('bulwark'))for(const u of current.units.filter(v=>v.y===frontRow))addShield(current,u,'canvas',u.maxHP*.14,8);current.on=true;el('phase').textContent='Battle';el('fight').disabled=true;el('star').disabled=true;el('boss').disabled=true;el('feed').replaceChildren();appendLog(current.title+' · '+current.enemies.length+' enemies',0);drawControls();syncBattle()}
el('fight').onclick=fight;
el('reset').onclick=()=>mode==='run'?beginRunBattle():resetTrial();el('boss').onchange=resetTrial;el('star').onchange=resetTrial;
function showView(name){
 clearPieceDrag();
 document.body.dataset.world=(name==='trial'&&mode==='trial'?'original':run?.world)||'original';
 if(name==='guide')guide();
 document.body.dataset.view=name;el('chapter').textContent=name==='guide'?'Crew archive':name==='expedition'||mode==='run'?'Expedition · '+worldPack(run?.world).acts[run?.act||0].label:'Battle trial · Act I';if(name!=='trial')el('encounter-name').textContent=name==='guide'?(run?.world==='animal'?'Animal Field Guide':'Greyharbor Field Guide'):worldPack(run?.world).acts[run?.act||0].name;
 const behindMap=name==='expedition'&&run&&!tutorialActive;el('trial').hidden=name!=='trial'&&!behindMap;el('trial').inert=name!=='trial';el('guide').hidden=name!=='guide';if(el('expedition'))el('expedition').hidden=name!=='expedition';
 for(const id of ['trial','codex','map']){let b=el(id+'tab');if(b)b.setAttribute('aria-selected',String((name==='trial'&&id==='trial')||(name==='guide'&&id==='codex')||(name==='expedition'&&id==='map')))}
}
el('trialtab').onclick=()=>{if(mode==='run'&&(!current.on||current.done)){mode='trial';positions=clonePos(basePositions);el('boss').value='iron-ram';resetTrial()}showView('trial')};
el('codextab').onclick=()=>showView('guide');
const catalog=el('catalog'),filter=el('filter');

function reveal(u){
 const s=u.stats,plate=el('folio-detail');plate.className='plate';
 plate.innerHTML='<button class="portrait-button" aria-label="'+u.name+'"><img alt="" src="'+spritePath(u.id)+'"></button><small>'+u.faction+' · '+u.role+'</small><h2>'+u.name+'</h2><p class="stats">'+u.cost+' gold · '+s[0]+' HP · '+s[2]+' ATK · '+s[4]+' MAG</p><p>'+u.concept+'</p><h3>'+u.active+'</h3><small>Active · Full mana</small><p>'+u.skill+'</p><h3>'+u.passive+'</h3><small>Passive</small><p>'+u.effect+'</p>';
 plate.querySelector('.portrait-button').onclick=()=>inspectHero(u.id);
 selectedGuideId=u.id;for(const card of catalog.querySelectorAll('button[data-unit]'))card.setAttribute('aria-pressed',String(card.dataset.unit===u.id));
  const range=document.createElement('p');range.className='stats';range.textContent=rangeLabel(u);plate.querySelector('h2').after(range);
  const preview=document.createElement('canvas');preview.id='attack-preview';preview.width=330;preview.height=155;preview.hidden=true;preview.setAttribute('aria-label',u.name+' attack demonstration');
  const demo=document.createElement('button');demo.className='preview-strike';demo.textContent='Watch attack';demo.onclick=()=>{preview.hidden=false;displayAttack(u.id)};
  plate.append(demo,preview);plate.scrollTop=0;
}
const originalGuideRoles=['Marksman','Duelist','Reaver','Arcanist','Bastion'];
const originalGuideFactions=['Mask Troupe','Borrowed Hour','Gatepainters','Lantern Ferrymen','Greyharbor Bookmakers'];
let selectedGuideId='';
function guide(){
 const pack=worldPack(run?.world),animal=run?.world==='animal',guideRoles=animal?pack.roles:originalGuideRoles,guideFactions=animal?pack.factions:originalGuideFactions;
 if(filter.dataset.world!==pack.name){
  while(filter.options.length>1)filter.remove(1);
  for(const f of guideFactions)filter.add(new Option(f,f));filter.dataset.world=pack.name;
 }
 const table=document.createElement('table');table.className='roster-matrix';table.setAttribute('aria-label','Characters by faction and role');
 const headings=document.createElement('thead'),heading=document.createElement('tr');
 for(const label of ['Faction / Role',...guideRoles]){
  const th=document.createElement('th');th.scope='col';th.textContent=label;heading.append(th);
 }
 headings.append(heading);table.append(headings);const body=document.createElement('tbody');table.append(body);
 const shown=[];
 for(const faction of guideFactions.filter(f=>!filter.selectedIndex||filter.value===f)){
  const row=document.createElement('tr');const head=document.createElement('th');head.scope='row';
  const glyph=new Image();glyph.src=traitIcon(faction);glyph.alt='';
  const label=document.createElement('span');label.textContent=faction;head.append(glyph,label);row.append(head);
  for(const role of guideRoles){
   const u=pack.roster.find(piece=>piece.faction===faction&&piece.role===role);const cell=document.createElement('td');row.append(cell);
   const card=document.createElement('button');card.type='button';card.className='card';card.dataset.unit=u.id;
   card.setAttribute('aria-label',[u.name,u.faction,u.role,u.cost+' gold'].join(' · '));
   const img=new Image();img.alt='';img.src=spritePath(u.id);
   const name=document.createElement('strong');name.textContent=u.name;const price=document.createElement('small');price.textContent=u.cost+' gold';
   card.append(img,name,price);card.onclick=()=>{reveal(u);inspectHero(u.id)};cell.append(card);shown.push(u);
  }
  body.append(row);
 }
 catalog.replaceChildren(table);const selected=shown.find(u=>u.id===selectedGuideId)||shown[0];
 if(selected)reveal(selected);
}
filter.onchange=guide;guide();resetTrial();
window.addEventListener('DOMContentLoaded', () => {
  new Phaser.Game({type:Phaser.CANVAS,width:stageView.width,height:stageView.height,parent:'vfx',transparent:true,banner:false,audio:{noAudio:true},scene:{create:createScene,update:updateScene}});
}, {once:true});
