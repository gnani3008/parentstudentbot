import { comprehensiveDB as mockRecords } from './mock_db_v2.js';

// Default student database (academic records)
export const initialStudentsDB = mockRecords;

// Initialize LocalStorage Data
export function initializeDB() {
  // Force reset for this demonstration so the 100 new records load
  localStorage.removeItem('bot_studentsDB');
  
  if (!localStorage.getItem('bot_usersDB')) {
    // Users DB format: { [username]: { password, role, linkedRegNo, name } }
    // Pre-seed an admin faculty just in case
    const defaultUsers = {
      'admin': { password: 'password123', role: 'faculty', name: 'Admin Faculty' }
    };
    localStorage.setItem('bot_usersDB', JSON.stringify(defaultUsers));
  }

  if (!localStorage.getItem('bot_studentsDB')) {
    localStorage.setItem('bot_studentsDB', JSON.stringify(initialStudentsDB));
  }
}

export function getUsersDB() {
  return JSON.parse(localStorage.getItem('bot_usersDB')) || {};
}

export function saveUsersDB(db) {
  localStorage.setItem('bot_usersDB', JSON.stringify(db));
}

export function getStudentsDB() {
  return JSON.parse(localStorage.getItem('bot_studentsDB')) || [];
}

// Call init on load
initializeDB();
