/**
 * components/exam.js
 * 지필고사 스케줄러 (Mid-term, Final Exam Scheduler)
 */
const Exam = {
    render() {
        const exams = Store.get('exam_data', []);

        return `
            <div style="display: grid; grid-template-columns: 1fr 340px; gap: 24px;">
                <!-- Main Content Area -->
                <div style="display: flex; flex-direction: column; gap: 24px;">
                    <!-- Exam Header Card -->
                    <div class="card" style="padding: 2.5rem; background: linear-gradient(135deg, #a29bfe, #6c5ce7); color: white; border: none;">
                        <div style="display: flex; justify-content: space-between; align-items: start;">
                            <div>
                                <h2 style="font-size: 2rem; font-weight: 800; margin: 0; letter-spacing: -1px;">🎯 이번 시험 올클리어!</h2>
                                <p style="margin-top: 10px; opacity: 0.9; font-size: 1.1rem;">체계적인 계획이 고득점의 비결입니다.</p>
                            </div>
                            <button class="btn" style="background: rgba(255,255,255,0.2); color: white; border: 1px solid rgba(255,255,255,0.3); padding: 12px 20px;" onclick="Exam.showAddExamModal()">
                                + 시험 등록
                            </button>
                        </div>
                    </div>

                    <!-- Exam List Grid -->
                    <div id="exam-list" style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                        ${exams.map(exam => this.renderExamCard(exam)).join('')}
                        ${exams.length === 0 ? `
                            <div class="card" style="grid-column: span 2; padding: 60px; text-align: center; border: 2px dashed #eee; background: none;">
                                <div style="font-size: 3.5rem; margin-bottom: 20px; opacity: 0.3;">📅</div>
                                <h3 style="color: #636e72; font-weight: 700;">등록된 시험이 없습니다.</h3>
                                <p style="margin-top: 10px; color: #b2bec3;">다가올 중간고사나 기말고사를 등록해 보세요!</p>
                            </div>
                        ` : ''}
                    </div>
                </div>

                <!-- Sidebar Content -->
                <div style="display: flex; flex-direction: column; gap: 24px;">
                    <!-- D-Day Summary -->
                    <div class="card" style="padding: 1.8rem;">
                        <h3 style="font-size: 1.2rem; font-weight: 800; margin-bottom: 20px; display: flex; align-items: center; gap: 8px;">
                            <span class="material-symbols-rounded" style="color: var(--accent-pink);">timer</span>
                            D-Day 요약
                        </h3>
                        <div id="dday-summary">
                            ${this.renderDDaySummary(exams)}
                        </div>
                    </div>

                    <!-- Exam Study Guide Card -->
                    <div class="card" style="padding: 1.8rem; background: #fafbff; border: 1px solid #f1f2f6;">
                        <h4 style="font-weight: 800; margin-bottom: 12px; color: #2d3436;">📖 시험 공부 팁</h4>
                        <p style="font-size: 0.9rem; line-height: 1.6; color: #636e72;">
                            1. 교과서 위주로 개념을 3번 회독하세요.<br>
                            2. 기출문제를 통해 출제 경향을 파악하세요.<br>
                            3. 오답 노트는 시험 전날 가장 큰 자산입니다.
                        </p>
                    </div>
                </div>
            </div>

            <!-- Exam Modal -->
            <div id="exam-modal" class="modal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.4); backdrop-filter: blur(5px); z-index: 1000; align-items: center; justify-content: center;">
                <div class="card" style="width: 100%; max-width: 440px; border-radius: 24px; padding: 2rem;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px;">
                        <h3 id="exam-modal-title" style="margin: 0; font-weight: 800;">시험 정보 등록</h3>
                        <div style="cursor: pointer; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; background: #f1f2f6; border-radius: 50%;" onclick="Exam.closeModal()">
                            <span class="material-symbols-rounded" style="font-size: 1.2rem;">close</span>
                        </div>
                    </div>
                    <form id="exam-form" onsubmit="Exam.handleSave(event)">
                        <input type="hidden" id="exam-edit-id">
                        <div style="margin-bottom: 18px;">
                            <label style="display: block; font-size: 0.9rem; font-weight: 700; color: #636e72; margin-bottom: 8px;">시험 명칭</label>
                            <input type="text" id="exam-name" required placeholder="예: 1학기 중간고사" style="width: 100%; padding: 12px 15px; border: 2px solid #f1f2f6; border-radius: 12px;">
                        </div>
                        <div style="margin-bottom: 18px;">
                            <label style="display: block; font-size: 0.9rem; font-weight: 700; color: #636e72; margin-bottom: 8px;">시험 시작일</label>
                            <input type="date" id="exam-date" required style="width: 100%; padding: 12px 15px; border: 2px solid #f1f2f6; border-radius: 12px;">
                        </div>
                        <div style="margin-bottom: 25px;">
                            <label style="display: block; font-size: 0.9rem; font-weight: 700; color: #636e72; margin-bottom: 8px;">목표 평균 점수</label>
                            <input type="number" id="exam-goal" placeholder="예: 95" style="width: 100%; padding: 12px 15px; border: 2px solid #f1f2f6; border-radius: 12px;">
                        </div>
                        <button type="submit" class="btn btn-primary" style="width: 100%; padding: 15px; border-radius: 15px; font-weight: 800;">시험 스케줄 저장</button>
                    </form>
                </div>
            </div>
        `;
    },

    renderExamCard(exam) {
        const dday = this.calculateDDay(exam.date);
        const ddayText = dday === 0 ? 'D-Day' : (dday > 0 ? `D-${dday}` : `완료`);
        const statusColor = dday <= 7 ? 'var(--accent-pink)' : 'var(--primary-color)';

        return `
            <div class="card" style="padding: 1.8rem; position: relative; overflow: hidden; transition: transform 0.3s ease;" onmouseover="this.style.transform='translateY(-5px)'" onmouseout="this.style.transform='translateY(0)'">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
                    <span style="padding: 5px 12px; background: ${statusColor}; color: white; border-radius: 20px; font-weight: 800; font-size: 0.85rem;">${ddayText}</span>
                    <button onclick="Exam.deleteExam(${exam.id})" style="border: none; background: none; color: #ff7675; cursor: pointer; opacity: 0.5;">
                        <span class="material-symbols-rounded">delete</span>
                    </button>
                </div>
                <h3 style="font-size: 1.3rem; font-weight: 800; margin: 0;">${exam.name}</h3>
                <p style="color: var(--text-muted); font-size: 0.9rem; margin-top: 8px;">📅 ${exam.date}</p>
                <div style="margin-top: 20px; padding-top: 15px; border-top: 1px solid #f1f2f6; display: flex; justify-content: space-between; align-items: center;">
                    <span style="font-size: 0.9rem; font-weight: 600; color: #636e72;">목표 점수</span>
                    <span style="font-size: 1.1rem; font-weight: 800; color: var(--primary-color);">${exam.goal || '?'}점</span>
                </div>
            </div>
        `;
    },

    renderDDaySummary(exams) {
        if (exams.length === 0) return '<p style="color: #b2bec3; text-align: center; padding: 20px 0;">등록된 시험이 없습니다.</p>';

        const upcoming = exams
            .filter(e => this.calculateDDay(e.date) >= 0)
            .sort((a, b) => this.calculateDDay(a.date) - this.calculateDDay(b.date));

        return upcoming.map(e => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid #f1f2f6;">
                <span style="font-size: 0.95rem; font-weight: 600;">${e.name}</span>
                <span style="font-weight: 800; color: ${this.calculateDDay(e.date) <= 7 ? 'var(--accent-pink)' : 'var(--primary-color)'};">
                    ${this.calculateDDay(e.date) === 0 ? 'D-Day' : `D-${this.calculateDDay(e.date)}`}
                </span>
            </div>
        `).join('') || '<p style="color: #636e72; text-align: center;">예정된 시험이 없습니다.</p>';
    },

    calculateDDay(targetDate) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const target = new Date(targetDate);
        target.setHours(0, 0, 0, 0);

        const diffTime = target - today;
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    },

    showAddExamModal() {
        const modal = document.getElementById('exam-modal');
        document.getElementById('exam-form').reset();
        document.getElementById('exam-edit-id').value = '';
        modal.style.display = 'flex';
    },

    closeModal() {
        document.getElementById('exam-modal').style.display = 'none';
    },

    handleSave(event) {
        event.preventDefault();
        const id = document.getElementById('exam-edit-id').value;
        const name = document.getElementById('exam-name').value;
        const date = document.getElementById('exam-date').value;
        const goal = document.getElementById('exam-goal').value;

        let exams = Store.get('exam_data', []);
        const newExam = { id: id ? parseInt(id) : Date.now(), name, date, goal };

        if (id) {
            const index = exams.findIndex(e => e.id == id);
            if (index !== -1) exams[index] = newExam;
        } else {
            exams.push(newExam);
        }

        Store.set('exam_data', exams);
        this.closeModal();
        App.render('exam-scheduler');
    },

    deleteExam(id) {
        if (!confirm('시험 정보를 정말 삭제하시겠습니까?')) return;
        let exams = Store.get('exam_data', []);
        exams = exams.filter(e => e.id !== id);
        Store.set('exam_data', exams);
        App.render('exam-scheduler');
    },

    init() {
        console.log('Exam Scheduler initialized');
    }
};
