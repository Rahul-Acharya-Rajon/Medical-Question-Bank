const fs = require('fs');
const path = require('path');

const folderPath = __dirname;
const validSubjects = [
    'p1', 'p2',
    'c1', 'c2',
    'b', 'z',
    'e', 'gk'
];

function processFiles() {
    const subjectData = {};
    validSubjects.forEach(sub => subjectData[sub] = []);

    const files = fs.readdirSync(folderPath);

    files.forEach(file => {
        if (path.extname(file).toLowerCase() === '.md') {
            let fileName = path.basename(file, '.md').toLowerCase();

            // ১. ফাইলটিতে কোনো ভ্যালিড সাবজেক্ট আছে কিনা চেক করা
            let matchedSubject = validSubjects.find(sub => fileName.includes(sub));

            if (matchedSubject) {
                // ২. ফাইলের নাম থেকে সাবজেক্ট অংশটুকু মুছে ফেলা (যেন physics1 এর '1' চ্যাপ্টার না হয়ে যায়)
                let nameWithoutSubject = fileName.replace(matchedSubject, '');

                // ৩. সাবজেক্ট কাটার পর থাকা বাকি অংশ থেকে নম্বরটি চ্যাপ্টার হিসেবে বের করা
                const chapterMatch = nameWithoutSubject.match(/(\d+)/);
                let matchedChapter = chapterMatch ? chapterMatch[1] : null;

                if (matchedChapter) {
                    const filePath = path.join(folderPath, file);
                    const mdContent = fs.readFileSync(filePath, 'utf8');

                    subjectData[matchedSubject].push({
                        subject: matchedSubject,
                        chapter: String(matchedChapter),
                        questions: mdContent
                    });

                    console.log(`✅ প্রসেস হয়েছে: ${file} -> [Subject: ${matchedSubject}, Chapter: ${matchedChapter}]`);
                } else {
                    console.warn(`⚠️ চ্যাপ্টার নম্বর পাওয়া যায়নি: ${file}`);
                }
            } else {
                console.warn(`⚠️ সাবজেক্ট মেলেনি: ${file}`);
            }
        }
    });

    // প্রতিটি সাবজেক্টের জন্য আলাদা JSON ফাইল সেভ করা
    console.log('\n--- ফাইল তৈরির স্ট্যাটাস ---');
    validSubjects.forEach(sub => {
        if (subjectData[sub].length > 0) {
            // চ্যাপ্টার নম্বর অনুয়ায়ী ছোট থেকে বড় (১, ২, ৩... ১০, ১১) সাজানো
            subjectData[sub].sort((a, b) => parseInt(a.chapter) - parseInt(b.chapter));

            const outputPath = path.join(folderPath, `${sub}.json`);
            fs.writeFileSync(outputPath, JSON.stringify(subjectData[sub], null, 2), 'utf8');

            const sizeMB = (fs.statSync(outputPath).size / (1024 * 1024)).toFixed(2);
            console.log(`🎉 ${sub}.json সফলভাবে তৈরি হয়েছে! (মোট চ্যাপ্টার: ${subjectData[sub].length}টি, সাইজ: ${sizeMB} MB)`);
        }
    });
}

processFiles();