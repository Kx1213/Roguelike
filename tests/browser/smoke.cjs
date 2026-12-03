const assert=require('node:assert/strict');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../../_site');
const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.webp':'image/webp'};
async function run(){
 const server=http.createServer((req,res)=>{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const filename=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!filename.startsWith(root+path.sep)||!fs.existsSync(filename)||!fs.statSync(filename).isFile()){res.writeHead(404).end();return}
  res.setHeader('Content-Type',mime[path.extname(filename)]||'application/octet-stream');fs.createReadStream(filename).pipe(res);
 });
 if(!process.argv[2])await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
 const url=process.argv[2]||'http://127.0.0.1:'+server.address().port+'/';
 let browser;
 try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL,headless:true});
  for(const [width,height,touch] of [[1280,800,false],[740,360,true]]){
   const ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch});
   const page=await ctx.newPage();page.setDefaultTimeout(10000);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
   page.on('requestfailed',r=>errors.push(r.url()+' '+r.failure()?.errorText));
   page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});
   await page.goto(url);
   await page.locator('#guest-enter').click();
   await page.locator('.recruit-card').first().click();
   await page.locator('#inspect-pane .primary').click();
   await page.waitForFunction(()=>document.body.dataset.lesson==='deploy'&&typeof ready!=='undefined'&&ready);
   const source=page.locator('#reserves [data-piece-key]').first();
   const origin=await source.boundingBox(),target=await page.locator('#grid .tile').nth(55).boundingBox();
   const from={x:origin.x+origin.width/2,y:origin.y+origin.height/2},to={x:target.x+target.width/2,y:target.y+target.height*.8};
   if(touch){
    const cdp=await ctx.newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[from]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[to]});
    await page.locator('.tile[data-reach="melee"]').first().waitFor();
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   }else{
    await page.mouse.move(from.x,from.y);await page.mouse.down();
    await page.mouse.move(to.x,to.y,{steps:8});
    await page.locator('.tile[data-reach="melee"]').first().waitFor();await page.mouse.up();
   }
   assert.equal(await page.locator('#grid .tile').count(),100);
   assert.equal(await page.locator('.tile[data-reach]').count(),0);
   await page.locator('#fight').click();
   await page.waitForFunction(()=>current.done,{},{timeout:90000});
   assert.equal(await page.evaluate(()=>current.done),'Victory');
   await page.locator('#coach-action').click();
   await page.locator('#menu').click();await page.locator('#open-settings').click();
   await page.locator('#language').selectOption('zh-CN');
   assert.equal(await page.locator('html').getAttribute('lang'),'zh-CN');
   assert.deepEqual(errors,[]);
   await ctx.close();console.log('PASS '+width+'×'+height+' '+(touch?'touch':'mouse')+' guest, recruit, legal drag/range, battle and language.');
  }
  if(!process.argv[2])await require('./animals.cjs').exerciseAnimals(browser,url);
 }finally{await browser?.close();server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
