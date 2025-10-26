// lib/getFreshToken.js
import { getAuth } from 'firebase/auth';
import {app} from './firebase'; // Firebase App sudah diinisialisasi

const auth = getAuth(app);

export const getFreshToken = () => {
  return new Promise((resolve, reject) => {
    const user = auth.currentUser;

    if (!user) return reject('User belum login');

    user.getIdToken(true) // `true` = force refresh
      .then((token) => resolve(token))
      .catch((err) => reject(err));
  });
};
