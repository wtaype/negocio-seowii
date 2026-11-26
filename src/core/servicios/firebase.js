// src/core/servicios/firebase.js
// Inicializador seguro de Firebase (no rompe si aún no configuras .env)
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const cfg = {
  apiKey: import.meta.env.PUBLIC_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.PUBLIC_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.PUBLIC_FIREBASE_APP_ID || ''
};

export const firebaseActivo = Boolean(cfg.apiKey && cfg.projectId);
export const fbApp = firebaseActivo ? getApps()[0] || initializeApp(cfg) : null;
export const db = fbApp ? getFirestore(fbApp) : null;
