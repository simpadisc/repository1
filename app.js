'use strict';
const motifs=[['buecher','Bücher'],['erdbeere','Erdbeeren'],['haus','Architektur'],['gedaechtnis','Gedächtnis'],['flugzeug','Reisen'],['tanzen','xamba'],['eislaufen','Eislaufen'],['tee','Tee'],['billard','Billard']];
const $=s=>document.querySelector(s), board=$('#board'), palette=$('#palette');
const rand=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const row=i=>Math.floor(i/9), col=i=>i%9, box=i=>Math.floor(row(i)/3)*3+Math.floor(col(i)/3);
const peers=Array.from({length:81},(_,i)=>Array.from({length:81},(_,j)=>j).filter(j=>i!==j&&(row(i)===row(j)||col(i)===col(j)||box(i)===box(j))));
const range=n=>Array.from({length:n},(_,i)=>i);
function options(a,i){let used=new Set(peers[i].map(j=>a[j]));return range(9).map(n=>n+1).filter(n=>!used.has(n))}
function countSolutions(a,limit=2){let i=-1,opts=null;for(let j=0;j<81;j++)if(!a[j]){let o=options(a,j);if(!o.length)return 0;if(opts===null||o.length<opts.length){i=j;opts=o;if(o.length===1)break}}if(i===-1)return 1;let count=0;for(let n of opts){a[i]=n;count+=countSolutions(a,limit-count);a[i]=0;if(count>=limit)break}return count}
function generate(level){const group=()=>rand([0,1,2]).flatMap(b=>rand([0,1,2]).map(r=>b*3+r));let nums=rand(range(9).map(x=>x+1)),rs=group(),cs=group();let solution=rs.flatMap(r=>cs.map(c=>nums[(r*3+Math.floor(r/3)+c)%9]));let givens=[...solution],target={leicht:45,mittel:36,schwer:28}[level],remaining=81;for(let i of rand(range(81))){if(remaining<=target)break;let v=givens[i];givens[i]=0;if(countSolutions([...givens])===1)remaining--;else givens[i]=v}return {solution,givens,values:[...givens],notes:range(81).map(()=>[]),history:[],level,seconds:0,won:false}}
if(typeof module!=='undefined')module.exports={generate,countSolutions};
let state,selected=-1,notesMode=false,wrong=new Set,installEvent=null;
try{state=JSON.parse(localStorage.getItem('bildersudoku-v1'));if(!state||!Array.isArray(state.values)||state.values.length!==81||!state.notes||!state.givens||!state.solution)state=null}catch{}
if(!state)state=generate('leicht');
selected=state.values.findIndex((v,i)=>!state.givens[i]&&!v);
function save(){try{localStorage.setItem('bildersudoku-v1',JSON.stringify(state))}catch{}}
function image(n){let el=document.createElement('img');el.src='bilder/'+motifs[n-1][0]+'.png';el.alt=motifs[n-1][1];el.draggable=false;return el}
function message(txt,type=''){let e=$('#status');e.textContent=txt;e.className='status '+type}
function render(){
 board.replaceChildren();
 state.values.forEach((v,i)=>{
  let b=document.createElement('button');b.type='button';b.className='cell';b.setAttribute('role','gridcell');b.setAttribute('aria-label','Zeile '+(row(i)+1)+', Spalte '+(col(i)+1)+': '+(v?motifs[v-1][1]:'frei')+(state.givens[i]?', vorgegeben':''));b.setAttribute('aria-selected',i===selected);
  b.classList.toggle('block',box(i)%2===0);b.classList.toggle('given',!!state.givens[i]);b.classList.toggle('filled',!!v);b.classList.toggle('related',selected!==-1&&peers[selected].includes(i));b.classList.toggle('same',selected!==-1&&!!v&&v===state.values[selected]);b.classList.toggle('selected',i===selected);b.classList.toggle('wrong',wrong.has(i));
  if(v)b.append(image(v));else if(state.notes[i].length){let grid=document.createElement('div');grid.className='note-grid';for(let n=1;n<=9;n++)grid.append(state.notes[i].includes(n)?image(n):document.createElement('span'));b.append(grid)}
  b.addEventListener('click',()=>choose(i));board.append(b);
 });
 palette.replaceChildren();motifs.forEach((m,i)=>{
  const n=i+1,count=state.values.filter(v=>v===n).length;let b=document.createElement('button');b.className='tile'+(count===9?' complete':'');b.title=m[1];b.setAttribute('aria-label',m[1]+', '+count+' von 9 verwendet');b.append(image(n));let label=document.createElement('span');label.textContent=m[1];let counter=document.createElement('span');counter.className='count';counter.textContent=count+'/9';b.append(label,counter);b.onclick=()=>place(n);palette.append(b);
 });
 let filled=state.values.filter(Boolean).length;$('#progressText').textContent=filled+' / 81';$('#progressBar').style.width=100*filled/81+'%';
 document.querySelectorAll('[data-level]').forEach(b=>{b.classList.toggle('active',b.dataset.level===state.level);b.setAttribute('aria-pressed',b.dataset.level===state.level)});
 $('#notes').setAttribute('aria-pressed',notesMode);$('#undo').disabled=!state.history.length||state.won;$('#erase').disabled=selected===-1||!!state.givens[selected]||state.won;$('#hint').disabled=state.won;$('#check').disabled=state.won;
 clock();save();
}
function choose(i){selected=i;wrong.clear();message(state.givens[i]?'Dieses Bild ist vorgegeben.':notesMode?'Notizen: Wähle mögliche Motive.':'Wähle ein Bild für dieses Feld.');render()}
function snapshot(){state.history.push({values:[...state.values],notes:state.notes.map(a=>[...a])});if(state.history.length>200)state.history.shift()}
function finish(){if(state.values.every((v,i)=>v===state.solution[i])){state.won=true;wrong.clear();message('Geschafft! Du hast das Bilder-Sudoku gelöst. 🎉','success');dialog('Großartig! 🎉','Du hast alle neun Motive richtig angeordnet. Zeit: '+$('#time').textContent+'.','Neues Spiel',()=>newGame(state.level),true);return true}return false}
function place(n){if(state.won)return;if(selected<0||state.givens[selected]){message('Bitte zuerst ein freies Feld auswählen.','error');return}if(notesMode&&n){if(state.values[selected]){message('Notizen sind nur in leeren Feldern möglich.');return}snapshot();let a=state.notes[selected];state.notes[selected]=a.includes(n)?a.filter(x=>x!==n):[...a,n];wrong.clear();message('Notiz geändert.');render();return}
 if(state.values[selected]===n&&!state.notes[selected].length)return;snapshot();state.values[selected]=n;state.notes[selected]=[];wrong.clear();
 if(n){for(let j of peers[selected])state.notes[j]=state.notes[j].filter(v=>v!==n);let duplicates=peers[selected].filter(j=>state.values[j]===n);if(duplicates.length){wrong=new Set([selected,...duplicates]);message('Dieses Motiv kommt hier bereits vor.','error')}else message('Bild eingesetzt.','success')}else message('Feld geleert.');finish();render()
}
function clock(){let s=state.seconds;$('#time').textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
setInterval(()=>{if(!document.hidden&&!state.won){state.seconds++;clock();save()}},1000);
function newGame(level){state=generate(level);selected=state.values.findIndex(v=>!v);wrong.clear();notesMode=false;message('Wähle ein freies Feld und ein Bild.');render()}
function requestGame(level){if(state.won||!state.history.length)newGame(level);else dialog('Neues Spiel beginnen?','Dein aktueller Spielstand wird ersetzt.','Neues Spiel',()=>newGame(level))}
$('#new').onclick=()=>requestGame(state.level);document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{if(b.dataset.level!==state.level)requestGame(b.dataset.level)});
$('#undo').onclick=()=>{let h=state.history.pop();if(!h)return;state.values=h.values;state.notes=h.notes;wrong.clear();message('Letzter Zug rückgängig gemacht.');render()};
$('#erase').onclick=()=>place(0);$('#notes').onclick=()=>{notesMode=!notesMode;message(notesMode?'Notizen aktiv – mögliche Bilder markieren.':'Notizen ausgeschaltet.');render()};
$('#hint').onclick=()=>{if(state.won)return;let i=selected;if(i<0||state.givens[i]||state.values[i]===state.solution[i])i=state.values.findIndex((v,j)=>v!==state.solution[j]);if(i<0)return;selected=i;notesMode=false;place(state.solution[i]);if(!state.won)message('Ein richtiges Bild wurde eingesetzt.','success')};
$('#check').onclick=()=>{wrong=new Set(state.values.map((v,i)=>v&&v!==state.solution[i]?i:-1).filter(i=>i>=0));if(wrong.size)message(wrong.size+' Bild'+(wrong.size===1?' ist':'er sind')+' an der falschen Stelle.','error');else message('Alles bisher richtig!','success');render()};
function dialog(title,txt,confirm,fn,hideCancel=false){let d=$('#dialog');$('#dialogTitle').textContent=title;$('#dialogMessage').textContent=txt;$('#confirm').textContent=confirm;$('#cancel').hidden=hideCancel;$('#cancel').onclick=()=>d.close();$('#confirm').onclick=()=>{d.close();fn?.()};if(!d.open)d.showModal()}
const installButton=$('#install');
const standalone=window.matchMedia('(display-mode: standalone)');
function refreshInstallButton(){installButton.hidden=standalone.matches||navigator.standalone===true}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;refreshInstallButton()});
window.addEventListener('appinstalled',()=>{installEvent=null;installButton.hidden=true});
standalone.addEventListener?.('change',refreshInstallButton);
refreshInstallButton();
installButton.onclick=async()=>{
 if(!window.isSecureContext||location.protocol==='file:'){
  dialog('JuliSoduko installieren','Öffne die App über eine HTTPS-Webadresse oder zum Testen über localhost. Eine lokal geöffnete HTML-Datei kann nicht als PWA installiert werden.','Verstanden',null,true);
  return;
 }
 if(installEvent){
  const promptEvent=installEvent;installEvent=null;
  try{await promptEvent.prompt();const choice=await promptEvent.userChoice;if(choice.outcome==='accepted')installButton.hidden=true;return}catch(error){console.warn('Installation:',error)}
 }
 dialog('JuliSoduko installieren','Auf iPhone oder iPad: in Safari auf Teilen und dann „Zum Home-Bildschirm“ tippen. Auf Android oder Desktop: im Browsermenü „App installieren“ oder „Zum Startbildschirm hinzufügen“ wählen, sofern angeboten.','Verstanden',null,true);
};
document.addEventListener('keydown',e=>{if($('#dialog').open||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key.startsWith('Arrow')){e.preventDefault();let i=selected<0?0:selected;let offset={ArrowUp:-9,ArrowDown:9,ArrowLeft:-1,ArrowRight:1}[e.key];choose((i+offset+81)%81);board.children[selected].focus()}else if(/^[1-9]$/.test(e.key))place(+e.key);else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();place(0)}});
render();if(state.won)message('Geschafft! Starte ein neues Spiel.','success');if('serviceWorker' in navigator&&window.isSecureContext&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(error=>console.warn('Offline-Funktionen konnten nicht aktiviert werden:',error));
