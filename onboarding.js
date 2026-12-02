// The practice expedition gets its own save slot. The guest's normal voyage uses
// the original save key so existing local expeditions survive the account update.
const clientConfig = {
 apiKey:'AIzaSyBS_vNWI2D2cCWpwWQ3buZ0zhpDh5RaIIo',
 authDomain:'the-second-move.firebaseapp.com', projectId:'the-second-move',
 appId:'1:292255591645:web:6e376d4164e819c1ecff34',
 databaseURL:'https://the-second-move-default-rtdb.asia-southeast1.firebasedatabase.app'
};
const sessionKey='second-move-entry';
let player=null, registration=false, authPromise, entryAttempt=0, normalSaveKey=legacyRunKey;
const memorySession=new Map();
function sessionValue(key,value){
 if(value!==undefined)memorySession.set(key,value);
 try{
  if(value===null)sessionStorage.removeItem(key);
  else if(value!==undefined)sessionStorage.setItem(key,value);
  return sessionStorage.getItem(key);
 }catch{return memorySession.get(key)}
}
function firebaseClient(){
 if(!authPromise)authPromise=Promise.all([
  import('https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js'),
  import('https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js')
 ]).then(async ([app,sdk])=>{
  const auth=sdk.initializeAuth(app.initializeApp(clientConfig),{
   persistence:[sdk.browserSessionPersistence,sdk.inMemoryPersistence]
  });
  await auth.authStateReady();
  return {auth,sdk};
 }).catch(error=>{authPromise=null;throw error});
 return authPromise;
}
async function cloudLesson(user,write=false){
 const token=await user.getIdToken();
 const url=new URL(clientConfig.databaseURL+'/tutorial/'+encodeURIComponent(user.uid)+'.json');
 url.searchParams.set('auth',token);
 const response=await fetch(url,{method:write?'PUT':'GET',body:write?'true':undefined,
  cache:'no-store',signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw Error('progress-unavailable');
 return (await response.json())===true;
}
function localCompletion(id,value){
 const key='second-move-trained:'+id;
 try{if(value)localStorage.setItem(key,value);return localStorage.getItem(key)}catch{return null}
}
function authMessage(error){
 switch(error.code){
 case 'auth/invalid-credential': case 'auth/wrong-password': case 'auth/user-not-found':
  return 'Check your email and password.';
 case 'auth/weak-password': case 'auth/password-does-not-meet-requirements':
  return 'Choose a stronger password with at least six characters.';
 case 'auth/email-already-in-use':return 'This email already has an account. Sign in to continue.';
 case 'auth/invalid-email':return 'Enter a valid email address.';
 case 'auth/too-many-requests':return 'Too many attempts. Try again later.';
 default:return 'Could not connect to your account. Try again or play as guest.';
 }
}
function setEntryBusy(busy){
 el('account-submit').disabled=busy;el('account-toggle').disabled=busy;
 el('account-email').disabled=busy;el('account-password').disabled=busy;
}
function showEntry(){
 el('entry-status').textContent='';
 el('entry-language').value=el('language').value;
 el('account-password').value='';
 if(!el('entry').open)el('entry').showModal();
}
function resetPlayView(){
 closePanel();clearPieceDrag();previousView='trial';
 restoreTrial();run=loadRun();
 if(run&&['battle','boss'].includes(run.phase))beginRunBattle();else drawMap();
}
function enterExpedition(){
 tutorialActive=false;delete document.body.dataset.lesson;
 el('coach').hidden=true;
 el('trial').insertBefore(el('coach'),el('board').parentElement);
 runKey=normalSaveKey;resetPlayView();
}
function startPractice(){
 tutorialActive=true;runKey=normalSaveKey+':rehearsal';
 run=loadRun();
 if(!run||!['recruit','battle','debrief'].includes(run.phase)){
  run=newExpedition();run.gold=1;run.offers=['brindle'];
  for(const id of ['mara','rook']){
   const key=mintPiece(run,id);run.field[run.field.indexOf(null)]=key;run.formation[key]=[id==='mara'?3:6,9];
  }
  persist();
 }
 if(run.phase==='battle'){beginRunBattle();return}
 if(run.phase==='debrief'){
  showView('expedition');el('run-content').replaceChildren();
 }else drawMap();
 refreshLesson();
}
function beginPracticePatrol(){
 run.trail=[choicesAt(run)[0].lane];run.phase='battle';persist();beginRunBattle();
}
function practiceFrontReady(){
 return current.units.some(u=>u.id==='brindle'&&u.y===frontRow);
}
const lessonLines={
 recruit:'I’m Brindle. Tap my portrait, read Prop Wall, then recruit me for one gold. I’ll hold the front.',
 deploy:'Drag me to the glowing front line on your half. Mara and Rook can work together from the back.',
 engage:'That’s my spot. Press Engage. Watch Rook fire a cover shot whenever Mara’s hive releases a beetle.',
 battle:'Watch the beetles and cover shots. Your crew attacks on its own and casts when its mana fills.',
 debrief:'You’re ready for the quay. Choose a route, earn gold, and look for recruits whose skills work together.'
};
function refreshLesson(){
 if(!tutorialActive)return;
 const shop=run.phase==='recruit',done=run.phase==='debrief';
 const step=done?'debrief':shop?'recruit':current.on?'battle':practiceFrontReady()?'engage':'deploy';
 document.body.dataset.lesson=step;
 const coach=el('coach'),host=el('trial').hidden?el('run-content'):el('trial');
 if(coach.parentElement!==host){
  if(host===el('trial'))host.insertBefore(coach,el('board').parentElement);
  else host.prepend(coach);
 }
 coach.hidden=false;el('coach-line').textContent=lessonLines[step];
 el('coach-action').hidden=!(done||step==='deploy');
 el('coach-action').textContent=done?'Enter the expedition':'Place Brindle';
 if(!shop&&!done)el('fight').disabled=step!=='engage'||!ready;
}
async function finishPractice(){
 if(!tutorialActive||run.phase!=='debrief')return;
 const user=player;
 if(user){
  el('coach-action').disabled=true;
  el('coach-line').textContent='Saving your training record…';
  localCompletion(user.uid,'pending');
  try{await cloudLesson(user,true);localCompletion(user.uid,'synced')}
  catch{el('sync-status').hidden=false}
  el('coach-action').disabled=false;
 }else sessionValue('second-move-guest-trained','1');
 try{localStorage.removeItem(runKey)}catch{}
 enterExpedition();
}
el('coach-portrait').onclick=()=>{
 if(run.phase==='recruit')inspectHero('brindle',{offer:0});
 else inspectHero('brindle',{unit:current.units.find(u=>u.id==='brindle')});
};
el('coach-action').onclick=()=>{
 if(run?.phase==='debrief')return finishPractice();
 if(document.body.dataset.lesson==='deploy'){
  const key=rosterKeys(run).find(k=>run.pieces[k].hero==='brindle');
  const x=centerColumns.find(x=>!current.units.some(u=>u.x===x&&u.y===frontRow))??centerColumns[0];
  placePiece(key,x,frontRow);
 }
};
async function enterPlayer(user,attempt){
 let trained=false;
 if(user){
  const cached=localCompletion(user.uid);
  trained=!!cached;
  if(cached==='pending'){
   try{await cloudLesson(user,true);localCompletion(user.uid,'synced')}catch{}
  }else if(!cached){
   trained=await cloudLesson(user);
   if(trained)localCompletion(user.uid,'synced');
  }
 }else trained=sessionValue('second-move-guest-trained')==='1';
 if(attempt!==entryAttempt)return;
 el('sync-status').hidden=!user||localCompletion(user.uid)!=='pending';
 player=user;normalSaveKey=user?legacyRunKey+':'+user.uid:legacyRunKey;
 sessionValue(sessionKey,user?'account':'guest');
 el('account-password').value='';el('entry').close();setEntryBusy(false);
 el('account-exit').textContent=user?'Sign out':'Leave guest mode';
 if(trained)enterExpedition();else startPractice();
}
el('entry').addEventListener('cancel',e=>e.preventDefault());
el('entry-language').onchange=()=>{
 el('language').value=el('entry-language').value;el('language').dispatchEvent(new Event('change'));
};
el('account-toggle').onclick=()=>{
 registration=!registration;
 el('account-submit').textContent=registration?'Create account':'Sign in';
 el('account-toggle').textContent=registration?'Sign in':'Create account';
 el('account-password').autocomplete=registration?'new-password':'current-password';
 el('account-password').minLength=registration?6:1;
 el('entry-status').textContent='';
};
el('entry-form').onsubmit=async e=>{
 e.preventDefault();if(el('account-submit').disabled)return;
 const attempt=++entryAttempt,email=el('account-email').value.trim(),password=el('account-password').value;
 setEntryBusy(true);el('entry-status').textContent='Connecting…';
 try{
  const {auth,sdk}=await firebaseClient();
  if(attempt!==entryAttempt)return;
  const method=registration?sdk.createUserWithEmailAndPassword:sdk.signInWithEmailAndPassword;
  const {user}=await method(auth,email,password);
  // New users have no cloud record yet. If checking progress fails after signup,
  // the account already exists and the next attempt should be a sign-in.
  if(registration){el('account-toggle').onclick()}
  await enterPlayer(user,attempt);
 }catch(error){if(attempt===entryAttempt)el('entry-status').textContent=authMessage(error)}
 finally{if(attempt===entryAttempt)setEntryBusy(false)}
};
el('guest-enter').onclick=()=>enterPlayer(null,++entryAttempt);
el('account-exit').onclick=async ()=>{
 if(player){
  try{const {sdk,auth}=await firebaseClient();await sdk.signOut(auth)}
  catch{el('account-exit').textContent='Could not sign out. Try again.';return}
 }
 ++entryAttempt;sessionValue(sessionKey,null);sessionValue('second-move-guest-trained',null);
 player=null;tutorialActive=false;run=null;mode='trial';current.on=false;closePanel();drawMap();showEntry();
};
async function restoreEntry(){
 showEntry();const saved=sessionValue(sessionKey),attempt=++entryAttempt;
 if(saved==='guest'){await enterPlayer(null,attempt);return}
 if(saved!=='account')return;
 setEntryBusy(true);el('entry-status').textContent='Connecting…';
 try{
  const {auth}=await firebaseClient();
  if(auth.currentUser)await enterPlayer(auth.currentUser,attempt);
  else if(attempt===entryAttempt){sessionValue(sessionKey,null);el('entry-status').textContent=''}
 }catch(error){if(attempt===entryAttempt)el('entry-status').textContent=authMessage(error)}
 finally{if(attempt===entryAttempt)setEntryBusy(false)}
}
restoreEntry();
