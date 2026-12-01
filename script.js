// 1. Rejimga qarab Particles.js yuklash funksiyasi
function loadParticles(isLight) {
    const particleColor = isLight ? "#0284c7" : "#38bdf8";
    const lineColor = isLight ? "#0284c7" : "#38bdf8";

    particlesJS("particles-js", {
        "particles": {
            "number": {
                "value": 55,
                "density": {
                    "enable": true,
                    "value_area": 800
                }
            },
            "color": {
                "value": particleColor
            },
            "shape": {
                "type": "circle"
            },
            "opacity": {
                "value": isLight ? 0.5 : 0.4,
                "random": false
            },
            "size": {
                "value": 3,
                "random": true
            },
            "line_linked": {
                "enable": true,
                "distance": 140,
                "color": lineColor,
                "opacity": isLight ? 0.35 : 0.25,
                "width": 1
            },
            "move": {
                "enable": true,
                "speed": 1.8,
                "direction": "none",
                "random": false,
                "straight": false,
                "out_mode": "out",
                "bounce": false
            }
        },
        "interactivity": {
            "detect_on": "canvas",
            "events": {
                "onhover": {
                    "enable": true,
                    "mode": "grab"
                },
                "onclick": {
                    "enable": true,
                    "mode": "push"
                },
                "resize": true
            },
            "modes": {
                "grab": {
                    "distance": 140,
                    "line_linked": {
                        "opacity": 0.6
                    }
                }
            }
        },
        "retina_detect": true
    });
}

// Boshlanishida Particles yuklash
loadParticles(false);

// 2. Dark / Light Mode Toggle
const themeToggleBtn = document.getElementById('theme-toggle');
const themeIcon = themeToggleBtn.querySelector('i');

themeToggleBtn.addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
    const isLight = document.body.classList.contains('light-theme');
    
    if (isLight) {
        themeIcon.classList.replace('fa-moon', 'fa-sun');
    } else {
        themeIcon.classList.replace('fa-sun', 'fa-moon');
    }

    // Rejim o'zgarganda Particles rangini yangilash
    loadParticles(isLight);
});

// 3. Typing Effect (Matn yozilish effekti)
const typedTextSpan = document.querySelector(".typed-text");
const textArray = ["Frontend Developer", "Veb Dasturchi", "Software Engineer"];
const typingDelay = 100;
const erasingDelay = 60;
const newTextDelay = 1500;
let textIndex = 0;
let charIndex = 0;

function type() {
    if (charIndex < textArray[textIndex].length) {
        typedTextSpan.textContent += textArray[textIndex].charAt(charIndex);
        charIndex++;
        setTimeout(type, typingDelay);
    } else {
        setTimeout(erase, newTextDelay);
    }
}

function erase() {
    if (charIndex > 0) {
        typedTextSpan.textContent = textArray[textIndex].substring(0, charIndex - 1);
        charIndex--;
        setTimeout(erase, erasingDelay);
    } else {
        textIndex++;
        if (textIndex >= textArray.length) textIndex = 0;
        setTimeout(type, typingDelay + 500);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    if (textArray.length) setTimeout(type, newTextDelay + 250);
});

// 4. Mobil Hamburger Menyu Toggle
const mobileMenuBtn = document.getElementById('mobile-menu');
const navLinks = document.getElementById('navLinks');

mobileMenuBtn.addEventListener('click', () => {
    navLinks.classList.toggle('active');
});

document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active');
    });
});
// --- 1. ADMIN PANELDAN LOYIHALARNI O'QIB CHIQARISH ---
function loadDynamicProjects() {
    const projectsGrid = document.querySelector('.projects-grid');
    if (!projectsGrid) return;

    // LocalStorage'dan loyihalarni olish
    const projects = JSON.parse(localStorage.getItem('portfolio_projects')) || [
        { id: 1, title: "Onlayn Do'kon", desc: "Zamonaviy dizayn va qulay interfeysga ega elektron tijorat platformasi.", tags: ["HTML", "CSS", "JS"], demo: "#", github: "#" },
        { id: 2, title: "Kino Blog", desc: "Filmlar sharhi va reytingini kuzatib borish uchun mo'ljallangan platforma.", tags: ["HTML", "CSS", "API"], demo: "#", github: "#" }
    ];

    projectsGrid.innerHTML = '';
    projects.forEach(proj => {
        const card = document.createElement('div');
        card.className = 'project-card';
        card.innerHTML = `
            <div class="project-image">
                <i class="fas fa-laptop-code"></i>
            </div>
            <div class="project-info">
                <h3>${proj.title}</h3>
                <p>${proj.desc}</p>
                <div class="project-tags">
                    ${proj.tags.map(tag => `<span>${tag}</span>`).join('')}
                </div>
                <div class="project-links">
                    <a href="${proj.demo}" class="project-link" target="_blank">Demo <i class="fas fa-external-link-alt"></i></a>
                    <a href="${proj.github}" class="project-link" target="_blank">GitHub <i class="fab fa-github"></i></a>
                </div>
            </div>
        `;
        projectsGrid.appendChild(card);
    });
}

// --- 2. KONTAKT FORMADAN XABARNI ADMIN PANELGA YUBORISH ---
document.addEventListener('DOMContentLoaded', () => {
    loadDynamicProjects();

    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        contactForm.removeAttribute('onsubmit'); // Eski to'xtatuvchini olib tashlaymiz
        
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const inputs = contactForm.querySelectorAll('input, textarea');
            const name = inputs[0].value.trim();
            const email = inputs[1].value.trim();
            const message = inputs[2].value.trim();

            if (!name || !email || !message) {
                alert('Iltimos, barcha maydonlarni to\'ldiring!');
                return;
            }

            // Yangi xabar obyekti
            const newMessage = {
                id: Date.now(),
                name: name,
                email: email,
                message: message,
                date: new Date().toISOString().split('T')[0]
            };

            // LocalStorage'ga saqlash
            let messages = JSON.parse(localStorage.getItem('portfolio_messages')) || [];
            messages.unshift(newMessage);
            localStorage.setItem('portfolio_messages', JSON.stringify(messages));

            alert('Xabaringiz muvaffaqiyatli yuborildi! Tez orada bog\'lanamiz.');
            contactForm.reset();
        });
    }
});
function loadPortfolioStats() {
    const stats = JSON.parse(localStorage.getItem('portfolio_stats')) || { projects: "15+", satisfaction: "100%", experience: "2+" };
    
    // Agar loyihalar soni bazadan olinishi kerak bo'lsa, loyihalar sonini hisoblaymiz:
    const projects = JSON.parse(localStorage.getItem('portfolio_projects')) || [];
    const dynamicProjCount = projects.length > 0 ? projects.length + "+" : stats.projects;

    if (document.getElementById('statProjectsCount')) document.getElementById('statProjectsCount').textContent = dynamicProjCount;
    if (document.getElementById('statSatisfaction')) document.getElementById('statSatisfaction').textContent = stats.satisfaction;
    if (document.getElementById('statExperience')) document.getElementById('statExperience').textContent = stats.experience;
}

document.addEventListener('DOMContentLoaded', () => {
    loadPortfolioStats();
});
function loadPortfolioStats() {
    const stats = JSON.parse(localStorage.getItem('portfolio_stats')) || {
        completed: 0,
        uncompleted: 0,
        experience: "2+"
    };

    // 1. Bajarilgan loyihalar soni (+ belgisi bilan)
    const completedText = stats.completed

    // 2. Mijozlar mamnuniyati foizini avtomatik hisoblash 
    // Formula: (Bajarilgan / (Bajarilgan + Bajarilmagan)) * 100
    const total = Number(stats.uncompleted);
    let satisfactionPercent = 100;
    
    if (total > 0) {
        satisfactionPercent = Math.round((Number(stats.completed) / total) * 100);
    }

    // Ekranga chiqarish
    if (document.getElementById('statProjectsCount')) {
        document.getElementById('statProjectsCount').textContent = completedText;
    }
    if (document.getElementById('statSatisfaction')) {
        document.getElementById('statSatisfaction').textContent = satisfactionPercent + "%";
    }
    if (document.getElementById('statExperience')) {
        document.getElementById('statExperience').textContent = stats.experience;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    loadPortfolioStats();
});

document.addEventListener('DOMContentLoaded', () => {
    loadPortfolioStats();
});
let myPortfolioChart = null;

function loadPortfolioStatsAndChart() {
    // LocalStorage'dan ma'lumotlarni o'qish
    const stats = JSON.parse(localStorage.getItem('portfolio_stats')) || {
        completed: 15,
        uncompleted: 2,
        experience: "2+"
    };

    const completed = Number(stats.completed) || 0;
    const uncompleted = Number(stats.uncompleted) || 0;

    // Foizni hisoblash
    const total= completed;
    const total1= completed-uncompleted;
    let satisfactionPercent = 100;
    if (total > 0) {
        satisfactionPercent = Math.round((uncompleted / total) * 100);
    }

    // HTML elementlarga chiqarish
    if (document.getElementById('statProjectsCount')) {
        document.getElementById('statProjectsCount').textContent = uncompleted + "";
    }
    if (document.getElementById('statSatisfaction')) {
        document.getElementById('statSatisfaction').textContent = satisfactionPercent + "%";
    }
    if (document.getElementById('statExperience')) {
        document.getElementById('statExperience').textContent = stats.experience;
    }

    // Chart.js grafik dizayni
    const ctx = document.getElementById('projectStatsChart');
    if (!ctx) return;

    if (myPortfolioChart) {
        myPortfolioChart.destroy();
    }

    myPortfolioChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Bajarilgan loyihalar', 'Jarayondagilar'],
            datasets: [{
                data: [uncompleted, total1],
                backgroundColor: [
                    '#38bdf8', // Neon / Och ko'k (Bajarilgan)
                    '#334155'  // To'q kulrang / Slate (Jarayondagi - sayt dizayniga mos)
                ],
                borderColor: '#111827', // Grafik bo'laklari orasidagi ajratuvchi chiziq rangi
                borderWidth: 3,
                hoverOffset: 6
            }]
        },
        options: {
            responsive: true,
            cutout: '75%', // O'rtasidagi bo'shliqni kattalashtirib, zamonaviy ko'rinish beramiz
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#94a3b8',
                        font: {
                            family: 'Poppins',
                            size: 13,
                            weight: 500
                        },
                        padding: 20,
                        usePointStyle: true,
                        pointStyle: 'circle'
                    }
                },
                tooltip: {
                    backgroundColor: '#1e293b',
                    titleColor: '#f8fafc',
                    bodyColor: '#cbd5e1',
                    borderColor: 'rgba(56, 189, 248, 0.2)',
                    borderWidth: 1,
                    padding: 12,
                    boxPadding: 6,
                    usePointStyle: true
                }
            },
            animation: {
                animateScale: true,
                animateRotate: true
            }
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    loadPortfolioStatsAndChart();
});

// Sahifa yuklanganda ishga tushirish
document.addEventListener('DOMContentLoaded', () => {
    loadPortfolioStatsAndChart();
});