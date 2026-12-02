
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "water-purifier-e5425.firebaseapp.com",
  projectId: "water-purifier-e5425",
  storageBucket: "water-purifier-e5425.firebasestorage.app",
  messagingSenderId: "599784433383",
  appId: "1:599784433383:web:492ea966d62d490fdc2442"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
