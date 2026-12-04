/* script.js — index.html mantiqi. Talab: storage.js oldin ulangan bo'lishi kerak. */
(() => {
    const $ = id => document.getElementById(id);
    const { esc, safeUrl } = Store;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // "github.com/user" kabi protokolsiz havolalarni to'g'rilaydi, javascript: kabilarni bloklaydi
    const link = url => {
        const u = String(url || '').trim();
        if (!u) return '#';
        return safeUrl(/^[a-z][a-z0-9+.-]*:|^#/i.test(u) ? u : 'https://' + u);
    };
    const isReal = url => !!url && url.trim() !== '' && url.trim() !== '#';
    const pretty = url => String(url).replace(/^https?:\/\//i, '').replace(/\/$/, '');

    /* ---------- 1. Mavzu ---------- */
    const themeBtn = $('theme-toggle');

    function syncThemeIcon() {
        const icon = themeBtn.querySelector('i');
        const light = document.body.classList.contains('light-theme');
        icon.className = light ? 'fas fa-sun' : 'fas fa-moon';
    }

    Store.theme.apply();
    syncThemeIcon();

    themeBtn.addEventListener('click', () => {
        Store.theme.toggle();
        syncThemeIcon();
        renderChart(); // grafik ranglari mavzuga mos yangilanadi
    });

    /* ---------- 2. Mobil menyu va faol havola ---------- */
    const navLinks = $('navLinks');
    const menuBtn = $('menu-toggle');

    menuBtn.addEventListener('click', () => {
        const open = navLinks.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', String(open));
    });

    navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
        navLinks.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
    }));

    if ('IntersectionObserver' in window) {
        const links = [...navLinks.querySelectorAll('a')];
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        links.forEach(a => {
            const section = document.querySelector(a.getAttribute('href'));
            if (section) observer.observe(section);
        });
    }

    /* ---------- 3. Yozilish effekti ---------- */
    function startTyping(titles) {
        const el = $('typedText');
        if (!titles.length) return;
        if (reduceMotion) { el.textContent = titles[0]; return; }

        let t = 0, c = 0, erasing = false;
        const tick = () => {
            const word = titles[t];
            if (!erasing) {
                c++;
                el.textContent = word.slice(0, c);
                if (c === word.length) { erasing = true; return setTimeout(tick, 1500); }
                return setTimeout(tick, 90);
            }
            c--;
            el.textContent = word.slice(0, c);
            if (c === 0) { erasing = false; t = (t + 1) % titles.length; return setTimeout(tick, 400); }
            setTimeout(tick, 50);
        };
        tick();
    }

    /* ---------- 4. Profil ---------- */
    function renderProfile() {
        const p = Store.get('profile');

        $('heroName').textContent = `Salom, men ${p.name}`;
        $('heroLead').textContent = p.bio;
        $('aboutBio').textContent = p.bio;

        // Hero'dagi kod kartochkasi profil ma'lumotlaridan yig'iladi
        const skills = p.skills.slice(0, 3).map(s => `<span class="s">${esc(JSON.stringify(s))}</span>`).join(', ');
        $('codeSnippet').innerHTML =
            `<span class="k">const</span> developer = {\n` +
            `  name: <span class="s">${esc(JSON.stringify(p.name))}</span>,\n` +
            `  role: <span class="s">${esc(JSON.stringify(p.titles[0]))}</span>,\n` +
            `  skills: [${skills}],\n` +
            `  openToWork: <span class="n">true</span>\n};`;

        $('skillList').innerHTML = p.skills.map(s => `<span class="chip">${esc(s)}</span>`).join('');

        const meta = [];
        if (p.location) meta.push(`<li><i class="fas fa-location-dot"></i><span>${esc(p.location)}</span></li>`);
        if (p.email) meta.push(`<li><i class="fas fa-envelope"></i><a href="mailto:${esc(p.email)}">${esc(p.email)}</a></li>`);
        if (isReal(p.github)) meta.push(`<li><i class="fab fa-github"></i><a href="${esc(link(p.github))}" target="_blank" rel="noopener">${esc(pretty(p.github))}</a></li>`);
        $('aboutMeta').innerHTML = meta.join('');

        const social = [];
        if (isReal(p.github)) social.push(`<a class="social-btn" href="${esc(link(p.github))}" target="_blank" rel="noopener"><i class="fab fa-github"></i> GitHub</a>`);
        if (isReal(p.telegram) && p.telegram.trim() !== 'https://t.me/') social.push(`<a class="social-btn" href="${esc(link(p.telegram))}" target="_blank" rel="noopener"><i class="fab fa-telegram"></i> Telegram</a>`);
        if (p.email) social.push(`<a class="social-btn" href="mailto:${esc(p.email)}"><i class="fas fa-envelope"></i> Email</a>`);
        $('socialList').innerHTML = social.join('');

        document.title = `${p.name} | Portfolio`;
        startTyping(p.titles);
    }

    /* ---------- 5. Statistika va grafik ---------- */
    let chart = null;

    function readStats() {
        const s = Store.get('stats');
        return {
            completed: Math.max(0, Number(s.completed) || 0),
            inProgress: Math.max(0, Number(s.inProgress) || 0),
            years: s.years || '0'
        };
    }

    function renderStats() {
        const s = readStats();
        $('statCompleted').textContent = s.completed;
        $('statInProgress').textContent = s.inProgress;
        $('statYears').textContent = s.years;
    }

    function renderChart() {
        const canvas = $('projectChart');
        if (!canvas || typeof Chart === 'undefined') return;

        const s = readStats();
        const css = getComputedStyle(document.body);
        const color = name => css.getPropertyValue(name).trim();
        const empty = s.completed + s.inProgress === 0;

        if (chart) chart.destroy();
        chart = new Chart(canvas, {
            type: 'doughnut',
            data: {
                labels: empty ? ["Ma'lumot yo'q"] : ['Bajarilgan', 'Jarayonda'],
                datasets: [{
                    data: empty ? [1] : [s.completed, s.inProgress],
                    backgroundColor: empty ? [color('--line')] : [color('--primary'), color('--accent')],
                    borderColor: color('--surface'),
                    borderWidth: 3,
                    hoverOffset: empty ? 0 : 6
                }]
            },
            options: {
                cutout: '72%',
                animation: reduceMotion ? false : { duration: 800 },
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { color: color('--muted'), usePointStyle: true, pointStyle: 'circle', padding: 16, font: { family: 'Manrope', size: 13 } }
                    },
                    tooltip: { enabled: !empty }
                }
            }
        });
    }

    /* ---------- 6. Tajriba ---------- */
    function renderTimeline() {
        const list = Store.get('experience');
        $('timeline').innerHTML = list.length
            ? list.map(e => `
                <div class="tl-item">
                    <div class="tl-date">${esc(e.period)}</div>
                    <div class="tl-body">
                        <h3>${esc(e.title)}</h3>
                        ${e.desc ? `<p>${esc(e.desc)}</p>` : ''}
                    </div>
                </div>`).join('')
            : '<p class="empty">Tajriba hali qo\'shilmagan.</p>';
    }

    /* ---------- 7. Loyihalar ---------- */
    function renderProjects() {
        const list = Store.get('projects');
        const grid = $('projectGrid');

        if (!list.length) {
            grid.innerHTML = '<p class="empty">Loyihalar tez orada qo\'shiladi.</p>';
            return;
        }

        grid.innerHTML = list.map(p => {
            const tags = (p.tags || []).filter(Boolean).map(t => `<span class="tag">${esc(t)}</span>`).join('');
            const links = [
                isReal(p.demo) ? `<a href="${esc(link(p.demo))}" target="_blank" rel="noopener">Demo <i class="fas fa-arrow-up-right-from-square"></i></a>` : '',
                isReal(p.github) ? `<a href="${esc(link(p.github))}" target="_blank" rel="noopener">GitHub <i class="fab fa-github"></i></a>` : ''
            ].join('');
            return `
                <article class="project-card">
                    <div class="project-top"><i class="fas fa-laptop-code"></i></div>
                    <div class="project-body">
                        <h3>${esc(p.title)}</h3>
                        <p>${esc(p.desc)}</p>
                        <div class="tag-list">${tags}</div>
                        ${links ? `<div class="project-links">${links}</div>` : ''}
                    </div>
                </article>`;
        }).join('');
    }

    /* ---------- 8. Aloqa formasi ---------- */
    let lastSent = 0;

    $('contactForm').addEventListener('submit', e => {
        e.preventDefault();
        const name = $('cName').value.trim();
        const email = $('cEmail').value.trim();
        const message = $('cMessage').value.trim();

        if (!name || !email || !message) return Store.toast('Barcha maydonlarni to\'ldiring.');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Store.toast('Email manzilini to\'g\'ri kiriting.');
        if (Date.now() - lastSent < 10000) return Store.toast('Iltimos, biroz kutib qayta yuboring.');

        if (Store.addMessage({ name, email, message })) {
            lastSent = Date.now();
            e.target.reset();
            Store.toast('Xabaringiz yuborildi.');
        } else {
            Store.toast('Xabarni saqlab bo\'lmadi. Brauzer xotirasi to\'lgan bo\'lishi mumkin.');
        }
    });

    /* ---------- Ishga tushirish ---------- */
    $('year').textContent = new Date().getFullYear();
    renderProfile();
    renderStats();
    renderChart();
    renderTimeline();
    renderProjects();
})();
