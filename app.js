import {services,solutions} from './services.js';
import {createCore} from './core.js';
import {setupAudio} from './audio.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const grid=$('#service-grid');
for(const [i,s] of services.entries()){const card=document.createElement('article');card.className='service-card';card.innerHTML=`<div class="service-art" aria-hidden="true"><div class="sculpture s${i}"><span></span><span></span><span></span></div></div><span class="card-tag">${s.tag}</span><h3>${s.title}</h3><p>${s.summary}</p><button data-service="${s.id}" aria-label="Explore ${s.title}">EXPLORE SERVICE <span aria-hidden="true">+</span></button>`;grid.append(card);}
const openers = new WeakMap();
function openDialog(dialog, opener = document.activeElement) {
  openers.set(dialog, opener);
  dialog.showModal();
  document.body.classList.add('modal-open');
}
for (const dialog of $$('dialog[id$="-dialog"]')) {
  dialog.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (document.querySelector('dialog[open]')) return;
    document.body.classList.remove('modal-open');
    const opener = openers.get(dialog);
    if (opener?.isConnected) opener.focus({preventScroll: true});
  });
}
function serviceDetail(id, opener){const s=services.find(s=>s.id===id);if(!s)return;$('#service-content').innerHTML=`<div class="eyebrow">SERVICES & CAPABILITIES</div><h2 id="service-title">${s.title}</h2><p class="service-lead">${s.intro}</p><p class="service-kind">PROPOSED CAPABILITY · FINAL SCOPE AGREED PER PROJECT</p><div class="detail-grid"><div><h3>What it does</h3><p>${s.summary}</p></div><div><h3>How it works</h3><p>${s.how}</p></div><div><h3>Main features</h3><ul>${s.features.map(f=>`<li>${f}</li>`).join('')}</ul></div><div><h3>Technical capabilities</h3><p>${s.technical}</p></div><div><h3>Practical applications</h3><p>${s.applications}</p></div><div><h3>Benefits for your project</h3><p>${s.benefits}</p></div></div><h3>Technologies & integrations</h3><div class="tech-tags">${s.tech.map(t=>`<span>${t}</span>`).join('')}</div>${s.docs?`<div class="provider-links">${s.docs.map(([label,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`).join('')}</div>`:''}<button class="primary" data-brief="${s.id}">Scope this service <span aria-hidden="true">+</span></button>`;openDialog($('#service-dialog'), opener || document.querySelector('[data-service="'+id+'"]'));}
const options=$('#project-service');for(const s of services){const o=document.createElement('option');o.value=s.id;o.textContent=s.title;options.append(o)}
document.addEventListener('click', event => {
  const service = event.target.closest('[data-service]');
  if (service) {
    history.replaceState(null, '', '#service/' + service.dataset.service);
    serviceDetail(service.dataset.service, service);
  }
  const brief = event.target.closest('[data-brief]');
  if (brief) {
    const detail = $('#service-dialog');
    const opener = detail.open ? openers.get(detail) : brief;
    if (detail.open) detail.close();
    if (brief.dataset.brief && options.value !== brief.dataset.brief) {
      options.value = brief.dataset.brief;
      $('#brief-result').hidden = true;
    }
    openDialog($('#brief-dialog'), opener);
  }
  const terms = event.target.closest('[data-open-terms]');
  if (terms) openDialog($('#terms-dialog'), terms);
});
const menu=$('.menu-toggle');menu.onclick=()=>{const opened=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(opened));menu.setAttribute('aria-label',opened?'Close navigation':'Open navigation');$('#main-nav').classList.toggle('open',opened)};$('#main-nav').addEventListener('click',e=>{if(e.target.closest('a')){menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation');$('#main-nav').classList.remove('open')}});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){menu.click();menu.focus()}});
$('#open-workspace').onclick=()=>{if($('#workspace-frame').getAttribute('src')==='about:blank')$('#workspace-frame').src='command-center.html';openDialog($('#workspace-dialog'), $('#open-workspace'));};
let solution='checkout',run=0;function selectSolution(key){solution=key;const s=solutions[key];$('#solution-title').textContent=s.title;$('#solution-description').textContent=s.description;$('#flow-source').textContent=s.source;$('#flow-target').textContent=s.target;$$('[data-solution]').forEach(b=>{const active=b.dataset.solution===key;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});$('#demo-log').textContent='Ready to trace an example workflow.';run++;$('#run-demo').disabled=false;}
$$('[data-solution]').forEach(b=>b.onclick=()=>selectSolution(b.dataset.solution));selectSolution(solution);
$('#run-demo').onclick=async()=>{const thisRun=++run,steps=solutions[solution].steps,mode=$('#demo-outcome').value;const log=$('#demo-log');log.textContent='';$('#run-demo').disabled=true;for(let i=0;i<steps.length;i++){await new Promise(r=>setTimeout(r,450));if(thisRun!==run)return;if(i===2&&mode==='failure'){log.textContent+='[STOP] Provider failed; state retained for a safe retry.';break;}if(i===2&&mode==='duplicate'){log.textContent+='[SKIP] Duplicate event ignored; no repeated side effect.';break;}log.textContent+=`[OK] ${steps[i]}${i<steps.length-1?'\n':''}`;}$('#run-demo').disabled=false;};
const briefForm = $('#brief-form');
function validateBrief() {
  const title = briefForm.elements.project;
  const goal = briefForm.elements.goal;
  title.setCustomValidity(title.value && !title.value.trim() ? 'Enter a project name.' : '');
  goal.setCustomValidity(goal.value && goal.value.trim().length < goal.minLength ? 'Describe your goal in at least 10 characters.' : '');
}
briefForm.addEventListener('input', () => {
  validateBrief();
  $('#brief-result').hidden = true;
});
$('#brief-form').onsubmit=e=>{e.preventDefault();validateBrief();if(!briefForm.reportValidity())return;const data=new FormData(e.currentTarget);const service=services.find(s=>s.id===data.get('service'));$('#brief-output').value=`0xWARLEX : Project brief\n\nProject: ${data.get('project').trim()}\nFocus: ${service.title}\n\nGoal & requirements:\n${data.get('goal').trim()}\n\nTimeline / constraints: ${data.get('timeline').trim()||'To be defined'}\n\nPlease propose an implementation plan, clarify assumptions, and include validation and secure defaults.`;$('#brief-result').hidden=false;$('#brief-status').textContent='Brief prepared locally. Copy it into chat to continue.';$('#brief-output').focus();};
$('#copy-brief').onclick=async()=>{try{await navigator.clipboard.writeText($('#brief-output').value);$('#brief-status').textContent='Copied. Paste your brief into chat.'}catch{$('#brief-output').focus();$('#brief-output').select();$('#brief-status').textContent='Text selected. Use your device’s Copy command.'}};
$('#download-brief').onclick=()=>{const blob=new Blob([$('#brief-output').value],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='0xWARLEX-project-brief.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('#brief-status').textContent='Project brief downloaded.'};
const entryGate = $('#wlx-entry');
function startStudioAudio() {
  setupAudio({autoplay: entryGate?.dataset.quiet !== 'true'});
}
if (entryGate?.open) entryGate.addEventListener('close', startStudioAudio, {once:true});
else startStudioAudio();
let core = entryGate?.open ? null : createCore($('#core-canvas'));
if (entryGate?.open) {
  entryGate.addEventListener('close', () => {
    core = createCore($('#core-canvas'));
    core.setPaused(motionPaused);
  }, {once:true});
}
let motionPaused=matchMedia('(prefers-reduced-motion: reduce)').matches;function setMotion(){document.body.classList.toggle('motion-paused',motionPaused);$('#motion-toggle').setAttribute('aria-pressed',String(motionPaused));$('#motion-toggle').textContent=motionPaused?'Resume motion':'Pause motion';core?.setPaused(motionPaused)}setMotion();$('#motion-toggle').onclick=()=>{motionPaused=!motionPaused;setMotion()};matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{motionPaused=e.matches;setMotion()});
if(matchMedia('(hover: hover) and (pointer: fine)').matches){$$('.service-card').forEach(card=>{card.addEventListener('pointermove',e=>{if(motionPaused)return;const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.transform=`perspective(900px) rotateX(${-y*5}deg) rotateY(${x*7}deg) translateY(-3px)`});card.addEventListener('pointerleave',()=>card.style.transform='')});}
const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){if(!motionPaused)e.target.classList.add('revealed');reveal.unobserve(e.target)}}),{threshold:.1});$$('.section-heading,.approach-grid article,.studio h2,.contact h2').forEach(e=>reveal.observe(e));

function openLinkedService(){const id=location.hash.match(/^#service\/([a-z-]+)$/)?.[1];if(id&&!$('#service-dialog').open)serviceDetail(id)}
openLinkedService();window.addEventListener('hashchange',openLinkedService);$('#service-dialog').addEventListener('close',()=>{if(location.hash.startsWith('#service/'))history.replaceState(null,'','#services')});
