const $=s=>document.querySelector(s), dialog=$('#pop'), page=$('article'), stage=$('#stage'), lobby=$('#lobby');
const get=n=>games.find(g=>g.team===n);
const star='<span aria-hidden="true" class="star"></span>';
let choice='',active=null,shuffled=[],origin,lastY;
try{choice=localStorage.getItem('omt-pick-v1')||''}catch{}
const picture=g=>'<img alt="" src="'+g.art+'">';
const card=g=>`<section class="card" style="--accent:${g.accent}" data-team="${g.team}">
<button class="cover" data-play="${g.team}" aria-label="Play ${g.name}">${picture(g)}<em><b>${g.hook}</b><span>▶ PLAY</span></em></button>
<span class="award" aria-label="My pick" hidden>${star}</span>
<div class="bottom"><div><button class="title" data-play="${g.team}">${g.name}</button><div class="by">Team ${g.team}</div></div>
<button class="info" data-info="${g.team}" aria-label="About ${g.name}">i</button></div></section>`;
$('#cards').innerHTML=games.map(card).join('');
function update(){
 for(const g of games) $('[data-team="'+g.team+'"] .award').hidden=choice!==g.team;
 $('#love').innerHTML=star+(choice===active?.team?'My pick':'Pick this');
}
function vote(n){
 choice=n===choice?'':n;
 try{localStorage.setItem('omt-pick-v1',choice)}catch{}
 update();
}
function modal(s,c){
 dialog.style.setProperty('--accent',c||'#ffd354');
 page.innerHTML=s;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
function dismiss(){if(dialog.open)dialog.close()}
dialog.addEventListener('click',e=>{if(e.target===dialog)dismiss()});
$('.close').onclick=dismiss;
dialog.onclose=()=>{if(active) $('iframe')?.focus()};
function file(g){return Uint8Array.from(atob(g.file),v=>v.charCodeAt(0))}
function play(g){
 dismiss();
 lastY=scrollY;origin=$('[data-play="'+g.team+'"]');
 active=g;update();lobby.hidden=true;stage.hidden=false;
 $('#playing').textContent=g.name;
 stage.style.setProperty('--accent',g.accent);
 let frame=document.createElement('iframe');
 frame.title=g.name;
 frame.allow='autoplay; fullscreen';
 frame.onload=()=>frame.focus();
 frame.srcdoc=new TextDecoder().decode(file(g));
 $('#cabinet').replaceChildren(frame);
}
function back(){
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 $('#cabinet').replaceChildren();
 stage.hidden=true;lobby.hidden=false;active=null;
 scrollTo(0,lastY);origin?.focus({preventScroll:true});
}
function download(g){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([file(g)],{type:'text/html'}));
 a.download=g.name.replace(/[^a-zA-Z]+/g,'-').replace(/-$/,'')+'.html';a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
function about(g){
 modal(`<div class="kicker">Team ${g.team} · ${g.genre}</div><h2>${g.name}</h2><p>${g.promise}</p>
 <h3>First move</h3><p>${g.first}</p><h3>Controls</h3><p>${g.keys}</p>
 <details><summary>Give me a hint</summary><p>${g.hint}</p></details>
 <div class="links"><button class="cta" ${active?'data-return':'data-play="'+g.team+'"'}>${active?'Back to game':'▶ Play'}</button>
 <button class="btn" data-down="${g.team}">Download HTML</button></div>
 <p><small>${file(g).length.toLocaleString('en-US')} bytes · Works offline · Progress saves in this browser when storage is available. A separate download may have a different save.</small></p>`,g.accent)
}
const ballot=()=>modal(`<h2>My pick</h2><p>${get(choice)?'You picked <strong>'+get(choice).name+'</strong>. Choose again to clear it.':'Which game would you go back for? Pick a favorite before you see the results.'}</p>
${games.map(g=>`<button aria-pressed="${choice===g.team}" class="item" data-vote="${g.team}">${picture(g)}<div>${g.name}<small>Team ${g.team}</small></div>${choice===g.team?'<span>'+star+'</span>':''}</button>`).join('')}
<p><small>Your choice stays in this browser and doesn’t change the standings.</small></p><button class="btn" data-modal="results">View results</button>`);
function log(){modal(`<div class="kicker">Behind the cabinets</div><h2>Jam log</h2>
<p>Five independent Codex contestants got the same prompt. Make a move that feels good immediately, then make me deal with what I just did.</p>
<h3>01 &nbsp; A very crowded pool hall</h3><p>Every first pitch involved billiards or pinball. Gumball got there first. The other four had to start over with a different core action.</p>
<h3>02 &nbsp; Prototype auditions</h3><p>I played all five early builds. I got a goblin to pay 18 for a glove he’d bought for 10, sank a dock by printing the same news twice and turned a lost sale into a wedding bouquet.</p>
<h3>03 &nbsp; The depth test</h3><p>Each team had to show how choices evolve, pit strategies against the same conditions and give me a later challenge to test. Each got a final round of feedback. Extra levels and longer timers earned no automatic credit.</p>
<h3>04 &nbsp; The rules</h3><p>One offline HTML file per game, up to 25,000,000 bytes including sound and art. Mouse and keyboard, with local saves. The arcade and its illustrated covers sit outside the limit.</p><p>We aimed for 30–45 minutes of voluntary play. I tested openings, later scenarios and retries in offline Chrome, including routes the teams supplied. I used accelerated game clocks for some action sequences. I also listened to samples of the sound effects. Human replay interest remains unmeasured.</p>
<button class="btn" data-modal="results">How scoring works</button>`)}
const categories=['Fun','Depth','Engagement','Onboarding','Originality','Art','Sound'],max=[25,25,20,15,5,5,5];
const sum=a=>a.reduce((x,y)=>x+y,0), depth=g=>g.score[1]+g.score[2];
function results(){
 modal(`<div class="kicker">Standings sealed</div><h2>Jam results</h2><p>Pick your favorite first or go straight to the verdict. The judge’s notes include spoilers.</p>
 <div class="stats">${categories.map((c,i)=>'<span>'+c+' · '+max[i]+'</span>').join('')}</div>
 <h3>35 / 45 to qualify</h3><p>The highest total wins among games that earn at least 35 points for depth and sustained engagement combined. If none qualify, the grand prize stays on the shelf.</p>
 <details><summary>What counts as depth?</summary><p>Can a good move backfire? Can two different plans win? Do the systems affect each other? Can skill change the outcome? Does the right play change as you progress? Each question is worth up to five points.</p><p>Engagement rewards new decisions in the middle, surprises late in a run, reasons to restart and the urge to keep going. Each is worth up to five. I didn’t give points just for adding more stages.</p></details>
 <small style="margin-top:18px">${get(choice)?'Your pick · '+get(choice).name:'No personal pick yet'}</small>
 <div class="links"><button class="cta" data-modal="reveal">Reveal results</button><button class="btn" data-modal="vote">My pick</button></div>`)
}
function reveal(){
 let ranked=[...games].sort((a,b)=>sum(b.score)-sum(a.score)||depth(b)-depth(a)),winner=ranked.find(g=>depth(g)>=35);
 modal(`<div class="kicker">Grand prize</div><h2>${winner?.name||'No qualifying entry'}</h2>
 <p>${winner?'Team '+winner.team+' · '+sum(winner.score)+'/100 · '+depth(winner)+'/45 for depth and engagement.':'No game cleared 35/45 for depth and engagement.'}</p>
 <small>Ranked by total score. Open a row for playtest notes. No human session times were measured.</small>
 ${ranked.map((g,i)=>`<details style="--accent:${g.accent}"><summary><span class="rhead"><b>${i+1}.</b>${g.name} ${choice===g.team?'★':''}<span>${sum(g.score)}</span></span></summary>
 <div class="stats">${g.score.map((v,i)=>'<span>'+categories[i]+' '+v+'/'+max[i]+'</span>').join('')}</div>
 <h3>${depth(g)}/45 · ${depth(g)>=35?'Qualified':'Below cutoff'}</h3><p>${g.note}</p>
 <small>${g.limit}</small><h3>From the test bench</h3><p>${g.test}</p><details><summary>Depth and replay evidence</summary><p>${g.evidence}</p>
 <h3>Depth</h3><small>${['Consequences','Multiple plans','Interacting rules','Skill','Progression'].map((label,i)=>label+' '+g.depth[i]+'/5').join(' · ')}</small>
 <h3>Engagement</h3><small>${['Middle game','Late surprises','Replay','Pull to continue'].map((label,i)=>label+' '+g.engagement[i]+'/5').join(' · ')}</small></details><div class="links"><button class="btn" data-play="${g.team}">Play ${g.name}</button></div></details>`).join('')}
 <p><small>★ marks your pick. The grand prize requires 35/45 for depth and engagement.</small></p>`)
}
function credits(){
 modal('<h2>Credits</h2><p>One More Turn · After Hours Arcade<br>Created with five independent Codex contestant chats. Each team built its own playable entry. OpenAI image generation provided the arcade artwork. The MIT license covers code only.</p><p>Display type in Jersey 10. Text in DM Sans. Both fonts are distributed under the SIL Open Font License.</p>'+licenses.map(([title,copy])=>'<details><summary>'+title+'</summary><pre>'+copy.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</pre></details>').join(''))
}
const menus={log,results,credits,vote:ballot,reveal};
document.addEventListener('click',e=>{
 const a=e.target.closest('button')?.dataset;if(!a){const card=e.target.closest('.card');if(card)play(get(card.dataset.team));return;}
 if(a.play)play(get(a.play));
 if(a.info)about(get(a.info));
 if(a.modal)menus[a.modal]();
 if(a.vote){vote(a.vote);ballot();$('[data-vote="'+a.vote+'"]').focus({preventScroll:true})}
 if(a.down)download(get(a.down));
 if('return' in a)dismiss();
});
$('#back').onclick=back;
$('#controls').onclick=()=>about(active);
$('#love').onclick=()=>{vote(active.team);$('iframe').focus()};
$('#expand').onclick=async()=>{
 try{document.fullscreenElement?await document.exitFullscreen():await stage.requestFullscreen()}catch{modal('<h2>Fullscreen</h2><p>Use your browser’s fullscreen option to expand the game.</p>')}
 $('iframe')?.focus()
};
$('#random').onclick=()=>{
 if(!shuffled.length){
   shuffled=games.slice();
   for(let i=shuffled.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]}
 }
 play(shuffled.pop())
};
update()
