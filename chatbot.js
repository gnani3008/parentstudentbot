import { getLinkedStudentData } from './auth.js';

export class ChatbotCore {
  constructor(session) {
    this.session = session;
    this.student = getLinkedStudentData();
  }

  // We are using synchronous local logic for this mega-schema demo since the API endpoints wouldn't match V2 out of the box.
  processMessage(message) {
    const msg = message.toLowerCase();

    if (msg.includes("hello") || msg.includes("hi") || msg.includes("start")) {
      return `Hello! You are accessing academic details for **${this.student ? this.student.name : 'Unknown User'}**. How can I help you today? Ask about *Attendance, SGPA, CGPA, Fees, Clubs*, or *Events*.`;
    }

    if (!this.student) return "No student records linked to your account.";

    const st = this.student;

    if (msg.includes("attendance")) {
        return `**Attendance Report:**\nOverall Attendance: **${st.academics.overallAttendance}%**\n\nYou can see the detailed course-by-course attendance percentage in the **Academics Tab** on the dashboard.`;
    }

    if (msg.includes("sgpa") || msg.includes("semester")) {
        const lastSemIndex = st.academics.history.length - 1;
        if(lastSemIndex < 0) return "No semester data available yet.";
        const lastSem = st.academics.history[lastSemIndex];
        return `**SGPA Report:**\nYour SGPA for Semester ${lastSem.semester} is **${lastSem.sgpa.toFixed(2)}**.\n\nCheck the **Academics Tab** for granular marks and grades for each individual subject.`;
    }

    if (msg.includes("cgpa") || msg.includes("grade") || msg.includes("mark")) {
      return `**Performance Report:**\nCurrent CGPA: **${st.academics.cgpa.toFixed(2)}**\nActive Backlogs: **${st.academics.activeBacklogs}**\n\nYou can view complete subject-wise marks and grades in the **Academics Tab**.`;
    }

    if (msg.includes("fee") || msg.includes("payment")) {
      const fin = st.financial;
      if (fin.totalPending > 0) {
        return `**Financial Alert:**\nThere is a pending fee amount of **₹${fin.totalPending.toLocaleString('en-IN')}**.\n\nPlease check the **Finance Tab** for a complete 4-year chronological breakdown of paid and pending fees.`;
      }
      return `**Financial Status:**\nAll fees are currently cleared! No pending dues.\n\nView the full 4-year payment history in the **Finance Tab**.`;
    }

    if (msg.includes("club") || msg.includes("activity") || msg.includes("event") || msg.includes("achievement")) {
        const act = st.activities;
        let resp = `**Extracurricular Report:**\n`;
        resp += `Clubs: ${act.clubs.length ? act.clubs.join(', ') : 'None'}\n`;
        resp += `Total College Events Attended: **${act.eventsParticipated}**\n`;
        if(act.achievements.length) resp += `Achievements: ${act.achievements.join(', ')}\n`;
        return resp;
    }

    if (msg.includes("profile") || msg.includes("info") || msg.includes("contact")) {
        return `**Student Contact Info:**\nEmail: ${st.personalInfo.email}\nPhone: ${st.personalInfo.contact}\nAddress: ${st.personalInfo.address}`;
    }

    return "I'm sorry, I couldn't understand that query. You can ask me about **SGPA**, **CGPA**, **Attendance**, **Fees**, **Clubs**, or **Contact Info**.";
  }
}
