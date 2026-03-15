const BASE_URL = '/api/v1'; // Adjust prefix if needed

/**
 * Generic fetch wrapper for API calls with authorization header.
 */
async function fetchAPI(endpoint, options = {}) {
    const session = JSON.parse(sessionStorage.getItem('bot_session_token') || '{}');
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    if (session.token) {
        headers['Authorization'] = `Bearer ${session.token}`;
    }

    try {
        const response = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });
        if (!response.ok) {
            throw new Error(`API Error: ${response.status} ${response.statusText}`);
        }
        return await response.json();
    } catch (error) {
        console.error(`Fetch failed for ${endpoint}:`, error);
        throw error;
    }
}

export const API = {
    // ----- Authentication APIs -----
    verifyStudent: (data) => fetchAPI('/auth/verify-student', { method: 'POST', body: JSON.stringify(data) }),
    sendOtp: (data) => fetchAPI('/auth/send-otp', { method: 'POST', body: JSON.stringify(data) }),
    verifyOtp: (data) => fetchAPI('/auth/verify-otp', { method: 'POST', body: JSON.stringify(data) }),

    // ----- Student APIs -----
    getProfile: () => fetchAPI('/student/profile'),

    // ----- Attendance APIs -----
    getAttendanceOverall: () => fetchAPI('/attendance/overall'),
    getAttendanceSubjects: () => fetchAPI('/attendance/subjects'),
    getAttendanceSemester: () => fetchAPI('/attendance/semester'),
    getAttendanceAlerts: () => fetchAPI('/attendance/alerts'),

    // ----- Academic APIs -----
    getCgpaCurrent: () => fetchAPI('/academic/cgpa/current'),
    getCgpaSemester: () => fetchAPI('/academic/cgpa/semester'),
    getCgpaYear: () => fetchAPI('/academic/cgpa/year'),
    getMarks: () => fetchAPI('/academic/marks'),

    // ----- Academic Status -----
    getBacklogs: () => fetchAPI('/academic/backlogs'),
    getRepeatedSubjects: () => fetchAPI('/academic/repeated-subjects'),
    getIncompleteSubjects: () => fetchAPI('/academic/incomplete-subjects'),
    getCourseStatus: () => fetchAPI('/academic/course-status'),

    // ----- Finance APIs -----
    getFees: () => fetchAPI('/finance/fees'),
    getPaymentHistory: () => fetchAPI('/finance/payment-history'),
    getScholarship: () => fetchAPI('/finance/scholarship'),

    // ----- Notifications -----
    getNotifications: () => fetchAPI('/notifications'),

    // ----- Contacts -----
    getFacultyContacts: () => fetchAPI('/contacts/faculty'),
    getAdvisorContacts: () => fetchAPI('/contacts/advisor'),
    getOfficeContacts: () => fetchAPI('/contacts/office'),

    // ----- Analytics -----
    getStrongSubjects: () => fetchAPI('/analytics/strong-subjects'),
    getWeakSubjects: () => fetchAPI('/analytics/weak-subjects'),
    getImprovementTips: () => fetchAPI('/analytics/improvement-tips'),

    // ----- Chatbot Webhook -----
    queryChatbot: (queryStr) => fetchAPI('/chatbot/query', { method: 'POST', body: JSON.stringify({ query: queryStr }) })
};
