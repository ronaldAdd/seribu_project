import admin from '../firebaseAdmin';

export function withAuth(handler) {
  return async (req, res) => {
    const cookies = req.headers.cookie || '';
    const tokenMatch = cookies.match(/__session=([^;]+)/);

    if (!tokenMatch || !tokenMatch[1]) {
      return res.status(401).json({ message: 'Unauthorized: Token is missing' });
    }

    const token = tokenMatch[1];

    try {
      const decodedToken = await admin.auth().verifyIdToken(token);
      req.user = decodedToken; // inject decoded token ke request
      return handler(req, res); // lanjut ke handler asli
    } catch (err) {
      return res.status(401).json({ message: 'Unauthorized: Invalid or expired token' });
    }
  };
}
