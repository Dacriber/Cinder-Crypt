{
const $=id=>document.getElementById(id), TXT={
 en:{only:"Windows only for now",pc:"Open this page on a Windows computer to download the game.",by:n=>`A game by ${n}`,short:v=>v,facts:v=>[["Version",v.version],["Date",day(v.date)],["System","Windows, 64-bit"],["Game language",v.languages.map(l=>({en:"English",pt:"Portuguese"})[l]).join(", ")],["File","CinderCrypt.exe, with nothing to install"],["Download",mb(v.download_size)],["Size on disk",mb(v.size)],["Build",v.build],["SHA-256",v.sha256]],meta:(v,d,s)=>`${v}, ${d}. ${s} MB.`,busy:p=>`Downloading: ${p}%`,unpack:"Preparing CinderCrypt.exe…",done:"CinderCrypt.exe is in your downloads folder. Open it to play.",fail:"The download did not finish. Check your connection and try again.",old:"This browser cannot unpack the game. Open the page in a recent Chrome, Edge or Firefox.",notes:"The patch notes did not load. Reload the page to try again."},
 pt:{only:"Por agora, só em Windows",pc:"Abre esta página num computador com Windows para descarregares o jogo.",by:n=>`Um jogo de ${n}`,short:v=>v,facts:v=>[["Versão",v.version],["Data",day(v.date)],["Sistema","Windows, 64 bits"],["Língua do jogo",v.languages.map(l=>({en:"Inglês",pt:"Português"})[l]).join(", ")],["Ficheiro","CinderCrypt.exe, sem nada para instalar"],["Download",mb(v.download_size)],["Espaço no disco",mb(v.size)],["Número da compilação",v.build],["SHA-256",v.sha256]],meta:(v,d,s)=>`${v}, ${d}. ${s} MB.`,busy:p=>`A descarregar: ${p}%`,unpack:"A preparar o CinderCrypt.exe…",done:"O CinderCrypt.exe está na tua pasta de transferências. Abre-o e desce à cripta.",fail:"O download não chegou ao fim. Verifica a ligação e tenta de novo.",old:"Este browser não consegue desempacotar o jogo. Abre a página num Chrome, Edge ou Firefox recente.",notes:"As crónicas não carregaram. Recarrega a página para tentar de novo."}};
let lang="en", latest=null, notes=null, say=null, busy=false;
// Phones and tablets cannot run the game yet; iPadOS presents itself as a Mac with a touch screen.
const phone=/Android|iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
if(phone) document.documentElement.classList.add("phone");
const mb=n=>Math.round(n/1e6)+" MB";
// Clips play only while on screen; with reduced motion they wait for the visitor to press play.
const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
const see=new IntersectionObserver(es=>{for(const e of es) e.isIntersecting?e.target.play().catch(()=>{}):e.target.pause()},{threshold:.25});
const watch=v=>{if(still) v.controls=true; else see.observe(v)};
const store={get(){try{return localStorage.getItem("cc-lang")}catch{return null}},set(v){try{localStorage.setItem("cc-lang",v)}catch{}}};
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const day=iso=>{const [y,m,d]=iso.split("-").map(Number);return new Date(y,m-1,d).toLocaleDateString(lang==="pt"?"pt-PT":"en-GB",{day:"numeric",month:"long",year:"numeric"})};
for(const e of document.querySelectorAll("[data-pt]")) e.dataset.en=e.textContent;
for(const e of document.querySelectorAll("[data-pt-label]")) e.dataset.enLabel=e.getAttribute("aria-label");
for(const e of document.querySelectorAll("[data-pt-href]")) e.dataset.enHref=e.getAttribute("href");

function status(){
  const T=TXT[lang], v=latest, m=$("meta");
  if(m) m.textContent = say ? say(T) : v ? (m.dataset.short!=null ? T.short(v.version) : T.meta(v.version,day(v.date),Math.round(v.download_size/1e6))) : "";
  if(phone){ if(m) m.textContent=T.pc; for(const b of document.querySelectorAll(".get")){b.textContent=T.only;if(b.tagName==="BUTTON") b.disabled=true} }
  $("by").hidden=!(v&&v.author); if(v&&v.author) $("by").textContent=T.by(v.author);
  if(v&&$("facts")) $("facts").replaceChildren(...T.facts(v).flatMap(([k,x])=>[el("dt",k),el("dd",x)]));
}
const changes=v=>{const body=el("div",null,"body");for(const g of v.groups){const c=el("div"),u=el("ul");u.append(...g[lang].map(x=>el("li",x)));c.append(el("h3",g.h[lang]),u);body.append(c)}return body};
const clips=v=>{const g=el("div",null,"grid clips");g.append(...(v.clips||[]).map(c=>{
  const a=el("figure"),x=el("video"); Object.assign(x,{src:`media/${c.file}.mp4`,poster:`media/${c.file}.jpg`,width:960,height:600,muted:true,loop:true,playsInline:true,preload:"none"});
  x.setAttribute("aria-label",c[lang]); a.append(x,el("figcaption",c[lang])); watch(x); return a})); return g};
function drawNotes(){
  const now=$("latest"), old=$("older");
  if(notes===false) for(const b of [now,old]) if(b) b.replaceChildren(el("p",TXT[lang].notes,"lead"));
  if(!notes) return;
  if(now){$("version").textContent=notes[0].version;$("name").textContent=notes[0].title[lang];now.replaceChildren(clips(notes[0]),changes(notes[0]))}
  if(old){
    const was=[...old.querySelectorAll("details")].map(d=>d.open);
    old.replaceChildren(...notes.slice(1).map((v,i)=>{
      const d=el("details",null,"v"), s=el("summary"), t=el("time",day(v.date)); d.open=was.length?was[i]:i===0; t.dateTime=v.date;
      s.append(el("b",v.version),el("span",v.title[lang],"name"),t); d.append(s,changes(v)); return d}));
  }
}
function setLang(l){
  lang=l; document.documentElement.lang=l==="pt"?"pt-PT":"en";
  for(const e of document.querySelectorAll("[data-pt]")) e.textContent=e.dataset[l];
  for(const e of document.querySelectorAll("[data-pt-label]")) e.setAttribute("aria-label",l==="pt"?e.dataset.ptLabel:e.dataset.enLabel);
  $("en").setAttribute("aria-pressed",l==="en"); $("pt").setAttribute("aria-pressed",l==="pt");
  for(const e of document.querySelectorAll("[data-pt-href]")) e.href=l==="pt"?e.dataset.ptHref:e.dataset.enHref;
  status(); drawNotes();
}
for(const l of ["en","pt"]) $(l).onclick=()=>{store.set(l);setLang(l)};
const saved=store.get(), first=(navigator.languages&&navigator.languages[0]||navigator.language||"en").toLowerCase();
setLang(saved==="en"||saved==="pt"?saved:first.startsWith("pt")?"pt":"en");

const json=async f=>{const r=await fetch(f,{cache:"no-cache"});if(!r.ok)throw new Error(f+" "+r.status);return r.json()};
json("version.json").then(v=>{latest=v;status()}).catch(()=>{});
if($("latest")||$("older")) json("patch-notes.json").then(n=>{notes=n;drawNotes()}).catch(()=>{notes=false;drawNotes()});

// GitHub keeps no file over 100 MB, so the game is stored compressed and becomes a plain .exe again here.
async function download(){
  if(busy) return; busy=true; $("get").disabled=true;
  const bar=$("bar"), show=f=>{say=f;status()};
  try{
    if(!("DecompressionStream" in window)){show(t=>t.old);return}
    latest=latest||await json("version.json"); const v=latest;
    bar.hidden=false; bar.value=0; show(t=>t.busy(0));
    const r=await fetch(v.file+"?v="+v.build); if(!r.ok) throw new Error("HTTP "+r.status);
    let got=0,last=0;
    const count=new TransformStream({transform(c,ctl){got+=c.byteLength;const p=Math.min(100,Math.floor(got/v.download_size*100));if(p!==last){last=p;bar.value=p/100;show(p<100?t=>t.busy(p):t=>t.unpack)}ctl.enqueue(c)}});
    const data=await new Response(r.body.pipeThrough(count).pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
    const hash=[...new Uint8Array(await crypto.subtle.digest("SHA-256",data))].map(b=>b.toString(16).padStart(2,"0")).join("");
    if(hash!==v.sha256) throw new Error("The file does not match");
    const a=el("a"); a.href=URL.createObjectURL(new Blob([data],{type:"application/octet-stream"})); a.download="CinderCrypt.exe"; document.body.append(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),60000);
    show(t=>t.done); if($("help")) $("help").hidden=false;
  }catch(e){console.error(e);show(t=>t.fail)}
  finally{busy=false;bar.hidden=true;$("get").disabled=false}
}
if($("get")) $("get").onclick=download;
if($("get2")) $("get2").onclick=()=>{scrollTo({top:0});download()};
for(const v of document.querySelectorAll("video")) watch(v);
}
