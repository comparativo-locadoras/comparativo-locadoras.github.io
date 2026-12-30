{
const sb=supabase.createClient(CONFIG.url,CONFIG.chave,{auth:{flowType:'implicit'}});
const AQUI=location.origin+location.pathname;
const volta=new URLSearchParams(location.hash.slice(1));
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const CO=[['localiza','Localiza','#0a7a45'],['movida','Movida','#f47a1f'],['unidas','Unidas','#3550c8'],['foco','Foco','#c8102e'],['movami','Movami','#a67c00'],['carmoov','Carmoov','#1590d8']];
const G='A B C CE CS F FS FH FX FA AP G GC GI GH GX L LE LY HC HM SV GR GP LP GS NX NP GY P RX U US VP V T'.split(' '),gn=g=>g=='AP'?'AP (BYD)':g;
const RULES=[['local','Local de retirada','text'],['data','Data de retirada','text'],['hora','Horário','text'],['diarias','Número de diárias','text'],['protecao','Proteção e taxas','text']];
const VIEWS=['tabela','linhas','colar','torres','montanha','pesquisa','pessoas'];
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),br=s=>s.split('-').reverse().join('/');
const n2=v=>v.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}),rs=v=>'R$ '+n2(v);
const num=v=>typeof v=='number'&&isFinite(v);
let me=null,edita=false,dest=[],days={},cfg={},maps={},cur=null,ready=false,undo=[],queue=Promise.resolve();
const P=(d=cur)=>days[d]?.prices||{};
const vals=g=>CO.map(c=>[c,P()[g]?.[c[0]]]).filter(x=>num(x[1]));
function rate(g){const v=vals(g),o={};if(v.length<2)return o;const a=v.map(x=>x[1]),lo=Math.min(...a),hi=Math.max(...a);v.forEach(([c,x])=>o[c[0]]=lo==hi?'tie':x==lo?'ok':x==hi?'bad':'mid');return o}
function stats(){const s={n:0,ok:0,bad:0,tie:0,gap:null};for(const g of G){const r=rate(g).localiza;if(!r)continue;s.n++;if(s[r]!=null)s[r]++;
 const mine=P()[g].localiza,o=vals(g).filter(x=>x[0][0]!='localiza').sort((a,b)=>a[1]-b[1])[0],d=mine-o[1];if(d>0&&(!s.gap||d>s.gap.d))s.gap={d,g,c:o[0][1]}}return s}
function headline(s){if(!s.n)return Object.keys(P()).some(g=>vals(g).length)?'Ainda sem grupos para comparar com a Localiza':'Nenhum preço lançado em '+br(cur);
 return s.bad>=s.ok?`Localiza é a mais cara em ${s.bad} de ${s.n} grupos comparados`:`Localiza é a mais barata em ${s.ok} de ${s.n} grupos comparados`}
const show=v=>num(v)?n2(v):v=='nf'?'n/e':'';
$('grid').innerHTML='<thead><tr><th class="name">Grupo</th>'+CO.map(c=>`<th data-h="${c[0]}" style="background:${c[2]}">${c[1]}</th>`).join('')+'</tr></thead><tbody>'+G.map(g=>`<tr id="r-${g}"><th class="name" scope="row">${gn(g)}</th>`+CO.map(c=>`<td><input id="c-${g}-${c[0]}" data-g="${g}" data-c="${c[0]}" inputmode="text" autocomplete="off" aria-label="${gn(g)}, ${c[1]}" disabled></td>`).join('')+'</tr>').join('')+'</tbody>';
$('grp').innerHTML=G.map(g=>`<option value="${g}">${gn(g)}</option>`).join('');$('grp').value='B';
$('co').innerHTML=CO.slice(1).map(c=>`<option value="${c[0]}">${c[1]}</option>`).join('');
$('rules').innerHTML=RULES.map(r=>`<label>${r[1]}<input class="f" id="q-${r[0]}" data-q="${r[0]}" placeholder="A definir"></label>`).join('');
$('map').innerHTML=G.map(g=>`<label>${gn(g)}<input class="f" id="m-${g}" data-m="${g}" autocomplete="off"></label>`).join('');
function drawTable(){const has=G.some(g=>vals(g).length),all=$('empty').checked||!has,vd=CO.filter(c=>!G.some(g=>P()[g]?.[c[0]]!=null)).map(c=>c[0]);$('grid').classList.toggle('all',all||CO.length-vd.length>4);document.querySelectorAll('[data-h]').forEach(h=>h.classList.toggle('void',vd.includes(h.dataset.h)));for(const g of G){const r=rate(g);let any=false;for(const c of CO){const i=$(`c-${g}-${c[0]}`),v=P()[g]?.[c[0]];if(v!=null)any=true;if(document.activeElement!==i)i.value=show(v);i.disabled=!ready||!edita;i.parentNode.className=(r[c[0]]||'')+(vd.includes(c[0])?' void':'')}
 $('r-'+g).hidden=!(all||any||$('r-'+g).contains(document.activeElement))}}
const panels=()=>G.filter(g=>vals(g).length>($('solo').checked?0:1));
function sub(g){const a=vals(g).map(x=>x[1]),lo=Math.min(...a),hi=Math.max(...a);return a.length<2?'Sem comparação':lo==hi?'Empate':`Diferença de ${rs(hi-lo)} (${Math.round((hi-lo)/lo*100)}%)`}
function drawTowers(){const p=panels();$('tw').innerHTML=p.map(g=>{const v=vals(g),hi=Math.max(...v.map(x=>x[1]));return `<div class="p${v.length>3?' wide':''}"><h3>${gn(g)}</h3><small>${sub(g).replace('Diferença de','Dif.')}</small><div class="cols">${v.map(([c,x])=>`<div class="c" title="${c[1]}: ${rs(x)}">${n2(x)}<i style="height:${(x/hi*84).toFixed(1)}%;background:${c[2]}"></i></div>`).join('')}</div><div class="nm">${v.map(([c])=>`<span>${c[1]}</span>`).join('')}</div></div>`}).join('')||'<p class="mut">As torres aparecem quando houver pelo menos dois preços no mesmo grupo.</p>'}
function drawArea(){const s=$('area'),W=s.clientWidth;if(!W)return;const H=340,g=$('grp').value,ds=Object.keys(days).sort().filter(d=>CO.some(c=>num(P(d)[g]?.[c[0]]))),on=CO.filter(c=>ds.some(d=>num(P(d)[g]?.[c[0]])));
 $('aleg').innerHTML=on.map(c=>`<span><i style="background:${c[2]}"></i>${c[1]}</span>`).join('');
 if(ds.length<2){s.innerHTML='';s.style.height='0';$('tip').textContent=ds.length?'Há só um dia com preço neste grupo. A montanha se forma a partir do segundo dia.':'Nenhum preço salvo neste grupo.';$('aleg').innerHTML='';return}
 s.style.height=H+'px';const hi=Math.max(...ds.flatMap(d=>on.map(c=>P(d)[g]?.[c[0]]).filter(num))),st=[10,20,50,100,200,500,1000].find(x=>hi/x<=5)||1000,top=Math.ceil(hi/st)*st,t0=+new Date(ds[0]+'T12:00'),t1=+new Date(ds.at(-1)+'T12:00'),x=d=>52+(new Date(d+'T12:00')-t0)/(t1-t0)*(W-76),y=v=>300-v/top*284;
 let o='';for(let v=0;v<=top;v+=st)o+=`<path d="M52 ${y(v)}H${W-24}" stroke="var(--line)"/><text x="46" y="${y(v)+4}" text-anchor="end" font-size="13" fill="var(--mut)">${v.toLocaleString('pt-BR')}</text>`;
 const k=Math.ceil(ds.length/Math.max(2,Math.floor(W/90)));ds.forEach((d,i)=>{if(i%k==0)o+=`<text x="${x(d)}" y="324" text-anchor="middle" font-size="13" fill="var(--mut)">${br(d).slice(0,5)}</text>`});
 for(const c of on){const q=ds.filter(d=>num(P(d)[g]?.[c[0]])),l=q.map(d=>x(d)+' '+y(P(d)[g][c[0]])).join('L');o+=`<path d="M${x(q[0])} 300L${l}L${x(q.at(-1))} 300Z" fill="${c[2]}" opacity=".12"/><path d="M${l}" fill="none" stroke="${c[2]}" stroke-width="2" stroke-linejoin="round"/>`+q.map(d=>`<circle cx="${x(d)}" cy="${y(P(d)[g][c[0]])}" r="4.5" fill="${c[2]}" stroke="var(--bg)" stroke-width="2"/>`).join('')}
 s.innerHTML=o+'<path id="cross" stroke="var(--mut)"/>';const tip=d=>{$('cross').setAttribute('d',`M${x(d)} 16V300`);$('tip').textContent=br(d)+': '+on.filter(c=>num(P(d)[g]?.[c[0]])).map(c=>c[1]+' '+rs(P(d)[g][c[0]])).join(' · ')};tip(ds.at(-1));
 s.onpointermove=s.onpointerdown=e=>{const m=e.clientX-s.getBoundingClientRect().left;tip(ds.reduce((a,b)=>Math.abs(x(b)-m)<Math.abs(x(a)-m)?b:a))}}
// ---------- linhas: todos os grupos num gráfico ----------
const lgr=s=>G.filter(g=>vals(g).length>(s?0:1));
function escala(m){const st=[25,50,100,200,250,500,1000,2000].find(x=>m/x<=7)||5000;return[st,Math.ceil(m/st)*st]}
function trechos(gs,c){const q=gs.map((g,i)=>[i,P()[g]?.[c]]).filter(x=>num(x[1]));return q.map((p,i)=>i?[q[i-1],p,p[0]-q[i-1][0]>1]:null).filter(Boolean).concat([q])}
function drawLines(){const s=$('lin'),B=s.parentNode.clientWidth;if(!B)return;const gs=lgr($('lsolo').checked),on=CO.filter(c=>gs.some(g=>num(P()[g]?.[c[0]])));$('lnota').hidden=!gs.length;
 $('lleg').innerHTML=on.map(c=>`<span><i style="background:${c[2]}"></i>${c[1]}</span>`).join('');
 if(!gs.length){s.innerHTML='';s.style.height='0';$('ltip').textContent='As linhas aparecem quando houver pelo menos dois preços no mesmo grupo.';return}
 const W=Math.max(B,70+gs.length*62),[st,top]=escala(Math.max(...gs.flatMap(g=>vals(g).map(x=>x[1])))),sp=(W-70)/gs.length,x=i=>58+sp*(i+.5),y=v=>350-v/top*326;s.style.height='400px';s.setAttribute('width',W);
 let o='';for(let v=0;v<=top;v+=st)o+=`<path d="M58 ${y(v)}H${W-8}" stroke="var(--line)"/><text x="50" y="${y(v)+4}" text-anchor="end" font-size="13" fill="var(--mut)">${v.toLocaleString('pt-BR')}</text>`;
 gs.forEach((g,i)=>o+=`<text x="${x(i)}" y="376" text-anchor="middle" font-size="15" font-weight="800" fill="var(--ink)">${g}</text>`);
 for(const c of on){const t=trechos(gs,c[0]),q=t.pop();o+=t.map(([p,r,f])=>`<path d="M${x(p[0])} ${y(p[1])}L${x(r[0])} ${y(r[1])}" stroke="${c[2]}" stroke-width="${f?1.5:2.5}"${f?' stroke-dasharray="4 5" opacity=".7"':''}/>`).join('')+q.map(p=>`<circle cx="${x(p[0])}" cy="${y(p[1])}" r="5" fill="${c[2]}" stroke="var(--bg)" stroke-width="2"/>`).join('')}
 s.innerHTML=o+'<path id="lcross" stroke="var(--mut)"/>';const tip=i=>{$('lcross').setAttribute('d',`M${x(i)} 16V350`);$('ltip').textContent='Grupo '+gn(gs[i])+': '+vals(gs[i]).sort((a,b)=>b[1]-a[1]).map(([c,v])=>c[1]+' '+rs(v)).join(' · ')};tip(0);
 s.onpointermove=s.onpointerdown=e=>tip(Math.max(0,Math.min(gs.length-1,Math.floor((e.clientX-s.getBoundingClientRect().left-58)/sp))))}
// ---------- colar preços ----------
let lidos=[];
function acha(t){const l=t.toLowerCase(),n=CO.map(c=>[(l.match(new RegExp('\\b'+c[0],'g'))||[]).length,c[0]]).sort((a,b)=>b[0]-a[0])[0];if((t.match(/ou similar\*?\s*-\s*Grupo\s+[A-Z]/g)||[]).length>1)return'movida';return n[0]?n[1]:''}
// o código do grupo aparece no começo da linha (Localiza, Unidas...), no fim ("... ou similar* - Grupo AX", Movida) ou, se a colagem perdeu as quebras, no meio do texto
const COD='([A-Z]{1,4}\\d?\\+?)',semMarca=s=>s.replace(/^[#*\s]+|[*\s]+$/g,'');
function blocos(ls){const out=[];let b=null;ls.forEach((s,i)=>{let m=s.match(new RegExp('^(?:Grupo|GRUPO)\\s+'+COD+'(?:\\s*[-–|:]\\s*(.+))?$')),nome=m?.[2]||'';if(!m&&(m=s.match(new RegExp('^(.+?)\\s*[-–|]\\s*(?:Grupo|GRUPO)\\s+'+COD+'$')))){nome=m[1].replace(/\s*,?\s*ou similar\*?$/i,'');m=[0,m[2]]}
 if(m){b={cod:m[1],nome,antes:ls.slice(0,i).reverse().filter(Boolean).slice(0,2),tx:[]};out.push(b)}else if(b&&s)b.tx.push(s)});return out}
function soltos(t){const p=t.replace(/\s+/g,' ').split(new RegExp('\\b(?:Grupo|GRUPO)\\s+'+COD+'(?![A-Za-zÀ-ÿ0-9])')),out=[];for(let i=1;i<p.length;i+=2)out.push({cod:p[i],nome:(p[i-1].match(/([^.*]{3,60}?)\s*(?:ou similar\*?)?\s*[-–|]\s*$/)||[])[1]?.trim()||'',antes:[],tx:[p[i+1]]});return out}
function precos(out,t){const r=new Map();for(const b of out){const u=b.tx.join('\n'),por=u.match(/\bPor:?\s*R\$\s*([\d.]+,\d{2})/i),p=por||u.replace(/\bDe:?\s*R\$\s*[\d.]+,\d{2}/gi,'').match(/R\$\s*([\d.]+,\d{2})/),e=/esgotad|indispon[ií]ve[li]/i.exec(u),fora=e&&(!p||por==null);
  if(!p&&!e)continue;const v=fora?'nf':parse(p[1]);if(v==null)continue;const nome=b.nome||(acha(t)=='unidas'&&b.antes[1])||b.tx.find(s=>!/R\$|^\d|esgotad|detalhes/i.test(s))?.replace(new RegExp('^GRUPO '+b.cod.replace('+','\\+')+'(?=\\S)'),'')||'';if(!r.has(b.cod)||r.get(b.cod).v=='nf')r.set(b.cod,{cod:b.cod,nome:nome.slice(0,50),v})}
 return[...r.values()]}
function ler(t){t=t.replace(/[\u00a0\u202f\u2007]/g,' ').replace(/[\u200b-\u200d\ufeff]/g,'');const a=precos(blocos(t.split(/\r?\n/).map(semMarca)),t);if(a.length>1)return a;const b=precos(soltos(t),t);return b.length>a.length?b:a}
function casa(c,cod){if(c=='localiza')return G.includes(cod)?cod:'';const m=maps[c]||{};return G.find(g=>(m[g]||'').split(/\s+-\s+/)[0].trim()==cod)||''}
const repete=()=>{const u=lidos.map(l=>l.g).filter(Boolean);return u.filter((g,i)=>u.indexOf(g)!=i)};
function resumo(){const c=$('cc').value,d=repete(),n=lidos.filter(l=>l.g).length,nome=CO.find(x=>x[0]==c)?.[1];lidos.forEach((l,i)=>{const e=$('l-'+i);e?.classList.toggle('dup',d.includes(l.g));const a=l.g?days[$('cd').value]?.prices?.[l.g]?.[c]:null;if(e)e.querySelector('em').textContent=a!=null&&a!==l.v?` · já salvo: ${show(a)}`:''});
 $('cs').hidden=!lidos.length;$('cz').hidden=!$('cx').value;$('cs').disabled=!n||!!d.length||!c||!$('cd').value;$('cs').textContent=n?`Salvar ${n} ${n==1?'grupo':'grupos'} de ${nome||''} em ${br($('cd').value||'')}`:'Salvar';
 $('cm').textContent=!$('cx').value.trim()?'':!lidos.length?'Não encontrei grupos com preço nesse texto. Confira se copiou a página com a lista de carros.':!c?'Escolha a locadora.':d.length?`Dois grupos do site estão apontando para ${d[0]}. Ajuste um deles.`:n<lidos.length?`Li ${lidos.length} ${lidos.length==1?'grupo':'grupos'}. ${lidos.length-n} sem equivalência: escolha o grupo ou deixe em "Não usar".`:`Li ${lidos.length} ${lidos.length==1?'grupo':'grupos'}. Confira e salve.`}
const liga=()=>{const c=$('cc').value;lidos.forEach(l=>{if(!l.mexeu)l.g=c?casa(c,l.cod):''})};
const dica=(l,i)=>{const p=[];if(l.novo)p.push('<span class="tag">só a IA leu: confira o preço</span>');
 if(l.ia!=null&&l.ia!==l.v)p.push(`<span class="tag dif">a IA leu ${l.ia=='nf'?'esgotado':rs(l.ia)}</span> <button type="button" data-ia="v" data-i="${i}">Usar o da IA</button>`);
 if(l.sugere&&!l.g&&!lidos.some(x=>x.g==l.sugere))p.push(`<button type="button" data-ia="g" data-i="${i}">A IA sugere ${gn(l.sugere)}</button>`);return p.length?`<div class="dia">${p.join(' ')}</div>`:''};
function drawPaste(){$('cl').innerHTML=lidos.map((l,i)=>`<div class="lp" id="l-${i}"><div><strong>${esc(l.cod)}</strong> <small>${esc(l.nome)}<em style="font-style:normal"></em></small>${dica(l,i)}</div><b>${l.v=='nf'?'Esgotado':rs(l.v)}</b><select class="f" data-l="${i}" aria-label="Grupo da tabela para ${esc(l.cod)}"><option value="">Não usar</option>${G.map(g=>`<option${g==l.g?' selected':''}>${g}</option>`).join('')}</select></div>`).join('');resumo()}
$('cc').innerHTML='<option value="">Escolha</option>'+CO.map(c=>`<option value="${c[0]}">${c[1]}</option>`).join('');$('cd').value=iso(new Date());
$('cx').addEventListener('input',()=>{const t=$('cx').value;lidos=ler(t);const c=acha(t);if(c)$('cc').value=c;liga();drawPaste();pedeIA(t)});
// ---------- conferência por IA: a chave fica no servidor; aqui só vai o texto da página, sem dados pessoais ----------
let vez=0,espera=0;const falaIA=t=>{$('ci').textContent=t||'';$('ci').hidden=!t};
const limpo=t=>t.replace(/^(?:.*[ \t])?(?:ol[áa]|bem[- ]vind[oa])[ \t,!].{0,60}$/gim,'').replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g,'').replace(/\d{3}\.\d{3}\.\d{3}-\d{2}/g,'').replace(/\(?\d{2}\)?\s?9?\d{4}-\d{4}/g,'').replace(/[ \t\u00a0]+/g,' ').replace(/\s*\n\s*/g,'\n').trim().slice(0,40000);
function pedeIA(t){clearTimeout(espera);const n=++vez;falaIA('');if(t.trim().length<60)return;espera=setTimeout(()=>confereIA(limpo(t),n),700)}
async function confereIA(texto,n){falaIA('A IA está conferindo o texto…');let st=0,d={};
 try{const{data:{session}}=await sb.auth.getSession(),r=await fetch(CONFIG.url+'/functions/v1/ler-precos',{method:'POST',headers:{'content-type':'application/json',apikey:CONFIG.chave,authorization:'Bearer '+session?.access_token},body:JSON.stringify({texto}),signal:AbortSignal.timeout(65000)});st=r.status;d=await r.json()}catch{}
 if(n!=vez)return;
 if(st!=200)return falaIA(d.erro=='sem_chave'?(me?.papel=='admin'?'A conferência por IA está pronta, mas falta cadastrar a chave.':''):d.erro=='chave_invalida'?'A chave da IA não foi aceita. Avise o administrador.':d.erro=='limite_diario'?'A IA chegou ao limite de conferências de hoje. A leitura do site continua valendo.':'A IA não respondeu agora. A leitura do site continua valendo: confira os preços.');
 if(!$('cc').value&&d.locadora)$('cc').value=d.locadora;
 const m=new Map(d.grupos.map(g=>[g.cod,g]));lidos.forEach(l=>{const g=m.get(l.cod);if(g){l.ia=g.v;l.sugere=g.sugere}});
 const jaLidos=lidos.length,novos=d.grupos.filter(g=>!lidos.some(l=>l.cod==g.cod)),sem=lidos.filter(l=>l.ia==null).length;lidos.push(...novos.map(g=>({cod:g.cod,nome:g.nome,v:g.v,ia:g.v,sugere:g.sugere,novo:true})));
 liga();drawPaste();const dif=lidos.filter(l=>l.ia!=null&&l.ia!==l.v).length,q=(k,a,b)=>k+' '+(k==1?a:b),av=[];
 if(novos.length)av.push(q(novos.length,'grupo que só ela leu','grupos que só ela leu'));if(dif)av.push(q(dif,'preço diferente','preços diferentes'));if(sem)av.push(q(sem,'grupo que ela não achou','grupos que ela não achou'));
 falaIA(!lidos.length?'A IA também não achou carros com preço nesse texto.':av.length?'A IA conferiu e encontrou: '+av.join(', ')+'. Olhe com atenção antes de salvar.':`A IA conferiu: ${q(jaLidos,'grupo igual','grupos iguais')} à leitura do site.`)}
$('cl').addEventListener('click',e=>{const k=e.target.dataset.ia,l=lidos[e.target.dataset.i];if(!k||!l)return;if(k=='v')l.v=l.ia;else{l.g=l.sugere;l.mexeu=true}drawPaste()});
$('cc').onchange=()=>{liga();drawPaste()};$('cd').onchange=resumo;$('cl').addEventListener('change',e=>{const l=lidos[e.target.dataset.l];if(l){l.g=e.target.value;l.mexeu=true;drawPaste();$('cl').querySelector(`[data-l="${e.target.dataset.l}"]`)?.focus()}});
const limpa=()=>{clearTimeout(espera);vez++;falaIA('');$('cx').value='';lidos=[];$('cc').value='';drawPaste()};$('cz').onclick=limpa;
$('cs').onclick=async()=>{const c=$('cc').value,dia=$('cd').value,uso=lidos.filter(l=>l.g);$('cs').disabled=true;$('cm').textContent='Salvando…';
 try{await queue;const{data,error}=await sb.from('dias').select('data,precos,fonte').eq('data',dia).maybeSingle();if(error)throw error;const p=structuredClone(data?.precos||{}),nome=CO.find(x=>x[0]==c)[1];
  const volta=uso.map(l=>[dia,l.g,c,p[l.g]?.[c]??null]);uso.forEach(l=>(p[l.g]??={})[c]=l.v);const nota=`${nome}: colado às ${new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}.`,ant=(data?.fonte||'').replace(new RegExp('\\s*'+nome+': colado às [\\d:]+\\.'),''),fonte=(ant+' '+nota).trim().length<=300?(ant+' '+nota).trim():ant;
  const w=await sb.from('dias').upsert({data:dia,precos:p,fonte});if(w.error)throw w.error;days[dia]={date:dia,prices:p,fonte};undo.push(...volta);
  if(c!='localiza'){const m={...maps[c]};let novo=false;uso.filter(l=>l.mexeu).forEach(l=>{G.forEach(g=>{if((m[g]||'').split(/\s+-\s+/)[0].trim()==l.cod)delete m[g]});m[l.g]=l.cod+(l.nome?' - '+l.nome:'');novo=true});if(novo){maps[c]=m;await save('ajustes',{id:'eq-'+c,valor:m})}}
  cur=dia;limpa();draw();$('cm').textContent=`${nome}: ${uso.length} ${uso.length==1?'grupo salvo':'grupos salvos'} em ${br(dia)}. Pode colar a próxima.`}
 catch{resumo();$('cm').textContent='Não foi possível salvar. Confira a internet e tente de novo.'}};
function drawRules(){for(const r of RULES){const i=$('q-'+r[0]);if(document.activeElement!==i)i.value=cfg[r[0]]||'';i.disabled=!ready||!edita}const m=maps[$('co').value]||{};for(const g of G){const i=$('m-'+g);if(document.activeElement!==i)i.value=m[g]||'';i.disabled=!ready||!edita}}
function draw(){$('day').value=cur;const s=stats(),ks=Object.keys(days).sort();$('head').textContent=headline(s);
 $('kpi').innerHTML=s.n?`<div><b>${s.ok}</b><span>${s.ok==1?'grupo':'grupos'} em que é a mais barata</span></div><div><b>${s.tie}</b><span>${s.tie==1?'grupo empatado':'grupos empatados'}</span></div><div><b>${s.gap?rs(s.gap.d):'R$ 0'}</b><span>${s.gap?`maior diferença a mais: ${gn(s.gap.g)}, contra ${s.gap.c}`:'nenhuma concorrente mais barata'}</span></div>`:'';
 $('prev').disabled=!ks.some(d=>d<cur);$('next').disabled=!ks.some(d=>d>cur);$('undo').disabled=!undo.length;$('undo').hidden=$('dica').hidden=!edita;const d=days[cur];$('msg').textContent=!ready?'':d?`Preços de ${br(cur)}${d.fonte?'. '+d.fonte:''}`:`Dia ${br(cur)} ainda em branco.`;
 drawTable();drawLines();drawTowers();drawArea();drawRules()}
function route(){let v=location.hash.slice(1);if(!VIEWS.includes(v)||v=='pessoas'&&me?.papel!='admin'||v=='colar'&&!edita)v=VIEWS[0];VIEWS.forEach(x=>$(x).hidden=x!=v);document.querySelectorAll('nav a').forEach(a=>{const on=a.hash=='#'+v;a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});drawArea();drawLines()}
const save=(tabela,linha)=>queue=queue.then(async()=>{const{error}=await sb.from(tabela).upsert(linha);if(error)throw error}).catch(()=>{$('msg').textContent='Não foi possível salvar. Confira a internet e tente de novo.';load()});
function put(day,g,c,v){const d=structuredClone(days[day]||{date:day,prices:{}});d.prices??={};d.prices[g]??={};if(v==null)delete d.prices[g][c];else d.prices[g][c]=v;days[day]=d;save('dias',{data:day,precos:d.prices,fonte:d.fonte||''});draw()}
function parse(t){t=t.trim().replace(/^R\$\s*/i,'');if(!t)return null;if(/^(x|n\/?e)$/i.test(t))return 'nf';if(t.includes(','))t=t.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(t))t=t.replace(/\./g,'');return /^\d+(\.\d{1,2})?$/.test(t)&&+t>0?+t:undefined}
$('grid').addEventListener('change',e=>{const {g,c}=e.target.dataset,old=P()[g]?.[c]??null,v=parse(e.target.value);if(v===undefined){e.target.value=show(old);$('msg').textContent='Valor não reconhecido. Use o formato 351,95 ou x para não encontrado.';return}e.target.value=show(v);if(v!==old){undo.push([cur,g,c,old]);put(cur,g,c,v)}});
$('grid').addEventListener('focusin',e=>e.target.select?.());
$('grid').addEventListener('keydown',e=>{if(e.key!='Enter')return;const l=[...document.querySelectorAll(`#grid tr:not([hidden]) input[data-c="${e.target.dataset.c}"]`)];(l[l.indexOf(e.target)+1]||e.target).focus()});
$('undo').onclick=()=>{const u=undo.pop();if(u){cur=u[0];put(...u)}};
$('empty').onchange=drawTable;$('solo').onchange=drawTowers;$('lsolo').onchange=drawLines;$('grp').onchange=drawArea;$('co').onchange=drawRules;
$('day').onchange=e=>{if(e.target.value){cur=e.target.value;draw()}};
$('prev').onclick=()=>{cur=Object.keys(days).sort().filter(d=>d<cur).at(-1)||cur;draw()};$('next').onclick=()=>{cur=Object.keys(days).sort().find(d=>d>cur)||cur;draw()};
$('rules').addEventListener('change',e=>{cfg={...cfg,[e.target.dataset.q]:e.target.value.trim()};save('ajustes',{id:'busca',valor:cfg})});
$('map').addEventListener('change',e=>{const c=$('co').value;maps[c]={...maps[c],[e.target.dataset.m]:e.target.value.trim()};save('ajustes',{id:'eq-'+c,valor:maps[c]})});
// exportação: fundo branco, sempre igual ao que o dia mostra
const F='Figtree,Arial,sans-serif',txt=(x,t,a,b,s,w=600,c='#10231a',al='center')=>{x.font=`${w} ${s}px ${F}`;x.fillStyle=c;x.textAlign=al;x.textBaseline='middle';x.fillText(t,a,b)};
function sheet(W,H,title){const k=document.createElement('canvas');k.width=W;k.height=H;const x=k.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.fillStyle='#00482b';x.fillRect(0,0,W,92);x.fillStyle='#a5e832';x.fillRect(0,92,W,6);txt(x,title,32,47,36,800,'#fff','left');txt(x,br(cur),W-32,47,30,800,'#a5e832','right');return [k,x]}
function imgT(){const gs=G.filter(g=>vals(g).length),W=1500,rh=38,H=98+22+50+gs.length*rh+76,[k,x]=sheet(W,H,'Comparativo de preços | Locadoras'),gw=150,cw=(W-64-gw)/6;let y=120;x.fillStyle='#333';x.fillRect(32,y,gw-3,47);txt(x,'Grupo',32+gw/2,y+24,21,800,'#fff');CO.forEach((c,i)=>{x.fillStyle=c[2];x.fillRect(32+gw+i*cw,y,cw-3,47);txt(x,c[1],32+gw+i*cw+cw/2,y+24,22,800,'#fff')});y+=50;
 const col={ok:'#a6e04a',mid:'#ffb566',bad:'#ff8078',tie:'#c3d8f5'};for(const g of gs){const r=rate(g);x.fillStyle='#dfe5e1';x.fillRect(32,y,gw-3,rh-3);txt(x,gn(g),32+gw/2,y+18,19,800);CO.forEach((c,i)=>{const v=P()[g]?.[c[0]];x.fillStyle=col[r[c[0]]]||'#f3f6f4';x.fillRect(32+gw+i*cw,y,cw-3,rh-3);if(v!=null)txt(x,num(v)?rs(v):'n/e',32+gw+i*cw+cw/2,y+18,19)});y+=rh}
 let lx=32;[['ok','Mais barato'],['mid','Intermediário'],['bad','Mais caro'],['tie','Empate geral'],[0,'Sem comparação']].forEach(([a,t])=>{x.fillStyle=col[a]||'#dfe5e1';x.fillRect(lx,y+26,24,24);txt(x,t,lx+34,y+39,19,600,'#10231a','left');lx+=x.measureText(t).width+74});return k}
function imgG(){const gs=G.filter(g=>vals(g).length>1),n=4,W=1500,ph=300,H=98+Math.ceil(gs.length/n)*ph+30,[k,x]=sheet(W,H,'Torres de preço por grupo (R$)'),pw=(W-64)/n;gs.forEach((g,i)=>{const X=32+i%n*pw,Y=122+Math.floor(i/n)*ph,v=vals(g),hi=Math.max(...v.map(q=>q[1])),s=Math.min(84,(pw-30)/v.length);txt(x,gn(g),X,Y+10,26,800,'#10231a','left');txt(x,sub(g),X,Y+38,17,400,'#51635a','left');v.forEach(([c,q],j)=>{const h=q/hi*150,cx=X+s*j+s/2;x.fillStyle=c[2];x.beginPath();x.roundRect(cx-17,Y+232-h,34,h,[5,5,0,0]);x.fill();txt(x,n2(q),cx,Y+220-h,16);txt(x,c[1],cx,Y+248,16,600,'#51635a')});x.fillStyle='#51635a';x.fillRect(X,Y+232,pw-30,1)});return k}
function imgL(){const gs=lgr(),W=1500,H=900,[k,x]=sheet(W,H,'Preço por grupo e locadora (R$)'),on=CO.filter(c=>gs.some(g=>num(P()[g]?.[c[0]]))),[st,top]=escala(Math.max(...gs.flatMap(g=>vals(g).map(q=>q[1])))),sp=(W-140)/gs.length,X=i=>108+sp*(i+.5),Y=v=>770-v/top*580;
 let lx=108;on.forEach(c=>{x.fillStyle=c[2];x.fillRect(lx,128,26,26);txt(x,c[1],lx+36,142,22,600,'#10231a','left');lx+=x.measureText(c[1]).width+76});
 for(let v=0;v<=top;v+=st){x.fillStyle='#d5ddd8';x.fillRect(108,Y(v),W-140,1);txt(x,v.toLocaleString('pt-BR'),96,Y(v),18,400,'#51635a','right')}gs.forEach((g,i)=>txt(x,g,X(i),804,24,800));
 for(const c of on){const t=trechos(gs,c[0]),q=t.pop();x.strokeStyle=c[2];t.forEach(([p,r,f])=>{x.setLineDash(f?[8,9]:[]);x.lineWidth=f?2:4;x.beginPath();x.moveTo(X(p[0]),Y(p[1]));x.lineTo(X(r[0]),Y(r[1]));x.stroke()});x.setLineDash([]);q.forEach(p=>{x.beginPath();x.arc(X(p[0]),Y(p[1]),8,0,7);x.fillStyle=c[2];x.fill();x.lineWidth=3;x.strokeStyle='#fff';x.stroke();x.strokeStyle=c[2]})}
 txt(x,'Linha tracejada: sem preço no grupo do meio.',108,856,18,400,'#51635a','left');return k}
function wa(){const s=stats(),l=G.filter(g=>vals(g).length>1).map(g=>{const v=vals(g),lo=Math.min(...v.map(x=>x[1])),w=v.filter(x=>x[1]==lo).map(x=>x[0][1]).join(' e '),m=P()[g].localiza;return `• *${gn(g)}*: ${w} ${rs(lo)}`+(num(m)&&m>lo?` (Localiza ${rs(m)})`:'')});return `*Comparativo de preços - ${br(cur)}*\n\n${headline(s)}.\n\n*Menor preço por grupo*\n${l.join('\n')}`}
const blob=(k,t)=>new Promise(r=>k.toBlob(r,t,.92));
document.querySelector('footer').addEventListener('click',async e=>{const m=e.target.dataset.x;if(!m)return;const o=$('out');if(!G.some(g=>vals(g).length)){o.textContent='Este dia ainda não tem preços.';return}
 try{if(m=='w'){await navigator.clipboard.writeText(wa());o.textContent='Texto copiado.';return}
 if(m=='c'){const f=document.fonts.ready.then(()=>blob(imgT(),'image/png'));await navigator.clipboard.write([new ClipboardItem({'image/png':f})]);o.textContent='Tabela copiada. No e-mail, aperte Ctrl+V.';return}
 await document.fonts.ready;let data,name;
 if(m=='p'){const pdf=new jspdf.jsPDF({orientation:'landscape',unit:'pt',format:'a4'}),pg=G.some(g=>vals(g).length>1)?[imgT(),imgL(),imgG()]:[imgT()];pg.forEach((k,i)=>{if(i)pdf.addPage();const s=Math.min(794/k.width,547/k.height);pdf.addImage(k.toDataURL('image/jpeg',.92),'JPEG',(842-k.width*s)/2,24,k.width*s,k.height*s)});data=pdf.output('blob');name='comparativo-'+cur+'.pdf'}
 else{if((m=='g'||m=='l')&&!G.some(g=>vals(g).length>1)){o.textContent='Esse gráfico precisa de dois preços no mesmo grupo.';return}data=await blob({t:imgT,g:imgG,l:imgL}[m](),'image/png');name={t:'tabela-',g:'torres-',l:'linhas-'}[m]+cur+'.png'}
 const u=URL.createObjectURL(data),l=document.createElement('a');l.href=u;l.download=name;l.click();setTimeout(()=>URL.revokeObjectURL(u),30000);o.textContent='Arquivo gerado: '+name}catch(x){o.textContent=m=='w'?'Não foi possível copiar. Tente de novo.':m=='c'?'Este navegador não deixou copiar. Use "Imagem da tabela" e anexe o arquivo.':'O arquivo não foi salvo. Tente de novo.'}});
addEventListener('hashchange',route);const ro=new ResizeObserver(drawArea);ro.observe($('montanha'));new ResizeObserver(drawLines).observe($('linhas'));
// ---------- e-mail aos gestores ----------
function drawDest(){const adm=me?.papel=='admin';$('dadd').hidden=!adm;
 $('dlist').innerHTML=dest.length?dest.map(d=>`<div class="d" data-id="${esc(d.id)}"><label><input type="checkbox" ${d.on?'checked':''} ${d.ativo?'':'disabled'} data-k="on"> <span>${esc(d.nome||'(sem nome)')} <span class="mut">${esc(d.email)}</span></span></label>${adm?`<label class="mut"><input type="checkbox" ${d.ativo?'checked':''} data-k="ativo"> ativo</label><button class="rm" data-k="rm">Remover</button>`:(d.ativo?'':'<span class="mut">inativo</span>')}</div>`).join(''):'<p class="mut">Nenhum gestor cadastrado'+(adm?'. Adicione abaixo.':' ainda.')+'</p>'}
$('dlist').addEventListener('click',async e=>{const row=e.target.closest('.d');if(!row)return;const id=row.dataset.id,d=dest.find(x=>x.id==id),k=e.target.dataset.k;if(!d)return;
 if(k=='on'){d.on=e.target.checked;return}
 if(k=='ativo'){const v=e.target.checked;e.target.disabled=true;const{error}=await sb.from('destinatarios').update({ativo:v}).eq('id',id);e.target.disabled=false;if(error){e.target.checked=!v;$('eout').textContent='Não foi possível salvar. Tente de novo.';return}d.ativo=v;d.on=v;drawDest()}
 if(k=='rm'){if(!confirm('Remover '+(d.nome||d.email)+'?'))return;e.target.disabled=true;const{error}=await sb.from('destinatarios').delete().eq('id',id);if(error){e.target.disabled=false;$('eout').textContent='Não foi possível remover. Tente de novo.';return}dest=dest.filter(x=>x.id!=id);drawDest()}});
$('dsave').onclick=async()=>{const nome=$('dnome').value.trim(),email=$('demail').value.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){$('eout').textContent='Digite um e-mail válido.';return}if(dest.some(d=>d.email.toLowerCase()==email.toLowerCase())){$('eout').textContent='Esse e-mail já está na lista.';return}$('dsave').disabled=true;const{data,error}=await sb.from('destinatarios').insert({nome,email}).select().single();$('dsave').disabled=false;if(error){$('eout').textContent='Não foi possível adicionar. Tente de novo.';return}dest.push({...data,on:true});$('dnome').value='';$('demail').value='';$('eout').textContent='Gestor adicionado.';drawDest()};
$('eir').onclick=async()=>{const o=$('eout');if(!G.some(g=>vals(g).length)){o.textContent='Este dia ainda não tem preços.';return}const alvo=dest.filter(d=>d.ativo&&d.on);if(!alvo.length){o.textContent='Marque pelo menos um gestor ativo.';return}
 try{await document.fonts.ready;await navigator.clipboard.write([new ClipboardItem({'image/png':blob(imgT(),'image/png')})])}catch{o.textContent='Não consegui copiar a imagem aqui. Use "Imagem da tabela" e anexe no e-mail.';}
 const corpo=wa().replace(/\*/g,'')+'\n\n(A imagem do comparativo já está copiada: cole no corpo do e-mail com Ctrl+V antes de enviar.)';
 location.href=`mailto:${encodeURIComponent(alvo.map(d=>d.email).join(','))}?subject=${encodeURIComponent('Comparativo de preços - '+br(cur))}&body=${encodeURIComponent(corpo)}`;
 o.textContent='Imagem copiada e e-mail aberto para '+alvo.length+(alvo.length==1?' gestor':' gestores')+'. Cole a imagem (Ctrl+V) e envie.'};
// ---------- dados ----------
async function load(){const[a,b,c]=await Promise.all([sb.from('dias').select('data,precos,fonte').order('data',{ascending:false}).limit(120),sb.from('ajustes').select('id,valor'),sb.from('destinatarios').select('id,nome,email,ativo').order('criado_em')]);
 if(a.error||b.error){if(!ready)$('head').textContent='Não foi possível carregar os preços';$('msg').textContent='Confira a internet e abra a página de novo.';return}
 days={};a.data.forEach(d=>days[d.data]={date:d.data,prices:d.precos,fonte:d.fonte});cfg={};maps={};b.data.forEach(x=>{if(x.id=='busca')cfg=x.valor;else if(x.id.startsWith('eq-'))maps[x.id.slice(3)]=x.valor});
 dest=(c&&!c.error?c.data:[]).map(d=>({...d,on:d.ativo}));drawDest();ready=true;cur||=Object.keys(days).sort().at(-1)||iso(new Date());draw();drawDest()}
// ---------- pessoas (só administrador) ----------
const PAPEL={leitor:'Só visualiza',editor:'Edita preços',admin:'Administrador'},ST={pendente:'Aguardando',aprovado:'Aprovado',recusado:'Sem acesso'};
async function people(){if(me?.papel!='admin')return;const{data,error}=await sb.from('perfis').select('id,nome,email,status,papel').order('criado_em',{ascending:false});if(error){$('pm').textContent='Não foi possível carregar a lista.';return}
 const o={pendente:0,aprovado:1,recusado:2};data.sort((a,b)=>o[a.status]-o[b.status]);const n=data.filter(p=>p.status=='pendente').length;$('n').hidden=!n;$('n').textContent=n;$('pm').textContent=n?`${n} ${n==1?'pessoa aguardando':'pessoas aguardando'} a sua decisão.`:'Ninguém aguardando.';
 $('pl').innerHTML=data.map(p=>`<div class="who" data-id="${esc(p.id)}"><div><strong>${esc(p.nome||'Sem nome')}</strong> <span class="tag ${esc(p.status)}">${ST[p.status]||''}</span><br><span class="mut">${esc(p.email)}</span></div>`+(p.id==me.id?'<span class="mut">Você</span>':`<div class="row">${p.status=='aprovado'?`<select class="f" id="pp-${esc(p.id)}" aria-label="Permissão de ${esc(p.nome)}">${Object.keys(PAPEL).map(k=>`<option value="${k}"${k==p.papel?' selected':''}>${PAPEL[k]}</option>`).join('')}</select><button data-s="recusado">Remover acesso</button>`:`<button class="go" style="width:auto" data-s="aprovado">Aprovar</button>${p.status=='pendente'?'<button data-s="recusado">Recusar</button>':''}`}</div>`)+'</div>').join('')}
async function decide(id,muda){const{data,error}=await sb.from('perfis').update(muda).eq('id',id).select('id');await people();if(error||!data?.length)$('pm').textContent='A mudança não foi salva. Tente de novo.'}
$('pl').addEventListener('click',e=>{const s=e.target.dataset.s;if(s){e.target.disabled=true;decide(e.target.closest('.who').dataset.id,s=='aprovado'?{status:s,papel:'leitor'}:{status:s})}});
$('pl').addEventListener('change',e=>decide(e.target.closest('.who').dataset.id,{papel:e.target.value}));
$('rel').onclick=people;
// ---------- entrada ----------
const campo=(id,t,tipo,ac,ex='')=>`<label>${t}<span class="${tipo=='password'?'pw':''}"><input class="f" id="${id}" type="${tipo}" autocomplete="${ac}" required ${ex}>${tipo=='password'?`<button type="button" data-ver="${id}">Mostrar</button>`:''}</span></label>`;
const NOVA='minlength="8" maxlength="72"',lk=(v,t)=>`<button type="button" class="lk" data-v="${v}">${t}</button>`;
const TELAS={
 entrar:['Entrar','Use o e-mail e a senha do seu cadastro.',campo('em','E-mail','email','email')+campo('se','Senha','password','current-password')+'<button class="go">Entrar</button>',lk('esqueci','Esqueci minha senha')+'<br>'+lk('cadastrar','Criar cadastro')],
 cadastrar:['Criar cadastro','Depois do cadastro, o administrador precisa liberar a sua entrada.',campo('no','Nome completo','text','name','maxlength="80"')+campo('em','E-mail','email','email')+campo('se','Crie uma senha (mínimo de 8 caracteres)','password','new-password',NOVA)+campo('s2','Repita a senha','password','new-password',NOVA)+'<button class="go">Cadastrar</button>',lk('entrar','Já tenho cadastro')],
 esqueci:['Recuperar senha','Você recebe um link por e-mail para criar uma senha nova.',campo('em','E-mail','email','email')+'<button class="go">Enviar link</button>',lk('entrar','Voltar')],
 nova:['Criar senha nova','Escolha uma senha com pelo menos 8 caracteres.',campo('se','Senha nova','password','new-password',NOVA)+campo('s2','Repita a senha nova','password','new-password',NOVA)+'<button class="go">Salvar senha</button>',''],
 aguardando:['Cadastro recebido','O administrador ainda precisa liberar a sua entrada. Esta tela verifica sozinha a cada 20 segundos.','<button class="go">Verificar agora</button>',lk('sair','Sair')],
 recusado:['Acesso não liberado','Este cadastro está sem acesso. Se achar que é engano, fale com o administrador.','<button class="go">Verificar de novo</button>',lk('sair','Sair')]};
// ---------- cofre da entrada ----------
const RM=matchMedia('(prefers-reduced-motion:reduce)');
{const giro=n=>[...Array(n)].map((_,i)=>i*360/n),
 frente=k=>`<span class="cara"><i class="disco"></i><svg viewBox="0 0 400 400" aria-hidden="true">${k?'':`<defs><linearGradient id="aco" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".22" stop-color="#b4bfb9"/><stop offset=".45" stop-color="#5c6862"/><stop offset=".6" stop-color="#eef3f0"/><stop offset=".8" stop-color="#8d9993"/><stop offset="1" stop-color="#38433d"/></linearGradient><linearGradient id="aco2" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#47534d"/><stop offset=".5" stop-color="#f4f8f5"/><stop offset="1" stop-color="#6c7972"/></linearGradient><linearGradient id="lim" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#e6ffb0"/><stop offset=".5" stop-color="#a5e832"/><stop offset="1" stop-color="#5b9412"/></linearGradient></defs>`}
 ${giro(8).map(a=>`<g transform="rotate(${a+22.5} 200 200)"><g class="trava"><rect x="189" y="14" width="22" height="34" rx="4" fill="url(#aco2)" stroke="#27312c"/></g></g>`).join('')}
 ${giro(24).map(a=>`<circle cx="200" cy="42.500" r="4.200" transform="rotate(${a} 200 200)" fill="url(#aco)" stroke="#333e38" stroke-width=".8"/>`).join('')}
 <g class="gira"><g fill="none" stroke="#0007" stroke-width="25" transform="translate(4 8)"><circle cx="200" cy="200" r="93"/></g>
 ${giro(3).map(a=>`<path transform="rotate(${a} 200 200)" d="M186 152L181 108H219L214 152Z" fill="url(#aco2)" stroke="#27312c"/><circle transform="rotate(${a} 200 200)" cx="200" cy="124" r="4.500" fill="#1d2722"/>`).join('')}
 <circle cx="200" cy="200" r="93" fill="none" stroke="#27312c" stroke-width="25"/><circle cx="200" cy="200" r="93" fill="none" stroke="url(#aco)" stroke-width="22"/><circle cx="200" cy="200" r="97" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>
 ${giro(3).map(a=>`<path transform="rotate(${a+60} 200 200)" d="M170 111.700A93 93 0 0 1 230 111.700" fill="none" stroke="#1b2a22" stroke-width="22"/>`).join('')}</g>
 <circle cx="203" cy="206" r="54" fill="#0007"/><circle cx="200" cy="200" r="54" fill="url(#aco2)" stroke="#27312c"/><circle cx="200" cy="200" r="46" fill="#03301f" stroke="#101a15" stroke-width="2"/>
 <g fill="url(#lim)"><rect x="174" y="204" width="13" height="18" rx="2.500"/><rect x="193.500" y="191" width="13" height="31" rx="2.500"/><rect x="213" y="176" width="13" height="46" rx="2.500"/></g></svg></span>`;
 $('inteiro').innerHTML=['e','d'].map((l,i)=>`<span class="porta ${l}"><span class="costas"></span>${frente(i)}<i class="quina"></i></span>`).join('')}
function destranca(animar){const a=$('auth');if(!a.classList.contains('fechado'))return;const vai=animar&&!RM.matches;$('cofre').disabled=true;
 if(!vai){a.classList.remove('fechado');$('cofre').remove();$('dica-cofre').remove();if(animar)$('em')?.focus();return}
 a.classList.add('abrindo');a.classList.remove('fechado');setTimeout(()=>{$('cofre').remove();$('dica-cofre').remove();a.classList.remove('abrindo');if(matchMedia('(hover:hover)').matches)$('em')?.focus({preventScroll:true})},2300)}
$('cofre').onclick=()=>destranca(true);
if(matchMedia('(hover:hover)').matches&&!RM.matches)$('auth').addEventListener('pointermove',e=>{const c=$('cofre');if(!c||c.disabled)return;const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;c.style.setProperty('--ry',(x*16).toFixed(1)+'deg');c.style.setProperty('--rx',(-y*12).toFixed(1)+'deg');c.style.setProperty('--l',(x*70).toFixed(0)+'deg')});
let tela='',relogio=0;
const aviso=(t,ruim)=>{$('an').textContent=t||'';$('an').classList.toggle('err',!!ruim)};
function abre(v,t,ruim){const m=$('em')?.value||'';tela=v;clearInterval(relogio);const[h,s,f,p]=TELAS[v];$('app').hidden=true;$('auth').hidden=false;$('at').textContent=h;$('as').textContent=s;$('af').innerHTML=`<form id="fo">${f}</form><div style="margin-top:10px">${p}</div>`;if($('em'))$('em').value=m;aviso(t,ruim);if(v!='entrar'||t)destranca(false);if(v=='aguardando')relogio=setInterval(entra,20000)}
const ERR={invalid_credentials:'E-mail ou senha incorretos.',email_not_confirmed:'Confirme o seu e-mail pelo link que enviamos antes de entrar.',weak_password:'Essa senha é fraca. Escolha outra, mais longa.',same_password:'A senha nova precisa ser diferente da atual.',over_email_send_rate_limit:'Muitos e-mails foram pedidos agora há pouco. Espere um pouco e tente de novo.',over_request_rate_limit:'Muitas tentativas seguidas. Espere alguns minutos.',email_address_not_authorized:'O envio de e-mails do site ainda não foi configurado. Avise o administrador.',email_address_invalid:'Esse e-mail não parece válido.',signup_disabled:'Os cadastros estão fechados no momento.',user_already_exists:'Já existe um cadastro com esse e-mail. Entre ou recupere a senha.'};
const diz=e=>ERR[e?.code]||'Não deu certo. Confira a internet e tente de novo.';
async function entra(){const{data:{session}}=await sb.auth.getSession();if(!session)return abre('entrar');if(sessionStorage.nova)return abre('nova');
 const{data,error}=await sb.from('perfis').select('id,nome,status,papel').eq('id',session.user.id).maybeSingle();
 if(error){if(tela!='aguardando')abre('entrar','Não foi possível verificar o seu acesso. Confira a internet e tente de novo.',1);return}
 if(!data){await sb.auth.signOut({scope:'local'});return abre('entrar','Este cadastro não existe mais.',1)}
 if(data.status!='aprovado'){const v=data.status=='pendente'?'aguardando':'recusado';if(tela!=v)abre(v);return}
 clearInterval(relogio);tela='';me=data;edita=data.papel!='leitor';$('auth').hidden=true;$('app').hidden=false;$('tp').hidden=data.papel!='admin';$('tc').hidden=!edita;route();await load();people();drawDest()}
async function sair(){await sb.auth.signOut({scope:'local'});sessionStorage.removeItem('nova');location.replace(AQUI)}
$('sair').onclick=sair;
$('auth').addEventListener('click',e=>{const d=e.target.dataset;if(d.v=='sair')sair();else if(d.v)abre(d.v);else if(d.ver){const i=$(d.ver),m=i.type=='password';i.type=m?'text':'password';e.target.textContent=m?'Ocultar':'Mostrar'}});
$('auth').addEventListener('submit',async e=>{e.preventDefault();const b=e.target.querySelector('.go'),em=$('em')?.value.trim(),se=$('se')?.value;aviso('');
 if($('s2')&&$('s2').value!=se)return aviso('As duas senhas não são iguais.',1);b.disabled=true;
 try{
  if(tela=='entrar'){const{error}=await sb.auth.signInWithPassword({email:em,password:se});if(error)aviso(diz(error),1);else await entra()}
  else if(tela=='cadastrar'){const{data,error}=await sb.auth.signUp({email:em,password:se,options:{data:{nome:$('no').value.trim()},emailRedirectTo:AQUI}});if(error)aviso(diz(error),1);else if(data.session)await entra();else abre('entrar','Quase lá: abra o link que enviamos para o seu e-mail. Se você já tinha cadastro, é só entrar ou recuperar a senha.')}
  else if(tela=='esqueci'){const{error}=await sb.auth.resetPasswordForEmail(em,{redirectTo:AQUI});if(error)aviso(diz(error),1);else abre('entrar','Se houver um cadastro com esse e-mail, o link chega em alguns minutos. Olhe também o spam.')}
  else if(tela=='nova'){const{error}=await sb.auth.updateUser({password:se});if(error)aviso(diz(error),1);else{sessionStorage.removeItem('nova');await entra()}}
  else await entra()
 }catch{aviso(diz(),1)}finally{b.disabled=false}});
if(volta.get('type')=='recovery'&&volta.get('access_token'))sessionStorage.nova='1';
sb.auth.onAuthStateChange(ev=>{if(ev=='PASSWORD_RECOVERY'){sessionStorage.nova='1';setTimeout(()=>abre('nova'))}else if(ev=='SIGNED_OUT'&&me)location.replace(AQUI)});
document.addEventListener('visibilitychange',async()=>{if(document.hidden||!me||$('grid').contains(document.activeElement))return;await queue;const{data}=await sb.from('perfis').select('status,papel').eq('id',me.id).maybeSingle();if(!data)return;if(data.status!='aprovado'||data.papel!=me.papel)return location.reload();load();people()});
if(volta.get('error')){history.replaceState(null,'',AQUI);abre(volta.get('error_code')=='otp_expired'?'esqueci':'entrar',volta.get('error_code')=='otp_expired'?'Esse link venceu ou já foi usado. Peça outro.':'O link não funcionou. Tente de novo.',1)}else entra().catch(()=>abre('entrar',diz(),1));
}
