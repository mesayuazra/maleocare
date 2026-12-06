/* MaleoCare: interactive concept website. All AI confidence values, sites, sensors and camera artwork are illustrative. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const KEY = 'maleocare-absolute-cinema-v1';
  const cameras = [
    {id:1, name:'Tambun nesting area', area:'North Sulawesi',headline:'Maleo digging, no egg found',short:'Digging detected • no egg verified',image:'assets/camera-01.svg',alt:'Illustrated Maleo bird digging into nesting sand',ai:94,cam:'01'},
    {id:2, name:'Hungayono hatchery', area:'Gorontalo',headline:'Egg protected in hatchery',short:'Protected egg • incubation monitoring',image:'assets/camera-02.svg',alt:'Protected egg under semi-natural hatchery monitoring',ai:0,cam:'02'},
    {id:3, name:'Lore Lindu nesting area',area:'Central Sulawesi',headline:'Egg found, protection review needed',short:'Egg confirmed • specialist decision',image:'assets/camera-03.svg',alt:'Egg in the natural sandy nesting ground',ai:91,cam:'03'},
    {id:4,name:'Tompotika protected ground',area:'Central Sulawesi',headline:'A chick successfully hatched',short:'Hatch verified • follow-up monitoring',image:'assets/camera-04.svg',alt:'Newly emerged Maleo chick and egg shell at nesting ground',ai:88,cam:'04'}
  ];
  const initial = () => ({selected:3,compareBird:false,motion:true,spot2:'stable',spot3:'pending',reviewNote:'',human:'moderate',predators:'signs',environment:'stable',patrol:'available',day4:90,followup4:false});
  let s = initial(), pending = null, toastTimeout;
  try { const data=JSON.parse(localStorage.getItem(KEY)||'null'); if(data && [1,2,3,4].includes(data.selected) && ['stable','alert','assigned','checked'].includes(data.spot2) && ['pending','review','insitu','transfer'].includes(data.spot3) && [0,30,60,90].includes(data.day4)){s={...initial(),...data};}}catch(_){ }
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch(_){}};
  const current=()=>cameras[s.selected-1];
  const safe=text=>String(text).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  function notify(message){const t=$('toast');t.textContent=message;t.classList.add('show');clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>t.classList.remove('show'),3700)}
  function status(id){if(id===1)return ['NO EGG','green'];if(id===2)return ['alert','assigned'].includes(s.spot2)?['SENSOR ALERT','amber']:['IN HATCHERY','blue'];if(id===3)return s.spot3==='pending'?['REVIEW NEEDED','amber']:s.spot3==='review'?['AWAITING SPECIALIST','amber']:s.spot3==='insitu'?['PROTECTED IN-SITU','green']:['TRANSFER PLAN APPROVED','blue'];return ['HATCHED','purple']}
  const btn=(label,act,style='btn-primary')=>`<button type="button" class="btn ${style}" data-action="${act}">${label}</button>`;
  function renderCameras(){
    $('cameraGrid').innerHTML=cameras.map(c=>{const [state,kind]=status(c.id);return `<button class="camera-card ${s.selected===c.id?'selected':''}" type="button" data-site="${c.id}" aria-pressed="${s.selected===c.id}"><div class="camera-visual ${s.motion?'':'motion-paused'}"><img src="${c.id===1&&s.compareBird?'assets/camera-01-other.svg':c.image}" alt="${safe(c.alt)}"><span class="camera-overlay">● CAM ${c.cam} <b>↔</b></span>${c.id===1||c.id===3?'<span class="camera-vision"></span>':''}</div><div class="camera-text"><div class="card-topline"><span class="card-id">CAMERA ${c.cam}</span><span class="card-badge ${kind}">${safe(state)}</span></div><h4>${safe(c.name)}</h4><p>${safe(c.short)}</p></div></button>`}).join('');
    document.querySelectorAll('.zone-pin').forEach(p=>{const id=Number(p.dataset.site);p.classList.toggle('selected',id===s.selected);p.setAttribute('aria-pressed',String(id===s.selected));});
  }
  const fact=(label,value)=>`<div class="fact"><span>${safe(label)}</span><b>${safe(value)}</b></div>`;
  function finding(){
    const risky=(s.human==='high'&&s.patrol==='unavailable')||(s.environment==='anomaly'&&s.patrol==='unavailable')||(s.predators==='frequent'&&s.patrol==='unavailable');
    const reason = risky ? 'Risk cannot currently be mitigated on site. Request a qualified specialist to evaluate lawful, site-specific alternatives; transfer is not automatic.' : 'Conditions appear manageable with site protection and patrol coverage. Keep the egg undisturbed and request specialist confirmation.';
    return {risky,reason,title:risky?'Request specialist hatchery assessment':'Prioritize in-situ protection'};
  }
  function actions(id){
    if(id===1)return `<div class="action-title">Continue routine monitoring</div><p class="action-desc">AI recognized possible Maleo digging, but ranger inspection found no egg. No egg handling is necessary.</p><div class="action-buttons">${btn(s.compareBird?'↻ Show Maleo classification':'▣ Compare another bird','compare','btn-outline')}</div><div class="inspection-banner"><strong>✓ Ranger verification: no egg</strong><p>Species recognition alone cannot confirm an egg has been laid.</p></div>`;
    if(id===2){const alert=['alert','assigned'].includes(s.spot2);const body={stable:['Hatchery monitoring is active','The egg is in a protected hatchery following authorized review. Environmental conditions are being monitored against the site baseline.',btn('⚡ Trigger sensor deviation','anomaly','btn-amber')],alert:['Environmental reading needs checking','A temperature deviation was detected. The next step is a field check, not automatic adjustment of incubation conditions.',btn('Assign ranger inspection →','assign')],assigned:['Ranger is checking the sensor','The ranger inspects the enclosure and compares the probe reading with a verified measurement.',btn('✓ Confirm ranger inspection','check')],checked:['Reading reviewed, monitoring continues','The ranger has recorded an equipment check. Site measurements continue under specialist oversight.',btn('↻ Test another alert','anomaly','btn-outline')]}[s.spot2];return `<div class="action-title">${body[0]}</div><p class="action-desc">${body[1]}</p><div class="action-buttons">${body[2]}</div><div class="inspection-banner"><strong>✓ Authorized protection pathway</strong><p>The decision to use a hatchery was reviewed by conservation specialists. The specialist's decision and transfer record are documented in the network.</p></div>`;}
    if(id===3){const f=finding();const fields=`<div class="inspection-banner"><strong>Ranger inspection completed</strong><p>Egg presence verified on site. The specialist considers whether threats can be managed without moving the egg.</p></div><div class="inspection-grid"><div class="inspection-item"><span>Egg presence</span><b class="positive">✓ Verified by ranger</b></div><div class="inspection-item"><span>Ground condition</span><b class="positive">Site assessment recorded</b></div></div><div class="inspection-adjust"><label>Human disturbance<select data-field="human"><option value="low" ${s.human==='low'?'selected':''}>Low</option><option value="moderate" ${s.human==='moderate'?'selected':''}>Moderate</option><option value="high" ${s.human==='high'?'selected':''}>High</option></select></label><label>Predator signs<select data-field="predators"><option value="none" ${s.predators==='none'?'selected':''}>None recorded</option><option value="signs" ${s.predators==='signs'?'selected':''}>Signs nearby</option><option value="frequent" ${s.predators==='frequent'?'selected':''}>Repeated activity</option></select></label><label>Site conditions<select data-field="environment"><option value="stable" ${s.environment==='stable'?'selected':''}>Within site baseline</option><option value="anomaly" ${s.environment==='anomaly'?'selected':''}>Reading needs verification</option></select></label><label>Guarding / patrol<select data-field="patrol"><option value="available" ${s.patrol==='available'?'selected':''}>Available</option><option value="unavailable" ${s.patrol==='unavailable'?'selected':''}>Unavailable</option></select></label></div><div class="recommendation ${f.risky?'warning':''}"><span>DECISION GUIDANCE · REVIEW REQUIRED</span><strong>${f.title}</strong><p>${f.reason}</p></div>`;
      if(s.spot3==='pending')return `${fields}<div class="action-buttons">${btn('Approve in-situ plan','insitu')}${btn('Request hatchery review →','review','btn-amber')}</div>`;
      if(s.spot3==='review')return `${fields}<div class="action-title">Expert review has been requested</div><p class="action-desc">The specialist should review the field findings, permits, and safe handling protocol before approving any transfer plan.</p><div class="action-buttons">${btn('Record expert-approved transfer plan','transfer')}${btn('Reconsider in-situ protection','insitu','btn-outline')}</div>`;
      if(s.spot3==='insitu')return `<div class="action-title">Protected at the natural nesting ground</div><p class="action-desc">The approved plan keeps the egg in its original nest. Guards and authorized staff monitor disturbance without exposing the location publicly.</p><div class="inspection-banner"><strong>✓ Specialist review documented</strong><p>${safe(s.reviewNote||'Risk mitigation and site monitoring agreed.')}</p></div><div class="action-buttons">${btn('Reassess protection plan','reset3','btn-outline')}</div>`;
      return `<div class="action-title">Hatchery transfer plan approved</div><p class="action-desc">Approval is recorded only for qualified staff. Qualified personnel coordinate collection according to the approved conservation plan.</p><div class="inspection-banner"><strong>✓ Specialist approval documented</strong><p>${safe(s.reviewNote||'Permits and site-specific protocols to be verified.')}</p></div><div class="action-buttons">${btn('Reassess protection plan','reset3','btn-outline')}</div>`;
    }
    const stages=[0,30,60,90];return `<div class="action-title">Follow the egg's journey</div><p class="action-desc">Explore the recorded milestones. A confirmed hatch is based on ranger observation, not a temperature reading alone.</p><div class="action-buttons">${stages.map(d=>btn('Day '+d,'day'+d,s.day4===d?'btn-primary':'btn-outline')).join('')}</div><div class="inspection-banner"><strong>${s.day4===90?'✓ Chick emergence confirmed':`Day ${s.day4} • Incubation record`}</strong><p>${s.day4===90?'A ranger confirmed a chick emerged. Habitat safety checks continue after hatching.':'The monitoring record shows this stage of incubation.'}</p></div>${s.day4===90?`<div class="action-buttons">${btn(s.followup4?'✓ Follow-up recorded':'Record post-hatch area check','followup',s.followup4?'btn-subtle':'btn-amber')}</div>`:''}`;
  }
  function renderDetail(){
    const c=current();const [st,kind]=status(c.id);
    $('selectedChip').textContent=`CAM ${c.cam} • SELECTED`;
    $('detailSpot').textContent=`CAMERA ${c.cam} · ${c.area.toUpperCase()}`;
    $('detailStatus').textContent=st;$('detailStatus').className='status-badge '+({green:'success',blue:'blue',purple:'success',amber:'attention'}[kind]);
    $('feedLocation').textContent=c.name;$('feedSubtitle').textContent=c.area;
    $('feedCamNumber').textContent=c.cam;
    $('mainFeedImage').src=c.id===1&&s.compareBird?'assets/camera-01-other.svg':c.image;
    $('mainFeedImage').alt=c.alt;
    $('mainFeed').classList.toggle('motion-paused',!s.motion);
    $('motionToggle').textContent=s.motion?'❚❚ Pause camera pan':'▶ Resume camera pan';
    let title,summary,story,behavior,detLabel,aiTitle,aiText,conf,info,foot;
    if(c.id===1){title='Maleo behavior detected. No egg found.';summary='The camera spotted digging behavior. A ranger checked the site and confirmed that no egg was present.';story='The camera identified a possible Maleo and flagged digging activity. A ranger inspected the location and found no egg, so no further intervention was needed.';behavior='Digging activity · ground movement';detLabel=s.compareBird?'OTHER BIRD · 86% MATCH':'MALEO · 94% MATCH';aiTitle=s.compareBird?'Comparison: non-Maleo bird':'AI species identification';aiText=s.compareBird?'Other-bird candidate detected. Species classification changes, but ranger still verifies egg presence.':'Maleo candidate identified from visible features and movement.';conf=s.compareBird?'86%':'94%';info=[['Animal',s.compareBird?'Other bird':'Maleo candidate'],['Ranger result','No egg'],['Case','Routine watch']];foot='Camera classification is only an estimate; ranger inspection is necessary to confirm egg presence.';}
    else if(c.id===2){title=['alert','assigned'].includes(s.spot2)?'Protected egg. Environmental alert.':'Protected egg, under hatchery care.';summary='A specialist-approved egg transfer has been recorded. The hatchery enclosure and soil conditions are being monitored.';story=['alert','assigned'].includes(s.spot2)?'A changing sensor trend has flagged the enclosure for a ranger check. No automatic temperature adjustment is made.':'The egg remains in a protected hatchery, where staff can review environmental trends and site security.';behavior='Protected hatchery • enclosure surveillance';detLabel='ENCLOSURE MONITORING';aiTitle='Hatchery monitoring';aiText='Site condition analysis; egg identity is based on the verified transfer record.';conf='—';info=[['Egg record','EGG-002'],['Protection','Hatchery'],['Current stage','Day 34']];foot='Incubation temperatures and action thresholds must be approved for each site by qualified conservation experts.';}
    else if(c.id===3){title=s.spot3==='pending'?'An egg is confirmed. What is safest?':s.spot3==='review'?'Egg confirmed. Specialist review ongoing.':s.spot3==='insitu'?'Egg protected at its natural nest.':'Approved hatchery plan awaiting field execution.';summary='A ranger has confirmed an egg. The specialist reviews site conditions, predator evidence, and available protection before selecting a response.';story='The camera raised a possible nesting event. The ranger verified the egg and recorded the conditions needed for a safe conservation decision.';behavior='Nesting signs • ranger-verified egg';detLabel='MALEO ACTIVITY · 91%';aiTitle='AI activity recognition';aiText='Likely Maleo nesting behaviour. Egg verified separately by the ranger.';conf='91%';info=[['Egg record','EGG-003'],['Verification','Confirmed'],['Protection',s.spot3==='pending'?'Pending':s.spot3==='review'?'Under review':s.spot3==='insitu'?'In-situ':'Transfer plan']];foot='The recommendation is advisory. Only authorized conservation staff may approve and carry out egg protection actions.';}
    else {title=s.day4===90?'The chick has hatched successfully.':`Incubation journey — day ${s.day4}`;summary='Review milestones from egg protection to ranger-verified hatching and post-hatch area monitoring.';story=s.day4===90?'After the incubation period, field staff confirmed that the chick emerged. Follow-up monitors the area for disturbances.':`Day ${s.day4}: the case history shows environmental watch and protection activities during incubation.`;behavior=s.day4===90?'Chick emergence • verified by ranger':'Egg protected • incubation record';detLabel=s.day4===90?'CHICK ACTIVITY · 88%':'NESTING AREA MONITORING';aiTitle=s.day4===90?'Emergence detection':'Incubation monitoring';aiText=s.day4===90?'Possible chick activity detected; outcome verified by field staff.':'Sensor changes alone cannot confirm the condition of an egg.';conf=s.day4===90?'88%':'—';info=[['Egg record','EGG-004'],['Milestone','Day '+s.day4],['Outcome',s.day4===90?'Hatched':'Monitoring']];foot='Day 90 is one illustrative outcome, not a guaranteed incubation duration. Monitoring does not involve tracking the chick with an implanted device.';}
    $('detailTitle').textContent=title;$('detailSummary').textContent=summary;$('storyText').textContent=story;$('feedBehavior').textContent=behavior;$('visionBoxLabel').textContent=detLabel;$('aiTitle').textContent=aiTitle;$('aiDescription').textContent=aiText;$('confidencePercent').textContent=conf;
    $('visionBox').style.display=c.id===2||c.id===4&&s.day4<90?'none':'block';
    $('facts').innerHTML=info.map(([l,v])=>fact(l,v)).join('');$('caseActions').innerHTML=actions(c.id);
    const flow=[
      ['①','Camera analysis',c.id===1?'Digging activity':c.id===2?'Enclosure view':c.id===3?'Nesting activity':'Emergence event'],
      ['②','Ranger verification',c.id===1?'No egg found':c.id===2?'Egg transfer verified':c.id===3?'Egg confirmed':'Hatch confirmed'],
      ['③','Conservation action',c.id===1?'Continue observing':c.id===2?'Monitor hatchery':c.id===3?(s.spot3==='pending'?'Specialist decision':s.spot3==='review'?'Expert review':'Protection plan'):'Protect hatch site']
    ];
    $('verificationFlow').innerHTML='<div class="verification-title">HOW THE INFORMATION IS VERIFIED</div><div class="verification-row">'+flow.map(([icon,title,detail])=>`<div class="verification-step"><span class="vicon">${icon}</span><strong>${title}</strong><small>${detail}</small></div>`).join('')+'</div>';
    $('protectedCount').textContent=String(2+(['insitu','transfer'].includes(s.spot3)?1:0)).padStart(2,'0');$('reviewCount').textContent=['pending','review'].includes(s.spot3)?'01':'00';
  }
  function timeline(){const id=s.selected;let steps,note,badge;
    if(id===1){steps=[['◉','Detected','Digging observed','done'],['✓','Reviewed','Maleo candidate','done'],['✓','Inspected','No egg','done'],['◌','Watch','Routine','active']];note='No egg found. The system avoids unnecessary egg handling or relocation.';badge='CASE REVIEWED'}
    else if(id===2){steps=[['◉','Detected','Nesting signs','done'],['✓','Verified','Egg present','done'],['◇','Protected','Hatchery','done'],['◌','Monitoring',s.spot2==='alert'?'Check sensor':s.spot2==='assigned'?'Ranger assigned':s.spot2==='checked'?'Sensor checked':'Day 34','active']];note='Hatchery monitoring is ongoing. Sensor alerts request inspection; they do not change incubation conditions automatically.';badge='INCUBATING'}
    else if(id===3){steps=[['◉','Detected','Camera event','done'],['✓','Verified','Egg confirmed','done'],['◇','Decide',s.spot3==='pending'?'Under review':s.spot3==='review'?'Expert review':s.spot3==='insitu'?'In-situ plan':'Transfer plan',s.spot3==='pending'||s.spot3==='review'?'active':'done'],['◌','Monitor',s.spot3==='pending'||s.spot3==='review'?'Awaiting plan':'Protection plan','pending']];note='Protection follows field evidence and expert approval. In-situ protection is considered before handling the egg.';badge='ASSESSMENT'}
    else {steps=[['◉','Detected','Day 0','done'],['✓','Protected','At original site','done'],['⌁','Incubation','Day 30–60','done'],['✳','Hatched',s.day4===90?'Day 90 verified':'Pending',s.day4===90?'done':'active']];note=s.day4===90?'Ranger confirmed emergence. Continue checking the nesting area after the chick leaves.':`Reviewing the Day ${s.day4} incubation milestone.`;badge='HATCH HISTORY'}
    $('journeySteps').innerHTML=steps.map(([icon,name,txt,kind])=>`<div class="journey-step ${kind}"><div class="journey-bubble">${icon}</div><strong>${name}</strong><small>${txt}</small></div>`).join('');$('journeyBadge').textContent=badge;
  }
  function sensors(){let temp,st,msg,sub,arr;
    if(s.selected===1){temp='—';st='ROUTINE WATCH';msg='No verified egg. The camera continues site observation without an active egg-incubation record.';sub='No egg to monitor';arr=[90,90,90,90,90,90,90,90,90,90,90]}
    else if(s.selected===2){const a=['alert','assigned'].includes(s.spot2);temp=a?'37.8':'32.1';st=a?'VERIFY READING':'SENSOR MONITORING';msg=a?'The reading differs from this site’s recorded baseline. Arrange sensor verification and site inspection.':'Conditions are being tracked against the approved local baseline. No automatic environmental adjustments.';sub=a?'Anomalous reading':'Site baseline tracked';arr=a?[76,72,70,68,62,59,54,47,32,14,7]:[75,71,68,72,67,65,62,64,61,58,60]}
    else if(s.selected===3){temp='32.4';st='SITE REVIEW';msg='The reading contributes to site assessment but cannot alone determine whether an egg needs to be moved.';sub='Nesting-ground sensor';arr=[76,72,69,71,65,68,60,61,58,55,57]}
    else {temp=s.day4===90?'31.8':String((31.5+s.day4*.0025).toFixed(1));st=s.day4===90?'HATCH VERIFIED':'INCUBATING';msg='Incubation data is a supporting record. A ranger confirms hatching and examines any relevant site threats.';sub=`Recorded milestone • Day ${s.day4}`;arr=[78,69,66,63,60,56,59,55,49,51,47]}
    $('sensorTemp').textContent=temp;$('sensorStatus').textContent=st;$('sensorSubtext').textContent=sub;
    const pts=arr.map((v,i)=>`${i*30},${v}`).join(' ');$('graphLine').setAttribute('points',pts);$('graphArea').setAttribute('d',`M${pts.replace(/ /g,' L')} L300,115 L0,115 Z`);
    $('graphLine').setAttribute('stroke',st==='VERIFY READING'?'#d7894c':'#33a596');
  }
  function render(){renderCameras();renderDetail();timeline();sensors();save()}
  function select(id){if(![1,2,3,4].includes(id))return;s.selected=id;render();$('investigation').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}
  function decision(type){pending=type;const isIn=type==='insitu';$('modalTitle').textContent=isIn?'Approve in-situ protection plan':'Record specialist-approved transfer plan';$('modalBody').innerHTML=`<p>${isIn?'Keep the egg undisturbed in its original nest, with authorized protection, observation and patrol.':'Only qualified staff may consider movement to a protected hatchery after verifying permits, site conditions, and handling protocols.'}</p><div class="modal-summary"><b>Ranger findings:</b> human disturbance ${safe(s.human)}, predator activity ${safe(s.predators)}, environmental conditions ${safe(s.environment)}, guarding ${safe(s.patrol)}.</div><label for="specialistReason">Specialist assessment note</label><textarea id="specialistReason" maxlength="350" placeholder="Record why this protection pathway is appropriate..."></textarea><label class="authorization"><input type="checkbox" id="expertApproved"> I confirm this represents a qualified specialist's authorized decision.</label><div class="modal-warning">A hatchery transfer requires the appropriate permits, expert approval and authorized handling procedures.</div>`;$('modalConfirm').textContent=isIn?'Approve in-situ plan':'Record approval';$('decisionDialog').showModal()}
  function confirmDecision(){if(!pending)return;const reason=$('specialistReason')?.value.trim()||'';const checked=$('expertApproved')?.checked;if(reason.length<12){notify('Please enter a meaningful specialist assessment (at least 12 characters).');$('specialistReason').focus();return;}if(!checked){notify('Specialist authorization confirmation is required.');return;}s.spot3=pending==='insitu'?'insitu':'transfer';s.reviewNote=reason;$('decisionDialog').close();pending=null;render();notify('Protection decision recorded. Continued monitoring remains necessary.')}
  function runAction(a){
    switch(a){case 'compare':s.compareBird=!s.compareBird;render();notify(s.compareBird?'Comparison mode: another bird candidate shown.':'Maleo candidate shown again.');return;
      case 'anomaly':s.spot2='alert';break;case 'assign':s.spot2='assigned';break;case 'check':s.spot2='checked';break;
      case 'review':s.spot3='review';break;case 'insitu':decision('insitu');return;case 'transfer':decision('transfer');return;case 'reset3':s.spot3='pending';s.reviewNote='';break;
      case 'followup':s.followup4=true;break;default:if(a.startsWith('day')){let n=Number(a.slice(3));if(![0,30,60,90].includes(n))return;s.day4=n}else return;}
    render();notify({anomaly:'A site sensor deviation has been flagged for review.',assign:'Ranger inspection assigned to the hatchery.',check:'Ranger inspection recorded; monitoring continues.',review:'Case sent for specialist hatchery assessment.',reset3:'Protection assessment reopened.',followup:'Post-hatching habitat inspection recorded.'}[a]||'Record updated.')
  }
  document.addEventListener('click',e=>{const site=e.target.closest('[data-site]');if(site){select(Number(site.dataset.site));return}const cam=e.target.closest('[data-camera]');if(cam){notify(`Camera ${cam.dataset.camera} covers the habitat map. Open the four featured cameras to view detailed cases.`);return}const action=e.target.closest('[data-action]');if(action)runAction(action.dataset.action)});
  document.addEventListener('change',e=>{if(e.target.matches('[data-field]')){const f=e.target.dataset.field;if(['human','predators','environment','patrol'].includes(f)){s[f]=e.target.value;render();}}});
  $('motionToggle').addEventListener('click',()=>{s.motion=!s.motion;render()});
  $('helpBtn').addEventListener('click',()=>$('aboutDialog').showModal());
  $('aboutClose').addEventListener('click',()=>$('aboutDialog').close());$('aboutDone').addEventListener('click',()=>$('aboutDialog').close());$('resetWorkspace').addEventListener('click',()=>{s=initial();render();$('aboutDialog').close();notify('Site cases restored.');});
  $('modalClose').addEventListener('click',()=>$('decisionDialog').close());$('modalCancel').addEventListener('click',()=>$('decisionDialog').close());$('modalConfirm').addEventListener('click',confirmDecision);
  $('decisionDialog').addEventListener('click',e=>{if(e.target===$('decisionDialog'))e.target.close()});$('aboutDialog').addEventListener('click',e=>{if(e.target===$('aboutDialog'))e.target.close()});
  // Sound is played only after the visitor presses Enter, complying with browser audio policy.
  // Two soft wing-flutter swishes are synthesized locally. No sound plays after the intro.
  function playIntroFlap(){
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if(!AudioCtx) return;
      const ctx = new AudioCtx();
      const sampleCount=Math.floor(ctx.sampleRate*0.68);
      const buffer=ctx.createBuffer(1,sampleCount,ctx.sampleRate);
      const channel=buffer.getChannelData(0);
      let last=0;
      for(let i=0;i<sampleCount;i++){
        const t=i/ctx.sampleRate;
        const pulses=Math.exp(-Math.pow((t-.18)/.09,2))*0.68+Math.exp(-Math.pow((t-.43)/.11,2))*0.78;
        const noise=(Math.random()*2-1);
        last=last*.88+noise*.12;
        channel[i]=last*pulses*.68;
      }
      const source=ctx.createBufferSource();source.buffer=buffer;
      const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=1300;
      const gain=ctx.createGain();gain.gain.value=.3;
      source.connect(filter);filter.connect(gain);gain.connect(ctx.destination);
      source.start();source.onended=()=>{ctx.close().catch(()=>{});};
    }catch(_){}
  }
  function enterSite(withSound){
    const intro=$('introScreen');if(!intro || intro.classList.contains('intro-exit'))return;
    if(withSound)playIntroFlap();
    intro.classList.add('intro-exit');
    document.body.classList.remove('intro-active');
    window.setTimeout(()=>{intro.remove();$('helpBtn').focus({preventScroll:true});},750);
  }
  document.body.classList.add('intro-active');
  $('enterSite').addEventListener('click',()=>enterSite(true));
  $('skipIntro').addEventListener('click',()=>enterSite(false));
  render();
})();
