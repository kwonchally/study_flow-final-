/**
 * components/school-life.js
 */
const SchoolLife = {
    renderMeals() {
        const school = Store.get(Store.keys.USER_SETTINGS)?.school;

        if (!school) {
            return this.renderSearchPrompt('급식 정보');
        }

        return `
            <div class="card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <h3>🍱 오늘의 급식 - ${school.SCHUL_NM}</h3>
                    <input type="date" id="meal-date-picker" value="${new Date().toISOString().split('T')[0]}" onchange="SchoolLife.loadMeals(this.value)">
                </div>
                <div id="meals-container" class="fade-in">
                    <p style="color: var(--text-muted);">급식 정보를 불러오는 중...</p>
                </div>
            </div>
        `;
    },

    renderTimetable() {
        const settings = Store.get(Store.keys.USER_SETTINGS);
        const school = settings?.school;

        if (!school) {
            return this.renderSearchPrompt('시간표');
        }

        return `
            <div class="card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <h3>📅 시간표 - ${school.SCHUL_NM} (${settings.grade}학년 ${settings.classNm}반)</h3>
                    <button class="btn btn-primary" onclick="SchoolLife.renderSettings()">설정 변경</button>
                </div>
                <div id="timetable-container" class="fade-in" style="overflow-x: auto;">
                    <p style="color: var(--text-muted);">시간표 정보를 불러오는 중...</p>
                </div>
            </div>
        `;
    },

    renderSearchPrompt(feature) {
        return `
            <div class="card" style="text-align: center; padding: 3rem;">
                <span class="material-symbols-rounded" style="font-size: 4rem; color: var(--primary-light); margin-bottom: 1rem;">school</span>
                <h3>학교 정보를 설정해주세요</h3>
                <p style="color: var(--text-muted); margin-bottom: 2rem;">${feature}을 확인하려면 학교 등록이 필요합니다.</p>
                <button class="btn btn-primary" onclick="SchoolLife.renderSettings()">학교 검색하기</button>
            </div>
        `;
    },

    renderSettings() {
        const container = document.getElementById('view-container');
        container.innerHTML = `
            <div class="card fade-in" style="max-width: 600px; margin: 0 auto;">
                <h3 style="margin-bottom: 2rem;">🏫 학교 및 학급 설정</h3>
                
                <div id="settings-step-1">
                    <div style="font-weight: 600; margin-bottom: 1rem; display: flex; align-items: center; gap: 8px;">
                        <span style="background: var(--primary-color); color: white; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.8rem;">1</span>
                        학교 검색
                    </div>
                    <div style="display: flex; gap: 10px; margin-bottom: 1rem;">
                        <input type="text" id="school-search-input" placeholder="학교명을 입력하세요 (예: 서울고)" style="flex: 1; padding: 12px; border: 1px solid #ddd; border-radius: 12px; font-family: inherit;">
                        <button class="btn btn-primary" onclick="SchoolLife.searchSchools()">검색</button>
                    </div>
                    <div id="school-results" style="max-height: 250px; overflow-y: auto; border: 1px solid #eee; border-radius: 12px; display: none;"></div>
                </div>

                <div id="settings-step-2" style="margin-top: 2rem; opacity: 0.4; pointer-events: none;">
                    <div style="font-weight: 600; margin-bottom: 1rem; display: flex; align-items: center; gap: 8px;">
                        <span style="background: var(--primary-color); color: white; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.8rem;">2</span>
                        학년/반 정보 입력
                    </div>
                    <div style="display: flex; gap: 15px; margin-bottom: 2rem;">
                        <div style="flex: 1;">
                            <label style="display: block; font-size: 0.85rem; color: var(--text-muted); margin-bottom: 6px;">학년</label>
                            <input type="number" id="grade-input" value="1" min="1" max="6" style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 12px;">
                        </div>
                        <div style="flex: 1;">
                            <label style="display: block; font-size: 0.85rem; color: var(--text-muted); margin-bottom: 6px;">반</label>
                            <input type="number" id="class-input" value="1" min="1" max="30" style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 12px;">
                        </div>
                    </div>
                    
                    <button class="btn btn-primary" style="width: 100%; padding: 15px;" onclick="SchoolLife.saveSettings()">설정 완료 및 저장</button>
                    <p id="selected-school-info" style="text-align: center; margin-top: 15px; font-size: 0.9rem; color: var(--primary-color); font-weight: 500;"></p>
                </div>
            </div>
        `;
    },

    async searchSchools() {
        const input = document.getElementById('school-search-input');
        const resultsDiv = document.getElementById('school-results');
        const query = input.value.trim();

        if (!query) return;

        resultsDiv.style.display = 'block';
        resultsDiv.innerHTML = '<p style="padding: 20px; text-align: center; color: #999;">검색 중...</p>';
        const schools = await API.searchSchool(query);

        if (schools.length === 0) {
            resultsDiv.innerHTML = '<p style="padding: 20px; text-align: center; color: #999;">검색 결과가 없습니다.</p>';
            return;
        }

        resultsDiv.innerHTML = schools.map(s => `
            <div class="school-item" onclick="SchoolLife.selectSchoolStep('${s.SD_SCHUL_CODE}', '${s.SCHUL_NM.replace(/'/g, "\\'")}', '${s.ATPT_OFCDC_SC_CODE}', '${s.SCHUL_KND_SC_NM}')" 
                 style="padding: 15px; border-bottom: 1px solid #f5f5f5; cursor: pointer; transition: background 0.2s;">
                <div style="font-weight: 600;">${s.SCHUL_NM}</div>
                <div style="font-size: 0.8rem; color: #777; margin-top: 4px;">${s.ORG_RDNMA}</div>
            </div>
        `).join('');
    },

    selectSchoolStep(code, name, officeCode, type) {
        // Store temporary selection
        this.tempSchool = { SD_SCHUL_CODE: code, SCHUL_NM: name, ATPT_OFCDC_SC_CODE: officeCode, SCHUL_KND_SC_NM: type };

        // Update UI to Step 2
        const step2 = document.getElementById('settings-step-2');
        const schoolInfo = document.getElementById('selected-school-info');
        const resultsDiv = document.getElementById('school-results');

        resultsDiv.style.display = 'none';
        step2.style.opacity = '1';
        step2.style.pointerEvents = 'auto';
        schoolInfo.textContent = `선택된 학교: ${name}`;

        // Highlight search input
        document.getElementById('school-search-input').value = name;
    },

    saveSettings() {
        if (!this.tempSchool) {
            alert('학교를 먼저 검색하고 선택해주세요.');
            return;
        }

        const grade = document.getElementById('grade-input').value;
        const classNm = document.getElementById('class-input').value;

        if (!grade || !classNm) {
            alert('학년과 반 정보를 입력해주세요.');
            return;
        }

        const settings = {
            school: this.tempSchool,
            grade,
            classNm
        };

        Store.set(Store.keys.USER_SETTINGS, settings);
        alert(`${this.tempSchool.SCHUL_NM} 정보가 학년/반과 함께 저장되었습니다.`);
        App.render('dashboard');
    },

    async loadMeals(dateStr) {
        const container = document.getElementById('meals-container');
        if (!container) return;

        const school = Store.get(Store.keys.USER_SETTINGS)?.school;
        if (!school) return;

        const date = dateStr.replace(/-/g, '');
        const meals = await API.getMeals(school.ATPT_OFCDC_SC_CODE, school.SD_SCHUL_CODE, date);

        if (meals.length === 0) {
            container.innerHTML = '<p style="padding: 20px; text-align: center; color: #999;">급식 정보가 없습니다.</p>';
            return;
        }

        container.innerHTML = meals.map(m => `
            <div style="margin-bottom: 20px;">
                <div style="font-weight: 700; color: var(--primary-color); margin-bottom: 10px;">${m.MMEAL_SC_NM}</div>
                <div style="background: rgba(108, 92, 231, 0.05); padding: 15px; border-radius: 12px; line-height: 1.6;">
                    ${m.DDISH_NM.replace(/<br\/>/g, ', ')}
                </div>
                <div style="font-size: 0.85rem; color: #666; margin-top: 5px;">칼로리: ${m.CAL_INFO}</div>
            </div>
        `).join('');
    },

    async loadTimetable() {
        const container = document.getElementById('timetable-container');
        if (!container) return;

        const settings = Store.get(Store.keys.USER_SETTINGS);
        if (!settings?.school) return;

        const today = new Date().toISOString().split('T')[0].replace(/-/g, '');
        const timetable = await API.getTimetable(
            settings.school.SCHUL_KND_SC_NM,
            settings.school.ATPT_OFCDC_SC_CODE,
            settings.school.SD_SCHUL_CODE,
            settings.grade,
            settings.classNm,
            today
        );

        if (timetable.length === 0) {
            container.innerHTML = '<p style="padding: 20px; text-align: center; color: #999;">오늘 시간표 정보가 없습니다. (주말 또는 정보 없음)</p>';
            return;
        }

        container.innerHTML = `
            <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
                <thead>
                    <tr style="background: var(--primary-color); color: white;">
                        <th style="padding: 12px; border-radius: 8px 0 0 0;">교시</th>
                        <th style="padding: 12px; border-radius: 0 8px 0 0;">과정명/과목</th>
                    </tr>
                </thead>
                <tbody>
                    ${timetable.sort((a, b) => a.PERIO - b.PERIO).map(t => `
                        <tr>
                            <td style="padding: 15px; text-align: center; border-bottom: 1px solid #eee; font-weight: 600;">${t.PERIO}</td>
                            <td style="padding: 15px; border-bottom: 1px solid #eee;">${t.ITRT_CNTNT}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    },

    init() {
        const view = App.currentView;
        if (view === 'meals') {
            const today = new Date().toISOString().split('T')[0];
            this.loadMeals(today);
        } else if (view === 'timetable') {
            this.loadTimetable();
        }
    }
};
