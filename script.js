document.addEventListener('DOMContentLoaded', () => {
    
    // --- Логика скролла для Хедера ---
    const header = document.getElementById('main-header');
    window.addEventListener('scroll', () => {
        // Если проскроллили больше 50px - делаем белым
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // --- Инициализация Инбокса (Секция 5) ---
    const vacuumContainer = document.getElementById('vacuum-container');
    const tasks = ['write code', 'meeting at 2 PM', 'git push', 'check logs', 'aws payment', 'workout', 'buy coffee', 'update figma'];
    const taskElements = [];

    tasks.forEach((task, index) => {
        const el = document.createElement('div');
        el.className = 'task-item';
        el.textContent = task;
        
        const angle = (index / tasks.length) * Math.PI * 2;
        const radius = 220 + Math.random() * 100; 
        
        const startX = Math.cos(angle) * radius;
        const startY = Math.sin(angle) * radius;
        
        // Значительно ускорила анимацию (теперь цикл от 2 до 4 секунд)
        const randomDuration = 2 + Math.random() * 2; 
        const randomDelay = Math.random() * 1.5; 

        el.style.setProperty('--start-x', `${startX}px`);
        el.style.setProperty('--start-y', `${startY}px`);
        el.style.setProperty('--anim-duration', `${randomDuration}s`); 
        el.style.setProperty('--anim-delay', `${randomDelay}s`); 
        
        vacuumContainer.appendChild(el);
        taskElements.push(el);
    });

    const observerOptions = {
        root: null,
        rootMargin: '100px', 
        threshold: 0.1 
    };

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.target.id === 's5') {
                if (entry.isIntersecting) {
                    taskElements.forEach(el => el.classList.add('animate-vacuum'));
                } else {
                    taskElements.forEach(el => el.classList.remove('animate-vacuum'));
                }
            }
        });
    }, observerOptions);

    sectionObserver.observe(document.getElementById('s5'));
});