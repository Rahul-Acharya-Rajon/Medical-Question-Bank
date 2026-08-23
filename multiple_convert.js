const fs = require('fs');
const path = require('path');

const folderPath = __dirname;
const outputFile = path.join(folderPath, 'questions.json');

// ওয়েবসাইটের সাপোর্ট করা সাবজেক্টের শর্টকোড তালিকা
const validSubjects = [
    'p1', 'p2',
    'c1', 'c2',
    'b', 'z',
    'e', 'g'
];

// শর্টকোডকে পূর্ণাঙ্গ সাবজেক্ট নেমে রূপান্তর করার ম্যাপ
const subjectMapping = {
    'p1': 'physics1',
    'p2': 'physics2',
    'c1': 'chemistry1',
    'c2': 'chemistry2',
    'b': 'biology1',
    'z': 'biology2',
    'e': 'english',
    'g': 'gk'
};

function processFiles() {
    const allQuestions = [];
    const files = fs.readdirSync(folderPath);

    files.forEach(file => {
        if (path.extname(file).toLowerCase() === '.md') {
            let fileName = path.basename(file, '.md').toLowerCase();

            // ১. ফাইলটিতে কোনো ভ্যালিড সাবজেক্ট আছে কিনা চেক করা
            let matchedSubject = validSubjects.find(sub => fileName.includes(sub));

            if (matchedSubject) {
                // ২. ফাইলের নাম থেকে সাবজেক্ট অংশটুকু মুছে ফেলা
                let nameWithoutSubject = fileName.replace(matchedSubject, '');

                // ৩. চ্যাপ্টার নম্বর খুঁজে বের করা
                const chapterMatch = nameWithoutSubject.match(/(\d+)/);
                let matchedChapter = chapterMatch ? chapterMatch[1] : null;

                if (matchedChapter) {
                    const filePath = path.join(folderPath, file);
                    const mdContent = fs.readFileSync(filePath, 'utf8');

                    // শর্টকোডকে Full Subject Name-এ কনভার্ট করা
                    const fullSubjectName = subjectMapping[matchedSubject];

                    allQuestions.push({
                        subject: fullSubjectName,
                        chapter: String(matchedChapter),
                        questions: mdContent
                    });

                    console.log(`✅ প্রসেস হয়েছে: ${file} -> [Subject: ${fullSubjectName}, Chapter: ${matchedChapter}]`);
                } else {
                    console.warn(`⚠️ চ্যাপ্টার নম্বর পাওয়া যায়নি: ${file}`);
                }
            } else {
                console.warn(`⚠️ সাবজেক্ট মেলেনি: ${file}`);
            }
        }
    });

    if (allQuestions.length === 0) {
        console.log('❌ কোনো বৈধ .md ফাইল পাওয়া যায়নি!');
        return;
    }

    // সাবজেক্ট এবং চ্যাপ্টার নম্বর অনুযায়ী সিরিয়ালি সাজানো
    allQuestions.sort((a, b) => {
        if (a.subject === b.subject) {
            return parseInt(a.chapter) - parseInt(b.chapter);
        }
        return a.subject.localeCompare(b.subject);
    });

    // সব প্রশ্ন একটিমাত্র 'questions.json' ফাইলে সেভ করা
    fs.writeFileSync(outputFile, JSON.stringify(allQuestions, null, 2), 'utf8');

    const sizeMB = (fs.statSync(outputFile).size / (1024 * 1024)).toFixed(2);
    console.log(`\n🎉 সফলভাবে সব প্রশ্ন যুক্ত করে '${outputFile}' ফাইলটি তৈরি হয়েছে!`);
    console.log(`📊 মোট চ্যাপ্টার যুক্ত হয়েছে: ${allQuestions.length} টি`);
    console.log(`📦 ফাইলের আকার (Size): ${sizeMB} MB`);
}

processFiles();