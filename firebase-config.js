// 1. Firebase Console > Project settings > Your apps > Web app > salin firebaseConfig ke bawah.
// 2. Authentication > Sign-in method: aktifkan Email/Password, lalu tambahkan akun pengurus di tab Users.
// 3. Firestore Database > Rules, tempel aturan ini lalu Publish:
//
//   rules_version = '2';
//   service cloud.firestore {
//     match /databases/{database}/documents {
//       match /organisasi/{docId} {
//         allow read: if true;
//         allow write: if request.auth != null;
//       }
//     }
//   }
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyCtmfPQDoc1yGOIUUJNeCqGvCw3GfUWdfs",
  authDomain: "sirkelorg-34274.firebaseapp.com",
  projectId: "sirkelorg-34274",
  appId: "1:675354229630:web:4c58f7985d1ba26bf3512f"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
