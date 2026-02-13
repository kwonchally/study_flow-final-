/**
 * components/assessment.js - Extended version with CRUD and Rubrics
 */
const Assessment = {
    render() {
        const assessments = Store.get(Store.keys.ASSESSMENTS, []);

        return `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                <p style="color: var(--text-muted);">나의 과정형 평가 일정과 루브릭을 관리하세요.</p>
                <button class="btn btn-primary" onclick="Assessment.showAddModal()">+ 평가 추가</button>
            </div>

            <div class="assessment-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px;">
                ${assessments.map(item => this.renderItem(item)).join('')}
                ${assessments.length === 0 ? `
                    <div class="card" style="grid-column: 1/-1; text-align: center; padding: 3rem;">
                        <span class="material-symbols-rounded" style="font-size: 3rem; color: #ddd;">assignment</span>
                        <p style="margin-top: 1rem; color: #999;">등록된 과정형 평가가 없습니다.</p>
                    </div>
                ` : ''}
            </div>

            <!-- Modal for Adding/Editing -->
            <div id="assessment-modal" class="modal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000; align-items: center; justify-content: center;">
                <div class="card" style="width: 100%; max-width: 500px; max-height: 90vh; overflow-y: auto;">
                    <h3 id="modal-title" style="margin-bottom: 20px;">평가 등록</h3>
                    <form id="assessment-form" onsubmit="Assessment.handleSave(event)">
                        <input type="hidden" id="edit-id">
                        <div style="margin-bottom: 15px;">
                            <label style="display: block; font-size: 0.9rem; margin-bottom: 5px;">과목명</label>
                            <input type="text" id="subject-input" required placeholder="예: 국어" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 8px;">
                        </div>
                        <div style="margin-bottom: 15px;">
                            <label style="display: block; font-size: 0.9rem; margin-bottom: 5px;">평가 주제</label>
                            <input type="text" id="title-input" required placeholder="예: 독서 감상문 제출" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 8px;">
                        </div>
                        <div style="margin-bottom: 15px;">
                            <label style="display: block; font-size: 0.9rem; margin-bottom: 5px;">마감일</label>
                            <input type="date" id="due-date-input" required style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 8px;">
                        </div>
                        <div style="margin-bottom: 20px;">
                            <label style="display: block; font-size: 0.9rem; margin-bottom: 5px;">평가 기준 (Rubric) / 메모</label>
                            <textarea id="rubric-input" rows="4" placeholder="평가 기준이나 준비물을 기록하세요." style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 8px; font-family: inherit;"></textarea>
                        </div>
                        <div style="margin-bottom: 20px;">
                            <label style="display: block; font-size: 0.9rem; margin-bottom: 5px;">평가 기준표 / 사진 업로드</label>
                            <div style="display: flex; gap: 10px; align-items: center;">
                                <input type="file" id="image-file-input" accept="image/*" capture="environment" style="display: none;" onchange="Assessment.handleFileSelect(event)">
                                <button type="button" class="btn" onclick="document.getElementById('image-file-input').click()" style="background: #f1f2f6; display: flex; align-items: center; gap: 5px;">
                                    <span class="material-symbols-rounded" style="font-size: 1.2rem;">photo_camera</span> 사진 선택/촬영
                                </button>
                                <div id="image-preview-container" style="display: none; align-items: center; gap: 10px;">
                                    <img id="image-preview" src="" style="width: 50px; height: 50px; object-fit: cover; border-radius: 4px; border: 1px solid #ddd;">
                                    <button type="button" onclick="Assessment.clearImage()" style="border: none; background: none; color: #ff7675; cursor: pointer; font-size: 0.8rem;">삭제</button>
                                </div>
                            </div>
                            <input type="hidden" id="image-base64-input">
                        </div>
                        <div style="display: flex; gap: 10px;">
                            <button type="button" class="btn" style="flex: 1; background: #eee;" onclick="Assessment.closeModal()">취소</button>
                            <button type="submit" class="btn btn-primary" style="flex: 1;">저장</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
    },

    handleFileSelect(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                // Resize image to fit in localStorage (max 800px width/height)
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;
                const max_size = 800;

                if (width > height) {
                    if (width > max_size) {
                        height *= max_size / width;
                        width = max_size;
                    }
                } else {
                    if (height > max_size) {
                        width *= max_size / height;
                        height = max_size;
                    }
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                const base64 = canvas.toDataURL('image/jpeg', 0.7); // Compress to 70% quality
                document.getElementById('image-base64-input').value = base64;
                document.getElementById('image-preview').src = base64;
                document.getElementById('image-preview-container').style.display = 'flex';
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    },

    clearImage() {
        document.getElementById('image-file-input').value = '';
        document.getElementById('image-base64-input').value = '';
        document.getElementById('image-preview').src = '';
        document.getElementById('image-preview-container').style.display = 'none';
    },

    renderItem(item) {
        const today = new Date();
        const dueDate = new Date(item.dueDate);
        const diffTime = dueDate - today;
        const dDay = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const dDayText = dDay === 0 ? 'D-Day' : dDay > 0 ? `D-${dDay}` : `D+${Math.abs(dDay)}`;

        return `
            <div class="card" style="padding: 20px; display: flex; flex-direction: column; gap: 12px;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span style="font-size: 0.8rem; padding: 4px 10px; background: rgba(108, 92, 231, 0.1); color: var(--primary-color); border-radius: 20px; font-weight: 600;">${item.subject}</span>
                    <span style="font-size: 0.85rem; font-weight: 700; color: ${dDay <= 3 ? '#e17055' : 'var(--text-muted)'}">${dDayText}</span>
                </div>
                <h4 style="font-size: 1.1rem; font-weight: 700;">${item.title}</h4>
                <div style="font-size: 0.85rem; color: var(--text-muted);">마감: ${item.dueDate}</div>
                
                ${item.rubric ? `
                    <div style="background: #f9f9f9; padding: 10px; border-radius: 8px; font-size: 0.85rem; white-space: pre-line;">${item.rubric}</div>
                ` : ''}

                ${item.imageUrl ? `
                    <div style="position: relative; cursor: pointer;" onclick="window.open('${item.imageUrl}')">
                        <img src="${item.imageUrl}" style="width: 100%; border-radius: 8px; margin-top: 5px; border: 1px solid #eee;">
                        <div style="position: absolute; bottom: 8px; right: 8px; background: rgba(0,0,0,0.5); color: white; border-radius: 12px; padding: 2px 8px; font-size: 0.7rem;">원본보기</div>
                    </div>
                ` : ''}

                <div style="margin-top: auto; display: flex; gap: 10px; padding-top: 15px; border-top: 1px solid #eee;">
                    <button class="btn" style="flex: 1; padding: 8px; font-size: 0.85rem; background: #f1f2f6;" onclick="Assessment.editItem(${item.id})">수정</button>
                    <button class="btn" style="flex: 1; padding: 8px; font-size: 0.85rem; background: #ffeaa7; color: #d63031;" onclick="Assessment.deleteItem(${item.id})">삭제</button>
                </div>
            </div>
        `;
    },

    init() {
        console.log('Assessment view initialized');
    },

    showAddModal() {
        const modal = document.getElementById('assessment-modal');
        document.getElementById('modal-title').textContent = '평가 등록';
        document.getElementById('assessment-form').reset();
        document.getElementById('edit-id').value = '';
        this.clearImage();
        modal.style.display = 'flex';
    },

    closeModal() {
        document.getElementById('assessment-modal').style.display = 'none';
    },

    editItem(id) {
        const assessments = Store.get(Store.keys.ASSESSMENTS, []);
        const item = assessments.find(a => a.id === id);
        if (!item) return;

        const modal = document.getElementById('assessment-modal');
        document.getElementById('modal-title').textContent = '평가 수정';
        document.getElementById('edit-id').value = item.id;
        document.getElementById('subject-input').value = item.subject;
        document.getElementById('title-input').value = item.title;
        document.getElementById('due-date-input').value = item.dueDate;
        document.getElementById('rubric-input').value = item.rubric || '';

        const base64 = item.imageUrl || '';
        document.getElementById('image-base64-input').value = base64;
        if (base64) {
            document.getElementById('image-preview').src = base64;
            document.getElementById('image-preview-container').style.display = 'flex';
        } else {
            this.clearImage();
        }

        modal.style.display = 'flex';
    },

    handleSave(event) {
        event.preventDefault();
        const id = document.getElementById('edit-id').value;
        const subject = document.getElementById('subject-input').value;
        const title = document.getElementById('title-input').value;
        const dueDate = document.getElementById('due-date-input').value;
        const rubric = document.getElementById('rubric-input').value;
        const imageUrl = document.getElementById('image-base64-input').value; // Stores Base64 string

        const assessments = Store.get(Store.keys.ASSESSMENTS, []);

        if (id) {
            // Edit existing
            const index = assessments.findIndex(a => a.id == id);
            if (index !== -1) {
                assessments[index] = { ...assessments[index], subject, title, dueDate, rubric, imageUrl };
            }
        } else {
            // Add new
            assessments.push({
                id: Date.now(),
                subject,
                title,
                dueDate,
                rubric,
                imageUrl
            });
        }

        try {
            Store.set(Store.keys.ASSESSMENTS, assessments);
            this.closeModal();
            App.render('assessment');
        } catch (e) {
            alert('저장 공간이 부족합니다. 너무 큰 이미지는 피해주세요!');
            console.error(e);
        }
    },

    deleteItem(id) {
        if (!confirm('정말 이 평가를 삭제하시겠습니까?')) return;
        const assessments = Store.get(Store.keys.ASSESSMENTS, []);
        const filtered = assessments.filter(a => a.id !== id);
        Store.set(Store.keys.ASSESSMENTS, filtered);
        App.render('assessment');
    }
};
