const fs = require('fs');

const courses = ['B.Tech Computer Science']; // Standardize course for these students
const firstNames = ['John', 'Jane', 'Michael', 'Emily', 'David', 'Sarah', 'James', 'Jessica', 'William', 'Ashley', 'Joseph', 'Amanda', 'Richard', 'Melissa', 'Thomas'];
const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson'];
const bloodGroups = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

const clubs = ['Robotics Club', 'Coding Bootcamp', 'Debate Society', 'Art & Design', 'Music Band', 'Sports Team', 'Drama Club'];
const achievements = ["1st Prize Hackathon", "Best Project Award", "Sports Champion", "Dean's List", "Volunteer of the Year"];

const semestersData = [
    { title: 'Semester 1', subjects: ['Math I', 'Physics', 'Basic CS', 'English', 'Engineering Drawing'] },
    { title: 'Semester 2', subjects: ['Math II', 'Chemistry', 'Data Structures', 'Environmental Science', 'Workshop'] },
    { title: 'Semester 3', subjects: ['Math III', 'Digital Logic', 'OOPs', 'Electronics', 'Communication Skills'] },
    { title: 'Semester 4', subjects: ['Algorithms', 'Database systems', 'Computer Architecture', 'Probability', 'Microprocessors'] },
    { title: 'Semester 5', subjects: ['Operating Systems', 'Computer Networks', 'Automata Theory', 'Software Engr', 'Elective I'] },
    { title: 'Semester 6', subjects: ['Compiler Design', 'AI Basics', 'Web Tech', 'Elective II', 'Mini Project'] },
    { title: 'Semester 7', subjects: ['Machine Learning', 'Cloud Computing', 'Elective III', 'Elective IV', 'Major Project I'] },
    { title: 'Semester 8', subjects: ['Cyber Security', 'Elective V', 'Elective VI', 'Major Project II', 'Internship Seminar'] }
];

function determineGrade(marks) {
    if (marks >= 90) return { grade: 'O', gp: 10 };
    if (marks >= 80) return { grade: 'A+', gp: 9 };
    if (marks >= 70) return { grade: 'A', gp: 8 };
    if (marks >= 60) return { grade: 'B+', gp: 7 };
    if (marks >= 50) return { grade: 'B', gp: 6 };
    if (marks >= 40) return { grade: 'C', gp: 5 };
    return { grade: 'F', gp: 0 };
}

const generated = [];
const realStudents = JSON.parse(fs.readFileSync('c:/Hack/parsed_real_students.json', 'utf8'));

for (let i = 0; i < realStudents.length; i++) {
    const realStudent = realStudents[i];
    const regNo = realStudent.regNo;
    const name = realStudent.name;
    const targetAttendance = realStudent.attendance;
    const course = courses[0];
    
    // Personal Info
    const dob = new Date(Math.floor(Math.random()*(2005-2000+1))+2000, Math.floor(Math.random()*12), Math.floor(Math.random()*28)+1).toISOString().split('T')[0];
    const phone = '9876' + (Math.floor(Math.random()*900000)+100000);
    const email = name.split(' ')[0].toLowerCase() + regNo.slice(-3) + '@vignan.ac.in';
    const address = (Math.floor(Math.random()*900)+10) + ' College Lane, Cityville';
    const bg = bloodGroups[Math.floor(Math.random()*bloodGroups.length)];

    // Academics Generation
    let totalCredits = 0;
    let earnedPoints = 0;
    const academicHistory = [];
    const currentYear = 3; // Section is III Year
    const currentSem = 6; // II semester -> sem 6
    
    let totalAttSum = 0;    let totalAttCount = 0;    let totalBacklogs = 0;

    for (let s = 1; s <= currentSem; s++) {
        const semConfig = semestersData[s - 1]; let semCredits = 0; let semPoints = 0; const coursesTaken = [];
        semConfig.subjects.forEach(subj => {
            const credits = subj.includes('Project') || subj.includes('Math') ? 4 : 3;
            let baseMark = Math.floor(Math.random()*54)+45; 
            if (Math.random() < 0.05) baseMark = Math.floor(Math.random()*20)+20; // fail
            const gradeInfo = determineGrade(baseMark);
            
            // Try to hover around the target attendance for individual subjects
            let attVariance = Math.floor(Math.random()*15) - 7;
            let attendance = Math.round(targetAttendance) + attVariance;
            if (attendance > 100) attendance = 100;
            if (attendance < 0) attendance = 0;
            
            semCredits += credits; semPoints += (gradeInfo.gp * credits);
            totalAttSum += attendance; totalAttCount++;
            if (gradeInfo.grade === 'F') totalBacklogs++;

            coursesTaken.push({ courseName: subj, credits: credits, marks: baseMark, grade: gradeInfo.grade, attendance: attendance });
        });
        const sgpa = parseFloat((semPoints / semCredits).toFixed(2));
        totalCredits += semCredits; earnedPoints += semPoints;
        academicHistory.push({ semester: s, sgpa: sgpa, courses: coursesTaken });
    }

    const cgpa = totalCredits > 0 ? parseFloat((earnedPoints / totalCredits).toFixed(2)) : 0;
    const overallAtt = totalAttCount > 0 ? parseFloat((totalAttSum / totalAttCount).toFixed(2)) : 0;

    // Fees Generation 1-4 years
    const feeHistory = []; let pendingGrandTotal = 0; let yearFeeBase = 120000;
    for (let y = 1; y <= 4; y++) {
         if (y > currentYear) feeHistory.push({ year: y, status: 'N/A', total: yearFeeBase, paid: 0, pending: 0 });
         else if (y === currentYear) {
             const isPending = Math.random() > 0.4;
             pendingGrandTotal += isPending ? yearFeeBase : 0;
             feeHistory.push({ year: y, status: isPending ? 'Pending' : 'Paid', total: yearFeeBase, paid: isPending ? 0 : yearFeeBase, pending: isPending ? yearFeeBase : 0 });
         } else feeHistory.push({ year: y, status: 'Paid', total: yearFeeBase, paid: yearFeeBase, pending: 0 });
         yearFeeBase += 5000;
    }

    // Activities
    const studentClubs = [];
    for(let c=0; c<Math.floor(Math.random()*4); c++) studentClubs.push(clubs[Math.floor(Math.random()*clubs.length)]);
    const uniqueClubs = [...new Set(studentClubs)];

    generated.push({ 
        regNo, name, course, 
        personalInfo: { dob, bloodGroup: bg, contact: phone, email, address }, 
        academics: { currentYear, currentSemester: currentSem, cgpa, overallAttendance: overallAtt, targetAttendance: targetAttendance, activeBacklogs: totalBacklogs, history: academicHistory }, 
        financial: { overallStatus: pendingGrandTotal > 0 ? 'Pending' : 'Clear', totalPending: pendingGrandTotal, yearlyHistory: feeHistory }, 
        activities: { clubs: uniqueClubs, achievements: Math.random() > 0.7 ? [achievements[Math.floor(Math.random()*achievements.length)]] : [], eventsParticipated: Math.floor(Math.random()*6) } 
    });
}
fs.writeFileSync('c:/Hack/mock_db_v2.js', 'export const comprehensiveDB = ' + JSON.stringify(generated, null, 2) + ';');
console.log('Success - wrote 72 parsed real students to mock_db_v2.js');
