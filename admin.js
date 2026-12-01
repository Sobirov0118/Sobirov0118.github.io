let adminData = {
    projects: JSON.parse(localStorage.getItem('portfolio_projects')) || [
        { id: 1, title: "Onlayn Do'kon", desc: "Zamonaviy dizayn va qulay interfeysga ega elektron tijorat platformasi.", tags: ["HTML", "CSS", "JS"], demo: "#", github: "#" }
    ],
    messages: JSON.parse(localStorage.getItem('portfolio_messages')) || [],
    experiences: JSON.parse(localStorage.getItem('portfolio_exp')) || [
        { id: 1, period: "2021 - 2025", title: "Qoraqalpoq Davlat Universiteti", desc: "Dasturiy injiniring yo'nalishi." },
        { id: 2, period: "2025 - Hozir", title: "Freelance / Web Developer", desc: "Veb-saytlar yaratish." }
    ]
};

document.addEventListener('DOMContentLoaded', () => {
    updateDashboardStats();
    renderRecentMessages();
    renderProjects();
    renderMessagesList();
    renderExperiences();
    loadProfileForm();
    loadStatsForm();
});

function switchTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
    document.querySelectorAll('.sidebar-link').forEach(btn => btn.classList.remove('active'));

    document.getElementById(`content-${tabName}`).classList.remove('hidden');
    document.getElementById(`tab-${tabName}`).classList.add('active');
    
    const titles = {
        dashboard: "Dashboard",
        projects: "Loyihalar Boshqaruvi",
        messages: "Kelgan Xabarlar",
        experience: "Tajriba va Ta'lim",
        profile: "Profil va Rezyume Sozlamalari",
        stats1:"Statistikasini Boshqarish"
    };
    document.getElementById('pageTitle').textContent = titles[tabName] || "Dashboard";
}

function updateDashboardStats() {
    document.getElementById('statProjects').textContent = adminData.projects.length;
    document.getElementById('statMessages').textContent = adminData.messages.length;
    document.getElementById('statExp').textContent = adminData.experiences.length;
    
    const badge = document.getElementById('msgBadge');
    if (adminData.messages.length > 0) {
        badge.textContent = adminData.messages.length;
        badge.classList.remove('hidden');
    } else {
        badge.classList.add('hidden');
    }
}

function renderRecentMessages() {
    const tbody = document.getElementById('recentMessagesTable');
    if (!tbody) return;
    tbody.innerHTML = '';
    
    if (adminData.messages.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="p-4 text-center text-slate-500">Hozircha xabarlar yo'q</td></tr>`;
        return;
    }

    adminData.messages.slice(0, 5).forEach(msg => {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-800/30 transition';
        tr.innerHTML = `
            <td class="p-4 font-semibold text-slate-200">${msg.name}</td>
            <td class="p-4 text-slate-400">${msg.email}</td>
            <td class="p-4 text-slate-300 truncate max-w-xs">${msg.message}</td>
            <td class="p-4 text-right text-xs text-slate-500">${msg.date}</td>
        `;
        tbody.appendChild(tr);
    });
}

function renderProjects() {
    const grid = document.getElementById('adminProjectsGrid');
    if (!grid) return;
    grid.innerHTML = '';

    adminData.projects.forEach(proj => {
        const card = document.createElement('div');
        card.className = 'bg-[#111827]/80 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between shadow-lg';
        card.innerHTML = `
            <div>
                <div class="flex justify-between items-start mb-3">
                    <h3 class="font-bold text-white text-base">${proj.title}</h3>
                    <button onclick="deleteProject(${proj.id})" class="text-slate-500 hover:text-rose-400 transition p-1"><i class="fas fa-trash-alt text-xs"></i></button>
                </div>
                <p class="text-xs text-slate-400 mb-4 line-clamp-2">${proj.desc}</p>
                <div class="flex flex-wrap gap-1.5 mb-4">
                    ${proj.tags.map(t => `<span class="bg-slate-900 border border-slate-800 text-sky-400 text-[11px] px-2 py-0.5 rounded-md font-mono">${t}</span>`).join('')}
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

function openProjectModal() { document.getElementById('projectModal').classList.remove('hidden'); }
function closeProjectModal() { document.getElementById('projectModal').classList.add('hidden'); }

function saveProject() {
    const title = document.getElementById('projTitleInput').value;
    const desc = document.getElementById('projDescInput').value;
    const tags = document.getElementById('projTagsInput').value.split(',').map(t => t.trim());
    const demo = document.getElementById('projDemoInput').value || '#';
    const github = document.getElementById('projGithubInput').value || '#';

    if (!title) return alert('Loyiha nomini kiriting!');

    adminData.projects.push({ id: Date.now(), title, desc, tags, demo, github });
    localStorage.setItem('portfolio_projects', JSON.stringify(adminData.projects));

    renderProjects();
    updateDashboardStats();
    closeProjectModal();
}

function deleteProject(id) {
    if (confirm('O\'chirishni tasdiqlaysizmi?')) {
        adminData.projects = adminData.projects.filter(p => p.id !== id);
        localStorage.setItem('portfolio_projects', JSON.stringify(adminData.projects));
        renderProjects();
        updateDashboardStats();
    }
}

// Tajriba qo'shish funksiyalari
function openExpModal() { document.getElementById('expModal').classList.remove('hidden'); }
function closeExpModal() { document.getElementById('expModal').classList.add('hidden'); }

function saveExperience() {
    const period = document.getElementById('expPeriodInput').value;
    const title = document.getElementById('expTitleInput').value;
    const desc = document.getElementById('expDescInput').value;

    if (!title || !period) return alert('Davri va sarlavhasini kiriting!');

    adminData.experiences.push({ id: Date.now(), period, title, desc });
    localStorage.setItem('portfolio_exp', JSON.stringify(adminData.experiences));

    renderExperiences();
    updateDashboardStats();
    closeExpModal();
}

function renderExperiences() {
    const list = document.getElementById('adminExpList');
    if (!list) return;
    list.innerHTML = '';

    adminData.experiences.forEach(exp => {
        const div = document.createElement('div');
        div.className = 'p-4 bg-[#111827]/80 border border-slate-800 rounded-xl flex justify-between items-center shadow-lg';
        div.innerHTML = `
            <div>
                <span class="text-xs font-bold text-sky-400">${exp.period}</span>
                <h4 class="font-bold text-white text-sm mt-0.5">${exp.title}</h4>
                <p class="text-xs text-slate-400 mt-1">${exp.desc}</p>
            </div>
            <button onclick="deleteExp(${exp.id})" class="text-slate-500 hover:text-rose-400 transition p-2"><i class="fas fa-trash-alt text-xs"></i></button>
        `;
        list.appendChild(div);
    });
}

function deleteExp(id) {
    adminData.experiences = adminData.experiences.filter(e => e.id !== id);
    localStorage.setItem('portfolio_exp', JSON.stringify(adminData.experiences));
    renderExperiences();
    updateDashboardStats();
}

function renderMessagesList() {
    const container = document.getElementById('messagesListContainer');
    if (!container) return;
    container.innerHTML = '';

    if (adminData.messages.length === 0) {
        container.innerHTML = `<p class="text-slate-500 text-center py-6">Xabarlar mavjud emas.</p>`;
        return;
    }

    adminData.messages.forEach(msg => {
        const item = document.createElement('div');
        item.className = 'p-4 bg-slate-900/60 border border-slate-800 rounded-xl space-y-2';
        item.innerHTML = `
            <div class="flex justify-between items-center">
                <h4 class="font-bold text-white text-sm">${msg.name} <span class="text-xs text-slate-500 font-normal">(${msg.email})</span></h4>
                <button onclick="deleteMessage(${msg.id})" class="text-xs text-rose-400 hover:underline">O'chirish</button>
            </div>
            <p class="text-sm text-slate-300">${msg.message}</p>
            <span class="text-[11px] text-slate-500 block text-right">${msg.date}</span>
        `;
        container.appendChild(item);
    });
}

function deleteMessage(id) {
    adminData.messages = adminData.messages.filter(m => m.id !== id);
    localStorage.setItem('portfolio_messages', JSON.stringify(adminData.messages));
    renderMessagesList();
    renderRecentMessages();
    updateDashboardStats();
}

// Profil va Rezyume formasi (CV inputisiz)
function loadProfileForm() {
    const profile = JSON.parse(localStorage.getItem('portfolio_profile')) || {
        name: "Sobirov G‘ayrat",
        titles: "Frontend Developer, Software Engineer",
        email: "example@email.com",
        location: "Qoraqalpog'iston, O'zbekiston",
        github: "github.com/sobirov0118",
        bio: "Zamonaviy veb-texnologiyalar yordamida foydalanuvchilarga qulay va tezkor interfeyslar yarataman.",
        cvUrl: "resume.pdf", // Har doim standart "resume.pdf" ishlatiladi
        skills: ["HTML5", "CSS3", "JavaScript", "Git & GitHub", "Tailwind CSS"]
    };

    if (document.getElementById('profName')) {
        document.getElementById('profName').value = profile.name || '';
        document.getElementById('profTitles').value = profile.titles || '';
        document.getElementById('profEmail').value = profile.email || '';
        document.getElementById('profLocation').value = profile.location || '';
        document.getElementById('profGithub').value = profile.github || '';
        document.getElementById('profBio').value = profile.bio || '';
        document.getElementById('profSkills').value = (profile.skills || []).join(', ');
    }
    // Statistikalarni admin formaga yuklash
const stats = JSON.parse(localStorage.getItem('portfolio_stats')) || { projects: "15+", satisfaction: "100%", experience: "2+" };
if (document.getElementById('statProjInput')) {
    document.getElementById('statProjInput').value = stats.projects;
    document.getElementById('statSatInput').value = stats.satisfaction;
    document.getElementById('statExpInput').value = stats.experience;
}
}

function saveProfileData() {
    // Eski profildan cvUrl ni saqlab qolamiz (input o'chirilgani uchun)
    const oldProfile = JSON.parse(localStorage.getItem('portfolio_profile')) || {};

    const profile = {
        name: document.getElementById('profName').value,
        titles: document.getElementById('profTitles').value,
        email: document.getElementById('profEmail').value,
        location: document.getElementById('profLocation').value,
        github: document.getElementById('profGithub').value,
        bio: document.getElementById('profBio').value,
        cvUrl: oldProfile.cvUrl || "resume.pdf", // Avtomatik "resume.pdf" ishlatiladi
        skills: document.getElementById('profSkills').value.split(',').map(s => s.trim())
    };

    localStorage.setItem('portfolio_profile', JSON.stringify(profile));
    showToast("Rezyume va profil ma'lumotlari muvaffaqiyatli saqlandi!");
}
function logoutAdmin() {
    // Brauzerning standart oyna oynasi o'rniga chiroyli tasdiqlash
    showToast("Admin paneldan chiqildi...");
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000); // 1 sekunddan keyin asosiy sahifaga o'tadi
}
// Chiroyli Toast bildirishnoma chiqarish funksiyasi
function showToast(message = "Muvaffaqiyatli saqlandi!") {
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toastMessage');
    
    if (!toast) return;

    toastMsg.textContent = message;
    
    // Toastni ko'rsatish
    toast.classList.remove('opacity-0', 'pointer-events-none', 'translate-y-5');
    toast.classList.add('opacity-100', 'translate-y-0');

    // 3 soniyadan keyin avtomatik yashirish
    setTimeout(() => {
        toast.classList.remove('opacity-100', 'translate-y-0');
        toast.classList.add('opacity-0', 'pointer-events-none', 'translate-y-5');
    }, 3000);
}

// Rezyume va Profil ma'lumotlarini saqlash
function saveProfileData() {
    const profile = {
        name: document.getElementById('profName').value,
        titles: document.getElementById('profTitles').value,
        email: document.getElementById('profEmail').value,
        location: document.getElementById('profLocation').value,
        github: document.getElementById('profGithub').value,
        bio: document.getElementById('profBio').value,
        cvUrl: document.getElementById('profCvUrl').value,
        skills: document.getElementById('profSkills').value.split(',').map(s => s.trim())

    };
// Statistikalarni saqlash
const stats = {
    projects: document.getElementById('statProjInput').value || "15+",
    satisfaction: document.getElementById('statSatInput').value || "100%",
    experience: document.getElementById('statExpInput').value || "2+"
};
localStorage.setItem('portfolio_stats', JSON.stringify(stats));
    localStorage.setItem('portfolio_profile', JSON.stringify(profile));
    
    // Eski alert() o'rniga yangi Toast chaqiriladi
    showToast("Rezyume va profil ma'lumotlari muvaffaqiyatli saqlandi!");
}
// Statistikani formaga yuklash
function loadStatsForm() {
    const stats = JSON.parse(localStorage.getItem('portfolio_stats')) || {
        completed:0,
        uncompleted: 0,
        experience: "2+"
    };

    if (document.getElementById('statCompletedInput')) {
        document.getElementById('statCompletedInput').value = stats.completed;
        document.getElementById('statUncompletedInput').value = stats.uncompleted;
        document.getElementById('statExpInput').value = stats.experience;
    }
}

// Statistikani saqlash
function saveStatsData() {
    const completed = parseInt(document.getElementById('statCompletedInput').value) || 0;
    const uncompleted = parseInt(document.getElementById('statUncompletedInput').value) || 0;
    const experience = document.getElementById('statExpInput').value;

    const stats = {
        completed: completed,
        uncompleted: uncompleted,
        experience: experience
    };

    localStorage.setItem('portfolio_stats', JSON.stringify(stats));
    showToast("Statistika muvaffaqiyatli saqlandi!");
}

document.addEventListener('DOMContentLoaded', () => {
    loadStatsForm();
});