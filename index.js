const express = require('express');
const cors = require('cors');
const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

const app = express();
app.use(cors());
app.use(express.json());

// 🔐 تظبيط قراءة مفتاح الفايربيز بأمان (لو على فيرسيل يقرأ من الـ Env، لو لوكال يقرأ من الفايل)
let serviceAccount;

if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  try {
    serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  } catch (err) {
    console.error("Error parsing FIREBASE_SERVICE_ACCOUNT env variable:", err);
  }
} else {
  // لو شغال على جهازك هيقرأ الفايل المحلي عادي
  serviceAccount = require("./serviceAccountKey.json");
}

initializeApp({
  credential: cert(serviceAccount)
});

const db = getFirestore();

app.get('/api/questions/:animeName', async (req, res) => {
  try {
    const animeName = req.params.animeName;
    
    const questionsRef = db.collection('anime_questions')
                            .doc(animeName)
                            .collection('questions');
                            
    const snapshot = await questionsRef.get();
    
    if (snapshot.empty) {
      return res.status(404).json({ message: "الأنمي ده ملوش أسئلة حالياً!" });
    }
    
    const questions = snapshot.docs.map(doc => {
      return {
        id: doc.id,
        ...doc.data()
      };
    });
    
    // لخبطة الأسئلة عشوائياً
    const shuffledQuestions = questions.sort(() => 0.5 - Math.random());
    
    // أخذ أول 10 أسئلة
    const gameQuestions = shuffledQuestions.slice(0, Math.min(10, shuffledQuestions.length));
    
    res.json(gameQuestions);
    
  } catch (error) {
    console.error("Server Error: ", error);
    res.status(500).json({ error: "حصلت مشكلة في السيرفر!" });
  }
});

// 🌐 جعل البورت ديناميكي عشان فيرسيل يقدر يرفعه بنجاح
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log("--------------------------------------------------");
  console.log(`🔥 السيرفر شغال حالياً على بورت ${PORT} 🔥`);
  console.log("--------------------------------------------------");
});