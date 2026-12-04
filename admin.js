/* admin.js — admin panel mantiqi. Talab: storage.js oldin ulangan (admin.html shuni ta'minlaydi). */
(() => {
    Store.auth.require('login.html');

    const $ = id => document.getElementById(id);
    const { esc } = Store;
    const toList = v => String(v || '').split(',').map(s => s.trim()).filter(Boolean);
    const sameId = (a, b) => String(a) === String(b);

    const TITLES = {
        dashboard: 'Dashboard',
        projects: 'Loyihalar boshqaruvi',
        messages: 'Kelgan xabarlar',
        experience: 'Tajriba va ta\'lim',
        profile: 'Profil va rezyume',
        stats: 'Statistikani boshqarish',
        security: 'Xavfsizlik va zaxira'
    };

    // Saqlash: muvaffaqiyatsiz bo'lsa foydalanuvchiga aytadi
    function save(name, value) {
        if (Store.set(name, value)) return true;
        Store.toast('Saqlab bo\'lmadi. Brauzer xotirasi to\'lgan bo\'lishi mumkin.');
        return false;
    }

    /* ---------- Mavzu va yon panel ---------- */
    const themeIcon = () => {
        $('themeBtn').querySelector('i').className = document.body.classList.contains('light-theme') ? 'fas fa-sun' : 'fas fa-moon';
    };
    Store.theme.apply();
    themeIcon();
    $('themeBtn').addEventListener('click', () => { Store.theme.toggle(); themeIcon(); });
    $('sideToggle').addEventListener('click', () => $('side').classList.toggle('open'));

    /* ---------- Bo'limlar ---------- */
    function switchTab(name) {
        if (!TITLES[name]) name = 'dashboard';
        document.querySelectorAll('.tab').forEach(t => { t.hidden = t.id !== `tab-${name}`; });
        document.querySelectorAll('.adm-nav .nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
        $('pageTitle').textContent = TITLES[name];
        $('side').classList.remove('open');
        history.replaceState(null, '', '#' + name);
    }

    document.querySelectorAll('.adm-nav .nav-btn').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));

    /* ---------- Tasdiqlash oynasi ---------- */
    function askConfirm(text, yesLabel = 'O\'chirish') {
        return new Promise(resolve => {
            const dlg = $('confirmDialog');
            let result = false;
            $('confirmText').textContent = text;
            $('confirmYes').textContent = yesLabel;
            $('confirmYes').onclick = () => { result = true; dlg.close(); };
            $('confirmNo').onclick = () => dlg.close();
            dlg.onclose = () => resolve(result);
            dlg.showModal();
        });
    }

    // Modal oynalar: "Bekor qilish" tugmasi va tashqariga bosish bilan yopiladi
    ['projectModal', 'expModal'].forEach(id => {
        const dlg = $(id);
        dlg.addEventListener('click', e => { if (e.target === dlg || e.target.hasAttribute('data-close')) dlg.close(); });
    });

    /* ---------- Chizish (render) ---------- */
    const emptyBlock = text => `<p class="empty">${text}</p>`;

    function renderDashboard() {
        const unread = Store.get('messages').filter(m => !m.read).length;
        $('dProjects').textContent = Store.get('projects').length;
        $('dMessages').textContent = unread;
        $('dExp').textContent = Store.get('experience').length;
        $('dCompleted').textContent = Store.get('stats').completed;

        const badge = $('msgBadge');
        badge.textContent = unread;
        badge.hidden = unread === 0;

        const recent = Store.get('messages').slice(0, 5);
        $('recentMessages').innerHTML = recent.length
            ? recent.map(m => `
                <article class="item ${m.read ? '' : 'unread'}">
                    <div class="item-head"><strong>${esc(m.name)}</strong><time class="muted">${esc(m.date)}</time></div>
                    <p class="clamp">${esc(m.message)}</p>
                </article>`).join('')
            : emptyBlock('Hozircha xabarlar yo\'q.');
    }

    function renderProjects() {
        const list = Store.get('projects');
        $('projectList').innerHTML = list.length
            ? list.map(p => `
                <article class="card-item">
                    <div>
                        <h3>${esc(p.title)}</h3>
                        <p class="muted clamp">${esc(p.desc)}</p>
                        <div class="tags">${(p.tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
                    </div>
                    <div class="item-actions">
                        <button type="button" class="link-btn" data-action="edit-project" data-id="${esc(p.id)}"><i class="fas fa-pen"></i> Tahrirlash</button>
                        <button type="button" class="link-btn danger" data-action="delete-project" data-id="${esc(p.id)}"><i class="fas fa-trash"></i> O'chirish</button>
                    </div>
                </article>`).join('')
            : emptyBlock('Loyihalar yo\'q. "Yangi loyiha" tugmasi bilan birinchisini qo\'shing.');
    }

    function renderMessages() {
        const list = Store.get('messages');
        $('messageList').innerHTML = list.length
            ? list.map(m => `
                <article class="item ${m.read ? '' : 'unread'}">
                    <div class="item-head">
                        <div><strong>${esc(m.name)}</strong> <a class="muted" href="mailto:${esc(m.email)}">${esc(m.email)}</a></div>
                        <time class="muted">${esc(m.date)}</time>
                    </div>
                    <p>${esc(m.message)}</p>
                    <div class="item-actions">
                        <button type="button" class="link-btn" data-action="toggle-read" data-id="${esc(m.id)}">${m.read ? 'O\'qilmagan deb belgilash' : 'O\'qilgan deb belgilash'}</button>
                        <button type="button" class="link-btn danger" data-action="delete-message" data-id="${esc(m.id)}"><i class="fas fa-trash"></i> O'chirish</button>
                    </div>
                </article>`).join('')
            : emptyBlock('Xabarlar mavjud emas.');
    }

    function renderExperience() {
        const list = Store.get('experience');
        $('expList').innerHTML = list.length
            ? list.map(x => `
                <article class="item">
                    <div class="item-head"><strong>${esc(x.title)}</strong><span class="date">${esc(x.period)}</span></div>
                    ${x.desc ? `<p class="muted">${esc(x.desc)}</p>` : ''}
                    <div class="item-actions">
                        <button type="button" class="link-btn" data-action="edit-exp" data-id="${esc(x.id)}"><i class="fas fa-pen"></i> Tahrirlash</button>
                        <button type="button" class="link-btn danger" data-action="delete-exp" data-id="${esc(x.id)}"><i class="fas fa-trash"></i> O'chirish</button>
                    </div>
                </article>`).join('')
            : emptyBlock('Tajriba yozuvlari yo\'q.');
    }

    function loadForms() {
        const p = Store.get('profile');
        $('fName').value = p.name;
        $('fTitles').value = p.titles.join(', ');
        $('fEmail').value = p.email;
        $('fLocation').value = p.location;
        $('fGithub').value = p.github;
        $('fTelegram').value = p.telegram;
        $('fBio').value = p.bio;
        $('fSkills').value = p.skills.join(', ');

        const s = Store.get('stats');
        $('sCompleted').value = s.completed;
        $('sInProgress').value = s.inProgress;
        $('sYears').value = s.years;
    }

    const renderAll = () => { renderDashboard(); renderProjects(); renderMessages(); renderExperience(); loadForms(); };

    /* ---------- Loyihalar ---------- */
    function openProject(project) {
        $('projectModalTitle').textContent = project ? 'Loyihani tahrirlash' : 'Yangi loyiha';
        $('pId').value = project ? project.id : '';
        $('pTitle').value = project ? project.title : '';
        $('pDesc').value = project ? project.desc : '';
        $('pTags').value = project ? (project.tags || []).join(', ') : '';
        $('pDemo').value = project && project.demo !== '#' ? project.demo : '';
        $('pGithub').value = project && project.github !== '#' ? project.github : '';
        $('projectError').textContent = '';
        $('projectModal').showModal();
        $('pTitle').focus();
    }

    $('addProjectBtn').addEventListener('click', () => openProject(null));

    $('projectForm').addEventListener('submit', e => {
        e.preventDefault();
        const title = $('pTitle').value.trim();
        if (!title) { $('projectError').textContent = 'Loyiha nomini kiriting.'; return; }

        const id = $('pId').value;
        const item = {
            id: id || Store.uid(),
            title,
            desc: $('pDesc').value.trim(),
            tags: toList($('pTags').value),
            demo: $('pDemo').value.trim() || '#',
            github: $('pGithub').value.trim() || '#'
        };

        const list = Store.get('projects');
        const i = list.findIndex(p => sameId(p.id, id));
        if (id && i >= 0) list[i] = item; else list.push(item);

        if (!save('projects', list)) return;
        $('projectModal').close();
        renderProjects(); renderDashboard();
        Store.toast(id ? 'Loyiha yangilandi.' : 'Loyiha qo\'shildi.');
    });

    /* ---------- Tajriba ---------- */
    function openExp(exp) {
        $('expModalTitle').textContent = exp ? 'Yozuvni tahrirlash' : 'Yangi yozuv';
        $('eId').value = exp ? exp.id : '';
        $('ePeriod').value = exp ? exp.period : '';
        $('eTitle').value = exp ? exp.title : '';
        $('eDesc').value = exp ? exp.desc : '';
        $('expError').textContent = '';
        $('expModal').showModal();
        $('ePeriod').focus();
    }

    $('addExpBtn').addEventListener('click', () => openExp(null));

    $('expForm').addEventListener('submit', e => {
        e.preventDefault();
        const period = $('ePeriod').value.trim();
        const title = $('eTitle').value.trim();
        if (!period || !title) { $('expError').textContent = 'Davri va sarlavhani kiriting.'; return; }

        const id = $('eId').value;
        const item = { id: id || Store.uid(), period, title, desc: $('eDesc').value.trim() };

        const list = Store.get('experience');
        const i = list.findIndex(x => sameId(x.id, id));
        if (id && i >= 0) list[i] = item; else list.push(item);

        if (!save('experience', list)) return;
        $('expModal').close();
        renderExperience(); renderDashboard();
        Store.toast(id ? 'Yozuv yangilandi.' : 'Yozuv qo\'shildi.');
    });

    /* ---------- Ro'yxatlardagi tugmalar (event delegation) ---------- */
    document.addEventListener('click', async e => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const { action, id } = btn.dataset;

        if (action === 'edit-project') return openProject(Store.get('projects').find(p => sameId(p.id, id)));
        if (action === 'edit-exp') return openExp(Store.get('experience').find(x => sameId(x.id, id)));

        if (action === 'delete-project') {
            if (!await askConfirm('Bu loyiha o\'chiriladi. Davom etasizmi?')) return;
            if (save('projects', Store.get('projects').filter(p => !sameId(p.id, id)))) { renderProjects(); renderDashboard(); Store.toast('Loyiha o\'chirildi.'); }
        }
        if (action === 'delete-exp') {
            if (!await askConfirm('Bu yozuv o\'chiriladi. Davom etasizmi?')) return;
            if (save('experience', Store.get('experience').filter(x => !sameId(x.id, id)))) { renderExperience(); renderDashboard(); Store.toast('Yozuv o\'chirildi.'); }
        }
        if (action === 'delete-message') {
            if (!await askConfirm('Bu xabar o\'chiriladi. Davom etasizmi?')) return;
            if (save('messages', Store.get('messages').filter(m => !sameId(m.id, id)))) { renderMessages(); renderDashboard(); Store.toast('Xabar o\'chirildi.'); }
        }
        if (action === 'toggle-read') {
            const list = Store.get('messages');
            const m = list.find(x => sameId(x.id, id));
            if (m) { m.read = !m.read; if (save('messages', list)) { renderMessages(); renderDashboard(); } }
        }
    });

    $('markAllRead').addEventListener('click', () => {
        const list = Store.get('messages');
        if (!list.some(m => !m.read)) return Store.toast('O\'qilmagan xabarlar yo\'q.');
        list.forEach(m => { m.read = true; });
        if (save('messages', list)) { renderMessages(); renderDashboard(); Store.toast('Hammasi o\'qilgan deb belgilandi.'); }
    });

    /* ---------- Profil va statistika ---------- */
    $('profileForm').addEventListener('submit', e => {
        e.preventDefault();
        const name = $('fName').value.trim();
        if (!name) return Store.toast('Ism va familiyani kiriting.');

        const profile = {
            ...Store.get('profile'),
            name,
            titles: toList($('fTitles').value),
            email: $('fEmail').value.trim(),
            location: $('fLocation').value.trim(),
            github: $('fGithub').value.trim(),
            telegram: $('fTelegram').value.trim(),
            bio: $('fBio').value.trim(),
            skills: toList($('fSkills').value)
        };
        if (save('profile', profile)) Store.toast('Profil saqlandi.');
    });

    $('statsForm').addEventListener('submit', e => {
        e.preventDefault();
        const completed = Number($('sCompleted').value);
        const inProgress = Number($('sInProgress').value);
        const ok = n => Number.isInteger(n) && n >= 0;

        if (!ok(completed) || !ok(inProgress)) return Store.toast('Sonlar 0 yoki undan katta butun son bo\'lsin.');
        if (save('stats', { completed, inProgress, years: $('sYears').value.trim() || '0' })) {
            renderDashboard();
            Store.toast('Statistika saqlandi.');
        }
    });

    /* ---------- Parolni almashtirish ---------- */
    $('passForm').addEventListener('submit', async e => {
        e.preventDefault();
        const oldPass = $('oldPass').value;
        const newPass = $('newPass').value;

        if (newPass.length < 6) return Store.toast('Yangi parol kamida 6 belgidan iborat bo\'lsin.');
        if (newPass !== $('newPass2').value) return Store.toast('Yangi parollar bir xil emas.');
        if (!await Store.auth.login(oldPass)) return Store.toast('Joriy parol noto\'g\'ri.');

        try {
            await Store.auth.setPassword(newPass);
            e.target.reset();
            Store.toast('Parol yangilandi.');
        } catch {
            Store.toast('Parolni saqlab bo\'lmadi.');
        }
    });

    /* ---------- Zaxira nusxa ---------- */
    $('exportBtn').addEventListener('click', () => {
        const blob = new Blob([Store.exportAll()], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `portfolio-zaxira-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(a.href);
        Store.toast('Zaxira fayli yuklab olindi.');
    });

    $('importBtn').addEventListener('click', () => $('importFile').click());

    $('importFile').addEventListener('change', async e => {
        const file = e.target.files[0];
        e.target.value = '';
        if (!file) return;

        try {
            const text = await file.text();
            JSON.parse(text); // faylni almashtirishdan oldin tekshiramiz
            if (!await askConfirm('Joriy ma\'lumotlar zaxiradagi ma\'lumotlar bilan almashtiriladi.', 'Tiklash')) return;
            Store.importAll(text);
            renderAll();
            Store.toast('Zaxira tiklandi.');
        } catch (err) {
            Store.toast('Fayl noto\'g\'ri: ' + (err.message || 'o\'qib bo\'lmadi'));
        }
    });

    /* ---------- Chiqish ---------- */
    $('logoutBtn').addEventListener('click', () => {
        Store.auth.logout();
        location.replace('login.html');
    });

    /* ---------- Ishga tushirish ---------- */
    renderAll();
    switchTab(location.hash.slice(1) || 'dashboard');
})();
