document.addEventListener('DOMContentLoaded', () => {
    
    // --- Pop-up Конверт ---
    const popup = document.getElementById('welcome-popup');
    const envelope = document.getElementById('envelope');
    const closeBtn = document.getElementById('close-popup');
    const closeIcon = document.getElementById('close-icon');

    if (popup) {
        setTimeout(() => { 
            popup.classList.add('active'); 
            setTimeout(() => { envelope.classList.add('open'); }, 400);
        }, 500);
        
        const closePopup = () => { popup.classList.remove('active'); };
        closeBtn.addEventListener('click', closePopup);
        closeIcon.addEventListener('click', closePopup);
    }

    // --- Скролл Хедер ---
    const header = document.getElementById('main-header');
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) header.classList.add('scrolled');
            else header.classList.remove('scrolled');
        });
    }

    // --- Слайдер Тарифи ---
    const track = document.getElementById('pricing-track');
    if (track) {
        let currentIndex = 0;
        const sheets = document.querySelectorAll('.grid-paper-sheet');
        const sheetWidth = 280 + 32; 
        
        document.getElementById('next-plan').addEventListener('click', () => {
            const maxIndex = sheets.length - 1; 
            if (currentIndex < maxIndex) {
                currentIndex++;
                track.style.transform = `translateX(-${currentIndex * sheetWidth}px)`;
            }
        });

        document.getElementById('prev-plan').addEventListener('click', () => {
            if (currentIndex > 0) {
                currentIndex--;
                track.style.transform = `translateX(-${currentIndex * sheetWidth}px)`;
            }
        });
    }

    // --- Превʼю ---
    const vacuumContainer = document.getElementById('vacuum-container');
    if (vacuumContainer) {
        const tasks = ['write code', 'meeting at 2 PM', 'git push', 'check logs', 'aws payment', 'workout', 'buy coffee', 'update figma'];
        const taskElements = [];

        tasks.forEach((task, index) => {
            const el = document.createElement('div');
            el.className = 'task-item';
            el.textContent = task;
            
            const angle = (index / tasks.length) * Math.PI * 2;
            const radius = 250 + Math.random() * 80; 
            const startX = Math.cos(angle) * radius;
            const startY = Math.sin(angle) * radius;
            
            const randomDuration = 4 + Math.random() * 3; 
            const randomDelay = Math.random() * 2; 

            el.style.setProperty('--start-x', `${startX}px`);
            el.style.setProperty('--start-y', `${startY}px`);
            el.style.setProperty('--anim-duration', `${randomDuration}s`); 
            el.style.setProperty('--anim-delay', `${randomDelay}s`); 
            
            vacuumContainer.appendChild(el);
            taskElements.push(el);
        });

        const observerOptions = { root: null, rootMargin: '0px', threshold: 0.2 };
        const sectionObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    taskElements.forEach(el => el.classList.add('animate-vacuum'));
                } else {
                    taskElements.forEach(el => el.classList.remove('animate-vacuum'));
                }
            });
        }, observerOptions);

        sectionObserver.observe(vacuumContainer);
    }

    // --- Календар ---
    const calGrid = document.getElementById('calendar-grid');
    if (calGrid) {
        let currentDate = new Date(2026, 3, 1); 
        let tasksDB = JSON.parse(localStorage.getItem('faves_tasks')) || {};
        let selectedDayStr = null;

        const monthYearLabel = document.getElementById('month-year');
        const modal = document.getElementById('task-modal');
        
        const typeRadios = document.querySelectorAll('input[name="entryType"]');
        const timeEndInput = document.getElementById('task-time-end');
        
        typeRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                if(e.target.value === 'reminder') {
                    timeEndInput.classList.remove('hidden');
                } else {
                    timeEndInput.classList.add('hidden');
                    timeEndInput.value = '';
                }
            });
        });
        
        function renderCalendar() {
            calGrid.innerHTML = '';
            const year = currentDate.getFullYear();
            const month = currentDate.getMonth();
            const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
            monthYearLabel.textContent = `${monthNames[month]} ${year}`;

            const firstDay = new Date(year, month, 1).getDay();
            const daysInMonth = new Date(year, month + 1, 0).getDate();
            let emptyDays = firstDay === 0 ? 6 : firstDay - 1;

            for(let i = 0; i < emptyDays; i++) {
                calGrid.innerHTML += `<div class="cal-day empty"></div>`;
            }

            for(let i = 1; i <= daysInMonth; i++) {
                const mStr = String(month + 1).padStart(2, '0');
                const dStr = String(i).padStart(2, '0');
                const dateKey = `${year}-${mStr}-${dStr}`;
                
                let dayTasksHTML = '';
                if(tasksDB[dateKey]) {
                    tasksDB[dateKey].forEach(t => {
                        const timeStr = t.type === 'reminder' ? `${t.timeStart} - ${t.timeEnd}` : t.timeStart;
                        dayTasksHTML += `
                            <div class="task-pill">
                                <div class="task-dot dot-${t.category}"></div>
                                <span>${timeStr} ${t.desc}</span>
                            </div>
                        `;
                    });
                }

                const dayEl = document.createElement('div');
                dayEl.className = 'cal-day';
                dayEl.innerHTML = `<span class="cal-date">${i}</span><div class="day-tasks">${dayTasksHTML}</div>`;
                dayEl.addEventListener('click', () => openModal(dateKey));
                calGrid.appendChild(dayEl);
            }
        }

        document.getElementById('prev-month').addEventListener('click', () => { currentDate.setMonth(currentDate.getMonth() - 1); renderCalendar(); });
        document.getElementById('next-month').addEventListener('click', () => { currentDate.setMonth(currentDate.getMonth() + 1); renderCalendar(); });
        document.getElementById('open-task-modal').addEventListener('click', () => openModal(''));
        document.getElementById('close-modal').addEventListener('click', () => { modal.classList.add('hidden'); });

        function openModal(dateStr) {
            selectedDayStr = dateStr;
            document.getElementById('task-date').value = dateStr;
            document.getElementById('task-time-start').value = '';
            document.getElementById('task-time-end').value = '';
            document.getElementById('task-desc').value = '';
            modal.classList.remove('hidden');
        }

        document.getElementById('save-task').addEventListener('click', () => {
            const date = document.getElementById('task-date').value;
            const type = document.querySelector('input[name="entryType"]:checked').value;
            const timeStart = document.getElementById('task-time-start').value;
            const timeEnd = document.getElementById('task-time-end').value;
            const category = document.getElementById('task-category').value;
            const desc = document.getElementById('task-desc').value;

            if(!date || !desc) return alert("Date and Description are required.");

            if(!tasksDB[date]) tasksDB[date] = [];
            tasksDB[date].push({ type, timeStart, timeEnd, category, desc, date });
            
            localStorage.setItem('faves_tasks', JSON.stringify(tasksDB));
            modal.classList.add('hidden');
            renderCalendar();
        });

        renderCalendar();
    }
});

// --- Inbox ---
function openInboxFolder(categoryId, title) {
    const modal = document.getElementById('folder-modal');
    const titleEl = document.getElementById('folder-modal-title');
    const listEl = document.getElementById('folder-tasks-list');
    
    titleEl.textContent = title;
    listEl.innerHTML = '';
    
    let tasksDB = JSON.parse(localStorage.getItem('faves_tasks')) || {};
    let foundTasks = [];

    for (const [date, tasks] of Object.entries(tasksDB)) {
        tasks.forEach(t => {
            if(t.category === categoryId) {
                foundTasks.push({...t, date});
            }
        });
    }

    if(foundTasks.length === 0) {
        listEl.innerHTML = '<p style="text-align: center; margin-top: 1rem;">No tasks in this folder yet.</p>';
    } else {
        foundTasks.forEach(t => {
            const timeStr = t.type === 'reminder' ? `${t.timeStart} - ${t.timeEnd}` : t.timeStart;
            listEl.innerHTML += `
                <div class="inbox-task-item">
                    <span class="inbox-task-time">${t.date} | ${timeStr}</span>
                    <span>${t.desc}</span>
                </div>
            `;
        });
    }
    
    modal.classList.remove('hidden');
}

// --- Auth Functions ---
function toggleAuth() {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    if (loginForm && registerForm) {
        loginForm.classList.toggle('hidden');
        registerForm.classList.toggle('hidden');
    }
}

function authenticateUser() {
    localStorage.setItem('faves_auth', 'true');
    window.location.href = 'cabinet.html';
}

function logoutUser() {
    localStorage.removeItem('faves_auth');
    window.location.href = 'index.html';
}