// The hit targets follow the painted silhouettes, including movement between cells.
const heroTargets = new Map();
function syncHeroTargets(actors) {
 const layer = el('hero-targets'), live = new Set();
 for (const [depth, {u, p}] of actors.entries()) {
  if (u.hp <= 0) continue;
  live.add(u);
  let button = heroTargets.get(u);
  if (!button) {
   button = document.createElement('button');
   button.type = 'button';
   button.className = 'hero-target';
   button.dataset.actor = u.key;
   button.setAttribute('aria-label', u.name);
   button.onclick = () => inspectHero(u.id, {unit:u});
   heroTargets.set(u, button);
   layer.append(button);
  }
  if (!u.enemy && !current.on && !current.done) button.dataset.pieceKey = u.key;
  else delete button.dataset.pieceKey;
  button.style.zIndex = depth + 1;
  button.style.width = 100 * 110 / stageView.width + '%';
  button.style.height = 100 * 139 / stageView.height + '%';
  button.style.left = 100 * p.x / stageView.width + '%';
  button.style.top = 100 * (p.y - p.lift + 5) / stageView.height + '%';
 }
 for (const [u, button] of heroTargets) {
  if (!live.has(u)) { button.remove(); heroTargets.delete(u); }
 }
}

function inspectHero(id, {unit, key, offer} = {}) {
 const spec = characters[id];
 if(!key&&unit&&!unit.enemy&&mode==='run'&&document.body.dataset.view==='trial')key=unit.key;
 const piece = key && run?.pieces[key];
 const stats = unit || (piece?expeditionUnit(run,key,[0,0]):crewUnit(id,[0,0]));
 const pane = el('inspect-pane');
 pane.replaceChildren();
 const header = nodeText(pane, 'div', '', 'hero-heading');
 const portrait = new Image(); portrait.src = spritePath(id,stats.stars); portrait.alt = ''; header.append(portrait);
 const identity = nodeText(header, 'div', '');
 nodeText(identity, 'h2', stats.name);
 if (stats.stars) nodeText(identity, 'small', starsLabel(stats.stars));
 if (spec) {
  for (const [label, traits] of [['Faction',stats.factions || [spec.faction]], ['Role',stats.roles || [spec.role]]]) {
   const row=nodeText(identity,'div','','hero-trait');
   nodeText(row,'small',label);nodeText(row,'span',traits.join(' · '));
  }
 } else nodeText(identity,'p','Enemy captain');
 if (stats.enemy) {
  nodeText(pane, 'h3', 'Heavy hit');
  nodeText(pane, 'p', 'Every fourth attack deals 165% damage.');
 } else {
  for (const [label, name, description] of [['Active · Full mana',spec.active,spec.skill],['Passive',spec.passive,spec.effect]]) {
   nodeText(pane,'small',label); nodeText(pane,'h3',name); nodeText(pane,'p',description);
  }
 }
 const details = document.createElement('dl'); details.className = 'hero-attributes';
 if(!stats.enemy&&!tutorialActive)heroEquipmentUI(pane,key,stats.equipment);
 details.id = 'hero-attributes'; details.hidden = true; pane.append(details);
 const format = n => String(Number(n.toFixed(2)));
 const values = [
  ['Health', Math.ceil(stats.hp)+' / '+stats.maxHP], ['Attack',stats.atk], ['Magic power',stats.mag],
  ['Armor',stats.armor], ['Magic resistance',stats.mr],
  ['Attacks per second',stats.as ?? 1/stats.period], ['Attack range',stats.range]
 ];
 if (!stats.enemy) values.push(
  ['Starting mana', stats.openingMana??spec.stats[10]], ['Mana', format(stats.mana)+' / '+stats.cap],
  ['Critical chance', format(stats.crit*100)+'%'], ['Life steal',format(stats.drain*100)+'%'],
  ['Shield',Object.values(stats.shields).reduce((total,shield)=>total+shield.value,0)], ['Recruit cost',spec.cost+' gold']
 );
 for (const [label,value] of values) {
  if (value == null) continue;
  nodeText(details,'dt',label);nodeText(details,'dd',typeof value==='number'?format(value):value);
 }
 const actions = nodeText(pane,'div','','hero-actions');
 const toggle = domButton(actions,'Details',()=>{
  details.hidden=!details.hidden;
  toggle.textContent=details.hidden?'Details':'Hide details';
  toggle.setAttribute('aria-expanded',String(!details.hidden));
 });
 toggle.setAttribute('aria-controls',details.id); toggle.setAttribute('aria-expanded','false');
 if (offer != null) {
  const buy = domButton(actions,'Recruit · '+spec.cost+' gold',()=>{closePanel();buyRecruit(offer)},'primary');
  buy.disabled=run.gold<spec.cost||(el('shop-window').open&&inLiveCombat()?!run.bench.includes(null):!canBuyPiece(run,id));
 } else if (piece && document.body.dataset.view==='expedition' && run.phase==='recruit') {
  const refund=spec.cost*3**(piece.stars-1);
  domButton(actions,'Sell · '+refund+' gold',()=>{
   closePanel();sellPiece(run,key);persist();drawMap();
  });
 }
 openPanel('inspect');
}

// One pointer gesture handles mouse, pen and touch across the board and both trays.
let pieceDrag, dropMarker;
function previewReach(dest) {
 const unit=current.units.find(u=>u.key===pieceDrag?.key);
 const id=run?.pieces[pieceDrag?.key]?.hero;
 const reach=unit?.range??characters[id]?.stats[9];
 for(const [i,tile] of tiles.entries()){
  const target={x:i%boardCols,y:Math.floor(i/boardCols)};
  const gap=dest&&Number.isInteger(dest.x)?distance(dest,target):Infinity;
  if(gap>0&&gap<=reach)tile.dataset.reach=reach===1?'melee':'ranged';
  else delete tile.dataset.reach;
 }
}
function clearPieceDrag() {
 if (!pieceDrag) return;
 if(grid.dataset.dragging)previewReach(null);
 delete grid.dataset.dragging;
 pieceDrag.ghost?.remove();
 pieceDrag.source.classList.remove('drag-origin');
 dropMarker?.classList.remove('drop-target');
 dropMarker=null;pieceDrag=null;
}
function dropDestination(x,y) {
 const hit=document.elementFromPoint(x,y);
 if (!hit) return;
 const slot=hit.closest('.piece-slot');
 if (slot) return tutorialActive ? undefined : {slot, marker:slot};
 if (!hit.closest('#board') || document.body.dataset.view!=='trial') return;
 const rect=grid.getBoundingClientRect();
 const actor=hit.closest('.hero-target')?.dataset.actor;
 const other=current.units.find(u=>u.key===actor && u.key!==pieceDrag.key);
 const col=other?other.x:Math.floor((x-rect.left)*boardCols/rect.width);
 const row=other?other.y:Math.floor((y-rect.top)*boardRows/rect.height);
 if(tutorialActive && (row!==frontRow||current.units.some(u=>u.key!==pieceDrag.key&&u.x===col&&u.y===row)))return;
 if (canDeployAt(col,row)) return {x:col,y:row,marker:tiles[row*boardCols+col]};
}
document.addEventListener('pointerdown',e=>{
 const source=e.target.closest('[data-piece-key]');
 if (!source || pieceDrag || !e.isPrimary || e.button!==0) return;
 if (document.body.dataset.view==='trial' && (current.on||current.done)) return;
 if(tutorialActive && run.pieces[source.dataset.pieceKey]?.hero!=='brindle')return;
 pieceDrag={key:source.dataset.pieceKey,source,id:e.pointerId,startX:e.clientX,startY:e.clientY};
 source.setPointerCapture(e.pointerId);
});
document.addEventListener('pointermove',e=>{
 if (pieceDrag?.id!==e.pointerId) return;
 const d=pieceDrag;
 if (!d.ghost) {
  if (Math.hypot(e.clientX-d.startX,e.clientY-d.startY)<6) return;
  const id=document.body.dataset.view==='expedition'||mode==='run'?run.pieces[d.key]?.hero:d.key;
  if (!id) {clearPieceDrag();return}
  d.ghost=new Image();d.ghost.src=spritePath(id,run?.pieces[d.key]?.stars);d.ghost.alt='';d.ghost.className='drag-portrait';
  document.body.append(d.ghost);d.source.classList.add('drag-origin');
  if(document.body.dataset.view==='trial')grid.dataset.dragging='true';
 }
 d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px';
 const dest=dropDestination(e.clientX,e.clientY),marker=dest?.marker;
 if (marker!==dropMarker) {
  if(grid.dataset.dragging)previewReach(dest);
  dropMarker?.classList.remove('drop-target');marker?.classList.add('drop-target');dropMarker=marker;
 }
});
document.addEventListener('pointerup',e=>{
 if (pieceDrag?.id!==e.pointerId) return;
 const {key,ghost}=pieceDrag;
 if (!ghost) {clearPieceDrag();return}
 const dest=dropDestination(e.clientX,e.clientY);
 clearPieceDrag();
 // A captured pointer also synthesizes a click after release. Consume that click only.
 const swallow=event=>{event.preventDefault();event.stopImmediatePropagation()};
 document.addEventListener('click',swallow,{capture:true,once:true});
 setTimeout(()=>document.removeEventListener('click',swallow,true),0);
 if (dest?.slot) dropInSlot(key,dest.slot.dataset.row,Number(dest.slot.dataset.slot));
 else if (dest) placePiece(key,dest.x,dest.y);
});
for (const event of ['pointercancel','lostpointercapture']) document.addEventListener(event,e=>{
 if (pieceDrag?.id===e.pointerId) clearPieceDrag();
});
window.addEventListener('blur',clearPieceDrag);
window.screen?.orientation?.addEventListener('change',clearPieceDrag);
document.addEventListener('dragstart',e=>{if(e.target.closest('[data-piece-key]'))e.preventDefault()});
