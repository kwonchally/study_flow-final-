/**
 * components/planner.js
 */
const Planner = {
    render() {
        const todos = Store.get(Store.keys.TODOS, []);

        return `
            <div class="card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <h3>📅 오늘의 학습 계획</h3>
                    <button class="btn btn-primary" onclick="Planner.addTodoPrompt()">+ 할 일 추가</button>
                </div>

                <div class="todo-list" id="todo-list">
                    ${todos.map(todo => `
                        <div class="todo-item ${todo.completed ? 'completed' : ''}" style="display: flex; align-items: center; padding: 12px; border-bottom: 1px solid #eee; gap: 10px;">
                            <input type="checkbox" ${todo.completed ? 'checked' : ''} onchange="Planner.toggleTodo(${todo.id})">
                            <span style="flex: 1; text-decoration: ${todo.completed ? 'line-through' : 'none'}; color: ${todo.completed ? '#aaa' : 'inherit'}">${todo.text}</span>
                            <button onclick="Planner.deleteTodo(${todo.id})" style="border: none; background: none; color: #ff7675; cursor: pointer;">삭제</button>
                        </div>
                    `).join('')}
                    ${todos.length === 0 ? '<p style="text-align: center; color: #999; padding: 20px;">할 일이 없습니다. 첫 계획을 세워보세요!</p>' : ''}
                </div>
            </div>
        `;
    },

    init() {
        // Additional event listeners can go here
    },

    toggleTodo(id) {
        const todos = Store.get(Store.keys.TODOS, []);
        const todo = todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            Store.set(Store.keys.TODOS, todos);
            App.render('planner');
        }
    },

    deleteTodo(id) {
        if (!confirm('정말 삭제하시겠습니까?')) return;
        let todos = Store.get(Store.keys.TODOS, []);
        todos = todos.filter(t => t.id !== id);
        Store.set(Store.keys.TODOS, todos);
        App.render('planner');
    },

    addTodoPrompt() {
        const text = prompt('할 일을 입력하세요:');
        if (text) {
            const todos = Store.get(Store.keys.TODOS, []);
            todos.push({ id: Date.now(), text, completed: false });
            Store.set(Store.keys.TODOS, todos);
            App.render('planner');
        }
    },

    renderSchedule() {
        const schedule = Store.get('study_schedule', []);

        // Calculate dates for 3 days
        const dates = [];
        const now = new Date();
        for (let i = 0; i < 3; i++) {
            const d = new Date(now);
            d.setDate(now.getDate() + i);
            dates.push(d.toISOString().split('T')[0]);
        }

        const dateLabels = ['오늘', '내일', '모레'];

        return `
            <div style="display: grid; grid-template-columns: 1fr 340px; gap: 24px;">
                <!-- Timeline Section -->
                <div class="card" style="padding: 2.5rem; max-height: 85vh; overflow-y: auto;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; position: sticky; top: -2.5rem; background: white; z-index: 10; padding: 10px 0; border-bottom: 1px solid #f1f2f6;">
                        <div>
                            <h3 style="font-size: 1.6rem; font-weight: 800; letter-spacing: -0.5px;">📅 3일 집중 타임라인</h3>
                            <p style="color: var(--text-muted); font-size: 0.9rem; margin-top: 4px;">나의 단기 학습 페이스를 확인하세요.</p>
                        </div>
                        <button class="btn btn-primary" onclick="Planner.showAddModal()" style="box-shadow: 0 8px 20px rgba(108, 92, 231, 0.3);">+ 스케줄 추가</button>
                    </div>

                    <div class="multi-day-timeline" style="display: flex; flex-direction: column; gap: 40px;">
                        ${dates.map((date, dayIdx) => {
            const daySchedule = schedule.filter(s => s.date === date).sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));
            const isToday = dayIdx === 0;

            return `
                                <div class="day-section">
                                    <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 20px;">
                                        <div style="padding: 6px 15px; background: ${isToday ? 'var(--primary-color)' : '#f1f2f6'}; color: ${isToday ? 'white' : '#636e72'}; border-radius: 20px; font-weight: 800; font-size: 0.9rem;">
                                            ${dateLabels[dayIdx]} (${date})
                                        </div>
                                        <div style="flex: 1; height: 1px; background: #f1f2f6;"></div>
                                    </div>

                                    <div class="timeline-container" style="position: relative; padding-left: 80px; display: flex; flex-direction: column; gap: 20px;">
                                        <div style="position: absolute; left: 35px; top: 0; bottom: 0; width: 3px; background: #f8f9fa; border-radius: 4px;"></div>
                                        
                                        ${daySchedule.map(item => {
                const isNow = isToday && this.isTimeInRange(item.startTime, item.endTime);
                return `
                                            <div class="timeline-item" style="position: relative; transition: all 0.3s ease;">
                                                <div style="position: absolute; left: -110px; top: 0; width: 90px; text-align: right;">
                                                    <div style="font-size: 0.9rem; font-weight: 800; color: ${isNow ? 'var(--primary-color)' : '#2d3436'};">${item.startTime || '00:00'}</div>
                                                    <div style="font-size: 0.75rem; color: #b2bec3;">~ ${item.endTime || '00:00'}</div>
                                                </div>
                                                
                                                <div style="position: absolute; left: -50px; top: 5px; width: 12px; height: 12px; background: white; border: 3px solid ${isNow ? 'var(--primary-color)' : '#dfe6e9'}; border-radius: 50%; z-index: 2;"></div>

                                                <div class="card timeline-card" 
                                                     style="padding: 15px 20px; cursor: pointer; border: 1px solid ${isNow ? 'rgba(108, 92, 231, 0.2)' : '#f1f2f6'}; 
                                                            background: ${isNow ? 'linear-gradient(to right, rgba(108, 92, 231, 0.03), white)' : 'white'};"
                                                     onclick="Planner.editItem(${item.id})">
                                                    <div style="display: flex; justify-content: space-between; align-items: start;">
                                                        <div style="flex: 1;">
                                                            <span style="font-size: 0.7rem; padding: 3px 8px; background: ${isNow ? 'var(--primary-color)' : '#f1f2f6'}; color: ${isNow ? 'white' : '#636e72'}; border-radius: 5px; font-weight: 700; margin-bottom: 8px; display: inline-block;">${item.subject}</span>
                                                            <div style="position: relative; display: inline-block;">
                                                                <h4 style="font-size: 1.05rem; font-weight: 800; margin: 0; position: relative; z-index: 1;">${item.title}</h4>
                                                                ${isNow ? `<div class="fluorescent-highlight" style="position: absolute; left: -2%; bottom: 1px; width: 104%; height: 10px; background: #ffff00; opacity: 0.6; z-index: 0; animation: highlight-draw 1.2s ease-out forwards; border-radius: 3px; box-shadow: 0 0 8px rgba(255, 255, 0, 0.3);"></div>` : ''}
                                                            </div>
                                                        </div>
                                                        <button onclick="event.stopPropagation(); Planner.deleteScheduleItem(${item.id})" style="border: none; background: none; color: #ff7675; cursor: pointer; padding: 5px; opacity: 0.5;">
                                                            <span class="material-symbols-rounded" style="font-size: 1.2rem;">delete</span>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        `;
            }).join('')}

                                        ${daySchedule.length === 0 ? `
                                            <div style="padding: 10px; color: #ccc; font-size: 0.9rem; font-style: italic; text-align: center;">기록된 일정이 없습니다.</div>
                                        ` : ''}
                                    </div>
                                </div>
                            `;
        }).join('')}
                    </div>
                </div>

                <!-- Side Dashboard Section -->
                <div style="display: flex; flex-direction: column; gap: 24px;">
                    <div class="card" style="padding: 1.8rem; background: linear-gradient(135deg, #6c5ce7, #a29bfe); color: white; border: none;">
                        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 15px;">
                            <span class="material-symbols-rounded">speed</span>
                            <h4 style="margin: 0; font-weight: 700;">학습 페이스</h4>
                        </div>
                        <p style="font-size: 0.95rem; line-height: 1.6; opacity: 0.95;">
                            "3일간의 흐름을 보니 <b>${schedule.filter(s => dates.includes(s.date)).length}개</b>의 미션이 기다리고 있네요! 하나씩 클리어해 볼까요?"
                        </p>
                    </div>

                    <div class="card" style="flex: 1; padding: 1.8rem; display: flex; flex-direction: column;">
                        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 20px;">
                            <span class="material-symbols-rounded">emoji_events</span>
                            <h3 style="margin: 0; font-size: 1.2rem; font-weight: 800;">📝 이번 달의 약속</h3>
                        </div>
                        <textarea id="study-notes" placeholder="내가 나에게 하는 학습 다짐을 적어보세요." style="width: 100%; flex: 1; padding: 18px; border: 1px solid #f1f2f6; border-radius: 15px; font-family: inherit; font-size: 1rem; resize: none; line-height: 1.6; background: #fafbff;">${Store.get('study_notes', '')}</textarea>
                        <button class="btn btn-primary" style="width: 100%; margin-top: 20px; padding: 14px; font-weight: 700;" onclick="Planner.saveNotes()">다짐 저장하기</button>
                    </div>
                </div>
            </div>

            <!-- Enhanced Schedule Modal -->
            <div id="schedule-modal" class="modal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.4); backdrop-filter: blur(5px); z-index: 1000; align-items: center; justify-content: center;">
                <div class="card" style="width: 100%; max-width: 440px; border-radius: 24px; padding: 2rem;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 28px;">
                        <h3 id="schedule-modal-title" style="margin: 0; font-weight: 800;">스케줄 추가</h3>
                        <div style="cursor: pointer; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; background: #f1f2f6; border-radius: 50%;" onclick="Planner.closeModal()">
                            <span class="material-symbols-rounded" style="font-size: 1.2rem;">close</span>
                        </div>
                    </div>
                    <form id="schedule-form" onsubmit="Planner.handleSave(event)">
                        <input type="hidden" id="sch-edit-id">
                        <div style="margin-bottom: 18px;">
                            <label style="display: block; font-size: 0.9rem; font-weight: 700; color: #636e72; margin-bottom: 8px;">날짜 선택</label>
                            <input type="date" id="sch-date" required style="width: 100%; padding: 12px 15px; border: 2px solid #f1f2f6; border-radius: 12px; font-family: inherit;">
                        </div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-bottom: 18px;">
                            <div>
                                <label style="display: block; font-size: 0.9rem; font-weight: 700; color: #636e72; margin-bottom: 8px;">시작 시간</label>
                                <input type="time" id="sch-start-time" required style="width: 100%; padding: 12px 15px; border: 2px solid #f1f2f6; border-radius: 12px; font-family: inherit;">
                            </div>
                            <div>
                                <label style="display: block; font-size: 0.9rem; font-weight: 700; color: #636e72; margin-bottom: 8px;">종료 시간</label>
                                <input type="time" id="sch-end-time" required style="width: 100%; padding: 12px 15px; border: 2px solid #f1f2f6; border-radius: 12px; font-family: inherit;">
                            </div>
                        </div>
                        <div style="margin-bottom: 18px;">
                            <label style="display: block; font-size: 0.9rem; font-weight: 700; color: #636e72; margin-bottom: 8px;">공부 과목</label>
                            <input type="text" id="sch-subject" required placeholder="예: 수학, 영어, 탐구" style="width: 100%; padding: 12px 15px; border: 2px solid #f1f2f6; border-radius: 12px; font-family: inherit;">
                        </div>
                        <div style="margin-bottom: 30px;">
                            <label style="display: block; font-size: 0.9rem; font-weight: 700; color: #636e72; margin-bottom: 8px;">학습 주제</label>
                            <input type="text" id="sch-title" required placeholder="예: 기출문제 1회분 풀고 오답노트" style="width: 100%; padding: 12px 15px; border: 2px solid #f1f2f6; border-radius: 12px; font-family: inherit;">
                        </div>
                        <button type="submit" class="btn btn-primary" style="width: 100%; padding: 15px; border-radius: 15px; font-size: 1rem; font-weight: 800;">스케줄 저장하기</button>
                    </form>
                </div>
            </div>

            <style>
                @keyframes highlight-draw {
                    from { width: 0; }
                    to { width: 104%; }
                }
                .timeline-card:hover {
                    box-shadow: 0 10px 30px rgba(0,0,0,0.08) !important;
                    transform: translateY(-5px) !important;
                }
                .fluorescent-highlight {
                    pointer-events: none;
                }
            </style>
        `;
    },

    isTimeInRange(start, end) {
        if (!start || !end) return false;
        const now = new Date();
        const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        return currentTime >= start && currentTime <= end;
    },

    showAddModal() {
        const modal = document.getElementById('schedule-modal');
        if (!modal) return;
        document.getElementById('schedule-modal-title').textContent = '스케줄 추가';
        document.getElementById('schedule-form').reset();
        document.getElementById('sch-edit-id').value = '';
        document.getElementById('sch-date').value = new Date().toISOString().split('T')[0];
        document.getElementById('sch-start-time').value = '09:00';
        document.getElementById('sch-end-time').value = '10:00';
        modal.style.display = 'flex';
    },

    editItem(id) {
        const schedule = Store.get('study_schedule', []);
        const item = schedule.find(s => s.id === id);
        if (!item) return;

        const modal = document.getElementById('schedule-modal');
        if (!modal) return;
        document.getElementById('schedule-modal-title').textContent = '스케줄 수정';
        document.getElementById('sch-edit-id').value = item.id;
        document.getElementById('sch-title').value = item.title;
        document.getElementById('sch-subject').value = item.subject || '';
        document.getElementById('sch-date').value = item.date;
        document.getElementById('sch-start-time').value = item.startTime || '09:00';
        document.getElementById('sch-end-time').value = item.endTime || '10:00';
        modal.style.display = 'flex';
    },

    handleSave(event) {
        event.preventDefault();
        const id = document.getElementById('sch-edit-id').value;
        const title = document.getElementById('sch-title').value;
        const subject = document.getElementById('sch-subject').value;
        const date = document.getElementById('sch-date').value;
        const startTime = document.getElementById('sch-start-time').value;
        const endTime = document.getElementById('sch-end-time').value;

        let schedule = Store.get('study_schedule', []);
        const newItem = { id: id ? parseInt(id) : Date.now(), title, subject, date, startTime, endTime };

        if (id) {
            const index = schedule.findIndex(s => s.id == id);
            if (index !== -1) {
                schedule[index] = newItem;
            }
        } else {
            schedule.push(newItem);
        }

        Store.set('study_schedule', schedule);
        this.closeModal();
        App.render('study-schedule');
    },

    closeModal() {
        const modal = document.getElementById('schedule-modal');
        if (modal) modal.style.display = 'none';
    },

    deleteScheduleItem(id) {
        if (!confirm('정말 삭제하시겠습니까?')) return;
        let schedule = Store.get('study_schedule', []);
        schedule = schedule.filter(s => s.id !== id);
        Store.set('study_schedule', schedule);
        App.render('study-schedule');
    },

    saveNotes() {
        const notes = document.getElementById('study-notes').value;
        Store.set('study_notes', notes);
        alert('오늘의 다짐이 저장되었습니다!');
    },

    initSchedule() {
        console.log('Study Table initialized');
    }
};
