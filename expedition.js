const legacyRunKey='second-move-quay-v1';
let runKey=legacyRunKey, tutorialActive=false;
const goods={
 metronome:{name:'Backline Metronome',price:3,icon:'marksman',text:'Allies starting in the back row gain +5% attack speed every 5 seconds. Stacks last for this fight.'},
 bulwark:{name:'Canvas Barricade',price:3,icon:'bastion',text:'Allies starting in the front row gain a shield worth 14% of their maximum health for 8 seconds.'}
};
for(const role of [...traits,...animalRoles,...animalFactions])goods[role]={name:role+' Crystal',price:3,icon:role.toLowerCase().replaceAll(' ','-'),text:roles.includes(roleFamily(role))?'Give one piece the '+role+' role alongside its own. Counts toward the role bonus.':'Grant an extra faction. The bearer counts toward its faction bonus.'};
function persist(){try{localStorage.setItem(runKey,JSON.stringify(run))}catch{}}
function loadRun(){
 try{
  const saved=JSON.parse(localStorage.getItem(runKey));
  const r=[4,5].includes(saved?.version)?saved:migratePieces(saved);
  if(!r||!acts[r.act]||!Number.isInteger(r.depth)||r.depth<0||r.depth>preBossFloors||!Array.isArray(r.trail)||!Array.isArray(r.focus)||!Array.isArray(r.field)||!Array.isArray(r.bench)||!r.pieces)return null;
  if(saved.version!==5){
   // Rotate the old left-side formation, keeping pieces in the same relative order.
   for(const [key,pos] of Object.entries(r.formation||{})){
    if(Array.isArray(pos))r.formation[key]=[pos[1]+2,backRow-pos[0]];
   }
   r.version=5;try{localStorage.setItem(runKey,JSON.stringify(r))}catch{}
  }
  if(saved.chartVersion!==2){
   r.chartVersion=2;r.legacyChart={act:r.act,floor:r.trail.length-1};
   try{localStorage.setItem(runKey,JSON.stringify(r))}catch{}
  }
  restoreEquipment(r);restoreProgression(r);restoreCommand(r);if(r.pendingMerges)settlePurchases(r);return r;
 }catch{}return null;
}
run=loadRun();
function startRun(seed,world='original',commander='snowball'){
 const profile=commandProfile();
 if(!worldPacks[world]||!commanders[commander]||!commanderAvailable(commander,profile))return;
 run=newExpedition(world);Object.assign(run,{commander,passive:!!profile['passive-'+commander]});if(Number.isInteger(seed))run.seed=seed;persist();drawMap()}
function domButton(box,label,fn,kind=''){const b=document.createElement('button');b.type='button';b.textContent=label;b.className=kind;b.onclick=fn;box.append(b);return b}
function nodeText(box,tag,value,cls=''){const n=document.createElement(tag);n.className=cls;n.textContent=value;box.append(n);return n}
function goldCaption(){return run.gold+' gold'}
function buyRecruit(i){
 if(el('shop-window').open){windowPurchase(i);return}
 const key=purchasePiece(run,i);if(!key)return;
 const piece=run.pieces[key];
 if(tutorialActive){beginPracticePatrol();return}
 persist();drawMap();
 if(piece.stars>1){
  const {row,i}=locationOf(run,key);
  el('run-content').querySelector('[data-row="'+row+'"][data-slot="'+i+'"]')?.classList.add('promoted');
 }
 el('shop-note').textContent=piece.stars>1?'Star upgrade · '+pieceLabel(run,key):pieceLabel(run,key)+' · Holding spots';
}
function equipRole(trait,id){
 if(!run.gear.includes(trait)||!traitsFor(run).includes(trait)||id&&!canEquip(run,trait,id))return;
 if(id)run.crystals[trait]=id;else delete run.crystals[trait];persist();
}
function crystalsUI(box){
 const owned=run.gear.filter(id=>traitsFor(run).includes(id));
 if(!owned.length)return;
 const rack=document.createElement('div');rack.className='crystal-rack';box.append(rack);
 for(const role of owned){const label=document.createElement('label');label.textContent=role+' Crystal ';const sel=document.createElement('select');sel.setAttribute('aria-label','Equip '+role+' Crystal');
  sel.add(new Option('Choose bearer',''));for(const key of rosterKeys(run)){if(canEquip(run,role,key)){const loc=locationOf(run,key);sel.add(new Option(pieceLabel(run,key)+' · '+slotLabel(loc.row,loc.i),key))}}
  sel.value=run.crystals[role]||'';sel.onchange=()=>{equipRole(role,sel.value);drawMap()};label.append(sel);rack.append(label);
 }
}
function openRecruit(from){run.returnTo=from;run.phase='recruit';persist();drawMap()}
function recruitShop(box){
 nodeText(box,'h2','Casting counter');nodeText(box,'p','Recruits enter holding spots. Three copies of the same hero at the same star level merge, on stage or in holding.');
 const shelf=document.createElement('div');shelf.className='shopcards';box.append(shelf);
 run.offers.forEach((id,i)=>{
  if(!id){nodeText(shelf,'div','Signed','sold');return}
  const u=characters[id],b=domButton(shelf,'',()=>inspectHero(id,{offer:i}),'card recruit-card');
  const fits=canBuyPiece(run,id),copies=matchingPieces(run,id,1).length;
  let nextStars=1;while(matchingPieces(run,id,nextStars).length===2)nextStars++;
  const label=!fits?'Holding spots full':nextStars>1?'Completes '+starsLabel(nextStars):copies?'1 / 3 copies':'Recruit';

  b.innerHTML='<span class="price">'+u.cost+' g</span><img alt="" src="'+spritePath(id)+'"><strong>'+u.name+'</strong><small>'+rangeLabel(u)+'</small><span class="lineage">'+u.faction+' · '+u.role+'</span><em>'+label+'</em>';
  b.title=u.active+' — '+u.skill;
 });
 const actions=document.createElement('div');actions.className='shopacts';box.append(actions);
 const rerollBudget=balance.reroll;
 const free=run.freeRerolls>0;
 domButton(actions,free?'Use free reroll':'Reroll · 2 g',()=>{if(!free&&run.gold<rerollBudget)return;if(free)run.freeRerolls--;else run.gold-=2;run.offers=recruitOffers(run,!hasCrew(run));persist();drawMap()}).disabled=!free&&run.gold<rerollBudget;
 domButton(actions,run.returnTo==='formation'?'Return to formation':'Continue to chart',()=>{
  if(!fieldKeys(run).length)return;const dest=run.returnTo;run.phase=dest==='formation'?(encounterNode(run)?.kind==='boss'?'boss':'battle'):dest;persist();
  if(dest==='formation')beginRunBattle();else drawMap();
 },'primary').disabled=!fieldKeys(run).length;
 const status=nodeText(box,'p',fieldKeys(run).length?'':hasCrew(run)?'Deploy a piece to set sail.':'Hire a piece to set sail.','shop-message');status.id='shop-note';status.setAttribute('role','status');
 shopFormation(box);
 planningUI(box);
}
function itemShop(box){
 nodeText(box,'h2',run.act?'The gear exchange':'Chandler’s stall');nodeText(box,'p','Fit out your crew for the rest of this expedition.');
 const shelf=document.createElement('div');shelf.className='shopcards item-shelf';box.append(shelf);
 for(const id of run.stock){const item=goods[id],b=domButton(shelf,'',()=>{
   if(run.gold<item.price||run.gear.includes(id))return;run.gold-=item.price;run.gear.push(id);persist();drawMap();
  },'card item-card');const sold=run.gear.includes(id);b.disabled=sold||run.gold<item.price;
  b.innerHTML='<span class="price">'+item.price+' g</span><img alt="" src="'+traitIcon(id,item.icon)+'"><strong>'+item.name+'</strong><span>'+item.text+'</span><em>'+(sold?'Owned':traitsFor(run).includes(id)?'Equip to one piece':'Applies to formation')+'</em>';
 }
 const remaining=Object.keys(powerCards).filter(id=>!run.cards.includes(id));
 if(remaining.length){
  nodeText(box,'h3','Power cards');
  for(const id of remaining){
   const card=worldItem(powerCards,id,run.world),b=domButton(box,card.name+' · 4 gold',()=>{if(run.phase!=='market'||run.cards.includes(id)||run.gold<4)return;run.gold-=4;run.cards.push(id);persist();drawMap()});
   if(run.world==='animal')b.prepend(relicImage(id));b.title=card.effect;b.disabled=run.gold<4;nodeText(box,'small',card.effect);
  }
 }
 crystalsUI(box);domButton(box,'Return to chart',completeStop,'primary');
}
function eventStop(box){
 nodeText(box,'h2',run.act?'The winding room':'The night watch');nodeText(box,'p',run.act?'The clockkeeper needs a hand winding the great spring. Take the shift pay or a fresh set of recruitment papers.':'The watchman offers pay for unloading a late ferry, or a fresh set of recruitment papers.');
 domButton(box,run.act?'Wind the great spring · +3 gold':'Unload the ferry · +3 gold',()=>{if(run.phase!=='event')return;run.gold+=3;completeStop()},'primary');
 domButton(box,'Take the papers · free recruit refresh',()=>{if(run.phase!=='event')return;run.exp+=balance.expPerStop;run.freeRerolls=(run.freeRerolls||0)+1;nextFloor(run,false);persist();drawMap()});
}
function drawMap(){
 showView('expedition');document.body.dataset.act=String(run?.act||0);const box=el('run-content');box.replaceChildren();
 updateEquipmentBagButton();adventureHUD();
 el('expedition').classList.toggle('shopping',['recruit','market','event','forge','armory'].includes(run?.phase));
 el('run-status').textContent=run?[worldPack(run.world).acts[run.act].label,'Stop '+(run.depth+1)+'/13',goldCaption(),run.hp+' HP','EXP · '+run.exp,'Interest · +'+interest(run)+' gold'].join(' · '):'Act I · Greyharbor';
 if(!run){chartScene(null);return}
 if(run.phase==='recruit')recruitShop(box);
 else if(run.phase==='armory'){
  chartScene(run);const reward=nodeText(box,'section','','map-reward');equipmentChestUI(reward);
 }
 else if(run.phase==='market')itemShop(box);
 else if(run.phase==='event')eventStop(box);
 else if(run.phase==='forge')forgeUI(box);
 else if(run.phase==='crossing'){
  nodeText(box,'h2',run.act?'The Clockworks cleared':'The quay is clear');nodeText(box,'p',run.act?'Your crew enters the Last Exchange. Name a legendary recruit at the counter.':'Your crew, gold and crystals travel on. In the Clockworks, add a second focus.');
  domButton(box,run.act?'Enter the Last Exchange':'Enter the Clockworks',()=>{crossToClockworks(run);persist();drawMap()},'primary');
 }
 else if(['win','loss'].includes(run.phase)){
  nodeText(box,'h2',run.phase==='win'?(run.act===2?'The Gilded Company defeated':run.act?'The Clockworks cleared':'Greyharbor cleared'):'Expedition ended');nodeText(box,'p',worldPack(run.world).acts[run.act].name);
  domButton(box,'Start a new expedition',()=>embarkMenu(),'primary');
 }else chartScene(run);
}
function beginRunBattle(){
 const n=encounterNode(run);
 if(!n||!['battle','boss'].includes(run.phase))return;
 mode='run';showView('trial');positions=assignPositions(run);
 const base=createEncounter(run,n,positions);
 if(tutorialActive){
  base.enemies=enemyFormation(['brindle','pip','wick'],1300,70,1.6);
  base.units.find(u=>u.id==='mara').mana=characters.mara.stats[11];
 }
 current=base;el('reset').disabled=false;el('crew-title').textContent='Formation';el('boss').parentElement.hidden=true;el('star').parentElement.hidden=true;
 refillUI();
}
function finishBattle(){
 if(mode!=='run'||!['battle','boss'].includes(run.phase))return;
 if(tutorialActive){run.phase='debrief';persist();return}
 if(el('shop-window').open)el('shop-window').close();
 const n=encounterNode(run);Object.assign(run.formation,clonePos(positions));
 const outcome=settleEncounter(run,n,current);
 el('result').textContent=outcome.won?'Victory · +'+outcome.gold+' gold · Interest · +'+outcome.interest+' gold':'Defeat · −'+outcome.damage+' HP · '+run.hp+' HP';
 updateCommandRecord(run,n,outcome.won,['loss','win'].includes(run.phase));
 persist();el('runback').textContent='Continue';el('runback').hidden=false;el('reset').disabled=true;
}
function restoreTrial(){mode='trial';el('boss').parentElement.hidden=false;el('star').parentElement.hidden=false;el('crew-title').textContent='The casting crew';el('runback').hidden=true;el('reset').disabled=false;el('boss').value='iron-ram';positions=clonePos(basePositions);resetTrial()}
el('runback').onclick=drawMap;
function planningUI(box){
 const target=plans(run),counts=formationCounts(run);
 const panel=document.createElement('section');panel.className='crew-plans';box.append(panel);
 const head=document.createElement('div');head.className='plan-heading';panel.append(head);
 nodeText(head,'strong','Recruitment focus');
 nodeText(head,'span','Fielded · '+fieldKeys(run).length+'/'+slotLimit(run));
 const threshold=nextLevel(run);
 nodeText(head,'span','EXP · '+run.exp+(threshold?' / '+threshold:''));
 if(threshold)domButton(head,'Buy EXP · 4 gold',()=>{if(purchaseExp(run)){persist();drawMap()}}).disabled=run.gold<balance.expPrice;
 const inputs=document.createElement('div');inputs.className='plan-inputs';panel.append(inputs);
 if(run.act===2){
  const label=nodeText(inputs,'label','Legendary contract');
  const sel=document.createElement('select');sel.add(new Option('Choose a recruit',''));
  for(const u of worldPack(run.world).roster.filter(v=>v.cost===5))sel.add(new Option(u.name,u.id));
  sel.value=run.legendary||'';sel.onchange=()=>{run.legendary=sel.value;persist()};label.append(sel);
  nodeText(label,'small','One guaranteed copy on each new shelf.');
 }
 target.forEach((t,index)=>{
  const label=document.createElement('label');nodeText(label,'small',index?'Second focus':'First focus');
  const select=document.createElement('select');select.setAttribute('aria-label',index?'Second focus':'First focus');
  select.add(new Option('Follow my crew',''));
  for(const v of index?complementary(target[0],run):traitsFor(run))select.add(new Option(v,v));
  select.value=run.focus[index]||'';select.onchange=()=>{setFocus(run,index,select.value);persist();drawMap()};
  label.append(select);inputs.append(label);nodeText(label,'span',t+' '+(counts[t]||0)+'/6','trait-progress');
 });
 if(hasCrew(run))domButton(inputs,'Field focused crew',()=>{fieldPlan(run);persist();drawMap()},'fit-crew');
 nodeText(panel,'p','Future recruit offers favor your focus. Five native pieces and a crystal on a different piece make six.');
 crystalsUI(panel);
 if(run.chest)domButton(panel,'Bank winnings · '+run.chest+' gold',()=>{run.gold+=run.chest;run.chest=0;run.streak=0;persist();drawMap()});
 if((counts['Mask Troupe']||0)>=4&&run.masks.length>1){
  const l=document.createElement('label');nodeText(l,'small','Borrowed mask');const sel=document.createElement('select');
  for(const id of run.masks)sel.add(new Option(characters[id].name,id));sel.value=run.maskPick||run.masks.at(-1);
  sel.onchange=()=>{run.maskPick=sel.value;persist()};l.append(sel);panel.append(l);
 }
 if((counts.Gatepainters||0)>=4){
  const l=document.createElement('label');nodeText(l,'small','Portal timing');const sel=document.createElement('select');
  for(const n of [0,3,6])sel.add(new Option(n+' s',String(n)));sel.value=String(run.gateTime??3);
  sel.onchange=()=>{run.gateTime=Number(sel.value);persist()};l.append(sel);panel.append(l);
 }
}
function forgeUI(box){
 nodeText(box,'h2','Crystal forge');nodeText(box,'p','Choose one free role or faction crystal. Equip it on a piece outside that trait.');
 const options=traitsFor(run).filter(t=>!run.gear.includes(t));
 if(options.length){
  const select=document.createElement('select');select.setAttribute('aria-label','Forge crystal');
  for(const t of options)select.add(new Option(goods[t].name,t));
  select.value=plans(run).find(t=>options.includes(t))||options[0];box.append(select);
  domButton(box,'Forge and continue',()=>{
   if(run.phase!=='forge'||!options.includes(select.value)||run.gear.includes(select.value))return;
   const trait=select.value;run.gear.push(trait);const bearer=fieldKeys(run).find(id=>canEquip(run,trait,id));
   if(bearer)run.crystals[trait]=bearer;completeStop();
  },'primary');
 }else domButton(box,'Continue to chart',completeStop,'primary');
}
function completeStop(){
 if(!['market','event','forge'].includes(run.phase))return;
 run.exp+=balance.expPerStop;if(run.passive&&run.commander==='adaptive'&&['forge','market'].includes(run.phase))run.freeRerolls=(run.freeRerolls||0)+1;nextFloor(run,false);persist();drawMap();
}
function enterNode(n){
 if(run.phase!=='route'||!choicesAt(run).some(v=>v.lane===n.lane&&v.floor===n.floor))return;
 run.trail[run.depth]=n.lane;run.phase=n.kind==='elite'?'battle':n.kind;
 if(n.kind==='market')run.stock=marketStock(run);
 persist();if(['battle','boss'].includes(run.phase))beginRunBattle();else drawMap();
}
