/**
 * api.js - NEIS Open API Wrapper
 */
const API = {
    BASE_URL: 'https://open.neis.go.kr/hub',
    // In a real app, this should be an environment variable or fetched from a secure backend.
    // For demo purposes, we use the public sample key if possible, but often NEIS requires a specific key.
    // Use an empty string to use the sample data if the API allows, or handle errors gracefully.
    KEY: '',

    async fetch(endpoint, params) {
        const queryParams = new URLSearchParams({
            Type: 'json',
            pIndex: 1,
            pSize: 10,
            ...params
        });
        if (this.KEY) queryParams.append('KEY', this.KEY);

        try {
            const response = await fetch(`${this.BASE_URL}/${endpoint}?${queryParams.toString()}`);
            const data = await response.json();

            if (data.RESULT && data.RESULT.CODE !== 'INFO-000') {
                console.warn('API Warning:', data.RESULT.MESSAGE);
                return null;
            }
            return data;
        } catch (error) {
            console.error('API Fetch Error:', error);
            return null;
        }
    },

    // 1. 학교 검색
    async searchSchool(schoolName) {
        const data = await this.fetch('schoolInfo', { SCHUL_NM: schoolName });
        if (data && data.schoolInfo) {
            return data.schoolInfo[1].row;
        }
        return [];
    },

    // 2. 급식 정보 조회
    async getMeals(officeCode, schoolCode, date) {
        const data = await this.fetch('mealServiceDietInfo', {
            ATPT_OFCDC_SC_CODE: officeCode,
            SD_SCHUL_CODE: schoolCode,
            MLSV_YMD: date // YYYYMMDD
        });
        if (data && data.mealServiceDietInfo) {
            return data.mealServiceDietInfo[1].row;
        }
        return [];
    },

    // 3. 시간표 조회 (고등학교 예시: hisTimetable)
    // 초등: elsTimetable, 중등: misTimetable, 고등: hisTimetable
    async getTimetable(schoolType, officeCode, schoolCode, grade, classNm, date) {
        let endpoint = 'hisTimetable';
        if (schoolType === '초등학교') endpoint = 'elsTimetable';
        else if (schoolType === '중학교') endpoint = 'misTimetable';

        const data = await this.fetch(endpoint, {
            ATPT_OFCDC_SC_CODE: officeCode,
            SD_SCHUL_CODE: schoolCode,
            GRADE: grade,
            CLASS_NM: classNm,
            ALL_TI_YMD: date
        });

        if (data && data[endpoint]) {
            return data[endpoint][1].row;
        }
        return [];
    },

    // 4. 학사 일정 조회
    async getSchoolSchedule(officeCode, schoolCode, fromDate, toDate) {
        const data = await this.fetch('SchoolSchedule', {
            ATPT_OFCDC_SC_CODE: officeCode,
            SD_SCHUL_CODE: schoolCode,
            AA_FROM_YMD: fromDate,
            AA_TO_YMD: toDate
        });

        if (data && data.SchoolSchedule) {
            return data.SchoolSchedule[1].row;
        }
        return [];
    }
};
