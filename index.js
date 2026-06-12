const express = require('express');
const cors = require('cors');
const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

const app = express();
app.use(cors());
app.use(express.json());

const serviceAccount = require("./serviceAccountKey.json");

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
    
    // الطريقة المباشرة لتحويل الدوكيومنتس لداتا كاملة
    const questions = snapshot.docs.map(doc => {
      return {
        id: doc.id,
        ...doc.data() // هتحط كل الحقول (correct, options_ar, options_en...) أوتوماتيك
      };
    });
    
    // لخبطة الأسئلة عشوائياً
    const shuffledQuestions = questions.sort(() => 0.5 - Math.random());
    
    // أخذ أول 10 أسئلة
    const gameQuestions = shuffledQuestions.slice(0, Math.min(10, shuffledQuestions.length));
    
    res.json(gameQuestions);
    
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "حصلت مشكلة في السيرفر!" });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log("--------------------------------------------------");
  console.log("🔥 السيرفر الجديد والنهائي شغال حالياً على بورت 5000 🔥");
  console.log("--------------------------------------------------");
});