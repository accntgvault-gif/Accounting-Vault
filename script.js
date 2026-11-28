const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const STORAGE = {users:'av_users', announcements:'av_announcements', messages:'av_messages', session:'av_session', submissions:'av_submissions', materials:'av_materials', settings:'av_settings'};
const read = (key, fallback=[]) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const defaultAnnouncements = [
  {id:1, category:'WELCOME', title:'Welcome to Accounting Vault', body:'Explore our learning areas and discover resources to support your journey.', date:'COMMUNITY UPDATE'},
  {id:2, category:'STUDENT LIFE', title:'Make learning a daily habit', body:'Set a goal, stay curious, and celebrate every step forward.', date:'LEARNING REMINDER'}
];
const defaultSettings = {siteName:'Accounting Vault',tagline:'LEARN · GROW · ACHIEVE',heroHeading:'Build knowledge. Balance your future.',heroDescription:'Welcome to Accounting Vault — a learning community focused on practical knowledge, academic growth, and the confidence to succeed.',primaryColor:'#9E7BB5',accentColor:'#08306B',backgroundColor:'#f7f8f4',textColor:'#260656',subjects:['Accounting','Business Mathematics','Economics','Business Management','Information Technology','Other'],submissionFolder:'',libraryFolder:''};
if (!localStorage.getItem(STORAGE.announcements)) write(STORAGE.announcements, defaultAnnouncements);
if (!localStorage.getItem(STORAGE.users)) write(STORAGE.users, []);
if (!localStorage.getItem(STORAGE.submissions)) write(STORAGE.submissions, []);
if (!localStorage.getItem(STORAGE.materials)) write(STORAGE.materials, []);
if (!localStorage.getItem(STORAGE.settings)) write(STORAGE.settings, defaultSettings);
// Demo-only credentials. Production authentication must be performed by a secure server.
const admin = {name:'Vault Administrator', email:'admin@accountingvault.edu', password:'Admin123!', role:'admin'};
const modal = $('#authModal');
const currentUser = () => read(STORAGE.session,null);
const isAdmin = () => currentUser()?.role === 'admin';
const openModal = (tab='login') => { modal.classList.add('open'); modal.setAttribute('aria-hidden','false'); setTab(tab); };
const closeModal = () => { modal.classList.remove('open'); modal.setAttribute('aria-hidden','true'); };
function setTab(tab) {
  $$('.auth-tabs button').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
  $('#loginForm').hidden = tab !== 'login'; $('#registerForm').hidden = tab !== 'register';
  $('#authTitle').innerHTML = tab === 'login' ? 'Welcome <em>back.</em>' : 'Join the <em>Vault.</em>';
}
$('#openAuth').addEventListener('click',()=>openModal());
$('#heroRegister').addEventListener('click',()=>openModal('register'));
$$('[data-close]').forEach(el=>el.addEventListener('click',closeModal));
$$('[data-tab]').forEach(b=>b.addEventListener('click',()=>setTab(b.dataset.tab)));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
$('#menuToggle').addEventListener('click',()=>$('#mainNav').classList.toggle('open'));
$$('#mainNav a').forEach(a=>a.addEventListener('click',()=>$('#mainNav').classList.remove('open')));
$('#year').textContent = new Date().getFullYear();

$('#programSearch').addEventListener('input', e=>{
  const q=e.target.value.trim().toLowerCase(); let count=0;
  $$('.program-card').forEach(card=>{const show=(card.dataset.search+' '+card.innerText).toLowerCase().includes(q);card.hidden=!show;if(show)count++});
  $('#noResults').hidden=count!==0;
});

function renderAnnouncements(){
  const items=read(STORAGE.announcements,defaultAnnouncements);
  $('#announcementList').innerHTML=items.map(a=>`<article><span>${escapeHTML(a.category||'UPDATE')}</span><h3>${escapeHTML(a.title)}</h3><p>${escapeHTML(a.body)}</p><small>${escapeHTML(a.date||'CAMPUS UPDATE')}</small></article>`).join('');
  $('#announcementCount').textContent=items.length;
  $('#adminAnnouncementList').innerHTML=items.length?items.map(a=>`<div class="admin-item"><div><b>${escapeHTML(a.title)}</b><small>${escapeHTML(a.category||'UPDATE')} · ${escapeHTML(a.body)}</small></div><button class="delete-btn" data-delete="${a.id}">Delete</button></div>`).join(''):'<p class="empty-row">No announcements yet.</p>';
  $$('[data-delete]').forEach(btn=>btn.addEventListener('click',()=>{write(STORAGE.announcements,read(STORAGE.announcements).filter(a=>String(a.id)!==btn.dataset.delete));renderAnnouncements()}));
}
renderAnnouncements();

function renderLibrary(){
  const settings=read(STORAGE.settings,defaultSettings);
  const materials=read(STORAGE.materials,[]);
  const query=($('#librarySearch')?.value||'').toLowerCase().trim();
  const subject=$('#subjectFilter')?.value||'';
  const visible=materials.filter(m=>(!subject||m.subject===subject)&&(!query||`${m.title} ${m.subject} ${m.description}`.toLowerCase().includes(query)));
  $('#resourceGrid').innerHTML=visible.length?visible.map(m=>`<article class="resource-card"><span class="resource-subject">${escapeHTML(m.subject)}</span><h3>${escapeHTML(m.title)}</h3><p>${escapeHTML(m.description||'Administrator-approved learning resource.')}</p><a href="${safeDriveUrl(m.driveUrl)}" target="_blank" rel="noopener noreferrer">Open study material ↗</a></article>`).join(''):'<div class="library-empty">No approved materials found. Check back later or try another search.</div>';
  const options=[...new Set([...settings.subjects,...materials.map(m=>m.subject)])];
  $('#subjectFilter').innerHTML='<option value="">All subjects</option>'+options.map(s=>`<option value="${escapeHTML(s)}">${escapeHTML(s)}</option>`).join('');
  $('#submissionSubject').innerHTML='<option value="">Choose a subject</option>'+options.map(s=>`<option>${escapeHTML(s)}</option>`).join('');
  $('#subjectFilter').value=subject;
}
function safeDriveUrl(url){
  try{const u=new URL(url);return ['https:'].includes(u.protocol)&&/(^|\.)drive\.google\.com$|(^|\.)docs\.google\.com$/.test(u.hostname)?escapeHTML(url):'#'}catch{return '#'}
}
$('#librarySearch').addEventListener('input',renderLibrary);
$('#subjectFilter').addEventListener('change',renderLibrary);

$('#contactForm').addEventListener('submit',e=>{
  e.preventDefault(); const data=Object.fromEntries(new FormData(e.target).entries());
  const messages=read(STORAGE.messages);messages.push({...data,createdAt:new Date().toISOString()});write(STORAGE.messages,messages);
  $('#contactFeedback').textContent='Thank you! Your message has been saved in this browser demo.';
  if($('#messageCount')) $('#messageCount').textContent=messages.length;e.target.reset();
});

$('#registerForm').addEventListener('submit',e=>{
  e.preventDefault();const data=Object.fromEntries(new FormData(e.target).entries());
  const users=read(STORAGE.users);
  if(data.email.toLowerCase()===admin.email){$('#registerFeedback').textContent='That email is reserved for the administrator.';return}
  if(users.some(u=>u.email.toLowerCase()===data.email.toLowerCase())){$('#registerFeedback').textContent='An account with this email already exists.';return}
  users.push({name:data.name,email:data.email,password:data.password,role:'student',createdAt:new Date().toISOString()});write(STORAGE.users,users);
  $('#registerFeedback').textContent='Account created! You can now sign in.';e.target.reset();setTimeout(()=>setTab('login'),900);
});
$('#loginForm').addEventListener('submit',e=>{
  e.preventDefault();const data=Object.fromEntries(new FormData(e.target).entries());
  let user=null;
  if(data.email.toLowerCase()===admin.email && data.password===admin.password) user=admin;
  else user=read(STORAGE.users).find(u=>u.email.toLowerCase()===data.email.toLowerCase()&&u.password===data.password);
  if(!user){$('#loginFeedback').textContent='Email or password is incorrect.';return}
  write(STORAGE.session,{name:user.name,email:user.email,role:user.role});closeModal();e.target.reset();$('#loginFeedback').textContent='';
  updateSubmissionAccess();
  if(user.role==='admin') showDashboard(); else {alert(`Welcome, ${user.name}! You can now submit materials for review.`);location.hash='#submit';}
});

function updateSubmissionAccess(){
  const user=currentUser();
  const note=$('#submissionLoginNote');
  const fields=$$('#submissionForm input, #submissionForm select, #submissionForm textarea, #submissionForm button[type="submit"]');
  const signedIn=!!user && user.role==='student';
  fields.forEach(el=>el.disabled=!signedIn);
  note.innerHTML=signedIn?`Signed in as <b>${escapeHTML(user.name)}</b>. Submissions are private to admins until approved.`:'Sign in with a student account to submit a resource. <button type="button" class="inline-link" id="submissionSignIn">Sign in</button>';
  $('#submissionSignIn')?.addEventListener('click',()=>openModal('login'));
}
$('#submissionSignIn')?.addEventListener('click',()=>openModal('login'));
$('#submissionForm').addEventListener('submit',e=>{
  e.preventDefault();
  const user=currentUser();
  if(!user||user.role!=='student'){openModal('login');return}
  const data=Object.fromEntries(new FormData(e.target).entries());
  if(!safeDriveUrl(data.driveUrl)||safeDriveUrl(data.driveUrl)==='#'){$('#submissionFeedback').textContent='Please provide a valid Google Drive or Google Docs share link.';return}
  const submissions=read(STORAGE.submissions);
  submissions.unshift({id:Date.now(),title:data.title,subject:data.subject,description:data.description,driveUrl:data.driveUrl,submittedBy:user.name,submittedEmail:user.email,submittedAt:new Date().toISOString(),status:'pending'});
  write(STORAGE.submissions,submissions);
  $('#submissionFeedback').textContent='Your material has been sent to the administrators for review. It is not visible in the student library yet.';
  e.target.reset();updateSubmissionAccess();renderAdminMaterials();
});

function renderAdminMaterials(){
  if(!isAdmin()) return;
  const submissions=read(STORAGE.submissions,[]);
  const pending=submissions.filter(s=>s.status==='pending');
  $('#pendingSubmissions').innerHTML=pending.length?pending.map(s=>`<article class="admin-submission"><h3>${escapeHTML(s.title)}</h3><p><b>${escapeHTML(s.subject)}</b> · submitted by ${escapeHTML(s.submittedBy)} (${escapeHTML(s.submittedEmail)})</p><p>${escapeHTML(s.description)}</p><a href="${safeDriveUrl(s.driveUrl)}" target="_blank" rel="noopener noreferrer">Open submitted Drive link ↗</a><div class="admin-actions"><button class="approve-btn" data-approve="${s.id}">Approve & publish</button><button class="reject-btn" data-reject="${s.id}">Reject</button></div></article>`).join(''):'<p class="empty-row">No pending submissions. New student submissions will appear here.</p>';
  const published=read(STORAGE.materials,[]);
  $('#publishedMaterialsAdmin').innerHTML=published.length?published.map(m=>`<article class="admin-submission"><h3>${escapeHTML(m.title)}</h3><p>${escapeHTML(m.subject)} · Published</p><a href="${safeDriveUrl(m.driveUrl)}" target="_blank" rel="noopener noreferrer">Open Drive link ↗</a><div class="admin-actions"><button class="delete-btn" data-unpublish="${m.id}">Remove from library</button></div></article>`).join(''):'<p class="empty-row">No published materials yet.</p>';
  $$('[data-approve]').forEach(btn=>btn.addEventListener('click',()=>{
    const id=Number(btn.dataset.approve), all=read(STORAGE.submissions,[]), item=all.find(s=>s.id===id);if(!item)return;
    item.status='approved';write(STORAGE.submissions,all);
    const mats=read(STORAGE.materials,[]);mats.unshift({...item,publishedAt:new Date().toISOString()});write(STORAGE.materials,mats);
    renderAdminMaterials();renderLibrary();
  }));
  $$('[data-reject]').forEach(btn=>btn.addEventListener('click',()=>{
    const id=Number(btn.dataset.reject);write(STORAGE.submissions,read(STORAGE.submissions,[]).map(s=>s.id===id?{...s,status:'rejected'}:s));renderAdminMaterials();
  }));
  $$('[data-unpublish]').forEach(btn=>btn.addEventListener('click',()=>{
    const id=Number(btn.dataset.unpublish);write(STORAGE.materials,read(STORAGE.materials,[]).filter(m=>m.id!==id));renderAdminMaterials();renderLibrary();
  }));
}

function applySettings(){
  const savedSettings = read(STORAGE.settings,{});
  // Migrate the old green default saved by earlier versions to the purple theme.
  if ((savedSettings.primaryColor && ['#245b45','#245B45','#1f513b','#1F513B'].includes(savedSettings.primaryColor)) || ['#d9edb9','#D9EDB9'].includes(savedSettings.accentColor)) {
    savedSettings.primaryColor = defaultSettings.primaryColor;
    savedSettings.accentColor = defaultSettings.accentColor;
    savedSettings.backgroundColor = defaultSettings.backgroundColor;
    savedSettings.textColor = defaultSettings.textColor;
    write(STORAGE.settings, savedSettings);
  }
  const s={...defaultSettings,...savedSettings};
  const root=document.documentElement;
  root.style.setProperty('--green',s.primaryColor);root.style.setProperty('--lime',s.accentColor);root.style.setProperty('--paper',s.backgroundColor);root.style.setProperty('--ink',s.textColor);
  const brand=$('.brand span:nth-child(2)');
  if(brand) brand.innerHTML=`${escapeHTML(s.siteName)}<small>${escapeHTML(s.tagline)}</small>`;
  const heading=$('.hero h1');
  if(heading){const parts=s.heroHeading.split('. ');heading.innerHTML=parts.length>1?`${escapeHTML(parts[0])}.<br><em>${escapeHTML(parts.slice(1).join('. '))}</em>`:`${escapeHTML(s.heroHeading)}`;}
  const desc=$('.hero-copy>p');if(desc)desc.textContent=s.heroDescription;
  const form=$('#customizationForm');
  if(form){Object.entries(s).forEach(([k,v])=>{const field=form.elements[k];if(field)field.value=Array.isArray(v)?v.join(', '):v;});}
  renderLibrary();
}
$('#customizationForm').addEventListener('submit',e=>{
  e.preventDefault();const f=Object.fromEntries(new FormData(e.target).entries());
  const settings={...defaultSettings,...read(STORAGE.settings,{}) ,...f,
    subjects:f.subjects.split(',').map(x=>x.trim()).filter(Boolean)};
  write(STORAGE.settings,settings);applySettings();$('#customizationFeedback').textContent='Website customization saved in this browser.';
});
$('#resetCustomization').addEventListener('click',()=>{
  write(STORAGE.settings,defaultSettings);applySettings();$('#customizationFeedback').textContent='Default website settings restored.';
});

function renderUsers(){
  const users=read(STORAGE.users);
  $('#usersTable').innerHTML=users.length?users.map(u=>`<tr><td>${escapeHTML(u.name)}</td><td>${escapeHTML(u.email)}</td><td>${escapeHTML(u.role||'student')}</td></tr>`).join(''):'<tr><td colspan="3" class="empty-row">No student accounts registered yet.</td></tr>';
}
function showDashboard(){
  $('#dashboard').hidden=false;$('#dashboard').scrollIntoView({behavior:'smooth'});
  $('#userCount').textContent=read(STORAGE.users).length;$('#messageCount').textContent=read(STORAGE.messages).length;
  renderAnnouncements();renderUsers();renderAdminMaterials();
}
$('#announcementForm').addEventListener('submit',e=>{
  e.preventDefault();const data=Object.fromEntries(new FormData(e.target).entries());const items=read(STORAGE.announcements);
  items.unshift({id:Date.now(),category:data.category||'CAMPUS UPDATE',title:data.title,body:data.body,date:new Date().toLocaleDateString()});
  write(STORAGE.announcements,items);e.target.reset();$('#announcementFeedback').textContent='Announcement published.';renderAnnouncements();
});
$('#logoutButton').addEventListener('click',()=>{localStorage.removeItem(STORAGE.session);$('#dashboard').hidden=true;updateSubmissionAccess();window.scrollTo({top:0,behavior:'smooth'})});

applySettings();
updateSubmissionAccess();
const current=currentUser();
if(current?.role==='admin') showDashboard();
