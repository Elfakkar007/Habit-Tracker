// src/firebase.js
// Firebase configuration - replace with your own Firebase project config
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { initializeFirestore, persistentLocalCache } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyB4q4qpvtSXcf_iw7xwbsWykQbPKU6Kwi0",
  authDomain: "myhabittracker-fde2e.firebaseapp.com",
  projectId: "myhabittracker-fde2e",
  storageBucket: "myhabittracker-fde2e.firebasestorage.app",
  messagingSenderId: "45480695738",
  appId: "1:45480695738:web:55299d05f1b7a19872ef83",
  measurementId: "G-0CNGVB44NK"
};


const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache()
});

export default app;