// Vervang dit met jouw eigen Firebase config
// (zie README.md stap 2 voor uitleg)
import { initializeApp } from 'firebase/app'
import { getDatabase } from 'firebase/database'

const firebaseConfig = {
  apiKey: "AIzaSyBtdCbFzvbtrvltHIdzW-bpLyeurWTq3MA",
  authDomain: "pannetje-pannetje.firebaseapp.com",
  databaseURL: "https://pannetje-pannetje-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "pannetje-pannetje",
  storageBucket: "pannetje-pannetje.firebasestorage.app",
  messagingSenderId: "770070592465",
  appId: "1:770070592465:web:a421cafb3a67e17af07ef0"
}

const app = initializeApp(firebaseConfig)
export const db = getDatabase(app)
