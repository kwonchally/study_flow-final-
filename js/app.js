/**
 * App.js - Main Application Logic
 */

const App = {
    currentView: 'dashboard',

    init() {
        this.setupNavigation();
        this.render('dashboard');
    },

    setupNavigation() {
        const navItems = document.querySelectorAll('.nav-item');

        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                // Render view
                const viewName = e.currentTarget.getAttribute('data-view');
                this.render(viewName);
            });
        });
    },

    render(viewName) {
        // Update active class for navigation items
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(nav => {
            if (viewName === nav.getAttribute('data-view')) {
                nav.classList.add('active');
            } else {
                nav.classList.remove('active');
            }
        });

        this.currentView = viewName;
        const container = document.getElementById('view-container');
        const title = document.getElementById('view-title');

        // Update Top Bar Info
        this.updateTopBar();

        // Fade out effect
        container.style.opacity = 0;

        setTimeout(() => {
            // Update Title
            title.textContent = this.getViewTitle(viewName);

            // Render Content based on view
            let content = '';
            switch (viewName) {
                case 'dashboard':
                    content = this.renderDashboard();
                    break;
                case 'study-schedule':
                    content = typeof Planner !== 'undefined' ? Planner.renderSchedule() : '<h2>학습 일정 페이지 준비 중</h2>';
                    break;
                case 'assessment':
                    content = typeof Assessment !== 'undefined' ? Assessment.render() : '<h2>과정형 평가 페이지 준비 중</h2>';
                    break;
                case 'exam-scheduler':
                    content = typeof Exam !== 'undefined' ? Exam.render() : '<h2>지필고사 스케줄러 페이지 준비 중</h2>';
                    break;
                case 'self-study':
                    content = typeof Timer !== 'undefined' ? Timer.render() : '<h2>자기주도학습 페이지 준비 중</h2>';
                    break;
                case 'timetable':
                    content = typeof SchoolLife !== 'undefined' ? SchoolLife.renderTimetable() : '<h2>시간표 페이지 준비 중</h2>';
                    break;
                case 'meals':
                    content = typeof SchoolLife !== 'undefined' ? SchoolLife.renderMeals() : '<h2>급식 정보 페이지 준비 중</h2>';
                    break;
                case 'ai-assistant':
                    content = typeof AIAssistant !== 'undefined' ? AIAssistant.render() : '<h2>AI 어시스턴트 페이지 준비 중</h2>';
                    break;
                default:
                    content = '<h2>Page Not Found</h2>';
            }

            container.innerHTML = `<div class="fade-in">${content}</div>`;
            container.style.opacity = 1;

            // Re-attach event listeners if needed (delegated to components)
            this.afterRender(viewName);
        }, 200);
    },

    updateTopBar() {
        const settings = Store.get(Store.keys.USER_SETTINGS);
        const schoolNameEl = document.getElementById('top-school-name');
        const classInfoEl = document.getElementById('top-class-info');

        if (!schoolNameEl || !classInfoEl) return;

        if (settings && settings.school) {
            schoolNameEl.textContent = settings.school.SCHUL_NM;
            classInfoEl.textContent = `${settings.grade}학년 ${settings.classNm}반`;
        } else {
            schoolNameEl.textContent = '학교 미설정';
            classInfoEl.textContent = '정보를 입력하세요';
        }
    },

    getViewTitle(viewName) {
        const titles = {
            'dashboard': '대시보드',
            'calendar': '전체 일정',
            'study-schedule': '학습 일정',
            'assessment': '과정형 평가',
            'exam-scheduler': '지필고사 스케줄러',
            'self-study': '자기주도학습',
            'timetable': '시간표',
            'meals': '급식 정보',
            'ai-assistant': 'AI 어시스턴트'
        };
        return titles[viewName] || 'SchoolFlow';
    },

    renderDashboard() {
        // Simple Dashboard view aggregating data
        const settings = Store.get(Store.keys.USER_SETTINGS);
        const school = settings?.school;
        const today = new Date().toISOString().split('T')[0];
        const todos = Store.get(Store.keys.TODOS, []);
        const pendingCount = todos.filter(t => !t.completed && t.date === today).length;

        return `
            <div class="dashboard-grid">
                <div class="card stat-card">
                    <span class="stat-value">${pendingCount}</span>
                    <span class="stat-label">오늘의 할 일</span>
                </div>
                <div class="card stat-card">
                    <span class="stat-value">D-14</span>
                    <span class="stat-label">중간고사</span>
                </div>
                <div class="card stat-card">
                    <span class="stat-value">3.5h</span>
                    <span class="stat-label">이번 주 학습 시간</span>
                </div>
            </div>

            <div style="margin-top: 24px;">
                <div class="card">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                        <h3>📅 이번 달 학사 일정</h3>
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <span style="font-size: 0.9rem; font-weight: 600; color: var(--primary-color);">${new Date().getFullYear()}년 ${new Date().getMonth() + 1}월</span>
                        </div>
                    </div>
                    <div id="dashboard-schedule-container" style="min-height: 400px;">
                        ${school ? '<p style="color: var(--text-muted); text-align: center; padding: 40px;">일정을 불러오는 중...</p>' : '<p style="color: var(--text-muted); text-align: center; padding: 40px;">학교 정보를 설정하면 일정을 볼 수 있습니다.</p>'}
                    </div>
                </div>
            </div>

            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px; margin-top: 24px;">
                <div class="card">
                    <h3>📢 오늘의 주요 알림</h3>
                    <p style="color: var(--text-muted); margin-top: 15px; font-size: 0.95rem;">- 이번 주 과정형 평가 제출 마감일이 다가옵니다.</p>
                    <p style="color: var(--text-muted); margin-top: 10px; font-size: 0.95rem;">- AI 분석 결과: 수학 복습이 권장됩니다.</p>
                </div>
                <div class="card">
                    <h3>🌟 AI 추천 학습</h3>
                    <div style="margin-top: 15px; display: flex; gap: 10px; flex-wrap: wrap;">
                        <button class="btn btn-primary" style="font-size: 0.9rem;">수학: 삼각함수 복습</button>
                        <button class="btn" style="background: white; border: 1px solid #ddd;">영어: 빈출 단어 퀴즈</button>
                    </div>
                </div>
            </div>
        `;
    },

    async loadDashboardEvents() {
        const container = document.getElementById('dashboard-schedule-container');
        if (!container) return;

        const school = Store.get(Store.keys.USER_SETTINGS)?.school;
        if (!school) return;

        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);

        const fromDate = `${year}${String(month + 1).padStart(2, '0')}01`;
        const toDate = `${year}${String(month + 1).padStart(2, '0')}${lastDay.getDate()}`;

        const events = await API.getSchoolSchedule(school.ATPT_OFCDC_SC_CODE, school.SD_SCHUL_CODE, fromDate, toDate);
        const eventMap = {};
        if (events) {
            events.forEach(e => {
                if (!eventMap[e.AA_YMD]) eventMap[e.AA_YMD] = [];
                eventMap[e.AA_YMD].push(e.EVENT_NM);
            });
        }

        // Calendar Logic
        let html = `
            <div class="calendar-grid">
                <div class="calendar-header">일</div>
                <div class="calendar-header">월</div>
                <div class="calendar-header">화</div>
                <div class="calendar-header">수</div>
                <div class="calendar-header">목</div>
                <div class="calendar-header">금</div>
                <div class="calendar-header">토</div>
        `;

        // Empty cells before first day
        for (let i = 0; i < firstDay.getDay(); i++) {
            html += '<div class="calendar-day" style="background: #fbfbfb;"></div>';
        }

        // Day cells
        for (let day = 1; day <= lastDay.getDate(); day++) {
            const dateStr = `${year}${String(month + 1).padStart(2, '0')}${String(day).padStart(2, '0')}`;
            const dayEvents = eventMap[dateStr] || [];
            const isToday = day === now.getDate() && month === now.getMonth() && year === now.getFullYear();
            const dayOfWeek = new Date(year, month, day).getDay();
            const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

            html += `
                <div class="calendar-day ${isToday ? 'today' : ''}">
                    <div class="day-number" style="color: ${dayOfWeek === 0 ? 'var(--accent-pink)' : dayOfWeek === 6 ? 'var(--primary-light)' : 'inherit'}">${day}</div>
                    ${dayEvents.map(evt => `
                        <div class="calendar-event ${evt.includes('공휴일') || evt.includes('방학') ? 'holiday' : ''}" title="${evt}">${evt}</div>
                    `).join('')}
                </div>
            `;
        }

        html += '</div>';
        container.innerHTML = html;
    },

    afterRender(viewName) {
        if (viewName === 'calendar' && window.Planner) Planner.init();
        if (viewName === 'study-schedule' && window.Planner) Planner.initSchedule();
        if (viewName === 'assessment' && window.Assessment) Assessment.init();
        if (viewName === 'self-study' && window.Timer) Timer.init();
        if (viewName === 'ai-assistant' && window.AIAssistant) AIAssistant.init();
        if ((viewName === 'timetable' || viewName === 'meals') && window.SchoolLife) SchoolLife.init();
        if (viewName === 'dashboard') this.loadDashboardEvents();
        // Add more init calls as components are created
    }
};

// Start App when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});

// PWA Service Worker Registration
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(reg => console.log('Service Worker registered', reg))
            .catch(err => console.error('Service Worker registration failed', err));
    });
}
