const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

// 1. ربط الفايربيز باستخدام ملف المفتاح الخاص بك
const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

// 2. قراءة ملف الأسئلة (عدل اسم الملف وامتداده حسب ما هو عندك جوة فولدر الأسئلة)
// لو الملف JSON مثلاً اسمه questions.json جوة فولدر "الأسئلة":
const filePath = path.join(__dirname, 'الأسئلة', 'questions.json'); 

try {
  const rawData = fs.readFileSync(filePath, 'utf8');
  const questionsArray = JSON.parse(rawData); // بافتراض إن الأسئلة عبارة عن Array of objects

  // 3. دالة رفع الأسئلة لـ Collection اسمه "questions"
  async function uploadData() {
    console.log("جاري رفع الأسئلة، فكك من القلق وتوكل على الله...");
    
    for (const question of questionsArray) {
      // بنرفع كل سؤال ونسيب فايربيز يعمل ID تلقائي
      await db.collection('questions').add({
        questionText: question.questionText,
        options: question.options,
        correctAnswer: question.correctAnswer,
        category: question.category || 'عام', // لو مفيش تصنيف حط عام
        difficulty: question.difficulty || 'medium',
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
    }
    
    console.log(`تم رفع جميع الأسئلة بنجاح! عددها: ${questionsArray.length}`);
  }

  uploadData();

} catch (error) {
  console.error("حصلت مشكلة وأنت بترفع يا صاحبي:", error);
}