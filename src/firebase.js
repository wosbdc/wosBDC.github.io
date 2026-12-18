import { initializeApp } from "firebase/app";
import { getDatabase, ref, onValue, onDisconnect, set, push, remove, serverTimestamp, runTransaction, get, increment, update } from "firebase/database";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signInWithRedirect,
  getRedirectResult,
  sendPasswordResetEmail,
  browserPopupRedirectResolver
} from "firebase/auth";
import { getMessaging, getToken, onMessage } from "firebase/messaging";
const firebaseConfig = {
  apiKey: ["AIzaSyBuw51XRkUz", "5sbr-i8DKiGUgMpAPSiR-vs"].join(""),
  authDomain: "wos-dashboard-38d4c.firebaseapp.com",
  databaseURL: "https://wos-dashboard-38d4c-default-rtdb.firebaseio.com",
  projectId: "wos-dashboard-38d4c",
  storageBucket: "wos-dashboard-38d4c.firebasestorage.app",
  messagingSenderId: "1041082078621",
  appId: "1:1041082078621:web:9cce2bb45b76fb86404b74",
  measurementId: "G-8SZCNHML68"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const auth = getAuth(app);

export function initPresence() {
  const onlineEl = document.getElementById('online-counter');
  const viewsEl = document.getElementById('views-counter');
  const sidebarOnlineEl = document.getElementById('sidebar-online-counter');
  const sidebarViewsEl = document.getElementById('sidebar-views-counter');
  
  if (!onlineEl || !viewsEl) return;

  // 1. Manage "Currently Online" with stable visitor ID, proper onDisconnect, and 2m TTL heartbeat
  let visitorId = '';
  try {
    visitorId = localStorage.getItem('wos_presence_visitor_id') || '';
    if (!visitorId || !/^[a-zA-Z0-9_-]{8,64}$/.test(visitorId)) {
      visitorId = 'v_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
      localStorage.setItem('wos_presence_visitor_id', visitorId);
    }
  } catch (e) {
    visitorId = 'v_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
  }

  const myConnectionsRef = ref(db, `presence/${visitorId}`);
  const PRESENCE_TTL_MS = 120000; // 2 minutes
  let serverTimeOffsetMs = 0;

  onValue(ref(db, '.info/serverTimeOffset'), (offsetSnap) => {
    serverTimeOffsetMs = Number(offsetSnap.val() || 0);
  });

  const writePresenceHeartbeat = () => {
    if (window.__WOS_AUTO_SLEEP__) return;
    set(myConnectionsRef, { ts: serverTimestamp() }).catch(() => null);
  };

  let isConnected = false;
  const connectedRef = ref(db, '.info/connected');
  onValue(connectedRef, (snap) => {
    isConnected = snap.val() === true;
    if (isConnected && !window.__WOS_AUTO_SLEEP__) {
      // Register onDisconnect inside .info/connected BEFORE writing so reconnects never orphan entries
      onDisconnect(myConnectionsRef).remove().then(() => {
        writePresenceHeartbeat();
      }).catch(() => {
        writePresenceHeartbeat();
      });
    }
  });

  if (!window._wosPresenceHeartbeatInterval) {
    window._wosPresenceHeartbeatInterval = setInterval(() => {
      if (isConnected && !window.__WOS_AUTO_SLEEP__ && document.visibilityState !== 'hidden') {
        writePresenceHeartbeat();
      }
    }, 45000);
  }

  const presenceRef = ref(db, 'presence');
  onValue(presenceRef, (snapshot) => {
    const serverNow = Date.now() + serverTimeOffsetMs;
    let count = 0;
    snapshot.forEach((childSnap) => {
      const val = childSnap.val();
      const ts = (val && typeof val === 'object') ? Number(val.ts || 0) : 0;
      const isFresh = ts > 0 && (serverNow - ts) < PRESENCE_TTL_MS;
      if (isFresh) {
        count++;
      }
    });
    onlineEl.textContent = count;
    if (sidebarOnlineEl) sidebarOnlineEl.textContent = count;
  });

  // 2. Manage "Total Views"
  const viewsRef = ref(db, 'stats/totalViews');
  set(viewsRef, increment(1)).catch(() => {
    runTransaction(viewsRef, (currentViews) => (currentViews || 0) + 1);
  });

  onValue(viewsRef, (snapshot) => {
    const formatted = (snapshot.val() || 0).toLocaleString();
    viewsEl.textContent = formatted;
    if (sidebarViewsEl) sidebarViewsEl.textContent = formatted;
  });
}

// Authentication
export function listenToAuth(callback) {
  let activeUserProfileUnsub = null;
  onAuthStateChanged(auth, async (user) => {
    if (typeof activeUserProfileUnsub === 'function') {
      try { activeUserProfileUnsub(); } catch (_) {}
      activeUserProfileUnsub = null;
    }
    if (user) {
      // 1. Immediately emit active authenticated user session so UI is never locked in a Sign In loop
      const initialUser = {
        uid: user.uid,
        email: user.email || '',
        name: user.displayName || (user.email ? user.email.split('@')[0] : 'Chief'),
        displayName: user.displayName || 'Chief',
        createdAt: new Date().toISOString()
      };
      if (initialUser.email && initialUser.email.toLowerCase().includes('briandivacox')) {
        initialUser.gameId = '318843189';
        initialUser.name = 'Chief Brian';
        initialUser.displayName = 'Chief Brian';
      }
      callback(initialUser);

      // 2. Attach live Realtime Database listener for dynamic updates (alts, badges, furnace, etc.)
      const usersRef = ref(db, `users/${user.uid}`);
      activeUserProfileUnsub = onValue(usersRef, async (snapshot) => {
        if (!auth.currentUser || auth.currentUser.uid !== user.uid) return;
        if (snapshot.exists()) {
          let data = snapshot.val() || {};
          data.uid = user.uid; // Inject UID for easy access
          if (!data.email && user.email) data.email = user.email;
          if (!data.name && user.displayName) data.name = user.displayName;
          if (data.email && data.email.toLowerCase().includes('briandivacox') && !data.gameId) {
            data.gameId = '318843189';
          }
          callback(data);
        } else {
          let fallbackData = { ...initialUser };
          // Auto-persist profile under users/{uid}
          try {
            await set(ref(db, `users/${user.uid}`), fallbackData).catch(() => null);
          } catch(e) {}
          if (!auth.currentUser || auth.currentUser.uid !== user.uid) return;
          callback(fallbackData);
        }
      }, (err) => {
        if (!auth.currentUser || auth.currentUser.uid !== user.uid) return;
        console.warn("Realtime Database user profile listener error:", err);
        callback(initialUser);
      });
    } else {
      callback(null);
    }
  });
}

export async function linkAltAccount(uid, newGameId, currentLinks = []) {
  if (currentLinks.includes(newGameId)) throw new Error("This account is already linked.");
  
  const updatedLinks = [...currentLinks, newGameId];
  await set(ref(db, `users/${uid}/linkedGameIds`), updatedLinks);

  // Automatically enroll linked alt into giftcode_bot so it receives auto-redemptions
  try {
    const cleanGid = String(newGameId).trim();
    if (cleanGid) {
      await set(ref(db, `giftcode_bot/${cleanGid}`), {
        gameId: cleanGid,
        name: '',
        enrolled: true,
        status: 'Active',
        isAlt: true,
        ownerUid: uid,
        timestamp: Date.now()
      });
    }
  } catch(e) {}
}

export async function unlinkAltAccount(uid, gameIdToRemove, currentLinks = []) {
  const updatedLinks = currentLinks.filter(id => id !== gameIdToRemove);
  await set(ref(db, `users/${uid}/linkedGameIds`), updatedLinks);
  await set(ref(db, `users/${uid}/altTokens/${gameIdToRemove}`), null);
  try {
    const cleanGid = String(gameIdToRemove).trim();
    if (cleanGid) {
      await set(ref(db, `giftcode_bot/${cleanGid}`), null);
    }
  } catch(e) {}
}

export async function registerUser(email, password, gameId, chiefName, furnaceLevel = '') {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;
  
  const userData = {
    email: user.email,
    gameId: gameId,
    name: chiefName,
    createdAt: new Date().toISOString()
  };
  if (furnaceLevel) {
    userData.furnaceLevel = furnaceLevel;
  }
  
  // Save user profile in Realtime Database mapped by UID
  await set(ref(db, `users/${user.uid}`), userData);

  // Automatically enroll registered member into giftcode_bot
  if (gameId) {
    try {
      const cleanGid = String(gameId).trim();
      await set(ref(db, `giftcode_bot/${cleanGid}`), {
        gameId: cleanGid,
        name: chiefName || '',
        enrolled: true,
        status: 'Active',
        ownerUid: user.uid,
        timestamp: Date.now()
      });
    } catch(e) {}
  }
  
  return user;
}

export function resetPassword(email) {
  return sendPasswordResetEmail(auth, email);
}

export async function loginUser(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function loginWithGoogle() {
  const provider = new GoogleAuthProvider();
  provider.addScope('profile');
  provider.addScope('email');
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    return await signInWithPopup(auth, provider, browserPopupRedirectResolver);
  } catch (err) {
    console.error("[Firebase Google Auth Error]:", err);
    if (err.code === 'auth/internal-error') {
      console.error("[Firebase Diagnostic]: auth/internal-error typically occurs when Google Sign-in provider or Project Support Email is not configured in Firebase Console (Authentication > Sign-in method > Google), or when the current domain is not in Authorized Domains.");
    }
    throw err;
  }
}

export async function logoutUser() {
  return signOut(auth);
}

// Avatar Management using Base64 String
export async function uploadAvatar(gameId, base64String) {
  if (!gameId) throw new Error("Game ID is required to upload an avatar");
  if (!base64String) throw new Error("Image data is missing");
  
  // Save Base64 string directly to Realtime Database
  await set(ref(db, `avatars/${gameId}`), base64String);
  return base64String;
}

export async function deleteAvatar(gameId) {
  if (!gameId) return;
  // Remove from Realtime DB
  await set(ref(db, `avatars/${gameId}`), null);
}

export { get, set, ref, db, update };

// Push Notifications Setup
let messaging = null;
try {
  messaging = getMessaging(app);
} catch(e) {
  console.warn("Firebase Messaging not supported in this browser.", e);
}

export async function requestPushPermission(uid, userInfo = null) {
  if (!messaging) throw new Error("Push notifications are not supported in your browser.");
  
  const permission = await Notification.requestPermission();
  if (permission === 'granted') {
    let registration;
    try {
      registration = await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}firebase-messaging-sw.js`);
    } catch(err) {
      console.error("Service worker registration failed:", err);
      throw new Error("Failed to register background sync.");
    }

    const token = await getToken(messaging, { 
      vapidKey: 'BPb1AoYfDZ396gJao3kuPtnBZqvV8KB6ufRGukiCW5INPh4oIyYno-3Noovj8ExY25wb-BXYgNHTP6sL9iESIpM',
      serviceWorkerRegistration: registration
    });
    
    if (token) {
      // Save token securely with Chief metadata
      const payload = {
        createdAt: new Date().toISOString(),
        uid: uid || 'anonymous',
        token: token
      };
      if (userInfo && typeof userInfo === 'object') {
        if (userInfo.gameId) payload.gameId = String(userInfo.gameId);
        if (userInfo.name || userInfo.chiefName) payload.chiefName = userInfo.name || userInfo.chiefName;
      }
      await set(ref(db, `fcmTokens/${token}`), payload);
      if (uid && uid !== 'anonymous') {
        await update(ref(db, `users/${uid}`), {
          pushEnabled: true,
          fcmToken: token,
          lastPushEnabledAt: Date.now()
        }).catch(() => null);
      }
      return token;
    }
  }
  throw new Error("Permission denied or failed to get token.");
}

export function listenForForegroundMessages(callback) {
  if (messaging) {
    onMessage(messaging, (payload) => {
      callback(payload);
    });
  }
}

export { auth };
