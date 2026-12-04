/* login.js — parol o'rnatish va tekshirish. Talab: storage.js oldin ulangan. */
(() => {
    const $ = id => document.getElementById(id);
    const MIN_LENGTH = 6;
    const MAX_TRIES = 5;
    const LOCK_MS = 60 * 1000;
    const LOCK_KEY = 'pf_login_lock';

    Store.theme.apply();

    // Allaqachon kirgan bo'lsa, to'g'ridan-to'g'ri panelga o'tkazamiz
    if (Store.auth.isLoggedIn()) {
        location.replace('admin.html');
        return;
    }

    const setupMode = !Store.auth.hasPassword();
    const form = $('loginForm');
    const errorEl = $('error');
    const submitBtn = $('submitBtn');

    /* ---------- Rejimga qarab interfeys ---------- */
    if (setupMode) {
        $('title').textContent = 'Parol o\'rnatish';
        $('subtitle').textContent = `Admin panel uchun yangi parol yarating (kamida ${MIN_LENGTH} belgi).`;
        $('confirm').hidden = false;
        $('hint').hidden = false;
        $('password').autocomplete = 'new-password';
        submitBtn.textContent = 'Parolni saqlash va kirish';
    }

    $('showPass').addEventListener('change', e => {
        const type = e.target.checked ? 'text' : 'password';
        $('password').type = type;
        $('confirm').type = type;
    });

    /* ---------- Ketma-ket xato urinishlardan himoya ---------- */
    const readLock = () => {
        try { return JSON.parse(localStorage.getItem(LOCK_KEY)) || { count: 0, until: 0 }; }
        catch { return { count: 0, until: 0 }; }
    };
    const writeLock = state => {
        try { localStorage.setItem(LOCK_KEY, JSON.stringify(state)); } catch { /* e'tiborsiz */ }
    };

    const showError = text => { errorEl.textContent = text; };

    /* ---------- Yuborish ---------- */
    form.addEventListener('submit', async e => {
        e.preventDefault();
        showError('');

        const password = $('password').value;

        if (setupMode) {
            if (password.length < MIN_LENGTH) return showError(`Parol kamida ${MIN_LENGTH} belgidan iborat bo'lsin.`);
            if (password !== $('confirm').value) return showError('Parollar bir xil emas.');

            submitBtn.disabled = true;
            try {
                await Store.auth.setPassword(password);
                await Store.auth.login(password);
                location.replace('admin.html');
            } catch {
                submitBtn.disabled = false;
                showError('Parolni saqlab bo\'lmadi. Brauzer xotirasini tekshiring.');
            }
            return;
        }

        if (!password) return showError('Parolni kiriting.');

        const lock = readLock();
        const wait = Math.ceil((lock.until - Date.now()) / 1000);
        if (wait > 0) return showError(`Juda ko'p urinish. ${wait} soniyadan keyin qayta urinib ko'ring.`);

        submitBtn.disabled = true;
        const ok = await Store.auth.login(password);
        submitBtn.disabled = false;

        if (ok) {
            writeLock({ count: 0, until: 0 });
            location.replace('admin.html');
            return;
        }

        const count = lock.count + 1;
        if (count >= MAX_TRIES) {
            writeLock({ count: 0, until: Date.now() + LOCK_MS });
            showError(`Juda ko'p xato urinish. ${LOCK_MS / 1000} soniya kuting.`);
        } else {
            writeLock({ count, until: 0 });
            showError(`Parol noto'g'ri. Qolgan urinishlar: ${MAX_TRIES - count}.`);
        }
        $('password').select();
    });
})();
