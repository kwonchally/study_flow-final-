/**
 * Store.js - Simple State Management using LocalStorage
 */
const Store = {
    // Keys
    keys: {
        TODOS: 'studyflow_todos',
        PROJECTS: 'studyflow_projects',
        ASSESSMENTS: 'studyflow_assessments',
        USER_SETTINGS: 'studyflow_settings'
    },

    get(key, defaultValue = null) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : defaultValue;
        } catch (error) {
            console.error('Error loading data:', error);
            return defaultValue;
        }
    },

    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error('Error saving data:', error);
            return false;
        }
    },

    remove(key) {
        localStorage.removeItem(key);
    },

    // Mock Data init (for first time use)
    initMockData() {
        if (!this.get(this.keys.TODOS)) {
            const initialTodos = [
                { id: 1, text: '수학 문제집 10p 풀기', completed: false, date: new Date().toISOString().split('T')[0] },
                { id: 2, text: '영어 단어 50개 암기', completed: true, date: new Date().toISOString().split('T')[0] }
            ];
            this.set(this.keys.TODOS, initialTodos);
        }
    }
};

// Initialize mock data on load
Store.initMockData();
