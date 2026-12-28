/* Liga o app ao login, à sincronização, aos áudios gravados e ao pedido manual de IA. */
(()=>{
const el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
let base=null,user=null,go;const logged=new Promise(r=>go=r);
/* tela de entrada */
const gate=el("div",{id:"gate",hidden:true}),msg=el("p",{id:"gmsg"});msg.setAttribute("role","status");
const show=()=>{gate.hidden=false;document.querySelector("main").inert=true;document.querySelector("header").inert=true},hide=()=>{gate.hidden=true;document.querySelector("main").inert=false;document.querySelector("header").inert=false};
const LOGIN={"auth/popup-blocked":"O navegador bloqueou a janela do Google. Libere pop-ups para este site e tente de novo.","auth/popup-closed-by-user":"A janela foi fechada antes de terminar. Tente de novo.","auth/cancelled-popup-request":"","auth/network-request-failed":"Sem conexão com o Google. A rede em que você está pode bloquear este acesso.","auth/unauthorized-domain":"Este endereço ainda não foi autorizado no Firebase (Authentication, Configurações, Domínios autorizados)."};
addEventListener("DOMContentLoaded",()=>{document.body.append(gate);
 if(!self.FIREBASE_CONFIG||!self.Base){gate.append(el("div",{className:"gin"},el("h1",{textContent:"Meu inglês"}),el("p",{textContent:"Falta ligar o banco de dados. Preencha o arquivo config.js com os dados do Firebase."})));show();return}
 const b=el("button",{className:"go",textContent:"Entrar com o Google"});b.onclick=async()=>{b.disabled=true;msg.textContent="";try{await base.login()}catch(e){msg.textContent=LOGIN[e.code]??"Não consegui entrar. Tente de novo."}b.disabled=false};
 gate.append(el("div",{className:"gin"},el("h1",{textContent:"Meu inglês"}),el("p",{textContent:"Entre com a mesma conta em todos os aparelhos. Suas aulas, cartões e testes ficam sincronizados."}),b,msg));
 base=Base.start(self.FIREBASE_CONFIG,self.FIREBASE_EMU);if(self.FIREBASE_EMU)self.__base=base;
 base.onUser(u=>{if(u){if(user&&user.uid!==u.uid)return location.reload();user=u;hide();const w=document.getElementById("conta");if(w)w.textContent=u.email||"conta Google";go(u)}else if(user)location.reload();else show()})});
/* banco: mesma forma que o app já usa */
const once=()=>{try{return localStorage.getItem("sync-"+user.uid)==="1"}catch{return false}};
const db={doc:p=>({set:v=>{base.set(p,v).catch(err);return Promise.resolve()},delete:()=>{base.del(p).catch(err);return Promise.resolve()}}),
 collection:p=>({onSnapshot:(ok,bad)=>{let live=false,tm=0,lastS=null;
  const give=(s,cache)=>ok({docs:s.docs,metadata:{fromCache:cache}});
  return base.watch(p,s=>{lastS=s;if(!s.metadata.fromCache){live=true;clearTimeout(tm);try{localStorage.setItem("sync-"+user.uid,"1")}catch{}give(s,false)}
   else{give(s,!live);/* sem internet: só confia na cópia local se este aparelho já sincronizou */if(!live&&!tm&&once())tm=setTimeout(()=>{if(!live){live=true;give(lastS,false)}},navigator.onLine?5000:300)}},bad)}})};
function err(){const s=document.getElementById("status");if(s)s.textContent="Não consegui salvar a última mudança na nuvem. Confira a internet e recarregue."}
/* voz: áudio gravado quando existe; senão, a voz do aparelho */
const cy=t=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)};
const homem=()=>self.voz?.()==="george",have=new Set(self.AUDIOS||[]),haveG=new Set(self.AUDIOS_G||[]),au=new Audio;au.preload="auto";let tk=0,kill=null,lineF=null,rate=1;
const cut=c=>{tk++;const k=kill;kill=null;au.pause();try{speechSynthesis.cancel()}catch{}k?.({code:c})};
const spoken=(t,r)=>new Promise((ok,no)=>{if(!("speechSynthesis"in self))return no({code:"unavailable"});const u=new SpeechSynthesisUtterance(t),v=speechSynthesis.getVoices();u.lang="en-GB";const gb=v.filter(x=>/en[-_]GB/i.test(x.lang)),M=/\b(male|daniel|george|ryan|thomas|arthur|oliver)\b/i,m=gb.find(x=>M.test(x.name)===homem())||gb[0]||v.find(x=>/^en/i.test(x.lang));if(m)u.voice=m;u.rate=r;u.onend=ok;u.onerror=e=>no({code:e.error});speechSynthesis.speak(u)});
const filed=(k,r)=>new Promise((ok,no)=>{au.onended=ok;au.onerror=()=>no({code:"file"});au.src="audio/"+(homem()&&haveG.has(k)?"g/":"")+k+".mp3";au.preservesPitch=true;au.defaultPlaybackRate=au.playbackRate=r;au.play().catch(e=>no({code:e.name==="AbortError"?"stopped":"file"}))});
const tts={speak:(x,o={})=>{cut("replaced");const my=tk,l=typeof x==="string"?[{text:x}]:x;rate=o.rate||1;
  return new Promise((ok,no)=>{kill=no;(async()=>{for(const it of l){if(my!==tk)return;lineF?.({id:it.id});const t=it.text.trim(),k=cy(t);if(have.has(k))try{await filed(k,rate)}catch(e){if(my!==tk)return;await spoken(t,rate)}else await spoken(t,rate)}if(my===tk){kill=null;ok()}})().catch(e=>{if(my===tk){kill=null;no(e)}})})},
 stop:async()=>cut("stopped"),onLine:f=>{lineF=f},setRate:r=>{rate=r;au.playbackRate=r}};
/* IA sem custo: copiar o pedido, colar em qualquer IA e trazer a resposta */
const parse=t=>{const a=t.indexOf("{"),b=t.lastIndexOf("}");if(a<0||b<a)throw 0;const s=t.slice(a,b+1);try{return JSON.parse(s)}catch{return JSON.parse(s.replace(/[“”]/g,'"').replace(/,\s*([}\]])/g,"$1"))}};
const ask=(p,o={})=>new Promise((ok,no)=>{const d=el("dialog",{className:"ia"}),ta=el("textarea",{id:"iares",placeholder:"Cole aqui a resposta inteira"}),m=el("p",{className:"soft"}),c=el("button",{className:"go",textContent:"1. Copiar pedido",type:"button"}),u=el("button",{textContent:"3. Usar resposta",type:"button"}),x=el("button",{className:"quiet",textContent:"Cancelar",type:"button"}),pre=el("textarea",{value:p,readOnly:true});
 m.setAttribute("role","status");ta.setAttribute("aria-label","Resposta da IA");pre.setAttribute("aria-label","Pedido");
 c.onclick=async()=>{try{await navigator.clipboard.writeText(p);m.textContent="Copiado. Agora cole na IA."}catch{det.open=true;pre.select();m.textContent="Copie o texto selecionado."}};
 const det=el("details",{},el("summary",{textContent:"Ver o pedido"}),pre);let done=false;const end=f=>{done=true;d.close();d.remove();f()};
 u.onclick=()=>{try{const v=parse(ta.value);end(()=>ok(v))}catch{m.textContent="Não entendi essa resposta. Copie a mensagem inteira da IA, da primeira chave { até a última }."}};
 x.onclick=()=>end(()=>no({code:"cancelled"}));d.addEventListener("close",()=>{if(!done)end(()=>no({code:"cancelled"}))});
 d.append(el("h2",{textContent:o.title||"Pedir para uma IA"}),c,el("p",{innerHTML:o.step2||'<b>2.</b> Cole em um app de IA de sua escolha, como <a href="https://claude.ai/new" target="_blank" rel="noopener">Claude</a>, <a href="https://chatgpt.com" target="_blank" rel="noopener">ChatGPT</a> ou <a href="https://gemini.google.com" target="_blank" rel="noopener">Gemini</a>, e copie a resposta.'}),ta,el("div",{className:"row"},u,x),m,det);
 document.body.append(d);d.showModal()});
self.pedirIA=ask;
const caps={db:()=>logged.then(()=>db),user:()=>logged.then(u=>({id:async()=>u.uid})),tts:async()=>tts,sample:async()=>({json:p=>ask(p)})};
self.claude={use:n=>caps[n]?caps[n]():Promise.resolve(null)};
self.conta={sair:()=>base.logout()};
/* instalar no aparelho e funcionar sem internet */
let inst=null;addEventListener("beforeinstallprompt",e=>{e.preventDefault();inst=e;const b=document.getElementById("inst");b.textContent="Instalar neste aparelho";b.hidden=false;b.onclick=async()=>{b.hidden=true;await inst.prompt()}});
if("serviceWorker"in navigator&&location.protocol!=="file:")addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
})();
