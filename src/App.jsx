import { useEffect, useRef, useState } from "react";
import { Capacitor } from "@capacitor/core";
import {
  createUserWithEmailAndPassword,
  getRedirectResult,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from "firebase/auth";
import { videos } from "./data";
import { auth, googleProvider, hasFirebaseConfig } from "./firebase";

const inboxThreads = [
  { id: 1, name: "Naina Trails", message: "Posting collab draft tonight.", time: "2m" },
  { id: 2, name: "Delhi Bites", message: "Street food series is trending hard.", time: "18m" },
  { id: 3, name: "Aarav Moves", message: "Need your feedback on the next beat drop.", time: "1h" },
];

const discoverCards = [
  { title: "Monsoon Moves", tag: "#dance", stat: "84M views" },
  { title: "Delhi Midnight Eats", tag: "#foodtok", stat: "31M views" },
  { title: "Hill Station Escapes", tag: "#travelreels", stat: "12M views" },
  { title: "Indie Beat Loops", tag: "#music", stat: "7M views" },
];

function AuthScreen({ busy, errorMessage, infoMessage, onEmailAuth, onGoogleAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ email: "", password: "" });

  function submit(event) {
    event.preventDefault();
    onEmailAuth({ ...form, mode });
  }

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <p className="eyebrow">Welcome to Bharat Tok</p>
        <h1>Login or create your account</h1>
        <p className="auth-copy">
          Sign in with Google in one tap or use email and password to unlock your feed.
        </p>

        <div className="auth-toggle">
          <button
            className={`auth-toggle-button${mode === "login" ? " active" : ""}`}
            type="button"
            onClick={() => setMode("login")}
          >
            Login
          </button>
          <button
            className={`auth-toggle-button${mode === "signup" ? " active" : ""}`}
            type="button"
            onClick={() => setMode("signup")}
          >
            Sign Up
          </button>
        </div>

        <button
          className="google-button"
          type="button"
          onClick={onGoogleAuth}
          disabled={busy || !hasFirebaseConfig}
        >
          Continue with Google
        </button>

        <div className="auth-divider">
          <span>or</span>
        </div>

        <form className="auth-form" onSubmit={submit}>
          <label>
            <span>Email</span>
            <input
              type="email"
              value={form.email}
              onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </label>
          <label>
            <span>Password</span>
            <input
              type="password"
              value={form.password}
              onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
              placeholder="Minimum 6 characters"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              minLength={6}
              required
            />
          </label>

          <button className="submit-button" type="submit" disabled={busy || !hasFirebaseConfig}>
            {busy ? "Please wait..." : mode === "signup" ? "Create Account" : "Login"}
          </button>
        </form>

        {!hasFirebaseConfig ? (
          <p className="auth-message warning">
            Firebase is not configured yet. Add your keys to `.env` using `.env.example`.
          </p>
        ) : null}
        {infoMessage ? <p className="auth-message info">{infoMessage}</p> : null}
        {errorMessage ? <p className="auth-message error">{errorMessage}</p> : null}
      </section>
    </main>
  );
}

function IconButton({ icon, count, active }) {
  return (
    <button className={`icon-button${active ? " active" : ""}`} type="button">
      <span>{icon}</span>
      <strong>{count}</strong>
    </button>
  );
}

function VideoCard({ item, isActive }) {
  const videoRef = useRef(null);
  const [paused, setPaused] = useState(false);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    if (isActive && !paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [isActive, paused]);

  return (
    <article className="video-card">
      <video
        ref={videoRef}
        className="video-player"
        src={item.videoUrl}
        loop
        muted
        playsInline
        onClick={() => setPaused((value) => !value)}
      />

      <div className="video-overlay" />

      <header className="top-bar">
        <div className="brand-block">
          <p className="eyebrow">For You</p>
          <h1>Bharat Tok</h1>
        </div>
        <button className="live-pill" type="button">
          Live
        </button>
      </header>

      <div className="video-meta">
        <div className="creator">
          <div className="avatar">{item.creator[0]}</div>
          <div>
            <h2>{item.handle}</h2>
            <p>{item.creator}</p>
          </div>
        </div>

        <p className="caption">{item.caption}</p>
        <p className="song">Track: {item.song}</p>
      </div>

      <aside className="video-actions">
        <button className="profile-ring" type="button">
          <span>{item.creator[0]}</span>
        </button>
        <button
          className={`icon-button${liked ? " active" : ""}`}
          type="button"
          onClick={() => setLiked((value) => !value)}
        >
          <span>{liked ? "Like" : "Love"}</span>
          <strong>{item.likes}</strong>
        </button>
        <IconButton icon="Chat" count={item.comments} />
        <IconButton icon="Share" count={item.shares} />
        <button className="icon-button" type="button" onClick={() => setPaused((value) => !value)}>
          <span>{paused ? "Play" : "Pause"}</span>
          <strong>{paused ? "Play" : "Pause"}</strong>
        </button>
        <button className="mini-disc" type="button">
          Vinyl
        </button>
      </aside>

      {paused ? <div className="paused-badge">Paused</div> : null}
    </article>
  );
}

function HomeScreen({ activeId, feedRef, user }) {
  return (
    <>
      <div className="feed" ref={feedRef}>
        {videos.map((item) => (
          <section key={item.id} data-id={item.id} className="snap-panel">
            <VideoCard item={item} isActive={activeId === item.id} />
          </section>
        ))}
      </div>

      <div className="user-chip">
        <span>{user?.email || "Signed in"}</span>
      </div>
    </>
  );
}

function DiscoverScreen() {
  return (
    <section className="page page-discover">
      <div className="page-header">
        <p className="eyebrow">Discover</p>
        <h2>What India is watching</h2>
      </div>

      <div className="discover-search">Search creators, songs, and hashtags</div>

      <div className="discover-grid">
        {discoverCards.map((card) => (
          <article key={card.title} className="discover-card">
            <p>{card.tag}</p>
            <h3>{card.title}</h3>
            <span>{card.stat}</span>
          </article>
        ))}
      </div>
    </section>
  );
}

function InboxScreen() {
  return (
    <section className="page">
      <div className="page-header">
        <p className="eyebrow">Inbox</p>
        <h2>Messages and updates</h2>
      </div>

      <div className="thread-list">
        {inboxThreads.map((thread) => (
          <article key={thread.id} className="thread-card">
            <div className="thread-avatar">{thread.name[0]}</div>
            <div className="thread-body">
              <strong>{thread.name}</strong>
              <p>{thread.message}</p>
            </div>
            <span>{thread.time}</span>
          </article>
        ))}
      </div>
    </section>
  );
}

function ProfileScreen({ user, onLogout }) {
  const displayName = user?.displayName || user?.email?.split("@")[0] || "Creator";
  const firstChar = displayName[0]?.toUpperCase() || "C";

  return (
    <section className="page">
      <div className="profile-hero">
        <div className="profile-avatar-large">{firstChar}</div>
        <h2>{displayName}</h2>
        <p>{user?.email}</p>
      </div>

      <div className="profile-stats">
        <article>
          <strong>42</strong>
          <span>Posts</span>
        </article>
        <article>
          <strong>12.4K</strong>
          <span>Followers</span>
        </article>
        <article>
          <strong>289K</strong>
          <span>Likes</span>
        </article>
      </div>

      <div className="profile-card">
        <p className="eyebrow">Creator Studio</p>
        <h3>Keep your account active</h3>
        <p>Reply to comments, post a fresh clip, and track your next viral trend.</p>
      </div>

      <button className="logout-button" type="button" onClick={onLogout}>
        Logout
      </button>
    </section>
  );
}

function CameraModal({ onClose }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraError, setCameraError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function startCamera() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError("Camera preview is not available on this device.");
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user" },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        setCameraError("Camera permission was denied or no camera is available.");
      }
    }

    startCamera();

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  return (
    <div className="camera-modal">
      <div className="camera-panel">
        <div className="camera-topbar">
          <p className="eyebrow">Create</p>
          <button className="camera-close" type="button" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="camera-preview-shell">
          {cameraError ? (
            <div className="camera-fallback">
              <h3>Camera preview unavailable</h3>
              <p>{cameraError}</p>
            </div>
          ) : (
            <video ref={videoRef} className="camera-preview" autoPlay muted playsInline />
          )}
        </div>

        <div className="camera-controls">
          <button className="camera-ghost" type="button">
            Gallery
          </button>
          <button className="camera-shutter" type="button" aria-label="Capture" />
          <button className="camera-ghost" type="button">
            Effects
          </button>
        </div>
      </div>
    </div>
  );
}

function AppShell({ activeId, currentTab, feedRef, onLogout, onOpenCamera, onTabChange, user }) {
  return (
    <main className="app-shell">
      <section className={`phone-frame${currentTab === "home" ? "" : " phone-frame-page"}`}>
        {currentTab === "home" ? <HomeScreen activeId={activeId} feedRef={feedRef} user={user} /> : null}
        {currentTab === "discover" ? <DiscoverScreen /> : null}
        {currentTab === "inbox" ? <InboxScreen /> : null}
        {currentTab === "profile" ? <ProfileScreen user={user} onLogout={onLogout} /> : null}

        <nav className="bottom-nav">
          <button
            className={`nav-item${currentTab === "home" ? " active" : ""}`}
            type="button"
            onClick={() => onTabChange("home")}
          >
            Home
          </button>
          <button
            className={`nav-item${currentTab === "discover" ? " active" : ""}`}
            type="button"
            onClick={() => onTabChange("discover")}
          >
            Discover
          </button>
          <button className="create-button" type="button" onClick={onOpenCamera}>
            +
          </button>
          <button
            className={`nav-item${currentTab === "inbox" ? " active" : ""}`}
            type="button"
            onClick={() => onTabChange("inbox")}
          >
            Inbox
          </button>
          <button
            className={`nav-item${currentTab === "profile" ? " active" : ""}`}
            type="button"
            onClick={() => onTabChange("profile")}
          >
            Profile
          </button>
        </nav>
      </section>
    </main>
  );
}

export default function App() {
  const feedRef = useRef(null);
  const [activeId, setActiveId] = useState(videos[0].id);
  const [currentTab, setCurrentTab] = useState("home");
  const [cameraOpen, setCameraOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [busy, setBusy] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [infoMessage, setInfoMessage] = useState("");

  useEffect(() => {
    if (!hasFirebaseConfig || !auth) {
      setBusy(false);
      return undefined;
    }

    let cancelled = false;
    let unsubscribe = () => {};

    getRedirectResult(auth)
      .catch((error) => {
        if (!cancelled) {
          setErrorMessage(error.message);
        }
      })
      .finally(() => {
        unsubscribe = onAuthStateChanged(auth, (nextUser) => {
          if (!cancelled) {
            setUser(nextUser);
            setBusy(false);
          }
        });
      });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user || currentTab !== "home") {
      return undefined;
    }

    const root = feedRef.current;

    if (!root) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visible) {
          setActiveId(visible.target.dataset.id);
        }
      },
      {
        root,
        threshold: [0.5, 0.75, 0.9],
      },
    );

    const cards = root.querySelectorAll("[data-id]");
    cards.forEach((card) => observer.observe(card));

    return () => observer.disconnect();
  }, [user, currentTab]);

  async function handleEmailAuth({ email, password, mode }) {
    if (!auth) {
      return;
    }

    setBusy(true);
    setErrorMessage("");
    setInfoMessage("");

    try {
      if (mode === "signup") {
        await createUserWithEmailAndPassword(auth, email, password);
        setInfoMessage("Account created. You are now signed in.");
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogleAuth() {
    if (!auth || !googleProvider) {
      return;
    }

    setBusy(true);
    setErrorMessage("");
    setInfoMessage("");

    try {
      const shouldRedirect =
        Capacitor.isNativePlatform() || window.matchMedia("(max-width: 768px)").matches;

      if (shouldRedirect) {
        setInfoMessage("Redirecting to Google...");
        await signInWithRedirect(auth, googleProvider);
        return;
      }

      await signInWithPopup(auth, googleProvider);
      setBusy(false);
    } catch (error) {
      setErrorMessage(error.message);
      setBusy(false);
    }
  }

  async function handleLogout() {
    if (!auth) {
      return;
    }

    await signOut(auth);
  }

  if (!user) {
    return (
      <AuthScreen
        busy={busy}
        errorMessage={errorMessage}
        infoMessage={infoMessage}
        onEmailAuth={handleEmailAuth}
        onGoogleAuth={handleGoogleAuth}
      />
    );
  }

  return (
    <>
      <AppShell
        activeId={activeId}
        currentTab={currentTab}
        feedRef={feedRef}
        onLogout={handleLogout}
        onOpenCamera={() => setCameraOpen(true)}
        onTabChange={setCurrentTab}
        user={user}
      />
      {cameraOpen ? <CameraModal onClose={() => setCameraOpen(false)} /> : null}
    </>
  );
}
