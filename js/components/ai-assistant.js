/**
 * components/ai-assistant.js
 */
const AIAssistant = {
    render() {
        return `
            <div class="card" style="min-height: 400px; display: flex; flex-direction: column;">
                <h3>🤖 AI 학습 비서</h3>
                <div id="chat-window" style="flex: 1; background: rgba(255,255,255,0.5); margin: 15px 0; border-radius: 12px; padding: 15px; overflow-y: auto; max-height: 400px;">
                    <div class="chat-message bot" style="background: white; padding: 10px 15px; border-radius: 15px 15px 15px 0; margin-bottom: 10px; box-shadow: 0 2px 5px rgba(0,0,0,0.05); max-width: 80%;">
                        안녕하세요! 오늘 학습 계획을 점검해드릴까요?
                    </div>
                </div>
                
                <div style="display: flex; gap: 10px;">
                    <input type="text" id="ai-input" placeholder="AI에게 물어보세요..." style="flex: 1; padding: 12px; border: 1px solid #ddd; border-radius: 12px; font-family: inherit;">
                    <button class="btn btn-primary" onclick="AIAssistant.sendMsg()">전송</button>
                </div>
            </div>
        `;
    },

    init() {
        // Bind enter key
        const input = document.getElementById('ai-input');
        if (input) {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.sendMsg();
            });
        }
    },

    sendMsg() {
        const input = document.getElementById('ai-input');
        const chatWindow = document.getElementById('chat-window');
        const text = input.value.trim();

        if (text) {
            // User Message
            const userMsg = document.createElement('div');
            userMsg.style.cssText = 'background: var(--primary-color); color: white; padding: 10px 15px; border-radius: 15px 15px 0 15px; margin-bottom: 10px; box-shadow: 0 2px 5px rgba(0,0,0,0.1); max-width: 80%; margin-left: auto;';
            userMsg.textContent = text;
            chatWindow.appendChild(userMsg);

            input.value = '';
            chatWindow.scrollTop = chatWindow.scrollHeight;

            // Mock AI Response
            setTimeout(() => {
                const botMsg = document.createElement('div');
                botMsg.style.cssText = 'background: white; padding: 10px 15px; border-radius: 15px 15px 15px 0; margin-bottom: 10px; box-shadow: 0 2px 5px rgba(0,0,0,0.05); max-width: 80%;';
                botMsg.textContent = '좋은 질문이네요! 분석 중입니다... (데모 버전)';
                chatWindow.appendChild(botMsg);
                chatWindow.scrollTop = chatWindow.scrollHeight;
            }, 1000);
        }
    }
};
