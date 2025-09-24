// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAQ50AwQLWGu0CLL3eiDkNBGJyb2R2ov1U",
  authDomain: "medisos-db6e1.firebaseapp.com",
  projectId: "medisos-db6e1",
  storageBucket: "medisos-db6e1.firebasestorage.app",
  messagingSenderId: "190902719712",
  appId: "1:190902719712:web:5477b9213735e2159a6c85"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db }; 