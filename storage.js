/* storage.js — barcha sahifalar (index, resume, login, admin) uchun yagona ma'lumot qatlami.
   Ulash tartibi: boshqa skriptlardan OLDIN <script src="storage.js"></script> */
const Store = (() => {
    const K = {
        profile: 'pf_profile',
        projects: 'pf_projects',
        experience: 'pf_experience',
        messages: 'pf_messages',
        stats: 'pf_stats',
        passHash: 'pf_pass_hash',
        session: 'pf_session',
        theme: 'pf_theme'
    };

    // Eski versiyadagi kalitlar: ma'lumot yo'qolmasligi uchun bir marta o'qib olinadi
    const OLD = {
        profile: 'portfolio_profile',
        projects: 'portfolio_projects',
        experience: 'portfolio_exp',
        messages: 'portfolio_messages'
    };

    const LISTS = ['projects', 'experience', 'messages'];
    const ALL = ['profile', 'projects', 'experience', 'messages', 'stats'];

    const DEFAULTS = {
        profile: {
            name: 'Sobirov G‘ayrat',
            titles: ['Frontend Developer', 'Veb Dasturchi', 'Software Engineer'],
            email: 'example@email.com',
            location: 'Qoraqalpog‘iston, O‘zbekiston',
            github: 'https://github.com/sobirov0118',
            telegram: 'https://t.me/',
            bio: 'Zamonaviy veb-texnologiyalar yordamida qulay, tezkor va moslashuvchan interfeyslar yarataman.',
            skills: ['HTML5', 'CSS3', 'JavaScript', 'Git & GitHub', 'Responsive Design', 'Tailwind CSS']
        },
        projects: [
            { id: 1, title: "Onlayn Do'kon", desc: "Zamonaviy dizayn va qulay interfeysga ega elektron tijorat platformasi.", tags: ['HTML', 'CSS', 'JS'], demo: '#', github: '#' },
            { id: 2, title: 'Kino Blog', desc: "Filmlar sharhi va reytingini kuzatib borish uchun mo'ljallangan platforma.", tags: ['HTML', 'CSS', 'API'], demo: '#', github: '#' }
        ],
        experience: [
            { id: 1, period: '2021 - 2025', title: 'Qoraqalpoq Davlat Universiteti', desc: "Dasturiy injiniring yo'nalishi bo'yicha bakalavr darajasi." },
            { id: 2, period: '2025 - Hozir', title: 'Freelance / Web Developer', desc: "Veb-saytlar va loyihalarni noldan ishlab chiqish." }
        ],
        messages: [],
        stats: { completed: 15, inProgress: 2, years: '2+' }
    };

    /* ---------- past darajadagi yordamchilar ---------- */
    const raw = key => { try { return localStorage.getItem(key); } catch { return null; } };
    const parse = text => { try { return JSON.parse(text); } catch { return null; } };
    const clone = value => JSON.parse(JSON.stringify(value));
    const toList = v => (Array.isArray(v) ? v : String(v || '').split(','))
        .map(s => String(s).trim()).filter(Boolean);

    function normalizeProfile(p) {
        const d = DEFAULTS.profile;
        const out = { ...d, ...(p || {}) };
        out.titles = toList(out.titles);
        out.skills = toList(out.skills);
        if (!out.titles.length) out.titles = clone(d.titles);
        return out;
    }

    /* ---------- ma'lumot o'qish / yozish ---------- */
    function get(name) {
        let value = parse(raw(K[name]));
        if (value === null && OLD[name]) value = parse(raw(OLD[name]));
        if (value === null) value = clone(DEFAULTS[name]);
        if (name === 'profile') value = normalizeProfile(value);
        if (LISTS.includes(name) && !Array.isArray(value)) value = clone(DEFAULTS[name]);
        return value;
    }

    function set(name, value) {
        try {
            localStorage.setItem(K[name], JSON.stringify(value));
            return true;
        } catch {
            return false;
        }
    }

    function addMessage({ name, email, message }) {
        const list = get('messages');
        list.unshift({
            id: uid(),
            name: String(name).trim(),
            email: String(email).trim(),
            message: String(message).trim(),
            date: new Date().toISOString().slice(0, 10),
            read: false
        });
        return set('messages', list);
    }

    /* ---------- zaxira nusxa ---------- */
    function exportAll() {
        const out = {};
        ALL.forEach(n => { out[n] = get(n); });
        return JSON.stringify(out, null, 2);
    }

    function importAll(json) {
        const data = JSON.parse(json);
        if (typeof data !== 'object' || data === null) throw new Error('Noto‘g‘ri fayl');
        ALL.forEach(n => {
            if (data[n] === undefined) return;
            if (LISTS.includes(n) && !Array.isArray(data[n])) throw new Error(`"${n}" ro'yxat bo'lishi kerak`);
            set(n, data[n]);
        });
    }

    /* ---------- xavfsizlik yordamchilari ---------- */
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));

    // Faqat http(s), mailto va # havolalariga ruxsat (javascript: kabilar bloklanadi)
    const safeUrl = url => /^(https?:\/\/|mailto:|#)/i.test(String(url || '').trim())
        ? String(url).trim() : '#';

    const uid = () => Date.now() + Math.floor(Math.random() * 1000);

    /* ---------- login ---------- */
    async function hash(password) {
        const data = new TextEncoder().encode('portfolio::' + password);
        if (window.crypto && crypto.subtle) {
            const buf = await crypto.subtle.digest('SHA-256', data);
            return 's256:' + [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
        }
        // crypto.subtle bo'lmagan muhitlar uchun zaxira (kuchsizroq)
        let h = 5381;
        for (const b of data) h = ((h << 5) + h + b) >>> 0;
        return 'weak:' + h.toString(16);
    }

    const auth = {
        hasPassword: () => !!raw(K.passHash),
        async setPassword(password) {
            localStorage.setItem(K.passHash, await hash(password));
        },
        async login(password) {
            const ok = (await hash(password)) === raw(K.passHash);
            if (ok) sessionStorage.setItem(K.session, '1');
            return ok;
        },
        isLoggedIn: () => sessionStorage.getItem(K.session) === '1',
        logout: () => sessionStorage.removeItem(K.session),
        require(redirect = 'login.html') {
            if (!auth.isLoggedIn()) location.replace(redirect);
        }
    };

    /* ---------- mavzu (dark / light) ---------- */
    const theme = {
        get: () => raw(K.theme) || 'dark',
        apply(mode = theme.get()) {
            document.body.classList.toggle('light-theme', mode === 'light');
        },
        toggle() {
            const next = theme.get() === 'light' ? 'dark' : 'light';
            try { localStorage.setItem(K.theme, next); } catch { /* e'tiborsiz */ }
            theme.apply(next);
            return next;
        }
    };

    /* ---------- bildirishnoma (toast) ---------- */
    let toastTimer;
    function toast(message) {
        let el = document.getElementById('toast');
        if (!el) {
            el = document.createElement('div');
            el.id = 'toast';
            el.className = 'toast';
            el.setAttribute('role', 'status');
            document.body.appendChild(el);
        }
        el.textContent = message;
        el.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.remove('show'), 3000);
    }

    return { get, set, addMessage, exportAll, importAll, esc, safeUrl, uid, auth, theme, toast };
})();
