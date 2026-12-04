const assert=require('node:assert/strict');
async function exerciseAnimals(browser,url){
 const ctx=await browser.newContext({viewport:{width:900,height:420},hasTouch:true,isMobile:true});
 try{
  await ctx.addInitScript(()=>{sessionStorage.setItem('second-move-guest-trained','1');sessionStorage.setItem('second-move-entry','guest')});
  const page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('requestfailed',r=>errors.push(r.url()+' '+r.failure()?.errorText));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
  await page.goto(url);
  await page.getByRole('button',{name:'Set sail'}).click();
  await page.getByLabel('World',{exact:true}).selectOption('animal');
  await page.getByRole('button',{name:'Begin expedition'}).click();
  assert.ok(await page.evaluate(()=>run.world==='animal'&&run.offers.every(id=>animals[id])));
  await page.evaluate(()=>showView('guide'));
  assert.equal(await page.locator('#catalog [data-unit]').count(),25);
  await page.locator('#catalog [data-unit="lion"]').click();
  assert.match(await page.locator('#inspect-pane').innerText(),/Pride Roar/);
  await page.locator('#dismiss').click();
  // Audit the actual browser asset pipeline and six poses of every cutout, including transparent margins.
  const signatures=await page.evaluate(async()=>{
   const canvas=document.createElement('canvas');canvas.width=canvas.height=160;
   const g=canvas.getContext('2d',{willReadFrequently:true}),results={};
   const fingerprint=(opacity,label)=>{let hash=2166136261,opaque=0;const data=g.getImageData(0,0,160,160).data;
    const minAlpha=100*opacity;
    for(let i=0;i<data.length;i+=4){if(data[i+3]>minAlpha)opaque++;hash=Math.imul(hash^data[i]^data[i+1]<<8^data[i+3]<<16,16777619)}
    if(opaque<80)throw Error('Empty animal artwork: '+label);return hash>>>0};
   for(const id of Object.keys(animals)){
    const stages=[];
    for(let stars=1;stars<=3;stars++){
     unitImage(id,stars);const img=animalImages.get(spritePath(id,stars));await img.decode();
     const actions=[];
     for(const action of ['idle','walk','basic','cast','damage','death']){
      const u=crewUnit(id,[4,5],stars);
      if(action==='walk')u.walk={start:.82,end:1.50,from:{x:3,y:5}};
      if(action==='basic'||action==='cast')u.pose={type:action,start:.6,contact:1,end:1.4,target:{x:5,y:4}};
      if(action==='damage')u.hitAt=1;
      const fall=action==='death'?.65:0;
      g.clearRect(0,0,160,160);paintAnimal(g,img,u,{...poseOf(u,1),x:78,y:140},1,fall,136);
      if(action==='cast')paintAnimalImpact(g,{id,stars,kind:'animal-skill',a:{x:50,y:64},b:{x:95,y:75}},.4);
      actions.push(fingerprint(1-fall,id+' '+stars+'★ '+action));
     }
     if(new Set(actions).size!==6)throw Error(id+' '+stars+' has repeated action frames');stages.push(actions[0]);
    }
    results[id]=new Set(stages).size;
   }
   return results;
  });
  assert.equal(Object.keys(signatures).length,25);assert.ok(Object.values(signatures).every(n=>n===3));
  // Stage a long encounter to exercise hiring mid-combat and the real Continue transition.
  await page.evaluate(()=>{
   run.field.fill(null);run.bench.fill(null);run.pieces={};run.exp=100;run.gold=12;run.formation={};
   for(const [i,id] of ['lion','mantis','whale'].entries()){
    const key=mintPiece(run,id,i+1);run.field[i]=key;run.formation[key]=[3+i,5+i];
   }
   run.offers=['cat','goat','hornet','raptor'];run.trail=[choicesAt(run)[0].lane];run.phase='battle';persist();beginRunBattle();
   for(const v of current.enemies){v.hp=v.maxHP=2800;v.atk=45}
  });
  await page.waitForFunction(()=>ready&&current.units.every(u=>unitImage(u.id,u.stars)));
  await page.locator('#fight').click();await page.locator('#shop-hotkey').click();
  await page.locator('#shop-window .recruit-card').first().click();await page.locator('#inspect-pane .primary').click();
  assert.ok(await page.evaluate(()=>current.units.length===3&&current.on&&run.pendingMerges.length===1));
  await page.getByRole('button',{name:'Return to game'}).click();
  await page.waitForFunction(()=>current.done,null,{timeout:95000});await page.locator('#runback').click();
  assert.ok(await page.evaluate(()=>!run.pendingMerges&&document.body.dataset.view==='expedition'&&!el('trial').hidden));
  assert.deepEqual(errors,[]);
  console.log('PASS 75 star images, 450 action samples, world/guide, live shop and Continue at 900×420.');
 }finally{await ctx.close()}
}
module.exports={exerciseAnimals};
