// ============================================================
//  Firebase konfiguratsiyasi
//  Bu loyihaning Firestore bazasiga ulanish uchun
// ============================================================
const firebaseConfig = {
  apiKey: "AIzaSyCJurYofcOwMUmYuN91yFqDrXeC3xsX23s",
  authDomain: "leaders-academy-4de54.firebaseapp.com",
  projectId: "leaders-academy-4de54",
  storageBucket: "leaders-academy-4de54.firebasestorage.app",
  messagingSenderId: "302061294039",
  appId: "1:302061294039:web:a7876d2abe195fc1f4fb92",
  measurementId: "G-Z9QNWDS3PL"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();