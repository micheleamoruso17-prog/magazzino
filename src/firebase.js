import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAJLAlipIF--V_FjXMTL-2F1ZdoNA3nJuY",
  authDomain: "magazzino-21459.firebaseapp.com",
  projectId: "magazzino-21459",
  storageBucket: "magazzino-21459.firebasestorage.app",
  messagingSenderId: "1014299962025",
  appId: "1:1014299962025:web:c92f780861b6b0926717b8"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
