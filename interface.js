// Input, encounter presentation and harbor chart. The battle state remains authoritative.
let soundOn = false, audioBus, previousView = 'trial', lastCue = -10;
const panes = ['menu','record','setup','inspect'];
const slug = value => value.toLowerCase().replaceAll(' ','-');
function openPanel(kind) {
  if(el('entry').open || (tutorialActive && kind!=='inspect' && kind!=='record'))return;
  if(kind==='setup')el('trial-options').hidden=mode!=='trial'||document.body.dataset.view!=='trial';
  panes.forEach(name => el(name+'-pane').hidden = name !== kind);
  if (!el('overlay').open) el('overlay').showModal();
}
function closePanel(){ if(el('overlay').open) el('overlay').close(); }
function tone(frequency, endFrequency, duration = .1) {
  if (!soundOn) return;
  try {
    audioBus ||= new (window.AudioContext || window.webkitAudioContext)();
    const t = audioBus.currentTime, wave = audioBus.createOscillator(), volume = audioBus.createGain();
    wave.type = 'sine';wave.frequency.setValueAtTime(frequency,t);wave.frequency.exponentialRampToValueAtTime(endFrequency,t+duration);
    volume.gain.setValueAtTime(.0001,t);volume.gain.exponentialRampToValueAtTime(.08,t+.012);volume.gain.exponentialRampToValueAtTime(.0001,t+duration);
    wave.connect(volume);volume.connect(audioBus.destination);wave.start(t);wave.stop(t+duration);
  } catch {}
}
function setCue(message) {
  const cue = el('cue');cue.textContent = message;cue.classList.remove('flare');void cue.offsetWidth;cue.classList.add('flare');
}
function traitInfo(name, description) {
  const pane=el('inspect-pane');pane.replaceChildren();const title=document.createElement('h2');title.textContent=name;
  const body=document.createElement('p');body.textContent=description;pane.append(title,body);openPanel('inspect');
}
function drawTraits(){
 const box=el('bonuses');box.replaceChildren();
 const counts=current.fieldCounts||roleCounts(current.units);
 for(const [role,n] of Object.entries(counts).sort((a,b)=>b[1]-a[1])){
  const b=domButton(box,'',()=>traitInfo(role,n+' fielded. '+(roleText[roleFamily(role)]||animalFactionRules[role]||factionEffects[role])+' Bonus tiers at 2, 4 and 6 different pieces.'),'trait');
  b.dataset.active=String(n>=2);b.title=role+' · '+n+' fielded';
  const img=new Image();img.alt='';img.src=traitIcon(role);b.append(img,document.createTextNode(role+' '+n+'/'+(n>=5?6:n>=3?4:2)));
 }
 const bell=current.units.find(u=>u.id==='toll'),link=bell&&current.units.find(u=>directlyAhead(bell,u));
 if(link&&!current.on&&!current.done)domButton(box,'Second Ring · '+link.name,()=>traitInfo('Second Ring','Toll echoes '+link.name+'’s first cast when they start in this formation.'),'combo-link');
}
function slotLabel(row,i){return (row==='field'?'Deployment slot ':'Holding spot ')+(i+1)}
function forFormation(){
 return mode==='run'&&document.body.dataset.view==='trial'&&!current.on&&!current.done;
}
function dropInSlot(key,row,index){
 const prep=forFormation();
 if(!prep&&!(document.body.dataset.view==='expedition'&&run?.phase==='recruit'))return;
 if(prep)saveFormation();
 if(!moveSlot(run,key,row,index))return;
 persist();if(prep)beginRunBattle();else drawMap();
}
function deployOnTile(key,x,y,occupant){
 const index=occupant?run.field.indexOf(occupant.key):run.field.slice(0,slotLimit(run)).indexOf(null);
 if(index<0){el('hint').textContent='Deployment is full. Drag onto a fielded piece to swap.';return}
 saveFormation();
 if(!moveSlot(run,key,'field',index))return;
 run.formation[key]=[x,y];persist();beginRunBattle();
}
function slotRow(container,row,compact=false){
 const slots=row==='field'?run.field.slice(0,slotLimit(run)):run.bench;
 const strip=document.createElement('div');strip.className='piece-slots '+(compact?'compact-slots':'');container.append(strip);
 slots.forEach((key,i)=>{
  const label=slotLabel(row,i),b=domButton(strip,'',()=>{if(key)inspectHero(run.pieces[key].hero,{key,unit:forFormation()?current.units.find(u=>u.key===key):null})},'piece-slot'+(key?' occupied':''));
  b.dataset.row=row;b.dataset.slot=String(i);b.title=key?label+' · '+pieceLabel(run,key):label;
  b.setAttribute('aria-label',b.title);
  if(key){
   const p=run.pieces[key],img=new Image();img.src=spritePath(p.hero,p.stars);img.alt='';img.draggable=false;b.append(img);
   nodeText(b,'strong',characters[p.hero].name);nodeText(b,'span',starsLabel(p.stars),'piece-stars');b.dataset.pieceKey=key;
   const equipped=p.equipment.filter(Boolean);
   if(equipped.length){
    const icons=nodeText(b,'span',equipped.map(id=>equipmentBook[id].mark).join(''),'piece-equipment');
    icons.setAttribute('aria-hidden','true');
    b.title+=' · '+equipped.map(id=>worldItem(equipmentBook,id,run.world).name).join(' · ');b.setAttribute('aria-label',b.title);
   }
  }else{nodeText(b,'i','+');nodeText(b,'small',String(i+1))}

 });
}
function shopFormation(box){
 const panel=document.createElement('section');panel.className='roster-slots';box.append(panel);
 for(const [row,name] of [['field','Deployment'],['bench','Holding spots']]){
  const used=run[row].filter(Boolean).length,total=row==='field'?slotLimit(run):run.bench.length;
  nodeText(panel,'h3',name+' · '+used+'/'+total);slotRow(panel,row);
 }
 const bar=document.createElement('div');bar.className='slot-actions';panel.append(bar);
 nodeText(bar,'span','Drag pieces between deployment and holding. Tap to inspect.');
}
function benchUI(){
 const box=el('reserves');box.replaceChildren();const prep=forFormation();
 const btn=el('recruit-shortcut');btn.hidden=!prep;if(prep)btn.textContent='Recruit · '+goldCaption();
 box.hidden=!prep;if(!prep)return;
 el('crew-title').textContent='Deployment · '+fieldKeys(run).length+'/'+slotLimit(run);
 const field=el('party');field.replaceChildren();slotRow(field,'field');
 nodeText(box,'small','Holding spots');slotRow(box,'bench',true);
}
function saveFormation(){if(mode==='run'&&!current.on&&!current.done){run.formation={...run.formation,...clonePos(positions)};persist()}}
el('recruit-shortcut').onclick=()=>{if(mode!=='run'||current.on||current.done)return;saveFormation();openRecruit('formation')};
let demoFrame=0;
function displayAttack(id){
 cancelAnimationFrame(demoFrame);const canvas=el('attack-preview');if(!canvas||!scene?.textures.exists(id))return;
 const g=canvas.getContext('2d'),spec=characters[id],profile=techniques[id],melee=spec.stats[9]===1,begin=performance.now();
 const fighter={id,range:spec.stats[9],x:0,y:0,facing:1},art=unitImage(id,1);
 const render=now=>{
  if(!canvas.isConnected||el('guide').hidden)return;
  const t=(now-begin)/1000,beat=t%1.75,u=t-beat;
  fighter.pose={start:u+.22,contact:u+.22+profile[2],end:u+.22+profile[2]+profile[6],target:{x:melee?1:3,y:0},type:'basic'};
  const pose=poseOf(fighter,t),origin=coords(fighter),x=70+(pose.x-origin.x)*.65,base=134,tx=melee?170:265;
  g.clearRect(0,0,330,155);strokePath(g,[[12,base+2],[314,base+2]],'#acc0a35f',1);
  g.fillStyle='#caa76b';g.fillRect(tx-2,84,4,50);ring(g,tx,76,15,'#dbc49b',3);ring(g,tx,76,8,'#a08c6e',2);
  if(animals[id])paintAnimal(g,unitImage(id),fighter,{...pose,x,y:base},t,0,106);else if(art)cutout(g,art,x,base,106,{...pose,lift:pose.lift*.7});
  const elapsed=t-fighter.pose.contact;
  if(elapsed>=0&&elapsed<.4)effectPaint(g,{id,kind:melee?'melee':'ranged',a:{x:x+18,y:base-58},b:{x:tx,y:76},start:fighter.pose.contact,life:.4},t);
  if(t<4.9)demoFrame=requestAnimationFrame(render);
 };demoFrame=requestAnimationFrame(render);
}

function syncBattle(){
  const foe=current.enemies[0], ended=Boolean(current.done), fighting=current.on&&!ended;
  document.body.dataset.act=String(mode==='run'?run.act:0);
  document.body.dataset.battle=ended?'ended':fighting?'combat':'formation';
  el('foe-img').src=spritePath(foe.id);healthHUD();
  el('chapter').textContent=mode==='run'?'Expedition · '+worldPack(run.world).acts[run.act].label:'Battle trial · Act I';
  el('encounter-name').textContent=mode==='run'?current.title:'Greyharbor Quay';
  el('outcome').hidden=!ended;el('settings').hidden=mode==='run';el('fight').hidden=ended&&mode==='run';
  el('runback').hidden=mode!=='run'||!ended;
  el('fight').textContent=ended?'Fight again':fighting?'Fighting…':'Engage';el('fight').disabled=fighting||!ready||!current.units.length;
  el('hint').textContent=ended?'Encounter complete.':fighting?'Formation locked.':'Drag to position. Tap a hero to inspect.';
  if(!ended&&!fighting) {el('cue').classList.remove('flare');el('cue').textContent='';lastCue=-10}
  if(ended){el('victory-tag').textContent=mode==='trial'?'Trial complete':'Expedition';el('outcome-title').textContent=current.done;if(el('result').textContent===current.done)el('result').textContent=current.title+' · '+labelTime(current.t);tone(current.done==='Victory'?390:240,current.done==='Victory'?660:120,.28)}
  drawTraits();benchUI();updateEquipmentBagButton();adventureHUD();el('chart-hotkey').disabled=fighting;el('maptab').disabled=fighting;el('trialtab').disabled=fighting;
  if(mode==='run'&&!fighting&&!ended&&run.gear.includes('metronome'))el('hint').textContent='Backline Metronome: bottom row gains +5% speed every 5s.';
  if(tutorialActive)refreshLesson();
  grid.classList.toggle('backbeat',mode==='run'&&!fighting&&!ended&&run.gear.includes('metronome'));

}
function healthHUD(){
 const squad=current.enemies,hp=squad.reduce((sum,u)=>sum+u.hp,0),max=squad.reduce((sum,u)=>sum+u.maxHP,0);
 el('foe-life').style.width=100*hp/max+'%';
 const count=squad.filter(u=>u.hp>0).length;
 if(el('foe-label').dataset.count!==count+'/'+squad.length){
  el('foe-label').dataset.count=count+'/'+squad.length;el('foe-label').textContent=count+'/'+squad.length;
 }
}
function reactTo(events){
  const echo=events.find(ev=>ev.kind==='echo'),hive=events.find(ev=>ev.kind==='hive');
  const skill=echo||hive||events.find(ev=>['ring','shot','out','shield'].includes(ev.kind)&&ev.text);
  if(skill&&(echo||hive||current.t-lastCue>2.1)){
    const title=echo?'Second Ring · '+unitByKey(current,echo.target).name:hive?'Open the Wicker Hive':skill.text;
    const chain=echo&&hive&&current.units.some(u=>u.id==='rook'&&u.hp>0);
    const coverCount=events.filter(e=>e.kind==='hive').reduce((n,e)=>n+(unitByKey(current,e.actor)?.rank?3:2),0)*current.units.filter(u=>u.id==='rook'&&u.hp>0).length;
    setCue(chain?'Second Ring → Open Hive → '+coverCount+' cover shots':title);lastCue=current.t;tone(echo?460:290,echo?760:430,.14);
  }
}
function routeLabel(n){
 if(n.risk==='sheltered')return 'Sheltered patrol';
 if(n.risk==='dangerous')return 'Veteran patrol';
 return nodeLabels[n.kind];
}
const previewSeed=Math.floor(Math.random()*0x100000000);
function chartScene(r,preview,scrollPosition){
 const box=el('run-content');box.replaceChildren();
 const state=r||{act:0,depth:0,seed:previewSeed,trail:[]},layers=routeChart(state);
 const choosing=r?.phase==='route',open=choosing?choicesAt(r):[];
 const pick=preview||(choosing?open[0]:r&&encounterNode(r));
 const canEnter=pick&&open.includes(pick),currentStop=r&&encounterNode(r);
 const frame=document.createElement('div');frame.className='route-scroll';frame.tabIndex=0;
 frame.setAttribute('aria-label','Expedition routes');box.append(frame);
 const map=document.createElement('div');map.className='route-paper';frame.append(map);
 const y=f=>135+(preBossFloors-f)*132,height=y(0)+310;
 map.style.height=height+'px';
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 1000 '+height);svg.setAttribute('preserveAspectRatio','none');
 svg.setAttribute('aria-hidden','true');map.append(svg);
 for(const layer of layers)for(const n of layer)for(const next of n.next){
  const dest=layers[n.floor+1].find(v=>v.lane===next);
  const x1=n.mapX*10,x2=dest.mapX*10,y1=y(n.floor),y2=y(dest.floor),mid=(y1+y2)/2;
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');
  path.setAttribute('d','M '+x1+' '+y1+' C '+x1+' '+mid+' '+x2+' '+mid+' '+x2+' '+y2);
  path.setAttribute('vector-effect','non-scaling-stroke');
  const visited=r&&r.trail[n.floor]===n.lane&&r.trail[dest.floor]===dest.lane;
  const reachable=r&&n.floor===r.depth-1&&r.trail[n.floor]===n.lane&&open.includes(dest);
  path.setAttribute('class',visited?'charted':n===pick?'outgoing':reachable?'reachable':'');svg.append(path);
 }
 for(const layer of layers){
  const f=layer[0].floor,label=nodeText(map,'small',String(f+1),'route-floor');label.style.top=y(f)+'px';
  for(const n of layer){
   const available=open.includes(n),isPick=pick===n,visited=r?.trail[f]===n.lane;
   const b=domButton(map,'',()=>{
    chartScene(r,n,frame.scrollTop);box.querySelector('.route-picked')?.focus({preventScroll:true});
   },'route-node'+(isPick?' route-picked':''));
   b.style.left=n.mapX+'%';b.style.top=y(f)+'px';b.dataset.kind=n.kind;b.dataset.risk=n.risk||n.kind;
   b.dataset.state=available?'open':visited?'visited':'future';b.setAttribute('aria-pressed',String(isPick));
   const name=routeLabel(n);
   b.setAttribute('aria-label','Stop '+(f+1)+'/13 · '+name);
   nodeText(b,'i',nodeIcons[n.kind]);nodeText(b,'span',name);
   if(n.kind==='battle'||n.kind==='elite')nodeText(b,'small','+'+rewardGold(state,n)+' gold');
  }
 }
 frame.scrollTop=scrollPosition??Math.max(0,y(state.depth)-frame.clientHeight*.55);
 frame.dataset.viewportHeight=String(frame.clientHeight);
 const scout=document.createElement('div');scout.className='chart-scout';box.append(scout);
 const info=document.createElement('div');scout.append(info);
 nodeText(info,'small',pick?'Stop '+(pick.floor+1)+'/13 · '+routeLabel(pick):'New expedition');
 nodeText(info,'strong',pick?.enemy?(bossBook[pick.enemy]||characters[pick.enemy]).name:pick?routeLabel(pick):worldPack(state.world).acts[state.act].name);
 const descriptions={market:'Spend gold on gear or a trait crystal.',event:'No fight · Take 3 gold or a free reroll.',forge:'Choose a free role or faction crystal.',boss:'Defeat the entire guard formation.'};
 if(pick?.enemy){
  const lead=domButton(scout,'',()=>inspectHero(pick.enemy,{unit:encounterEnemies(state,pick).find(u=>u.id===pick.enemy)}),'portrait-button');
  lead.setAttribute('aria-label',(bossBook[pick.enemy]||characters[pick.enemy]).name);
  const img=new Image();img.alt='';img.src=spritePath(pick.enemy);lead.append(img);
 }
 const reward=pick&&rewardGold(state,pick);
 nodeText(info,'p',pick?(descriptions[pick.kind]||enemyRoster(state,pick).length+' enemies · +'+reward+' gold'):'Start with 7 gold. Lead your crew through three acts.');
 if(pick&&dropsEquipment(state,pick)&&(pick.kind!=='battle'||pick.floor===state.depth))
  nodeText(info,'p','Equipment chest · Choose one of three','next-stops');
 if(pick?.kind==='boss')nodeText(info,'p',state.act===2?'Boss goal · Three-star carry with equipment and cards.':state.act?'Boss goal · Six in one role and six in one faction together.':'Boss goal · Six in one role or one faction.','next-stops');
 if(pick&&pick.next.length){
  const ahead=layers[pick.floor+1].filter(n=>pick.next.includes(n.lane));
  nodeText(info,'p',['Next stop',...ahead.map(routeLabel)].join(' · '),'next-stops');
 }
 if(!r)domButton(scout,'Set sail',()=>embarkMenu(state.seed),'primary');
 else if(canEnter)domButton(scout,'Take passage',()=>enterNode(pick),'primary');
 else if(currentStop&&pick===currentStop)domButton(scout,'Enter formation',beginRunBattle,'primary');
 else domButton(scout,'Back to my route',()=>chartScene(r),'primary');
 if(r&&r.phase!=='armory')domButton(box,'Casting counter · '+goldCaption(),()=>openRecruit(r.phase),'plain counter-link');
}
window.addEventListener('resize',()=>{
 if(document.body.dataset.view!=='expedition')return;
 const frame=el('run-content').querySelector('.route-scroll');
 if(!frame||!frame.clientHeight)return;
 const previous=Number(frame.dataset.viewportHeight);
 frame.scrollTop+=(previous-frame.clientHeight)*.55;
 frame.dataset.viewportHeight=String(frame.clientHeight);
});
el('chart-hotkey').onclick=drawMap;
el('open-settings').onclick=()=>openPanel('setup');el('menu').onclick=()=>openPanel('menu');el('dismiss').onclick=el('resume').onclick=closePanel;
el('journal').onclick=()=>openPanel('record');el('settings').onclick=()=>openPanel('setup');
el('threat').onclick=()=>{
 const pane=el('inspect-pane');pane.replaceChildren();nodeText(pane,'h2',current.title);
 for(const u of current.enemies)domButton(pane,u.name+' · '+Math.ceil(u.hp)+' / '+u.maxHP+' HP',()=>inspectHero(u.id,{unit:u}));
 openPanel('inspect');
};
el('sound').onclick=()=>{soundOn=!soundOn;el('sound').textContent='Sound · '+(soundOn?'On':'Off');if(soundOn)tone(350,530,.15)};
el('maptab').onclick=()=>{closePanel();drawMap()};
el('trialtab').onclick=()=>{closePanel();if(mode==='run')restoreTrial();showView('trial');syncBattle()};
el('codextab').onclick=()=>{closePanel();if(document.body.dataset.view!=='guide')previousView=document.body.dataset.view;showView('guide')};
el('guideback').onclick=()=>previousView==='expedition'?drawMap():(showView('trial'),syncBattle());
el('fight').onclick=()=>{if(current.done&&mode==='trial'){resetTrial();return}fight()};
el('reset').addEventListener('click',closePanel);el('overlay').addEventListener('click',e=>{if(e.target===el('overlay'))closePanel()});
function gameShortcut(e){
 if(e.defaultPrevented||e.repeat||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]'))return;
 if(e.key==='Escape'){e.preventDefault();openPanel('menu');return}
 if(e.code!=='Space'||document.body.dataset.view!=='trial'||el('trial').inert)return;
 if(e.target.closest?.('button,a[href],select,input,textarea,summary,[contenteditable]:not([contenteditable="false"])'))return;
 const button=el('fight');
 if(!button.disabled&&!button.hidden){e.preventDefault();button.click()}
}
document.addEventListener('keydown',gameShortcut);
syncBattle();drawMap();

// Capture the activation before a shop, map or modal replaces its controls.
const actionable='button:enabled,select:enabled,input:enabled,a[href],summary';
let heldControl=null;
function releaseControl(){heldControl?.classList.remove('press-held');heldControl=null}
function pressControl(e){
 releaseControl();heldControl=e.target.closest?.(actionable);heldControl?.classList.add('press-held');
}
document.addEventListener('pointerdown',pressControl,true);
document.addEventListener('keydown',e=>{
 if(!e.repeat&&(e.key==='Enter'||e.key===' '))pressControl(e);
},true);
for(const name of ['pointerup','pointercancel','keyup'])document.addEventListener(name,releaseControl,true);
window.addEventListener('blur',releaseControl);
document.addEventListener('click',e=>{
 const control=e.target.closest?.(actionable);if(!control)return;
 const rect=control.getBoundingClientRect(),echo=document.createElement('span');
 echo.className='press-echo';echo.setAttribute('aria-hidden','true');
 echo.style.left=(e.detail?e.clientX:rect.left+rect.width/2)+'px';
 echo.style.top=(e.detail?e.clientY:rect.top+rect.height/2)+'px';
 (control.closest('dialog[open]')||document.body).append(echo);
 setTimeout(()=>echo.remove(),260);
},true);
