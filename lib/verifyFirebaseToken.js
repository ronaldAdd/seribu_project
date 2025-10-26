import admin from './firebaseAdmin';

export async function verifyFirebaseToken(req) {
  const cookies = req.headers.cookie || '';
  const tokenMatch = cookies.match(/__session=([^;]+)/);

  if (!tokenMatch || !tokenMatch[1]) {
    throw new Error('Token is required');
  }

  const token = tokenMatch[1];

  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    return decodedToken; // Berisi info user seperti uid, email, dll
  } catch (err) {
    throw new Error('Invalid or expired token');
  }
}
