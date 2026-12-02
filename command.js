const commanders={
 snowball:{name:'The Purser',style:'Snowball',active:'Stake the purse',passive:'Winning streak',
  action:'Stake 2 gold before battle. A win returns 5 gold.',effect:'Consecutive victories grant up to 3 extra gold per battle.',cooldown:3},
 comeback:{name:'The Warden',style:'Comeback',active:'Hold the line',passive:'Deep reserves',
  action:'Shield each ally for 8%, 16% or 24% of maximum HP as the acts progress.',effect:'After a victory, recover 2 HP. Allies gain 8% attack and magic per completed act.',cooldown:3},
 adaptive:{name:'The Cartographer',style:'Adaptive',active:'Turn the flank',passive:'Survey the field',
  action:'The front two rows gain 18% health. The back three rows gain 18% attack speed for the next battle.',effect:'Each market or forge grants a free shop refresh.',cooldown:2}
};
const worldPacks={original:{name:'Original World',roster:ROSTER}};
function worldPack(id){return worldPacks[id]||worldPacks.original}
function commandProfile(){
 try{return JSON.parse(localStorage.getItem(runKey+':commanders'))||{}}catch{return {}}
}
function commanderAvailable(id,profile){return id==='snowball'||!!profile['unlock-'+id]}
function updateCommandRecord(r,node,won,ended){
 const p=commandProfile();
 if(won&&node.kind==='boss'){
  if(r.act===1&&r.world==='original')p['unlock-comeback']=true;
  if(r.act===2)p['unlock-adaptive']=true;
 }
 if(ended)p['passive-'+r.commander]=true;
 try{localStorage.setItem(runKey+':commanders',JSON.stringify(p))}catch{}
}
function restoreCommand(r){
 r.world??='original';r.commander??='snowball';r.winChain??=0;r.nextCommand??=0;r.cards??=[];
}
function commandReady(r){
 return ['boss','battle'].includes(r.phase)&&!r.armed&&r.act*13+r.depth>=r.nextCommand&&(r.commander!=='snowball'||r.gold>=2);
}
function armCommander(r){
 if(!commandReady(r))return false;
 if(r.commander==='snowball')r.gold-=2;
 r.armed=true;r.nextCommand=r.act*13+r.depth+commanders[r.commander].cooldown;return true;
}
const powerCards={
 spring:{name:'Coiled Spring',effect:'Allies start with 12 extra mana.'},
 ward:{name:'Ward Pennant',effect:'All allies open battle with a shield worth 10% of maximum HP for 6 seconds.'},
 broadside:{name:'Broadside',effect:'Basic attack and magic power increase by 10%.'}
};
function commandFormation(s,r){
 for(const u of s.units){
  if(r.commander==='comeback'){
   const factor=1+(r.passive?.08*r.act:0);
   u.atk*=factor;u.mag*=factor;
   if(r.armed)addShield(s,u,'warden',u.maxHP*.08*(1+r.act),8);
  }
  if(r.armed&&r.commander==='adaptive'){
   if(u.y<=frontRow+1)u.hp=u.maxHP=Math.round(u.maxHP*1.18);else u.as*=1.18;
  }
  for(const id of r.cards){
   if(id==='spring')u.mana=Math.min(u.cap,u.mana+12);
   if(id==='ward')addShield(s,u,'ward-card',u.maxHP*.1,6);
   if(id==='broadside'){u.atk*=1.10;u.mag*=1.10}
  }
 }
}
function rewardCommand(r,won){
 r.winChain=won?Math.min(3,r.winChain+1):0;
 if(won&&r.commander==='snowball')r.gold+=(r.armed?5:0)+(r.passive?r.winChain:0);
 if(won&&r.commander==='comeback'&&r.passive)r.hp=Math.min(balance.hp,r.hp+2);
 r.armed=false;
}
function embarkMenu(seed){
 showView('expedition');const box=el('run-content');box.replaceChildren();
 el('expedition').classList.add('shopping');
 nodeText(box,'h2','Choose your expedition');
 const world=document.createElement('select');world.setAttribute('aria-label','World');
 for(const [id,p] of Object.entries(worldPacks))world.add(new Option(p.name,id));
 world.value='original';box.append(world);
 const profile=commandProfile(),list=nodeText(box,'div','','loot-choices');
 let choice='snowball';
 for(const [id,c] of Object.entries(commanders)){
  const b=domButton(list,'',()=>{choice=id;for(const card of list.children)card.setAttribute('aria-pressed',String(card===b))},'loot-card');
  b.setAttribute('aria-pressed',String(choice===id));b.disabled=!commanderAvailable(id,profile);
  nodeText(b,'small',c.style);nodeText(b,'strong',c.name);nodeText(b,'span',c.active+' · '+c.action);
  nodeText(b,'span',c.passive+' · '+c.effect);
  if(!b.disabled&&!profile['passive-'+id])nodeText(b,'em','Passive unlocks after one completed attempt.');
  if(b.disabled)nodeText(b,'em',id==='comeback'?'Defeat the second boss in Original World.':'Defeat the third boss.');
 }
 domButton(box,'Begin expedition',()=>startRun(seed,world.value,choice),'primary');
 domButton(box,'Back',drawMap);
}
function adventureHUD(){
 const hud=el('adventure-hud');if(!hud)return;el('shop-hotkey').hidden=!shopAllowed();
 hud.replaceChildren();hud.hidden=!run||tutorialActive||document.body.dataset.view==='guide'||(document.body.dataset.view==='trial'&&mode!=='run');
 if(hud.hidden)return;
 const cap=slotLimit(run),next=nextLevel(run);
 for(const [value,label] of [[goldCaption(),'Gold'],['+'+interest(run),'Interest'],[run.hp+' HP','Commander health'],[run.exp+(next?' / '+next:''),'EXP'],[fieldKeys(run).length+'/'+cap,'Deployment']]){
  const badge=nodeText(hud,'span',value);badge.title=label;badge.setAttribute('aria-label',label+' · '+value);
 }
 if(forFormation()&&['boss','battle'].includes(run.phase)){
  const c=commanders[run.commander],button=domButton(hud,rCommandCaption(),()=>{
   if(!armCommander(run))return;saveFormation();persist();beginRunBattle();
  });button.disabled=!commandReady(run);button.title=c.action;
 }
 function rCommandCaption(){return run.armed?'Command ready':commanders[run.commander].active}
}
