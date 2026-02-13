/**
 * components/timer.js - Self-directed Study Timer
 */
const Timer = {
    timerId: null,
    seconds: 0,
    isActive: false,
    startTime: null,

    render() {
        const stats = this.getStats();

        return `
            <div style="display: grid; grid-template-columns: 1.5fr 1fr; gap: 24px;">
                <!-- Main Timer Card -->
                <div class="card" style="text-align: center; padding: 3rem 2rem; display: flex; flex-direction: column; align-items: center; justify-content: center;">
                    <h3 style="margin-bottom: 2rem; color: var(--text-muted);">Focus Timer</h3>
                    
                    <div class="timer-display" style="font-size: 5rem; font-weight: 800; font-variant-numeric: tabular-nums; color: var(--primary-color); text-shadow: 0 10px 20px rgba(108, 92, 231, 0.2); margin-bottom: 2rem;">
                        <span id="timer-min">00</span>:<span id="timer-sec">00</span>
                    </div>

                    <div style="display: flex; flex-direction: column; gap: 15px; width: 100%; max-width: 300px;">
                        <button id="timer-toggle-btn" class="btn ${this.isActive ? 'btn-pause' : 'btn-primary'}" onclick="Timer.toggle()" style="padding: 15px; font-size: 1.1rem; width: 100%;">
                            ${this.isActive ? '일시 정지' : '학습 시작'}
                        </button>
                        
                        <div style="display: flex; gap: 10px; width: 100%;">
                            <button id="timer-record-btn" class="btn" onclick="Timer.stopAndSave()" style="flex: 1; background: var(--accent-mint); color: white; padding: 12px; display: ${this.seconds > 0 ? 'block' : 'none'};">
                                기록 및 종료
                            </button>
                            <button class="btn" onclick="Timer.reset()" style="flex: 1; background: #f1f2f6; color: var(--text-muted); padding: 12px;">
                                초기화
                            </button>
                        </div>
                    </div>
                </div>

                <!-- History & Stats Card -->
                <div style="display: flex; flex-direction: column; gap: 24px;">
                    <div class="card" style="background: linear-gradient(135deg, var(--primary-color), var(--primary-light)); color: white;">
                        <h4 style="margin-bottom: 15px; opacity: 0.9;">오늘의 학습 합계</h4>
                        <div style="font-size: 2rem; font-weight: 700;">${this.formatDuration(stats.todayTotal)}</div>
                        <div id="recording-toast" style="margin-top: 10px; font-size: 0.85rem; background: rgba(255,255,255,0.2); padding: 5px 10px; border-radius: 5px; display: none;">세션이 기록되었습니다!</div>
                    </div>

                    <div class="card" style="flex: 1;">
                        <h4 style="margin-bottom: 15px;">최근 기록</h4>
                        <div id="timer-history" style="display: flex; flex-direction: column; gap: 12px;">
                            ${stats.recentHistory.length === 0 ? `
                                <p style="text-align: center; color: #999; padding: 20px;">기록이 없습니다.</p>
                            ` : stats.recentHistory.map(log => `
                                <div class="fade-in" style="display: flex; flex-direction: column; gap: 5px; padding: 12px; background: rgba(0,0,0,0.03); border-radius: 12px;">
                                    <div style="display: flex; justify-content: space-between; align-items: center;">
                                        <span style="font-size: 0.8rem; color: var(--text-muted);">${log.time}</span>
                                        <span style="font-size: 0.9rem; font-weight: 700; color: var(--primary-color);">${this.formatDuration(log.duration)}</span>
                                    </div>
                                    <div style="font-size: 0.9rem; font-weight: 600;">${log.activity || '일반 학습'}</div>
                                </div>
                            `).reverse().slice(0, 5).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    init() {
        this.updateDisplay();
        if (this.isActive && !this.timerId) {
            this.startInterval();
        }
    },

    toggle() {
        if (this.isActive) {
            this.pause();
        } else {
            this.start();
        }
    },

    start() {
        this.isActive = true;
        this.startInterval();
        this.updateUI();
    },

    pause() {
        this.isActive = false;
        clearInterval(this.timerId);
        this.timerId = null;
        this.updateUI();
    },

    stopAndSave() {
        if (this.seconds < 5) {
            alert('최소 5초 이상 학습해야 기록됩니다.');
            return;
        }

        if (confirm('현재까지의 학습 시간을 기록하고 종료하시겠습니까?')) {
            this.saveSession();
        }
    },

    reset() {
        if (confirm('타이머를 초기화하시겠습니까? 기록은 저장되지 않습니다.')) {
            this.isActive = false;
            clearInterval(this.timerId);
            this.timerId = null;
            this.seconds = 0;
            App.render('self-study');
        }
    },

    startInterval() {
        if (this.timerId) clearInterval(this.timerId);
        this.timerId = setInterval(() => {
            this.seconds++;
            this.updateDisplay();
            if (this.seconds === 1) this.updateUI(); // Show record button on first second
        }, 1000);
    },

    updateDisplay() {
        const minEl = document.getElementById('timer-min');
        const secEl = document.getElementById('timer-sec');
        if (!minEl || !secEl) return;

        const mins = Math.floor(this.seconds / 60);
        const secs = this.seconds % 60;
        minEl.textContent = String(mins).padStart(2, '0');
        secEl.textContent = String(secs).padStart(2, '0');
    },

    updateUI() {
        const toggleBtn = document.getElementById('timer-toggle-btn');
        const recordBtn = document.getElementById('timer-record-btn');

        if (toggleBtn) {
            toggleBtn.textContent = this.isActive ? '일시 정지' : '학습 재개';
            toggleBtn.className = `btn ${this.isActive ? 'btn-pause' : 'btn-primary'}`;
            // Add style for btn-pause if not exists
            if (this.isActive) toggleBtn.style.background = '#ff7675';
            else toggleBtn.style.background = '';
        }

        if (recordBtn) {
            recordBtn.style.display = this.seconds > 0 ? 'block' : 'none';
        }
    },

    saveSession() {
        const activity = prompt('어떤 공부를 하셨나요? (예: 수학 정석 3단원)', '');
        if (activity === null) return; // Cancelled

        const logs = Store.get('timer_logs', []);
        const now = new Date();
        logs.push({
            id: Date.now(),
            date: now.toISOString().split('T')[0],
            time: now.toTimeString().split(' ')[0].slice(0, 5),
            duration: this.seconds,
            activity: activity || '일반 학습'
        });
        Store.set('timer_logs', logs);

        this.isActive = false;
        clearInterval(this.timerId);
        this.timerId = null;
        this.seconds = 0;

        // Show a temporary success message instead of alert
        App.render('self-study');
        const toast = document.getElementById('recording-toast');
        if (toast) {
            toast.style.display = 'block';
            setTimeout(() => { if (toast) toast.style.display = 'none'; }, 3000);
        }
    },

    getStats() {
        const logs = Store.get('timer_logs', []);
        const today = new Date().toISOString().split('T')[0];
        const todayLogs = logs.filter(l => l.date === today);
        const todayTotal = todayLogs.reduce((acc, curr) => acc + curr.duration, 0);

        return {
            todayTotal,
            recentHistory: logs
        };
    },

    formatDuration(sec) {
        const h = Math.floor(sec / 3600);
        const m = Math.floor((sec % 3600) / 60);
        const s = sec % 60;

        if (h > 0) return `${h}시간 ${m}분`;
        if (m > 0) return `${m}분 ${s}초`;
        return `${s}초`;
    }
};
