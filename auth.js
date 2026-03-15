import { getUsersDB, saveUsersDB, getStudentsDB } from './data.js';
import { API } from './api.js';

const USE_API = true; // Set to true when backend is ready

export async function registerUser(username, password, linkedRegNo, name) {
  const usersDB = getUsersDB();
  
  if (usersDB[username]) {
    return { success: false, message: "Username already exists." };
  }

  if (!linkedRegNo) return { success: false, message: "Student Registration Number is required." };
  const studentsDB = getStudentsDB();
  const studentRecord = studentsDB.find(s => s.regNo === linkedRegNo);
  if (!studentRecord) {
     return { success: false, message: "Invalid Registration Number. Academic record not found." };
  }

  usersDB[username] = {
    password: password,
    linkedRegNo: linkedRegNo,
    name: name
  };

  saveUsersDB(usersDB);
  return { success: true, message: "Registration successful! You can now login." };
}

export async function resetPassword(username, newPassword, linkedRegNo) {
  const usersDB = getUsersDB();
  const user = usersDB[username];
  
  if (!user) {
    return { success: false, message: "Username not found." };
  }
  
  // Verify that the provided Registration Number matches the one linked to this account
  if (user.linkedRegNo !== linkedRegNo) {
    return { success: false, message: "Verification failed. The Registration Number does not match the linked account." };
  }
  
  // Update password
  user.password = newPassword;
  usersDB[username] = user;
  saveUsersDB(usersDB);
  
  return { success: true, message: "Password reset successfully! You can now login." };
}

export async function authenticateUser(username, password) {
  // If backend is active, let's try calling verifyStudent or equivalent
  if (USE_API) {
      try {
          // Assume backend expects username -> regNo and password -> phone for this demo endpoint
          const apiRes = await API.verifyStudent({ regNo: username, phone: password });
          
          if (apiRes.token) {
              const sessionData = {
                  username: username,
                  name: "API User", // Normally fetched from API
                  linkedRegNo: username,
                  token: apiRes.token
              };
              sessionStorage.setItem('bot_session_token', JSON.stringify(sessionData));
              return { success: true, session: sessionData };
          }
      } catch (e) {
          console.warn("Backend API auth failed, falling back to local.", e);
      }
  }

  // Local fallback
  const usersDB = getUsersDB();
  const user = usersDB[username];

  if (!user || user.password !== password) {
    return { success: false, message: "Invalid username or password." };
  }

  const sessionData = {
    username: username,
    name: user.name,
    linkedRegNo: user.linkedRegNo,
    token: btoa(username + Date.now())
  };

  sessionStorage.setItem('bot_session_token', JSON.stringify(sessionData));
  return { success: true, session: sessionData };
}

export function isUserLoggedIn() {
  return sessionStorage.getItem('bot_session_token') !== null;
}

export function getCurrentSession() {
  const data = sessionStorage.getItem('bot_session_token');
  return data ? JSON.parse(data) : null;
}

export function getLinkedStudentData() {
  const session = getCurrentSession();
  if (!session || !session.linkedRegNo) return null;
  
  const studentsDB = getStudentsDB();
  return studentsDB.find(s => s.regNo === session.linkedRegNo) || null;
}

export function logout() {
  sessionStorage.removeItem('bot_session_token');
}
