import { registerUser, authenticateUser, resetPassword, isUserLoggedIn, getCurrentSession, logout, getLinkedStudentData } from './auth.js';
import { ChatbotCore } from './chatbot.js';
// We are relying on local mock V2 for this comprehensive demo, API logic can be re-enabled later if backend supports these dense formats.
// import { API } from './api.js';

let chatbotCore;
let authMode = 'login'; // login, register, reset
let currentStudentData = null;

// DOM - Auth
const authScreen = document.getElementById('auth-screen');
const authTitle = document.getElementById('auth-title');
const btnToggleMode = document.getElementById('btn-toggle-mode');
const toggleText = document.getElementById('toggle-text');
const usernameInput = document.getElementById('username-input');
const passwordInput = document.getElementById('password-input');
const nameInput = document.getElementById('name-input');
const regnoInput = document.getElementById('regno-input');
const registerFields = document.getElementById('register-fields');
const resetFields = document.getElementById('reset-fields');
const resetRegnoInput = document.getElementById('reset-regno-input');
const newPasswordInput = document.getElementById('new-password-input');
const btnSubmit = document.getElementById('btn-submit');
const btnForgotPassword = document.getElementById('btn-forgot-password');
const authError = document.getElementById('auth-error');

// DOM - Dashboard General
const dashboardScreen = document.getElementById('dashboard-screen');
const dashParentName = document.getElementById('dash-parent-name');
const dashStudentNameSidebar = document.getElementById('dash-student-name-sidebar');
const studentQuickInfo = document.getElementById('student-quick-info');
const tabTitle = document.getElementById('tab-title');
const btnLogout = document.getElementById('btn-logout');

// DOM - Tabs
const navBtns = document.querySelectorAll('.nav-btn');
const tabPanes = document.querySelectorAll('.tab-pane');

// DOM - Overview Tab
const dashRegno = document.getElementById('dash-regno');
const dashCourse = document.getElementById('dash-course');
const dashDob = document.getElementById('dash-dob');
const dashContact = document.getElementById('dash-contact');
const dashEmail = document.getElementById('dash-email');
const overCgpa = document.getElementById('over-cgpa');
const overAtt = document.getElementById('over-att');
const overBacklogs = document.getElementById('over-backlogs');

// DOM - Academics Tab
const semSelect = document.getElementById('sem-select');
const currentSgpa = document.getElementById('current-sgpa');
const academicsTbody = document.getElementById('academics-tbody');

// DOM - Finance Tab
const finGrandPending = document.getElementById('fin-grand-pending');
const financeTimeline = document.getElementById('finance-timeline');

// DOM - Activities Tab
const activityClubs = document.getElementById('activity-clubs');
const activityAchievements = document.getElementById('activity-achievements');
const activityEvents = document.getElementById('activity-events');

// DOM - Chatbot
const chatbotFab = document.getElementById('chatbot-fab');
const chatWindow = document.getElementById('chat-window');
const btnCloseChat = document.getElementById('btn-close-chat');
const chatMessages = document.getElementById('chat-messages');
const chatInput = document.getElementById('chat-input');
const btnSend = document.getElementById('btn-send');
const typingIndicator = document.getElementById('typing-indicator');

// --- Tab Switching Logic ---
navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Remove active from all
        navBtns.forEach(b => b.classList.remove('active'));
        tabPanes.forEach(p => p.classList.remove('active'));
        
        // Add active to clicked
        btn.classList.add('active');
        const targetTab = btn.getAttribute('data-tab');
        document.getElementById(`tab-${targetTab}`).classList.add('active');
        
        // Update Title
        tabTitle.textContent = btn.textContent.trim() + ' Dashboard';
    });
});

// --- Data Population Logic ---
function populateDashboard() {
    const session = getCurrentSession();
    dashParentName.textContent = session.name;
    
    currentStudentData = getLinkedStudentData();
    if (!currentStudentData) {
        dashStudentNameSidebar.textContent = "No data linked";
        return;
    }

    const st = currentStudentData;
    dashStudentNameSidebar.textContent = st.name;
    studentQuickInfo.innerHTML = `<span><strong>${st.name}</strong> (${st.regNo})</span><span>${st.course} | Year ${st.academics.currentYear} Sem ${st.academics.currentSemester}</span>`;

    // 1. Overview Tab
    dashRegno.textContent = st.regNo;
    dashCourse.textContent = st.course;
    dashDob.textContent = st.personalInfo.dob;
    dashContact.textContent = st.personalInfo.contact;
    dashEmail.textContent = st.personalInfo.email;
    
    overCgpa.textContent = st.academics.cgpa.toFixed(2);
    overAtt.textContent = `${st.academics.overallAttendance}%`;
    overBacklogs.textContent = st.academics.activeBacklogs;
    if(st.academics.activeBacklogs > 0) overBacklogs.classList.add('error-text');

    // 2. Academics Tab setup
    semSelect.innerHTML = '';
    st.academics.history.forEach((semData, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = `Semester ${semData.semester}`;
        semSelect.appendChild(option);
    });
    
    // Default load last semester
    if (st.academics.history.length > 0) {
        semSelect.value = st.academics.history.length - 1;
        renderAcademicsTable(st.academics.history.length - 1);
    }

    // 3. Finance Tab setup
    const fin = st.financial;
    finGrandPending.textContent = `Pending: ₹${fin.totalPending.toLocaleString('en-IN')}`;
    if(fin.totalPending === 0) {
        finGrandPending.style.background = 'rgba(16, 185, 129, 0.15)';
        finGrandPending.style.color = '#34d399';
        finGrandPending.style.borderColor = 'rgba(16, 185, 129, 0.3)';
    }

    financeTimeline.innerHTML = '';
    fin.yearlyHistory.forEach((yearData, index) => {
        const side = index % 2 === 0 ? 'left' : 'right';
        const html = `
            <div class="timeline-item ${side}">
                <div class="timeline-content">
                    <h4>Year ${yearData.year}</h4>
                    <div class="fin-stat status-${yearData.status}">Status: <strong>${yearData.status}</strong></div>
                    <div class="fin-stat">Total: <span>₹${yearData.total.toLocaleString('en-IN')}</span></div>
                    <div class="fin-stat">Paid: <span style="color:#34d399">₹${yearData.paid.toLocaleString('en-IN')}</span></div>
                    <div class="fin-stat">Pending: <span style="color:#f87171">₹${yearData.pending.toLocaleString('en-IN')}</span></div>
                </div>
            </div>`;
        financeTimeline.innerHTML += html;
    });

    // 4. Activities Tab setup
    const act = st.activities;
    activityClubs.innerHTML = act.clubs.length ? act.clubs.map(c => `<li>${c}</li>`).join('') : '<li>No active clubs</li>';
    activityAchievements.innerHTML = act.achievements.length ? act.achievements.map(a => `<li>🏆 ${a}</li>`).join('') : '<li>No major achievements yet</li>';
    activityEvents.textContent = act.eventsParticipated;
}

function renderAcademicsTable(historyIndex) {
    const semData = currentStudentData.academics.history[historyIndex];
    currentSgpa.textContent = semData.sgpa.toFixed(2);
    
    academicsTbody.innerHTML = '';
    semData.courses.forEach(course => {
        let attClass = course.attendance >= 75 ? 'att-good' : 'att-warning';
        academicsTbody.innerHTML += `
            <tr>
                <td><strong>${course.courseName}</strong></td>
                <td>${course.credits}</td>
                <td>${course.marks}/100</td>
                <td><span class="grade-pill grade-${course.grade}">${course.grade}</span></td>
                <td class="${attClass}">${course.attendance}%</td>
            </tr>
        `;
    });
}

semSelect.addEventListener('change', (e) => {
    renderAcademicsTable(e.target.value);
});


// --- Authentication Flow ---
btnToggleMode.addEventListener('click', () => {
    authError.textContent = '';
    if (authMode === 'login' || authMode === 'reset') {
        authMode = 'register';
        authTitle.textContent = 'Create Account';
        btnSubmit.textContent = 'Register Securely';
        toggleText.textContent = 'Already have an account? ';
        btnToggleMode.textContent = 'Login here';
        registerFields.style.display = 'block';
        resetFields.style.display = 'none';
        passwordInput.parentElement.style.display = 'block';
        btnForgotPassword.style.display = 'inline-block';
    } else {
        setLoginMode();
    }
});

btnForgotPassword.addEventListener('click', () => {
    authError.textContent = '';
    authMode = 'reset';
    authTitle.textContent = 'Reset Password';
    btnSubmit.textContent = 'Update Password';
    toggleText.textContent = 'Remembered your password? ';
    btnToggleMode.textContent = 'Login here';
    
    registerFields.style.display = 'none';
    passwordInput.parentElement.style.display = 'none'; // Hide old password input
    resetFields.style.display = 'block'; // Show regno and new password input
    btnForgotPassword.style.display = 'none';
});

function setLoginMode() {
    authMode = 'login';
    authTitle.textContent = 'Welcome Back';
    btnSubmit.textContent = 'Secure Login';
    toggleText.textContent = "Don't have an account? ";
    btnToggleMode.textContent = 'Register now';
    registerFields.style.display = 'none';
    resetFields.style.display = 'none';
    passwordInput.parentElement.style.display = 'block';
    btnForgotPassword.style.display = 'inline-block';
}

function checkAuthState() {
    if (isUserLoggedIn()) {
        const session = getCurrentSession();
        chatbotCore = new ChatbotCore(session);
        populateDashboard();
        
        authScreen.style.display = 'none';
        dashboardScreen.style.display = 'flex';
        
        if (chatMessages.children.length === 0) {
           addMessage("Hello! I am your Academic Assistant. I can help navigate this massive dashboard or answer specific questions. What do you need?", 'bot');
        }
    } else {
        authScreen.style.display = 'flex';
        dashboardScreen.style.display = 'none';
        chatbotCore = null;
    }
}

btnSubmit.addEventListener('click', async () => {
    const un = usernameInput.value.trim();
    authError.textContent = '';

    if (!un) {
        authError.textContent = 'Username is required.';
        return;
    }

    if (authMode === 'register') {
        const pw = passwordInput.value.trim();
        const nm = nameInput.value.trim();
        const rno = regnoInput.value.trim();
        
        if (!pw) { authError.textContent = 'Password is required.'; return; }
        if (!nm) { authError.textContent = 'Name is required to register.'; return; }

        const res = await registerUser(un, pw, rno, nm);
        if (res.success) {
            authError.className = 'error-message success-message';
            authError.textContent = res.message;
            setTimeout(() => setLoginMode(), 1200);
        } else {
            authError.className = 'error-message';
            authError.textContent = res.message;
        }
    } else if (authMode === 'reset') {
        const rno = resetRegnoInput.value.trim();
        const newPw = newPasswordInput.value.trim();
        
        if (!rno || !newPw) { authError.textContent = 'Linked Registration No and New Password are required.'; return; }
        
        const res = await resetPassword(un, newPw, rno);
        if (res.success) {
            authError.className = 'error-message success-message';
            authError.textContent = res.message;
            setTimeout(() => setLoginMode(), 1500);
        } else {
            authError.className = 'error-message';
            authError.textContent = res.message;
        }
    } else {
        const pw = passwordInput.value.trim();
        if (!pw) { authError.textContent = 'Password is required.'; return; }
        
        const res = await authenticateUser(un, pw);
        if (res.success) {
            usernameInput.value = '';
            passwordInput.value = '';
            checkAuthState();
        } else {
            authError.className = 'error-message';
            authError.textContent = res.message;
        }
    }
});

btnLogout.addEventListener('click', () => {
    logout();
    chatMessages.innerHTML = ''; 
    checkAuthState();
});

// --- Chatbot Logic ---
chatbotFab.addEventListener('click', () => chatWindow.classList.toggle('open'));
btnCloseChat.addEventListener('click', () => chatWindow.classList.remove('open'));

const qReplies = document.querySelectorAll('.btn-quick-reply');
qReplies.forEach(btn => {
    btn.addEventListener('click', () => {
        chatInput.value = btn.getAttribute('data-text');
        handleSend();
    });
});

function formatMarkdown(text) {
    let html = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    html = html.replace(/\n/g, '<br>');
    return html;
}

function addMessage(text, sender) {
    const msgDiv = document.createElement('div');
    msgDiv.classList.add('message', sender);
    if (sender === 'bot') msgDiv.innerHTML = formatMarkdown(text);
    else msgDiv.textContent = text;
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function handleSend() {
    const text = chatInput.value.trim();
    if (!text) return;
    
    addMessage(text, 'user');
    chatInput.value = '';
    
    typingIndicator.style.display = 'flex';
    chatMessages.appendChild(typingIndicator); 
    chatMessages.scrollTop = chatMessages.scrollHeight;

    setTimeout(async () => {
        typingIndicator.style.display = 'none';
        if (chatbotCore) {
            // Using synchronous method for demo since we bypassed API temporarily for complex nested schema
            const response = chatbotCore.processMessage(text);
            addMessage(response, 'bot');
        }
    }, 600);
}

document.getElementById('btn-send').addEventListener('click', handleSend);
chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSend();
});

document.addEventListener('DOMContentLoaded', checkAuthState);
