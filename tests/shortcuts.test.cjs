const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../interface.js'),'utf8');
const start=source.indexOf('function gameShortcut('),end=source.indexOf("document.addEventListener('keydown',gameShortcut)",start);
test('the battlefield shortcut respects overlays, focus and the current screen',()=>{
 const state={modal:false,inert:false,disabled:false,view:'trial',control:false,fights:0,menus:0};
 const context=vm.createContext({document:{body:{dataset:state},querySelector:()=>state.modal},openPanel:()=>state.menus++,
  el:id=>id==='trial'?{inert:state.inert}:{disabled:state.disabled,hidden:false,click:()=>state.fights++}});
 vm.runInContext(source.slice(start,end),context);
 function press(code){let handled=false;context.gameShortcut({code,key:code,target:{closest:()=>state.control},preventDefault(){handled=true}});return handled}
 for(const change of [{modal:true},{control:true},{view:'expedition'},{view:'guide'},{inert:true},{disabled:true}]){
  const key=Object.keys(change)[0],before=state[key];Object.assign(state,change);assert.equal(press('Space'),false);state[key]=before;
 }
 assert.equal(state.fights,0);assert.ok(press('Space'));assert.equal(state.fights,1);
 state.modal=true;assert.equal(press('Escape'),false);state.modal=false;assert.ok(press('Escape'));assert.equal(state.menus,1);
});
