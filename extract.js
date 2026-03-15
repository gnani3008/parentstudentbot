const fs = require('fs');
const PDFParser = require('pdf2json');

function parsePDF(filePath) {
    return new Promise((resolve, reject) => {
        const pdfParser = new PDFParser(this, 1);
        pdfParser.on("pdfParser_dataError", errData => reject(errData.parserError));
        pdfParser.on("pdfParser_dataReady", pdfData => {
            resolve(pdfParser.getRawTextContent());
        });
        pdfParser.loadPDF(filePath);
    });
}

async function extract() {
    try {
        const text1 = await parsePDF('c:/Hack/ATT.pdf');
        fs.writeFileSync('c:/Hack/extracted_att.txt', text1);
        
        const text2 = await parsePDF('c:/Hack/ATT-%.pdf');
        fs.writeFileSync('c:/Hack/extracted_att_percent.txt', text2);
        
        console.log("Successfully extracted to text files.");
    } catch(err) {
        console.error("Error parsing pdf:", err);
    }
}

extract();
