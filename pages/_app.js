// pages/_app.js
import { useEffect, useState, createContext } from "react";
import { useRouter } from "next/router";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../lib/firebase";
import { getFirestore, collection, addDoc } from "firebase/firestore";
import TokenRefresher from "../components/TokenRefresher";
import 'bootstrap/dist/css/bootstrap.min.css';

export const AuthContext = createContext();
const db = getFirestore();

function MyApp({ Component, pageProps }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const logActivity = async (url) => {
      if (!user) return;
      try {
        const ipRes = await fetch("https://api.ipify.org?format=json");
        const ipData = await ipRes.json();

        await addDoc(collection(db, "activity_logs"), {
          uid: user.uid,
          email: user.email,
          activity: `Visited ${url}`,
          url: window.location.href,
          timestamp: new Date().toISOString(),
          ip_address: ipData.ip,
          user_agent: navigator.userAgent,
        });
      } catch (err) {
        console.error("Failed to log activity:", err);
      }
    };

    const handleRouteChange = (url) => {
      logActivity(url);
    };

    router.events.on("routeChangeComplete", handleRouteChange);
    return () => {
      router.events.off("routeChangeComplete", handleRouteChange);
    };
  }, [router, user]);

  useEffect(() => {
    import("bootstrap/dist/js/bootstrap.bundle.min.js").catch((err) => {
      console.error("Failed to load Bootstrap JS:", err);
    });
  }, []);

  if (loading) return <p>Loading...</p>;

  return (
    <AuthContext.Provider value={{ user }}>
      <TokenRefresher />
      <Component {...pageProps} />
    </AuthContext.Provider>
  );
}

export default MyApp;
