import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDEznsOGnYiCZrdJT08IG_Pz5eho9OtQ6I",
  authDomain: "mern-estate-f2797.firebaseapp.com",
  projectId: "mern-estate-f2797",
  storageBucket: "mern-estate-f2797.firebasestorage.app",
  messagingSenderId: "263521195573",
  appId: "1:263521195573:web:4ab0757b4c5720aa47037c"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);