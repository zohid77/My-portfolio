// ============================================================
//  EduTrack — Ta'lim platformasi
//  Firestore (internet orqali, barcha qurilmalarda ishlaydi)
//  + session eslab qolish + Admin panel
// ============================================================

// ---------- FIRESTORE HELPERS ----------
// db obyekti firebase-config.js da yaratilgan

async function fsGetUser(username) {
  const doc = await db.collection('users').doc(username).get();
  return doc.exists ? doc.data() : null;
}
async function fsSetUser(username, data) {
  await db.collection('users').doc(username).set(data);
}
async function fsDelUser(username) {
  await db.collection('users').doc(username).delete();
}
async function fsGetAllUsers() {
  const snap = await db.collection('users').get();
  return snap.docs.map(d => d.data());
}

async function fsGetClass(classCode) {
  const doc = await db.collection('classes').doc(classCode).get();
  return doc.exists ? doc.data() : null;
}
async function fsSetClass(classCode, data) {
  await db.collection('classes').doc(classCode).set(data);
}
async function fsDelClass(classCode) {
  await db.collection('classes').doc(classCode).delete();
}
async function fsGetAllClasses() {
  const snap = await db.collection('classes').get();
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}
async function fsFindClassByTeacher(username) {
  const snap = await db.collection('classes').where('teacherUsername', '==', username).limit(1).get();
  if (snap.empty) return null;
  return { id: snap.docs[0].id, ...snap.docs[0].data() };
}

async function fsGetAssignments(classId) {
  const snap = await db.collection('assignments').where('classId', '==', classId).get();
  return snap.docs.map(d => d.data()).sort((a,b)=>b.createdAt-a.createdAt);
}
async function fsSetAssignment(id, data) {
  await db.collection('assignments').doc(id).set(data);
}
async function fsDelAssignment(id) {
  await db.collection('assignments').doc(id).delete();
}

async function fsGetAttendance(classId, date, username) {
  const id = `${classId}_${date}_${username}`;
  const doc = await db.collection('attendance').doc(id).get();
  return doc.exists ? doc.data() : null;
}
async function fsSetAttendance(classId, date, username, data) {
  const id = `${classId}_${date}_${username}`;
  await db.collection('attendance').doc(id).set({ classId, date, username, ...data });
}
async function fsGetAttendanceForClass(classId, date) {
  const snap = await db.collection('attendance')
    .where('classId', '==', classId).where('date', '==', date).get();
  return snap.docs.map(d => d.data());
}
async function fsGetAttendanceForStudent(classId, username) {
  const snap = await db.collection('attendance')
    .where('classId', '==', classId).where('username', '==', username).get();
  return snap.docs.map(d => d.data());
}
async function fsGetAttendanceDatesForClass(classId) {
  const snap = await db.collection('attendance').where('classId', '==', classId).get();
  return [...new Set(snap.docs.map(d => d.data().date))];
}

// ---------- UTILITIES ----------
function todayStr() { return new Date().toISOString().slice(0, 10); }
function initials(name) { return (name||'').split(' ').slice(0,2).map(w=>w[0]||'').join('').toUpperCase(); }
function uid() { return Math.random().toString(36).slice(2,10); }
function genClassCode() { return '#' + Math.floor(10000 + Math.random()*90000); }
function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('uz-UZ',{day:'2-digit',month:'2-digit',year:'numeric'});
}

// ---------- ADMIN CREDENTIALS (o'zgartirishingiz mumkin) ----------
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'admin123';

// ---------- I18N (UZ / RU / ENG) ----------
const I18N = {
  uz: {
    login: "Kirish", register: "Ro'yxatdan o'tish", teacher: "Ustoz", student: "O'quvchi",
    students_nav: "O'quvchilar", attendance_nav: "Davomat", homework_nav: "Uy ishlari",
    stats_nav: "Statistika", grades_nav: "Ballar", logout: "Chiqish",
    users_nav: "Foydalanuvchilar", teachers_nav: "Ustozlar", catalog_nav: "O'quvchilar katalogi",
    classes_nav: "Sinflar", admin: "Administrator",
    request_tab: "So'rovnoma yuborish",
    login_field: "Login", password_field: "Parol",
    login_placeholder: "login123", password_placeholder: "••••••",
    lastname_field: "Familiyasi", lastname_ph: "Familiya",
    firstname_field: "Ismi", firstname_ph: "Ism",
    fathername_field: "Otasi (yoki onasi) ismi", fathername_ph: "Otasi/onasining ismi",
    fullname_field: "To'liq ism", fullname_ph: "Ism Familiya",
    phone_field: "Telefon raqami", phone_ph: "+998 90 123 45 67",
    telegram_field: "Telegram username", telegram_ph: "@username",
    classcode_field: "Ustozning sinf kodi", classcode_ph: "masalan: #48213",
    classcode_hint: "So'rovnomangiz shu kod orqali ustozga yuboriladi.",
    photo_btn: "3x4 rasm",
    teacher_info: "Ustoz so'rovi to'g'ridan-to'g'ri administratorga yuboriladi.",
    send_request: "So'rovnomani yuborish",
    sending: "Yuborilmoqda...", loading: "Yuklanmoqda...",
    request_sent_title: "So'rovnoma yuborildi!",
    back_to_login: "Kirish sahifasiga qaytish",
    err_fill_all: "Iltimos, barcha maydonlarni to'ldiring.",
    err_login_pass: "Login va parolni kiriting.",
    err_wrong_login: "Login yoki parol noto'g'ri.",
    err_phone_tg: "Telefon va Telegram username'ni kiriting.",
    err_tg_format: "Telegram username @ bilan boshlanishi kerak.",
    err_lastfirst: "Familiya va ismni kiriting.",
    err_classcode_req: "Ustozning sinf kodini kiriting.",
    err_classcode_notfound: "Bunday sinf kodi topilmadi",
    err_fullname: "To'liq ismni kiriting.",
  },
  ru: {
    login: "Войти", register: "Регистрация", teacher: "Учитель", student: "Ученик",
    students_nav: "Ученики", attendance_nav: "Посещаемость", homework_nav: "Домашние задания",
    stats_nav: "Статистика", grades_nav: "Баллы", logout: "Выйти",
    users_nav: "Пользователи", teachers_nav: "Учителя", catalog_nav: "Каталог учеников",
    classes_nav: "Классы", admin: "Администратор",
    request_tab: "Отправить заявку",
    login_field: "Логин", password_field: "Пароль",
    login_placeholder: "login123", password_placeholder: "••••••",
    lastname_field: "Фамилия", lastname_ph: "Фамилия",
    firstname_field: "Имя", firstname_ph: "Имя",
    fathername_field: "Имя отца (или матери)", fathername_ph: "Имя отца/матери",
    fullname_field: "Полное имя", fullname_ph: "Имя Фамилия",
    phone_field: "Номер телефона", phone_ph: "+998 90 123 45 67",
    telegram_field: "Telegram username", telegram_ph: "@username",
    classcode_field: "Код класса учителя", classcode_ph: "например: #48213",
    classcode_hint: "Ваша заявка будет отправлена учителю по этому коду.",
    photo_btn: "Фото 3x4",
    teacher_info: "Заявка учителя отправляется напрямую администратору.",
    send_request: "Отправить заявку",
    sending: "Отправка...", loading: "Загрузка...",
    request_sent_title: "Заявка отправлена!",
    back_to_login: "Вернуться к входу",
    err_fill_all: "Пожалуйста, заполните все поля.",
    err_login_pass: "Введите логин и пароль.",
    err_wrong_login: "Неверный логин или пароль.",
    err_phone_tg: "Введите телефон и Telegram username.",
    err_tg_format: "Telegram username должен начинаться с @.",
    err_lastfirst: "Введите фамилию и имя.",
    err_classcode_req: "Введите код класса учителя.",
    err_classcode_notfound: "Такой код класса не найден",
    err_fullname: "Введите полное имя.",
  },
  en: {
    login: "Login", register: "Sign up", teacher: "Teacher", student: "Student",
    students_nav: "Students", attendance_nav: "Attendance", homework_nav: "Homework",
    stats_nav: "Statistics", grades_nav: "Grades", logout: "Log out",
    users_nav: "Users", teachers_nav: "Teachers", catalog_nav: "Student catalog",
    classes_nav: "Classes", admin: "Administrator",
    request_tab: "Send request",
    login_field: "Login", password_field: "Password",
    login_placeholder: "login123", password_placeholder: "••••••",
    lastname_field: "Last name", lastname_ph: "Last name",
    firstname_field: "First name", firstname_ph: "First name",
    fathername_field: "Father's (or mother's) name", fathername_ph: "Father's/mother's name",
    fullname_field: "Full name", fullname_ph: "First Last",
    phone_field: "Phone number", phone_ph: "+998 90 123 45 67",
    telegram_field: "Telegram username", telegram_ph: "@username",
    classcode_field: "Teacher's class code", classcode_ph: "e.g.: #48213",
    classcode_hint: "Your request will be sent to the teacher using this code.",
    photo_btn: "3x4 photo",
    teacher_info: "Teacher requests are sent directly to the administrator.",
    send_request: "Send request",
    sending: "Sending...", loading: "Loading...",
    request_sent_title: "Request sent!",
    back_to_login: "Back to login",
    err_fill_all: "Please fill in all fields.",
    err_login_pass: "Enter login and password.",
    err_wrong_login: "Incorrect login or password.",
    err_phone_tg: "Enter phone and Telegram username.",
    err_tg_format: "Telegram username must start with @.",
    err_lastfirst: "Enter last name and first name.",
    err_classcode_req: "Enter the teacher's class code.",
    err_classcode_notfound: "Class code not found",
    err_fullname: "Enter full name.",
  }
};
function getLang() { return localStorage.getItem('__lang__') || 'uz'; }
function setLang(l) { localStorage.setItem('__lang__', l); }
function t(key) { return (I18N[getLang()] && I18N[getLang()][key]) || I18N.uz[key] || key; }

// ---------- SESSION (faqat joriy brauzerda "meni eslab qol" uchun) ----------
function sessionSave(user) { localStorage.setItem('__session__', JSON.stringify(user)); }
function sessionLoad() { try { return JSON.parse(localStorage.getItem('__session__')); } catch { return null; } }
function sessionClear() { localStorage.removeItem('__session__'); }

// ---------- THEME (dark / light mode) ----------
function getTheme() { return localStorage.getItem('__theme__') || 'light'; }
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
}
function toggleTheme() {
  const next = getTheme() === 'dark' ? 'light' : 'dark';
  localStorage.setItem('__theme__', next);
  applyTheme(next);
  updateThemeToggleUI();
}
function updateThemeToggleUI() {
  const btn = document.getElementById('theme-toggle-btn');
  if (!btn) return;
  btn.classList.toggle('is-dark', getTheme()==='dark');
}
applyTheme(getTheme());

// ---------- GLOBAL STATE ----------
let currentUser = null;

// ---------- LOADING OVERLAY ----------
function showLoading(msg) {
  let el = document.getElementById('global-loading');
  if (!el) {
    el = document.createElement('div');
    el.id = 'global-loading';
    el.className = 'loading-overlay';
    document.body.appendChild(el);
  }
  el.innerHTML = `<div class="loading-spinner"></div><p>${msg || 'Yuklanmoqda...'}</p>`;
  el.style.display = 'flex';
}
function hideLoading() {
  const el = document.getElementById('global-loading');
  if (el) el.style.display = 'none';
}

// ---------- INIT ----------
window.addEventListener('DOMContentLoaded', async () => {
  showLoading("Ulanmoqda...");
  try {
    const saved = sessionLoad();
    if (saved) {
      if (saved.role === 'admin') {
        currentUser = saved;
      } else {
        const fresh = await fsGetUser(saved.username);
        currentUser = fresh || null;
        if (!fresh) sessionClear();
      }
    }
  } catch (e) {
    console.error(e);
  }
  hideLoading();
  render();
});

function render() {
  const app = document.getElementById('app');
  if (!currentUser) { renderAuth(app); return; }
  if (currentUser.role === 'admin') { renderAdmin(app); return; }
  if (currentUser.role === 'teacher') { renderTeacher(app); return; }
  renderStudent(app);
}

function logout() {
  currentUser = null;
  sessionClear();
  render();
}

// ============================================================
//  AUTH
// ============================================================
function renderAuth(app) {
  let mode = 'login';
  let role = 'teacher';
  let photoData = null;

  app.innerHTML = `
    <div class="page-center">
      <div class="auth-card">
        <div class="auth-logo">
          <div class="icon"><i class="fa-solid fa-graduation-cap"></i></div>
          <h1>EduTrack</h1>
        </div>
        <div id="auth-content"></div>
      </div>
    </div>`;

  function renderAuthContent() {
    photoData = null;
    const c = document.getElementById('auth-content');

    if (mode === 'login') {
      c.innerHTML = `
        <div class="tab-toggle" id="mode-toggle">
          <button class="active" data-mode="login">${t('login')}</button>
          <button data-mode="request">${t('request_tab')}</button>
        </div>
        <div id="alert-box"></div>
        <div class="form-group">
          <label>${t('login_field')}</label>
          <input type="text" id="inp-username" placeholder="${t('login_placeholder')}">
        </div>
        <div class="form-group">
          <label>${t('password_field')}</label>
          <input type="password" id="inp-password" placeholder="${t('password_placeholder')}">
        </div>
        <button class="btn btn-primary btn-full" id="auth-submit">${t('login')}</button>`;

      c.querySelectorAll('#mode-toggle button').forEach(btn => {
        btn.addEventListener('click', () => { mode=btn.dataset.mode; renderAuthContent(); });
      });
      c.querySelector('#auth-submit').addEventListener('click', () => handleLogin());
      c.querySelectorAll('input').forEach(inp => {
        inp.addEventListener('keydown', e => { if(e.key==='Enter') handleLogin(); });
      });
      return;
    }

    // ---- So'rovnoma yuborish rejimi ----
    c.innerHTML = `
      <div class="tab-toggle" id="mode-toggle">
        <button data-mode="login">${t('login')}</button>
        <button class="active" data-mode="request">${t('request_tab')}</button>
      </div>
      <div id="alert-box"></div>
      <div class="role-selector">
        <div class="role-btn ${role==='teacher'?'active':''}" data-role="teacher">
          <i class="fa-solid fa-chalkboard-user"></i><span>${t('teacher')}</span>
        </div>
        <div class="role-btn ${role==='student'?'active':''}" data-role="student">
          <i class="fa-solid fa-user-graduate"></i><span>${t('student')}</span>
        </div>
      </div>

      ${role==='student' ? `
        <div style="display:flex;gap:14px;margin-bottom:4px;align-items:flex-start">
          <div>
            <div class="profile-photo-box" id="req-photo-box" style="width:80px;height:104px">
              <i class="fa-solid fa-camera"></i>
            </div>
            <input type="file" id="req-photo-input" accept="image/*" style="display:none">
            <button class="btn btn-sm" id="req-photo-btn" style="margin-top:6px;width:100%;justify-content:center;font-size:12px">
              <i class="fa-solid fa-upload"></i> ${t('photo_btn')}
            </button>
          </div>
          <div style="flex:1">
            <div class="form-group">
              <label>${t('lastname_field')}</label>
              <input type="text" id="r-lastname" placeholder="${t('lastname_ph')}">
            </div>
            <div class="form-group" style="margin-bottom:0">
              <label>${t('firstname_field')}</label>
              <input type="text" id="r-firstname" placeholder="${t('firstname_ph')}">
            </div>
          </div>
        </div>
        <div class="form-group">
          <label>${t('fathername_field')}</label>
          <input type="text" id="r-fathername" placeholder="${t('fathername_ph')}">
        </div>
      ` : `
        <div class="form-group">
          <label>${t('fullname_field')}</label>
          <input type="text" id="r-fullname" placeholder="${t('fullname_ph')}">
        </div>
      `}

      <div class="form-group">
        <label>${t('phone_field')}</label>
        <input type="text" id="r-phone" placeholder="${t('phone_ph')}">
      </div>
      <div class="form-group">
        <label>${t('telegram_field')}</label>
        <input type="text" id="r-telegram" placeholder="${t('telegram_ph')}">
      </div>
      ${role==='student' ? `
        <div class="form-group">
          <label>${t('classcode_field')}</label>
          <input type="text" id="r-classcode" placeholder="${t('classcode_ph')}">
          <p class="form-hint">${t('classcode_hint')}</p>
        </div>
      ` : `
        <div class="alert alert-info">
          <i class="fa-solid fa-circle-info"></i>
          ${t('teacher_info')}
        </div>
      `}

      <button class="btn btn-primary btn-full" id="auth-submit">
        <i class="fa-solid fa-paper-plane"></i> ${t('send_request')}
      </button>`;

    c.querySelectorAll('#mode-toggle button').forEach(btn => {
      btn.addEventListener('click', () => { mode=btn.dataset.mode; renderAuthContent(); });
    });
    c.querySelectorAll('.role-btn').forEach(btn => {
      btn.addEventListener('click', () => { role=btn.dataset.role; renderAuthContent(); });
    });

    if (role==='student') {
      const photoInput = document.getElementById('req-photo-input');
      document.getElementById('req-photo-btn').addEventListener('click', () => photoInput.click());
      photoInput.addEventListener('change', () => {
        const file = photoInput.files[0];
        if (!file) return;
        if (file.size > 1.5*1024*1024) {
          showAlert('error', "Rasm hajmi juda katta. 1.5MB dan kichik rasm tanlang.");
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          photoData = reader.result;
          document.getElementById('req-photo-box').innerHTML = `<img src="${photoData}" alt="3x4">`;
        };
        reader.readAsDataURL(file);
      });
    }

    c.querySelector('#auth-submit').addEventListener('click', () => handleRequestSubmit(role, () => photoData));
  }

  renderAuthContent();
}

function showAlert(type, msg) {
  const box = document.getElementById('alert-box');
  if (box) box.innerHTML = `<div class="alert alert-${type}">${msg}</div>`;
}

async function handleRequestSubmit(role, getPhoto) {
  const submitBtn = document.getElementById('auth-submit');
  const phone = (document.getElementById('r-phone')?.value||'').trim();
  const telegram = (document.getElementById('r-telegram')?.value||'').trim();

  if (!phone || !telegram) return showAlert('error', t('err_phone_tg'));
  if (!telegram.startsWith('@')) return showAlert('error', t('err_tg_format'));

  let payload = { type: role, phone, telegram, status: role==='student' ? 'pending_teacher' : 'pending_admin', createdAt: Date.now() };

  if (role === 'student') {
    const lastName = (document.getElementById('r-lastname')?.value||'').trim();
    const firstName = (document.getElementById('r-firstname')?.value||'').trim();
    const fatherName = (document.getElementById('r-fathername')?.value||'').trim();
    const classCodeRaw = (document.getElementById('r-classcode')?.value||'').trim();
    if (!lastName || !firstName) return showAlert('error', t('err_lastfirst'));
    if (!classCodeRaw) return showAlert('error', t('err_classcode_req'));
    const classCode = '#' + classCodeRaw.replace(/#/g,'').trim();

    submitBtn.disabled = true;
    submitBtn.textContent = t('sending');
    try {
      const cls = await fsGetClass(classCode);
      if (!cls) { showAlert('error', `${t('err_classcode_notfound')} (${classCode}).`); return; }

      payload = { ...payload, lastName, firstName, fatherName, classCode, photo: getPhoto() };
      const id = uid();
      await db.collection('requests').doc(id).set({ id, ...payload });
      showSuccessScreen("So'rovnomangiz ustozga yuborildi. Ustoz tasdiqlagandan keyin administrator sizga login va parol beradi (Telegram orqali).");
    } catch(e) {
      showAlert('error', "Xatolik: " + e.message);
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> So\'rovnomani yuborish';
    }
  } else {
    const fullName = (document.getElementById('r-fullname')?.value||'').trim();
    if (!fullName) return showAlert('error', t('err_fullname'));

    submitBtn.disabled = true;
    submitBtn.textContent = t('sending');
    try {
      payload = { ...payload, name: fullName };
      const id = uid();
      await db.collection('requests').doc(id).set({ id, ...payload });
      showSuccessScreen("So'rovnomangiz administratorga yuborildi. Tasdiqlangandan so'ng sizga login va parol Telegram orqali yuboriladi.");
    } catch(e) {
      showAlert('error', "Xatolik: " + e.message);
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> So\'rovnomani yuborish';
    }
  }
}

function showSuccessScreen(message) {
  const c = document.getElementById('auth-content');
  c.innerHTML = `
    <div style="text-align:center;padding:1rem 0">
      <div style="width:64px;height:64px;border-radius:50%;background:var(--success-bg);display:flex;align-items:center;justify-content:center;margin:0 auto 18px;animation:checkPop 0.4s var(--ease)">
        <i class="fa-solid fa-check" style="font-size:26px;color:var(--success)"></i>
      </div>
      <p style="font-size:15px;font-weight:600;margin-bottom:8px">${t('request_sent_title')}</p>
      <p style="font-size:13px;color:var(--text2);line-height:1.6;margin-bottom:1.5rem">${message}</p>
      <button class="btn btn-primary btn-full" id="back-to-login-btn">${t('back_to_login')}</button>
    </div>`;
  document.getElementById('back-to-login-btn').addEventListener('click', () => renderAuth(document.getElementById('app')));
}

async function handleLogin() {
  const username = (document.getElementById('inp-username')?.value||'').trim().toLowerCase();
  const password = (document.getElementById('inp-password')?.value||'').trim();
  if (!username||!password) return showAlert('error', t('err_login_pass'));

  const submitBtn = document.getElementById('auth-submit');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Yuklanmoqda...';

  try {
    if (username===ADMIN_USERNAME && password===ADMIN_PASSWORD) {
      currentUser = { role:'admin', username:'admin', name:'Administrator' };
      sessionSave(currentUser);
      render(); return;
    }

    const u = await fsGetUser(username);
    if (!u || u.password !== password) { showAlert('error', t('err_wrong_login')); return; }

    // Eski formatdagi ustoz hisoblari uchun migratsiya
    if (u.role==='teacher' && (!u.classId || !u.classId.startsWith('#'))) {
      const oldClassId = u.classId;
      let newCode;
      do { newCode = genClassCode(); } while (await fsGetClass(newCode));
      const oldCls = oldClassId ? await fsGetClass(oldClassId) : null;
      await fsSetClass(newCode, oldCls || { teacherUsername: u.username, teacherName: u.name, students: [], createdAt: Date.now() });
      if (oldClassId && oldCls) {
        await fsDelClass(oldClassId);
        for (const su of (oldCls.students||[])) {
          const stu = await fsGetUser(su);
          if (stu) { stu.classId = newCode; await fsSetUser(su, stu); }
        }
      }
      u.classId = newCode;
      await fsSetUser(username, u);
    }

    currentUser = u;
    sessionSave(currentUser);
    render();
  } catch (e) {
    console.error(e);
    showAlert('error', "Xatolik yuz berdi: " + e.message);
  } finally {
    if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Kirish'; }
  }
}

// ============================================================
//  SHELL (sidebar)
// ============================================================
function renderShell(app, navItems, defaultKey, contentFn) {
  const u = currentUser;
  const isTeacher = u.role==='teacher';
  const isAdmin   = u.role==='admin';
  let activeKey   = defaultKey;

  app.innerHTML = `
    <div class="shell">
      <aside class="sidebar">
        <div class="sidebar-logo">
          <div class="icon"><i class="fa-solid fa-graduation-cap"></i></div>
          <span>EduTrack</span>
          <button class="burger-btn" id="burger-btn" title="Sozlamalar">
            <i class="fa-solid fa-bars"></i>
          </button>
        </div>
        <div id="settings-panel" class="settings-panel" style="display:none">
          <div class="settings-row">
            <span><i class="fa-solid fa-circle-half-stroke"></i> Ko'rinish rejimi</span>
            <button class="theme-toggle" id="theme-toggle-btn">
              <i class="fa-solid fa-sun"></i>
              <i class="fa-solid fa-moon"></i>
              <span class="theme-toggle-knob"></span>
            </button>
          </div>
          <div class="settings-row">
            <span><i class="fa-solid fa-globe"></i> Til</span>
            <div class="lang-switch" id="lang-switch">
              <button data-lang="uz" class="${getLang()==='uz'?'active':''}">UZ</button>
              <button data-lang="ru" class="${getLang()==='ru'?'active':''}">RU</button>
              <button data-lang="en" class="${getLang()==='en'?'active':''}">ENG</button>
            </div>
          </div>
        </div>
        <nav id="sidebar-nav">
          ${navItems.map(n=>`
            <button class="nav-item ${n.key===activeKey?'active':''}" data-nav="${n.key}">
              <i class="${n.icon}"></i>${n.label}
            </button>`).join('')}
        </nav>
        <div class="sidebar-bottom">
          <div class="user-chip">
            <div class="avatar ${isAdmin?'avatar-admin':isTeacher?'avatar-teacher':'avatar-student'}">${initials(u.name)}</div>
            <div class="user-chip-info">
              <div class="user-chip-name">${u.name}</div>
              <div class="user-chip-role">${isAdmin?t('admin'):isTeacher?t('teacher'):t('student')}</div>
            </div>
          </div>
          <button class="logout-btn" id="logout-btn">
            <i class="fa-solid fa-arrow-right-from-bracket"></i> ${t('logout')}
          </button>
        </div>
      </aside>
      <main class="main-content" id="main-content"><div class="empty-state"><i class="fa-solid fa-spinner fa-spin"></i><p>Yuklanmoqda...</p></div></main>
    </div>`;

  document.getElementById('logout-btn').addEventListener('click', logout);
  document.getElementById('burger-btn').addEventListener('click', () => {
    const panel = document.getElementById('settings-panel');
    panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
  });
  document.getElementById('theme-toggle-btn').addEventListener('click', toggleTheme);
  updateThemeToggleUI();
  document.querySelectorAll('#lang-switch button').forEach(btn => {
    btn.addEventListener('click', () => {
      setLang(btn.dataset.lang);
      render();
    });
  });
  document.querySelectorAll('[data-nav]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeKey = btn.dataset.nav;
      document.querySelectorAll('[data-nav]').forEach(b=>b.classList.toggle('active',b.dataset.nav===activeKey));
      contentFn(activeKey);
    });
  });
  contentFn(activeKey);
}

function mainLoading(main) {
  main.innerHTML = `<div class="empty-state"><i class="fa-solid fa-spinner fa-spin"></i><p>Yuklanmoqda...</p></div>`;
}

// ============================================================
//  ADMIN PANEL
// ============================================================
function renderAdmin(app) {
  const navItems = [
    { key:'newusers', icon:'fa-solid fa-user-plus',     label:"Yangi foydalanuvchilar" },
    { key:'users',    icon:'fa-solid fa-users',        label:t('users_nav') },
    { key:'teachers', icon:'fa-solid fa-chalkboard-user', label:t('teachers_nav') },
    { key:'students', icon:'fa-solid fa-user-graduate', label:t('students_nav') },
    { key:'catalog',  icon:'fa-solid fa-address-card',  label:t('catalog_nav') },
    { key:'classes',  icon:'fa-solid fa-school',        label:t('classes_nav') },
  ];
  renderShell(app, navItems, 'newusers', async key => {
    const main = document.getElementById('main-content');
    mainLoading(main);
    if (key==='newusers') await renderAdminNewUsers(main);
    if (key==='users')    await renderAdminUsers(main);
    if (key==='teachers') await renderAdminTeachers(main);
    if (key==='students') await renderAdminStudents(main);
    if (key==='catalog')  await renderAdminCatalog(main);
    if (key==='classes')  await renderAdminClasses(main);
  });
}

async function renderAdminNewUsers(main) {
  const snap = await db.collection('requests').where('status', '==', 'pending_admin').get();
  const requests = snap.docs.map(d => d.data()).sort((a,b)=>b.createdAt-a.createdAt);

  main.innerHTML = `
    <div class="page-header">
      <h2>Yangi foydalanuvchilar</h2>
      <p>Tasdiqlangan so'rovlar — login va parol yaratib, hisobni faollashtiring</p>
    </div>
    <div id="newusers-list">
      ${requests.length===0?`
        <div class="empty-state card"><i class="fa-solid fa-user-plus"></i><p>Hozircha yangi so'rov yo'q.</p></div>`:
        requests.map(r => {
          const isStudent = r.type==='student';
          const fullName = isStudent ? `${r.lastName} ${r.firstName} ${r.fatherName||''}` : r.name;
          return `
          <div class="card request-card" id="req-card-${r.id}">
            <div style="display:flex;gap:14px;align-items:flex-start">
              ${isStudent ? `
              <div class="catalog-photo" style="width:64px;height:84px">
                ${r.photo ? `<img src="${r.photo}" alt="">` : `<div class="catalog-photo-placeholder">${initials(fullName)}</div>`}
              </div>` : `
              <div class="avatar avatar-teacher" style="width:48px;height:48px;font-size:16px">${initials(fullName)}</div>`}
              <div style="flex:1">
                <div style="display:flex;align-items:center;gap:8px">
                  <div style="font-weight:700;font-size:15px">${fullName}</div>
                  <span class="badge ${isStudent?'badge-success':'badge-info'}">${isStudent?"O'quvchi":'Ustoz'}</span>
                </div>
                <div style="font-size:13px;color:var(--text2);margin-top:4px">
                  <i class="fa-solid fa-phone"></i> ${r.phone} &nbsp;·&nbsp;
                  <i class="fa-brands fa-telegram"></i> ${r.telegram}
                  ${isStudent ? ` &nbsp;·&nbsp; <i class="fa-solid fa-school"></i> ${r.classCode}` : ''}
                </div>

                <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap">
                  <input type="text" class="newuser-login" id="login-${r.id}" placeholder="Login o'ylab kiriting" style="flex:1;min-width:140px;padding:8px 12px;border:1.5px solid var(--border);border-radius:var(--radius-sm);font-size:13px">
                  <input type="text" class="newuser-pass" id="pass-${r.id}" placeholder="Parol o'ylab kiriting" style="flex:1;min-width:140px;padding:8px 12px;border:1.5px solid var(--border);border-radius:var(--radius-sm);font-size:13px">
                </div>
                <div id="req-alert-${r.id}"></div>
                <div style="display:flex;gap:8px;margin-top:10px">
                  <button class="btn btn-sm btn-primary" data-create="${r.id}"><i class="fa-solid fa-floppy-disk"></i> Hisob yaratish</button>
                  <button class="btn btn-sm btn-danger" data-reject2="${r.id}"><i class="fa-solid fa-xmark"></i> Rad etish</button>
                </div>
              </div>
            </div>
          </div>`;
        }).join('')}
    </div>`;

  document.querySelectorAll('[data-reject2]').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!confirm("So'rovni rad etmoqchimisiz?")) return;
      btn.disabled = true;
      await db.collection('requests').doc(btn.dataset.reject2).update({ status: 'rejected' });
      renderAdminNewUsers(main);
    });
  });

  document.querySelectorAll('[data-create]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.create;
      const login = document.getElementById('login-'+id).value.trim().toLowerCase();
      const pass = document.getElementById('pass-'+id).value.trim();
      const alertBox = document.getElementById('req-alert-'+id);

      if (!login || !pass) {
        alertBox.innerHTML = '<div class="alert alert-error">Login va parolni kiriting.</div>';
        return;
      }
      if (login === ADMIN_USERNAME) {
        alertBox.innerHTML = '<div class="alert alert-error">Bu login band.</div>';
        return;
      }

      btn.disabled = true;
      btn.textContent = 'Yaratilmoqda...';

      try {
        const existing = await fsGetUser(login);
        if (existing) {
          alertBox.innerHTML = '<div class="alert alert-error">Bu login band. Boshqasini tanlang.</div>';
          btn.disabled = false;
          btn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Hisob yaratish';
          return;
        }

        const reqDoc = await db.collection('requests').doc(id).get();
        const r = reqDoc.data();
        const isStudent = r.type==='student';
        const fullName = isStudent ? `${r.lastName} ${r.firstName}` : r.name;

        let classId;
        if (isStudent) {
          classId = r.classCode;
          const cls = await fsGetClass(classId);
          const updatedStudents = Array.from(new Set([...(cls.students||[]), login]));
          await fsSetClass(classId, { ...cls, students: updatedStudents });
        } else {
          do { classId = genClassCode(); } while (await fsGetClass(classId));
          await fsSetClass(classId, { teacherUsername: login, teacherName: fullName, students: [], createdAt: Date.now() });
        }

        const userObj = {
          username: login, password: pass, name: fullName, role: r.type, classId, createdAt: Date.now(),
          ...(isStudent ? { profile: {
            firstName: r.firstName, lastName: r.lastName, fatherName: r.fatherName||'',
            phone: r.phone, telegram: r.telegram, photo: r.photo||null
          } } : {})
        };
        await fsSetUser(login, userObj);
        await db.collection('requests').doc(id).update({ status: 'approved', finalUsername: login, finalPassword: pass });

        const cardEl = document.getElementById('req-card-'+id);
        cardEl.innerHTML = `
          <div style="text-align:center;padding:0.5rem 0">
            <i class="fa-solid fa-circle-check" style="font-size:24px;color:var(--success);margin-bottom:8px"></i>
            <p style="font-weight:600;margin-bottom:8px">${fullName} uchun hisob yaratildi!</p>
            <div class="code-hint" style="display:block;margin-bottom:10px;font-size:14px;padding:10px 14px">
              Login: <strong>${login}</strong> &nbsp;|&nbsp; Parol: <strong>${pass}</strong>
            </div>
            <p style="font-size:12px;color:var(--text3);margin-bottom:10px">
              Bu ma'lumotni Telegram (${r.telegram}) orqali shaxsan yuboring.
            </p>
            <button class="btn btn-sm" onclick="navigator.clipboard.writeText('Login: ${login}\\nParol: ${pass}\\nKirish: ' + window.location.origin)">
              <i class="fa-solid fa-copy"></i> Nusxalash
            </button>
          </div>`;
      } catch(e) {
        alertBox.innerHTML = `<div class="alert alert-error">Xatolik: ${e.message}</div>`;
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Hisob yaratish';
      }
    });
  });
}

async function renderAdminUsers(main) {
  const users = (await fsGetAllUsers()).sort((a,b)=>(a.role>b.role?1:-1));
  const teachers = users.filter(u=>u.role==='teacher');
  const students = users.filter(u=>u.role==='student');

  main.innerHTML = `
    <div class="page-header">
      <h2>Barcha foydalanuvchilar</h2>
      <p>Jami: <strong>${users.length}</strong> ta — Ustozlar: <strong>${teachers.length}</strong>, O'quvchilar: <strong>${students.length}</strong></p>
    </div>
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th><th>Ism</th><th>Login</th><th>Parol</th><th>Rol</th><th>Sinf kodi</th><th>Amal</th>
            </tr>
          </thead>
          <tbody>
            ${users.map((u,i)=>`
              <tr>
                <td>${i+1}</td>
                <td>
                  <div style="display:flex;align-items:center;gap:8px">
                    <div class="avatar ${u.role==='teacher'?'avatar-teacher':'avatar-student'}" style="width:28px;height:28px;font-size:11px">${initials(u.name)}</div>
                    ${u.name}
                  </div>
                </td>
                <td><code class="code-inline">${u.username}</code></td>
                <td>
                  <div style="display:flex;align-items:center;gap:6px">
                    <code class="code-inline" id="pw-${u.username}" style="filter:blur(4px);transition:filter 0.2s">${u.password}</code>
                    <button class="btn btn-sm" onclick="togglePw('${u.username}')">
                      <i class="fa-solid fa-eye" id="eye-${u.username}"></i>
                    </button>
                  </div>
                </td>
                <td><span class="badge ${u.role==='teacher'?'badge-info':'badge-success'}">${u.role==='teacher'?'Ustoz':"O'quvchi"}</span></td>
                <td><code class="code-inline">${u.classId||'—'}</code></td>
                <td>
                  <button class="btn btn-sm btn-danger" onclick="adminDeleteUser('${u.username}')">
                    <i class="fa-solid fa-trash"></i>
                  </button>
                </td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}

window.togglePw = function(username) {
  const el = document.getElementById('pw-'+username);
  const eye = document.getElementById('eye-'+username);
  if (!el) return;
  const hidden = el.style.filter === 'blur(4px)';
  el.style.filter = hidden ? 'none' : 'blur(4px)';
  eye.className = hidden ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
};

window.adminDeleteUser = async function(username) {
  if (!confirm(`"${username}" foydalanuvchisini o'chirmoqchimisiz?`)) return;
  showLoading("O'chirilmoqda...");
  try {
    const u = await fsGetUser(username);
    if (u && u.role==='teacher') {
      const cls = await fsGetClass(u.classId);
      if (cls) {
        for (const su of (cls.students||[])) await fsDelUser(su);
        await fsDelClass(u.classId);
      }
    }
    if (u && u.role==='student') {
      const cls = await fsGetClass(u.classId);
      if (cls) {
        const updated = (cls.students||[]).filter(s=>s!==username);
        await fsSetClass(u.classId, { ...cls, students: updated });
      }
    }
    await fsDelUser(username);
  } finally {
    hideLoading();
    renderAdmin(document.getElementById('app'));
  }
};

async function renderAdminTeachers(main) {
  const allUsers = await fsGetAllUsers();
  const teachers = allUsers.filter(u=>u.role==='teacher');
  const classes = await fsGetAllClasses();

  main.innerHTML = `
    <div class="page-header">
      <h2>Ustozlar</h2>
      <p>Jami: <strong>${teachers.length}</strong> ta ustoz</p>
    </div>
    ${teachers.length===0?`<div class="empty-state card"><i class="fa-solid fa-chalkboard-user"></i><p>Hali ustoz yo'q.</p></div>`:`
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead><tr><th>#</th><th>Ism</th><th>Login</th><th>Parol</th><th>Sinf kodi</th><th>O'quvchilar soni</th></tr></thead>
          <tbody>
            ${teachers.map((t,i)=>{
              const cls = classes.find(c=>c.id===t.classId);
              const count = cls ? (cls.students||[]).length : 0;
              return `
                <tr>
                  <td>${i+1}</td>
                  <td>
                    <div style="display:flex;align-items:center;gap:8px">
                      <div class="avatar avatar-teacher" style="width:28px;height:28px;font-size:11px">${initials(t.name)}</div>
                      ${t.name}
                    </div>
                  </td>
                  <td><code class="code-inline">${t.username}</code></td>
                  <td>
                    <div style="display:flex;align-items:center;gap:6px">
                      <code class="code-inline" id="pw-t-${t.username}" style="filter:blur(4px)">${t.password}</code>
                      <button class="btn btn-sm" onclick="togglePwId('pw-t-${t.username}','eye-t-${t.username}')">
                        <i class="fa-solid fa-eye" id="eye-t-${t.username}"></i>
                      </button>
                    </div>
                  </td>
                  <td><code class="code-inline">${t.classId}</code></td>
                  <td><span class="badge badge-info">${count} ta</span></td>
                </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>`}`;
}

async function renderAdminStudents(main) {
  const allUsers = await fsGetAllUsers();
  const students = allUsers.filter(u=>u.role==='student');

  const rowsHtml = await Promise.all(students.map(async (s,i) => {
    const records = await fsGetAttendanceForStudent(s.classId, s.username);
    const totalPts = records.reduce((sum,r)=>sum+(r.points||0),0);
    return `
      <tr>
        <td>${i+1}</td>
        <td>
          <div style="display:flex;align-items:center;gap:8px">
            <div class="avatar avatar-student" style="width:28px;height:28px;font-size:11px">${initials(s.name)}</div>
            ${s.name}
          </div>
        </td>
        <td><code class="code-inline">${s.username}</code></td>
        <td>
          <div style="display:flex;align-items:center;gap:6px">
            <code class="code-inline" id="pw-s-${s.username}" style="filter:blur(4px)">${s.password}</code>
            <button class="btn btn-sm" onclick="togglePwId('pw-s-${s.username}','eye-s-${s.username}')">
              <i class="fa-solid fa-eye" id="eye-s-${s.username}"></i>
            </button>
          </div>
        </td>
        <td><code class="code-inline">${s.classId}</code></td>
        <td><strong>${totalPts}</strong> ball</td>
      </tr>`;
  }));

  main.innerHTML = `
    <div class="page-header">
      <h2>O'quvchilar</h2>
      <p>Jami: <strong>${students.length}</strong> ta o'quvchi</p>
    </div>
    ${students.length===0?`<div class="empty-state card"><i class="fa-solid fa-user-graduate"></i><p>Hali o'quvchi yo'q.</p></div>`:`
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead><tr><th>#</th><th>Ism</th><th>Login</th><th>Parol</th><th>Sinfi (ustoz kodi)</th><th>Jami ball</th></tr></thead>
          <tbody>${rowsHtml.join('')}</tbody>
        </table>
      </div>
    </div>`}`;
}

// ============================================================
//  ADMIN — O'QUVCHILAR KATALOGI (qidiriladigan profil bazasi)
// ============================================================
function profileFullName(p) {
  if (!p) return '';
  return [p.lastName, p.firstName, p.fatherName].filter(Boolean).join(' ');
}

async function renderAdminCatalog(main) {
  let searchTerm = '';
  let allStudents = [];

  function filterStudents() {
    if (!searchTerm.trim()) return allStudents;
    const q = searchTerm.trim().toLowerCase();
    return allStudents.filter(s => {
      const p = s.profile || {};
      const haystack = [s.name, p.firstName, p.lastName, p.fatherName].filter(Boolean).join(' ').toLowerCase();
      return haystack.includes(q);
    });
  }

  function renderGrid() {
    const grid = document.getElementById('catalog-grid');
    if (!grid) return;
    const students = filterStudents();
    grid.innerHTML = students.length===0 ? `
        <div class="empty-state card" style="grid-column:1/-1">
          <i class="fa-solid fa-address-card"></i>
          <p>${searchTerm ? "Hech narsa topilmadi." : "Hali o'quvchi yo'q."}</p>
        </div>` :
      students.map(s => {
        const p = s.profile || {};
        const fullName = profileFullName(p) || s.name;
        return `
          <div class="catalog-card" data-open-profile="${s.username}">
            <div class="catalog-photo">
              ${p.photo ? `<img src="${p.photo}" alt="${fullName}">` : `<div class="catalog-photo-placeholder">${initials(s.name)}</div>`}
            </div>
            <div class="catalog-card-body">
              <div class="catalog-card-name">${fullName}</div>
              <div class="catalog-card-sub">@${s.username} &nbsp;·&nbsp; ${s.classId}</div>
              ${p.phone ? `<div class="catalog-card-phone"><i class="fa-solid fa-phone"></i> ${p.phone}</div>` : `<div class="catalog-card-phone" style="color:var(--text3)"><i class="fa-solid fa-circle-exclamation"></i> Profil to'ldirilmagan</div>`}
            </div>
          </div>`;
      }).join('');

    grid.querySelectorAll('[data-open-profile]').forEach(card => {
      card.addEventListener('click', () => openProfileModal(card.dataset.openProfile, reloadAndRedraw));
    });
  }

  async function reloadAndRedraw() {
    const allUsers = await fsGetAllUsers();
    allStudents = allUsers.filter(u=>u.role==='student');
    renderGrid();
  }

  // ---- Shell faqat bir marta chiziladi (input shu yerda yashaydi) ----
  main.innerHTML = `
    <div class="page-header">
      <h2>O'quvchilar katalogi</h2>
      <p>O'quvchining to'liq profilini kiritish va qidirish</p>
    </div>
    <div class="form-group" style="max-width:420px;margin-bottom:1.5rem">
      <input type="text" id="catalog-search" placeholder="Ism, familiya yoki otasining ismi bo'yicha qidirish...">
    </div>
    <div id="catalog-grid" class="catalog-grid">
      <div class="empty-state card" style="grid-column:1/-1"><i class="fa-solid fa-spinner fa-spin"></i><p>Yuklanmoqda...</p></div>
    </div>`;

  document.getElementById('catalog-search').addEventListener('input', (e) => {
    searchTerm = e.target.value;
    renderGrid();
  });

  await reloadAndRedraw();
}

function openProfileModal(username, onSaved) {
  let photoData = null;

  async function show() {
    const u = await fsGetUser(username);
    if (!u) return;
    const p = u.profile || {};
    photoData = p.photo || null;

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'profile-modal-overlay';
    overlay.innerHTML = `
      <div class="modal" style="max-width:560px">
        <div class="modal-header">
          <h3>O'quvchi profili — ${u.name}</h3>
          <button class="modal-close" id="profile-modal-close">&times;</button>
        </div>
        <div id="profile-modal-alert"></div>

        <div style="display:flex;gap:18px;margin-bottom:1.5rem;align-items:flex-start">
          <div>
            <div class="profile-photo-box" id="profile-photo-box">
              ${photoData ? `<img src="${photoData}" alt="3x4">` : `<i class="fa-solid fa-camera"></i>`}
            </div>
            <input type="file" id="profile-photo-input" accept="image/*" style="display:none">
            <button class="btn btn-sm" id="profile-photo-btn" style="margin-top:8px;width:100%;justify-content:center">
              <i class="fa-solid fa-upload"></i> Rasm
            </button>
          </div>
          <div style="flex:1">
            <div class="form-group">
              <label>Familiyasi</label>
              <input type="text" id="p-lastname" value="${p.lastName||''}" placeholder="Familiya">
            </div>
            <div class="form-group">
              <label>Ismi</label>
              <input type="text" id="p-firstname" value="${p.firstName||''}" placeholder="Ism">
            </div>
          </div>
        </div>

        <div class="form-group">
          <label>Otasining ismi</label>
          <input type="text" id="p-fathername" value="${p.fatherName||''}" placeholder="Otasining ismi">
        </div>
        <div class="form-group">
          <label>Manzil / lokatsiya</label>
          <input type="text" id="p-address" value="${p.address||''}" placeholder="Shahar, tuman, ko'cha">
        </div>
        <div class="form-group">
          <label>Telefon raqami</label>
          <input type="text" id="p-phone" value="${p.phone||''}" placeholder="+998 90 123 45 67">
        </div>
        <div class="form-group">
          <label>Telegram username</label>
          <input type="text" id="p-telegram" value="${p.telegram||''}" placeholder="@username">
        </div>

        <div style="display:flex;gap:10px;margin-top:1.5rem">
          <button class="btn btn-primary" id="profile-save-btn"><i class="fa-solid fa-floppy-disk"></i> Saqlash</button>
          <button class="btn" id="profile-cancel-btn">Bekor qilish</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);

    document.getElementById('profile-modal-close').addEventListener('click', close);
    document.getElementById('profile-cancel-btn').addEventListener('click', close);
    overlay.addEventListener('click', e => { if (e.target===overlay) close(); });

    const photoInput = document.getElementById('profile-photo-input');
    document.getElementById('profile-photo-btn').addEventListener('click', () => photoInput.click());
    photoInput.addEventListener('change', () => {
      const file = photoInput.files[0];
      if (!file) return;
      if (file.size > 1.5*1024*1024) {
        document.getElementById('profile-modal-alert').innerHTML = '<div class="alert alert-error">Rasm hajmi juda katta. 1.5MB dan kichik rasm tanlang.</div>';
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        photoData = reader.result;
        document.getElementById('profile-photo-box').innerHTML = `<img src="${photoData}" alt="3x4">`;
      };
      reader.readAsDataURL(file);
    });

    document.getElementById('profile-save-btn').addEventListener('click', async () => {
      const btn = document.getElementById('profile-save-btn');
      btn.disabled = true;
      btn.innerHTML = 'Saqlanmoqda...';
      try {
        const profile = {
          lastName: document.getElementById('p-lastname').value.trim(),
          firstName: document.getElementById('p-firstname').value.trim(),
          fatherName: document.getElementById('p-fathername').value.trim(),
          address: document.getElementById('p-address').value.trim(),
          phone: document.getElementById('p-phone').value.trim(),
          telegram: document.getElementById('p-telegram').value.trim(),
          photo: photoData
        };
        const fresh = await fsGetUser(username);
        await fsSetUser(username, { ...fresh, profile });
        close();
        if (onSaved) onSaved();
      } catch(e) {
        document.getElementById('profile-modal-alert').innerHTML = `<div class="alert alert-error">Xatolik: ${e.message}</div>`;
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Saqlash';
      }
    });
  }

  function close() {
    const overlay = document.getElementById('profile-modal-overlay');
    if (overlay) overlay.remove();
  }

  show();
}

async function renderAdminClasses(main) {
  const classes = await fsGetAllClasses();
  const allUsers = await fsGetAllUsers();

  const cardsHtml = await Promise.all(classes.map(async cls => {
    const teacher = allUsers.find(u=>u.username===cls.teacherUsername);
    const students = (cls.students||[]).map(u=>allUsers.find(au=>au.username===u)).filter(Boolean);
    const asgs = await fsGetAssignments(cls.id);
    return `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:14px">
          <div>
            <div style="font-weight:600;font-size:16px">${teacher?.name||cls.teacherUsername} sinfi</div>
            <div style="font-size:13px;color:var(--text3)">Sinf kodi: <code class="code-inline">${cls.id}</code></div>
          </div>
          <div style="display:flex;gap:8px">
            <span class="badge badge-info">${students.length} o'quvchi</span>
            <span class="badge badge-warning">${asgs.length} uy ishi</span>
          </div>
        </div>
        ${students.length===0?`<p style="font-size:13px;color:var(--text3)">O'quvchi yo'q.</p>`:`
        <div style="border-top:1px solid var(--border);padding-top:12px">
          <div style="font-size:12px;color:var(--text3);font-weight:500;margin-bottom:8px;text-transform:uppercase;letter-spacing:0.04em">O'quvchilar</div>
          <div style="display:flex;flex-wrap:wrap;gap:8px">
            ${students.map(s=>`
              <div style="display:flex;align-items:center;gap:6px;padding:5px 10px;border:1px solid var(--border);border-radius:100px;font-size:13px">
                <div class="avatar avatar-student" style="width:20px;height:20px;font-size:9px">${initials(s.name)}</div>
                ${s.name}
              </div>`).join('')}
          </div>
        </div>`}
      </div>`;
  }));

  main.innerHTML = `
    <div class="page-header">
      <h2>Sinflar</h2>
      <p>Jami: <strong>${classes.length}</strong> ta sinf</p>
    </div>
    ${classes.length===0?`<div class="empty-state card"><i class="fa-solid fa-school"></i><p>Hali sinf yo'q.</p></div>`:`
    <div style="display:grid;gap:14px">${cardsHtml.join('')}</div>`}`;
}

window.togglePwId = function(pwId, eyeId) {
  const el = document.getElementById(pwId);
  const eye = document.getElementById(eyeId);
  if (!el) return;
  const hidden = el.style.filter === 'blur(4px)';
  el.style.filter = hidden ? 'none' : 'blur(4px)';
  if (eye) eye.className = hidden ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
};

// ============================================================
//  TEACHER DASHBOARD
// ============================================================
function renderTeacher(app) {
  const navItems = [
    { key:'students',   icon:'fa-solid fa-users',          label:t('students_nav') },
    { key:'requests',   icon:'fa-solid fa-inbox',          label:"So'rovlar" },
    { key:'attendance', icon:'fa-solid fa-calendar-check', label:t('attendance_nav') },
    { key:'homework',   icon:'fa-solid fa-book-open',      label:t('homework_nav') },
    { key:'stats',      icon:'fa-solid fa-chart-bar',      label:t('stats_nav') },
  ];
  renderShell(app, navItems, 'students', async key => {
    const main = document.getElementById('main-content');
    mainLoading(main);
    if (key==='students')   await renderTeacherStudents(main);
    if (key==='requests')   await renderTeacherRequests(main);
    if (key==='attendance') await renderTeacherAttendance(main);
    if (key==='homework')   await renderTeacherHomework(main);
    if (key==='stats')      await renderTeacherStats(main);
  });
}

async function renderTeacherRequests(main) {
  const snap = await db.collection('requests')
    .where('classCode', '==', currentUser.classId)
    .where('status', '==', 'pending_teacher').get();
  const requests = snap.docs.map(d => d.data()).sort((a,b)=>b.createdAt-a.createdAt);

  main.innerHTML = `
    <div class="page-header">
      <h2>Kutilayotgan so'rovlar</h2>
      <p>O'quvchilarning sinfingizga qo'shilish so'rovlari</p>
    </div>
    <div id="requests-list">
      ${requests.length===0?`
        <div class="empty-state card"><i class="fa-solid fa-inbox"></i><p>Hozircha so'rov yo'q.</p></div>`:
        requests.map(r => `
          <div class="card request-card">
            <div style="display:flex;gap:14px;align-items:flex-start">
              <div class="catalog-photo" style="width:64px;height:84px">
                ${r.photo ? `<img src="${r.photo}" alt="">` : `<div class="catalog-photo-placeholder">${initials(r.firstName+' '+r.lastName)}</div>`}
              </div>
              <div style="flex:1">
                <div style="font-weight:700;font-size:15px">${r.lastName} ${r.firstName} ${r.fatherName||''}</div>
                <div style="font-size:13px;color:var(--text2);margin-top:4px">
                  <i class="fa-solid fa-phone"></i> ${r.phone} &nbsp;·&nbsp;
                  <i class="fa-brands fa-telegram"></i> ${r.telegram}
                </div>
                <div style="display:flex;gap:8px;margin-top:12px">
                  <button class="btn btn-sm btn-primary" data-approve="${r.id}"><i class="fa-solid fa-check"></i> Tasdiqlash</button>
                  <button class="btn btn-sm btn-danger" data-reject="${r.id}"><i class="fa-solid fa-xmark"></i> Rad etish</button>
                </div>
              </div>
            </div>
          </div>`).join('')}
    </div>`;

  document.querySelectorAll('[data-approve]').forEach(btn => {
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      await db.collection('requests').doc(btn.dataset.approve).update({ status: 'pending_admin' });
      renderTeacherRequests(main);
    });
  });
  document.querySelectorAll('[data-reject]').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!confirm("So'rovni rad etmoqchimisiz?")) return;
      btn.disabled = true;
      await db.collection('requests').doc(btn.dataset.reject).update({ status: 'rejected' });
      renderTeacherRequests(main);
    });
  });
}

async function getClassStudents(classId) {
  const cls = await fsGetClass(classId);
  if (!cls) return [];
  const list = await Promise.all((cls.students||[]).map(u=>fsGetUser(u)));
  return list.filter(Boolean);
}

async function renderTeacherStudents(main) {
  const students = await getClassStudents(currentUser.classId);

  main.innerHTML = `
    <div class="page-header">
      <h2>O'quvchilar</h2>
      <p>Sinf kodi: <span class="code-hint">${currentUser.classId}</span> — bu kodni o'quvchilarga bering.</p>
    </div>
    <div class="card">
      ${students.length===0?`
        <div class="empty-state">
          <i class="fa-solid fa-user-plus"></i>
          <p>Hali o'quvchi yo'q. Ular sinf kodi bilan ro'yxatdan o'tishsin.</p>
        </div>`:`
        ${students.map(s=>`
          <div class="student-row">
            <div class="avatar avatar-student">${initials(s.name)}</div>
            <div class="student-info">
              <div class="student-name">${s.name}</div>
              <div class="student-username">@${s.username}</div>
            </div>
            <span class="badge badge-info">O'quvchi</span>
          </div>`).join('')}
      `}
    </div>`;
}

async function renderTeacherAttendance(main) {
  const students = await getClassStudents(currentUser.classId);
  let date = todayStr();

  async function loadAndRender() {
    mainLoading(main);
    const existingRecords = await fsGetAttendanceForClass(currentUser.classId, date);
    const records = {};
    students.forEach(s => {
      const found = existingRecords.find(r=>r.username===s.username);
      records[s.username] = found ? { present: found.present, points: found.points } : { present:true, points:0 };
    });
    renderAttUI(records);
  }

  function renderAttUI(records) {
    main.innerHTML = `
      <div class="page-header"><h2>Davomat va ballar</h2></div>
      <div class="date-row">
        <label><i class="fa-solid fa-calendar"></i> Sana:</label>
        <input type="date" id="att-date" value="${date}">
      </div>
      <div class="card">
        ${students.length===0?`<div class="empty-state"><i class="fa-solid fa-users"></i><p>O'quvchi yo'q.</p></div>`:`
        <div id="att-rows">
          ${students.map(s=>{
            const r = records[s.username];
            return `
              <div class="att-row">
                <div style="display:flex;align-items:center;gap:10px">
                  <div class="avatar avatar-student">${initials(s.name)}</div>
                  <div>
                    <div style="font-weight:500;font-size:14px">${s.name}</div>
                    <div style="font-size:12px;color:var(--text3)">@${s.username}</div>
                  </div>
                </div>
                <button class="att-toggle ${r.present?'present':'absent'}" data-user="${s.username}" data-action="toggle">
                  ${r.present?'<i class="fa-solid fa-check"></i> Keldi':'<i class="fa-solid fa-xmark"></i> Kelmadi'}
                </button>
                <div style="display:flex;align-items:center;gap:6px">
                  <input class="points-input" type="number" value="${r.points}" min="0" max="100" data-user="${s.username}" data-action="points">
                  <span style="font-size:13px;color:var(--text3)">ball</span>
                </div>
              </div>`;
          }).join('')}
        </div>
        <div style="padding:16px 0 0;display:flex;align-items:center;gap:12px">
          <button class="btn btn-primary" id="save-att"><i class="fa-solid fa-floppy-disk"></i> Saqlash</button>
          <span id="save-msg" style="font-size:13px;color:var(--success);display:none">
            <i class="fa-solid fa-check"></i> Saqlandi!
          </span>
        </div>`}
      </div>`;

    document.getElementById('att-date').addEventListener('change', e => { date=e.target.value; loadAndRender(); });

    document.querySelectorAll('[data-action="toggle"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const u = btn.dataset.user;
        records[u].present = !records[u].present;
        btn.className = 'att-toggle '+(records[u].present?'present':'absent');
        btn.innerHTML = records[u].present
          ? '<i class="fa-solid fa-check"></i> Keldi'
          : '<i class="fa-solid fa-xmark"></i> Kelmadi';
      });
    });

    document.querySelectorAll('[data-action="points"]').forEach(inp => {
      inp.addEventListener('input', () => { records[inp.dataset.user].points = parseInt(inp.value)||0; });
    });

    const saveBtn = document.getElementById('save-att');
    if (saveBtn) {
      saveBtn.addEventListener('click', async () => {
        saveBtn.disabled = true;
        saveBtn.textContent = 'Saqlanmoqda...';
        try {
          for (const s of students) {
            await fsSetAttendance(currentUser.classId, date, s.username, records[s.username]);
          }
          const msg = document.getElementById('save-msg');
          msg.style.display='inline-flex';
          setTimeout(()=>msg.style.display='none', 2500);
        } finally {
          saveBtn.disabled = false;
          saveBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Saqlash';
        }
      });
    }
  }

  await loadAndRender();
}

async function renderTeacherHomework(main) {
  async function renderHomeworkUI() {
    mainLoading(main);
    const asgs = await fsGetAssignments(currentUser.classId);
    main.innerHTML = `
      <div class="page-header"><h2>Uy ishlari</h2></div>
      <div style="margin-bottom:1.5rem">
        <button class="btn btn-primary" id="new-hw-btn"><i class="fa-solid fa-plus"></i> Yangi uy ishi</button>
      </div>
      <div id="hw-form-wrap"></div>
      <div id="hw-list">
        ${asgs.length===0?`<div class="empty-state"><i class="fa-solid fa-book-open"></i><p>Hali uy ishi yaratilmagan.</p></div>`:`
        ${asgs.map(a=>`
          <div class="asg-card">
            <div class="asg-card-header">
              <div>
                <div class="asg-card-title">${a.title}</div>
                <div class="asg-card-meta">${a.words.length} ta so'z &nbsp;·&nbsp; ${formatDate(new Date(a.createdAt).toISOString().slice(0,10))}</div>
              </div>
              <div style="display:flex;gap:8px">
                <span class="badge badge-info">Mavzu</span>
                ${a.words.length>0?`<span class="badge badge-success">So'zlar</span>`:''}
              </div>
            </div>
            <div class="asg-card-body">${a.explanation.slice(0,120)}${a.explanation.length>120?'...':''}</div>
            <div style="padding:0 18px 14px">
              <button class="btn btn-sm btn-danger" data-del="${a.id}"><i class="fa-solid fa-trash"></i> O'chirish</button>
            </div>
          </div>`).join('')}`}
      </div>`;

    document.getElementById('new-hw-btn').addEventListener('click', () => renderForm());
    document.querySelectorAll('[data-del]').forEach(btn => {
      btn.addEventListener('click', async e => {
        e.stopPropagation();
        if (confirm("O'chirmoqchimisiz?")) {
          await fsDelAssignment(btn.dataset.del);
          renderHomeworkUI();
        }
      });
    });
  }

  function renderForm() {
    const wrap = document.getElementById('hw-form-wrap');
    if (!wrap) return;
    wrap.innerHTML = `
      <div class="card" style="margin-bottom:1.5rem">
        <div class="modal-header" style="margin-bottom:1.25rem">
          <h3>Yangi uy ishi</h3>
          <button class="modal-close" id="close-form">&times;</button>
        </div>
        <div id="form-alert"></div>
        <div class="form-group">
          <label>Mavzu sarlavhasi</label>
          <input type="text" id="hw-title" placeholder="Masalan: Present Simple">
        </div>
        <div class="form-group">
          <label>Mavzu tushuntirishi</label>
          <textarea id="hw-expl" placeholder="Qisqacha tushuntirish matni..."></textarea>
        </div>
        <div class="form-group">
          <label>Yodlash so'zlari <span style="color:var(--text3);font-weight:400">(har qatorda: so'z - tarjimasi)</span></label>
          <textarea id="hw-words" rows="6" placeholder="apple - olma&#10;house - uy&#10;run - yugurish" style="font-family:monospace;font-size:13px"></textarea>
        </div>
        <div style="display:flex;gap:10px">
          <button class="btn btn-primary" id="save-hw"><i class="fa-solid fa-floppy-disk"></i> Yaratish</button>
          <button class="btn" id="cancel-hw">Bekor qilish</button>
        </div>
      </div>`;

    wrap.querySelector('#close-form').addEventListener('click', ()=>wrap.innerHTML='');
    wrap.querySelector('#cancel-hw').addEventListener('click', ()=>wrap.innerHTML='');
    wrap.querySelector('#save-hw').addEventListener('click', async () => {
      const title = document.getElementById('hw-title').value.trim();
      const expl  = document.getElementById('hw-expl').value.trim();
      const raw   = document.getElementById('hw-words').value;
      if (!title||!expl) {
        document.getElementById('form-alert').innerHTML='<div class="alert alert-error">Sarlavha va tushuntirishni kiriting.</div>';
        return;
      }
      const words = raw.split('\n').map(l=>l.trim()).filter(Boolean).map(line=>{
        const parts = line.split('-').map(p=>p.trim());
        return { term:parts[0]||'', meaning:parts.slice(1).join('-').trim()||'' };
      }).filter(w=>w.term&&w.meaning);
      const id = uid();
      const saveBtnEl = wrap.querySelector('#save-hw');
      saveBtnEl.disabled = true;
      saveBtnEl.textContent = 'Saqlanmoqda...';
      await fsSetAssignment(id, { id, classId:currentUser.classId, title, explanation:expl, words, createdAt:Date.now() });
      wrap.innerHTML='';
      renderHomeworkUI();
    });
  }

  await renderHomeworkUI();
}

async function renderTeacherStats(main) {
  const students = await getClassStudents(currentUser.classId);
  const asgs = await fsGetAssignments(currentUser.classId);
  const allDates = await fsGetAttendanceDatesForClass(currentUser.classId);

  const rows = await Promise.all(students.map(async s => {
    const records = await fsGetAttendanceForStudent(currentUser.classId, s.username);
    let totalPoints=0, presentDays=0;
    records.forEach(r=>{ totalPoints+=(r.points||0); if(r.present) presentDays++; });
    return { ...s, totalPoints, presentDays, totalDays: records.length };
  }));

  main.innerHTML = `
    <div class="page-header"><h2>Statistika</h2></div>
    <div class="stat-grid">
      <div class="stat-card"><div class="stat-label">O'quvchilar</div><div class="stat-value">${students.length}</div></div>
      <div class="stat-card"><div class="stat-label">Uy ishlari</div><div class="stat-value">${asgs.length}</div></div>
      <div class="stat-card"><div class="stat-label">Belgilangan kunlar</div><div class="stat-value">${allDates.length}</div></div>
    </div>
    <div class="card">
      <div class="section-header"><h3>O'quvchilar reytingi</h3></div>
      ${rows.length===0?`<div class="empty-state"><i class="fa-solid fa-chart-bar"></i><p>Ma'lumot yo'q.</p></div>`:`
      <div class="table-wrap">
        <table>
          <thead><tr><th>#</th><th>Ism</th><th>Jami ball</th><th>Keldi / Jami</th><th>Davomat %</th></tr></thead>
          <tbody>
            ${rows.sort((a,b)=>b.totalPoints-a.totalPoints).map((s,i)=>{
              const pct = s.totalDays ? Math.round(s.presentDays/s.totalDays*100) : 0;
              return `
                <tr>
                  <td><strong>${i+1}</strong></td>
                  <td>
                    <div style="display:flex;align-items:center;gap:8px">
                      <div class="avatar avatar-student" style="width:28px;height:28px;font-size:11px">${initials(s.name)}</div>
                      ${s.name}
                    </div>
                  </td>
                  <td><strong>${s.totalPoints}</strong></td>
                  <td>${s.presentDays} / ${s.totalDays}</td>
                  <td><span class="badge ${pct>=75?'badge-success':pct>=50?'badge-warning':'badge-danger'}">${pct}%</span></td>
                </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>`}
    </div>`;
}

// ============================================================
//  STUDENT DASHBOARD
// ============================================================
function renderStudent(app) {
  const navItems = [
    { key:'homework',   icon:'fa-solid fa-book-open',      label:t('homework_nav') },
    { key:'grades',     icon:'fa-solid fa-star',           label:t('grades_nav') },
    { key:'attendance', icon:'fa-solid fa-calendar-check', label:t('attendance_nav') },
  ];
  renderShell(app, navItems, 'homework', async key => {
    const main = document.getElementById('main-content');
    mainLoading(main);
    if (key==='homework')   await renderStudentHomework(main);
    if (key==='grades')     await renderStudentGrades(main);
    if (key==='attendance') await renderStudentAttendance(main);
  });
}

async function renderStudentHomework(main) {
  const asgs = await fsGetAssignments(currentUser.classId);

  main.innerHTML = `
    <div class="page-header">
      <h2>Uy ishlari</h2>
      <p>Ustozingiz bergan topshiriqlar</p>
    </div>
    ${asgs.length===0?`<div class="empty-state" style="padding:4rem 0"><i class="fa-solid fa-book-open"></i><p>Hozircha uy ishi berilmagan.</p></div>`:`
    ${asgs.map(a=>`
      <div class="asg-card" data-open="${a.id}">
        <div class="asg-card-header">
          <div>
            <div class="asg-card-title">${a.title}</div>
            <div class="asg-card-meta">${a.words.length} ta so'z &nbsp;·&nbsp; ${formatDate(new Date(a.createdAt).toISOString().slice(0,10))}</div>
          </div>
          <i class="fa-solid fa-chevron-right" style="color:var(--text3)"></i>
        </div>
      </div>`).join('')}`}`;

  document.querySelectorAll('[data-open]').forEach(card => {
    card.addEventListener('click', () => {
      const asg = asgs.find(a=>a.id===card.dataset.open);
      if (asg) openAssignment(main, asg);
    });
  });
}

function openAssignment(main, asg) {
  let mode='topic', cardIdx=0, flipped=false;

  function renderAsg() {
    const words = asg.words||[];
    main.innerHTML = `
      <div style="margin-bottom:1.5rem">
        <button class="btn" id="back-btn"><i class="fa-solid fa-arrow-left"></i> Orqaga</button>
      </div>
      <div class="page-header">
        <h2>${asg.title}</h2>
        <p>${formatDate(new Date(asg.createdAt).toISOString().slice(0,10))}</p>
      </div>
      <div class="tab-toggle" style="max-width:320px;margin-bottom:1.5rem">
        <button class="${mode==='topic'?'active':''}" data-tab="topic"><i class="fa-solid fa-book"></i> Mavzu</button>
        <button class="${mode==='words'?'active':''}" data-tab="words"><i class="fa-solid fa-language"></i> So'zlar</button>
      </div>
      <div id="asg-content"></div>`;

    document.getElementById('back-btn').addEventListener('click', ()=>renderStudentHomework(main));
    document.querySelectorAll('[data-tab]').forEach(btn => {
      btn.addEventListener('click', ()=>{ mode=btn.dataset.tab; renderAsg(); });
    });

    const content = document.getElementById('asg-content');
    if (mode==='topic') {
      content.innerHTML = `<div class="card"><div style="font-size:15px;line-height:1.8;white-space:pre-wrap">${asg.explanation}</div></div>`;
    } else {
      if (!words.length) {
        content.innerHTML=`<div class="empty-state"><i class="fa-solid fa-language"></i><p>Bu uy ishida so'zlar yo'q.</p></div>`; return;
      }
      const word = words[cardIdx];
      content.innerHTML = `
        <div class="flashcard-wrap">
          <div class="flashcard ${flipped?'flipped':''}" id="flashcard">${flipped?word.meaning:word.term}</div>
          <p class="flashcard-hint">Kartani bosib ag'daring</p>
          <div class="flashcard-controls">
            <button class="btn" id="prev-card" ${cardIdx===0?'disabled':''}><i class="fa-solid fa-arrow-left"></i></button>
            <span class="flashcard-progress">${cardIdx+1} / ${words.length}</span>
            <button class="btn" id="next-card" ${cardIdx===words.length-1?'disabled':''}><i class="fa-solid fa-arrow-right"></i></button>
          </div>
          <div style="margin-top:2rem;width:100%;max-width:480px">
            <div style="font-size:13px;color:var(--text3);margin-bottom:8px;font-weight:500">Barcha so'zlar</div>
            ${words.map((w,i)=>`
              <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border);font-size:14px">
                <span ${i===cardIdx?'style="font-weight:600;color:var(--primary)"':''}>${w.term}</span>
                <span style="color:var(--text3)">${w.meaning}</span>
              </div>`).join('')}
          </div>
        </div>`;

      document.getElementById('flashcard').addEventListener('click', ()=>{ flipped=!flipped; renderAsg(); });
      document.getElementById('prev-card').addEventListener('click', ()=>{ cardIdx=Math.max(0,cardIdx-1); flipped=false; renderAsg(); });
      document.getElementById('next-card').addEventListener('click', ()=>{ cardIdx=Math.min(words.length-1,cardIdx+1); flipped=false; renderAsg(); });
    }
  }
  renderAsg();
}

async function renderStudentGrades(main) {
  const records = await fsGetAttendanceForStudent(currentUser.classId, currentUser.username);
  const rows = records.map(r => ({ date:r.date, points:r.points||0, present:r.present }))
    .sort((a,b)=>b.date.localeCompare(a.date));
  const totalPoints = rows.reduce((s,r)=>s+r.points,0);
  const asgs = await fsGetAssignments(currentUser.classId);

  main.innerHTML = `
    <div class="page-header"><h2>Mening ballarim</h2></div>
    <div class="stat-grid">
      <div class="stat-card"><div class="stat-label">Jami ball</div><div class="stat-value" style="color:var(--primary)">${totalPoints}</div></div>
      <div class="stat-card"><div class="stat-label">Belgilangan kunlar</div><div class="stat-value">${rows.length}</div></div>
      <div class="stat-card"><div class="stat-label">Uy ishlari</div><div class="stat-value">${asgs.length}</div></div>
    </div>
    <div class="card">
      <div class="section-header"><h3>Kunlik ballar tarixi</h3></div>
      ${rows.length===0?`<div class="empty-state"><i class="fa-solid fa-star"></i><p>Hali ball belgilanmagan.</p></div>`:`
      <div class="table-wrap">
        <table>
          <thead><tr><th>Sana</th><th>Ball</th><th>Holat</th></tr></thead>
          <tbody>
            ${rows.map(r=>`
              <tr>
                <td>${formatDate(r.date)}</td>
                <td><strong>${r.points}</strong></td>
                <td><span class="badge ${r.present?'badge-success':'badge-danger'}">
                  ${r.present?'<i class="fa-solid fa-check"></i> Keldi':'<i class="fa-solid fa-xmark"></i> Kelmadi'}
                </span></td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>`}
    </div>`;
}

async function renderStudentAttendance(main) {
  const records = await fsGetAttendanceForStudent(currentUser.classId, currentUser.username);
  const rows = records.map(r => ({ date:r.date, present:r.present, points:r.points||0 }))
    .sort((a,b)=>b.date.localeCompare(a.date));
  const presentCount = rows.filter(r=>r.present).length;
  const pct = rows.length ? Math.round(presentCount/rows.length*100) : 0;

  main.innerHTML = `
    <div class="page-header"><h2>Davomat tarixim</h2></div>
    <div class="stat-grid">
      <div class="stat-card"><div class="stat-label">Kelgan kunlar</div><div class="stat-value">${presentCount}</div></div>
      <div class="stat-card"><div class="stat-label">Jami kun</div><div class="stat-value">${rows.length}</div></div>
      <div class="stat-card"><div class="stat-label">Davomat foizi</div><div class="stat-value" style="color:${pct>=75?'var(--success)':'var(--danger)'}">${pct}%</div></div>
    </div>
    <div class="card">
      ${rows.length===0?`<div class="empty-state"><i class="fa-solid fa-calendar"></i><p>Hali davomat belgilanmagan.</p></div>`:`
      <div class="table-wrap">
        <table>
          <thead><tr><th>Sana</th><th>Holat</th><th>Ball</th></tr></thead>
          <tbody>
            ${rows.map(r=>`
              <tr>
                <td>${formatDate(r.date)}</td>
                <td><span class="badge ${r.present?'badge-success':'badge-danger'}">
                  ${r.present?'<i class="fa-solid fa-check"></i> Keldi':'<i class="fa-solid fa-xmark"></i> Kelmadi'}
                </span></td>
                <td><strong>${r.points}</strong></td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>`}
    </div>`;
}