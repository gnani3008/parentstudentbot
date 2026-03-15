const fs = require('fs');

function parsePercentageFile() {
    const text = fs.readFileSync('c:/Hack/extracted_att_percent.txt', 'utf8');
    const lines = text.split('\n').map(l => l.trim());
    
    const students = [];
    let currentStudent = null;
    
    // Regex to match the start of a student record: "1  231FA04023 KONDA RAJESH    -"
    // Sometimes it's just "2  231FA04087"
    const startRegex = /^\d+\s+(231FA[0-9A-Z]{5})\s*(.*)$/;
    
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (!line) continue;
        
        const match = line.match(startRegex);
        if (match) {
            if (currentStudent) {
                students.push(currentStudent);
            }
            let namePart = match[2];
            // If the line has percentages on it, we might need to strip them from name
            let attendance = 0;
            if (namePart.includes('%') || namePart.includes('-')) {
                // The name is mixed with data "KONDA RAJESH    -      -  100.00% ... 84.0"
                // Let's split by '-' or '%'
                // Actually, a better way: real names don't have numbers or % or -
                const nameMatch = namePart.match(/^([a-zA-Z\s]+)/);
                if (nameMatch) {
                    namePart = nameMatch[1].trim();
                } else {
                    namePart = "";
                }
                
                // Extract last number on the line, like 84.0
                const parts = line.trim().split(/\s+/);
                const lastToken = parts[parts.length - 1];
                if (!isNaN(parseFloat(lastToken))) {
                    attendance = parseFloat(lastToken);
                }
            }
            
            currentStudent = {
                regNo: match[1],
                name: namePart,
                attendance: attendance
            };
        } else if (currentStudent && !currentStudent.attendance) {
            // Still finding the name or data lines
            // If the line has percentages, then it's the data line.
            if (line.includes('%')) {
                const parts = line.trim().split(/\s+/);
                const lastToken = parts[parts.length - 1];
                if (!isNaN(parseFloat(lastToken))) {
                    currentStudent.attendance = parseFloat(lastToken);
                }
            } else if (/^[a-zA-Z\s]+$/.test(line)) {
                // If it's a pure string, it's a continuation of the name
                currentStudent.name += " " + line;
            }
        }
    }
    if (currentStudent) students.push(currentStudent);
    
    // Clean names
    students.forEach(s => {
        s.name = s.name.replace(/\s+/g, ' ').trim();
    });
    
    console.log(`Parsed ${students.length} students.`);
    console.log(students.slice(0, 5));
    
    fs.writeFileSync('c:/Hack/parsed_real_students.json', JSON.stringify(students, null, 2));
}

parsePercentageFile();
