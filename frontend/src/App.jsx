import { useState } from "react";
import Dashboard from "./components/Dashboard.jsx";

const EMPTY_FORM = { username: "", password: "" };

function getSavedSession() {
  const accessToken = window.localStorage.getItem("housesystem.accessToken");
  const username = window.localStorage.getItem("housesystem.username");

  return accessToken && username ? { accessToken, username } : null;
}

export default function App() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState(EMPTY_FORM);
  const [session, setSession] = useState(getSavedSession);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isRegistering = mode === "register";

  function changeMode(nextMode) {
    setMode(nextMode);
    setForm(EMPTY_FORM);
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    let response;
    try {
      response = await fetch(
        `/api/auth/${isRegistering ? "register" : "login"}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: form.username.trim(),
            password: form.password,
          }),
        },
      );
    } catch {
      setError("We couldn't connect to the server. Check your connection and try again.");
      setIsSubmitting(false);
      return;
    }

    let result;
    try {
      result = await response.json();
    } catch {
      setError("The server returned an unreadable response. Please try again.");
      setIsSubmitting(false);
      return;
    }

    if (!response.ok) {
      setError(result.error || "We couldn't complete your request. Please try again.");
      setIsSubmitting(false);
      return;
    }

    if (!result.accessToken || !result.username) {
      setError("The server returned an unexpected response. Please try again.");
      setIsSubmitting(false);
      return;
    }

    try {
      window.localStorage.setItem("housesystem.accessToken", result.accessToken);
      window.localStorage.setItem("housesystem.username", result.username);
    } catch {
      setIsSubmitting(false);
      setError("Your account is ready, but this browser couldn't save your session.");
      return;
    }

    setSession({ accessToken: result.accessToken, username: result.username });
    setForm(EMPTY_FORM);
    setIsSubmitting(false);
  }

  function handleSignOut() {
    window.localStorage.removeItem("housesystem.accessToken");
    window.localStorage.removeItem("housesystem.username");
    setSession(null);
    setMode("login");
    setError("");
  }

  if (session) {
    return <Dashboard username={session.username} onSignOut={handleSignOut} />;
  }

  return (
    <main className="auth-page">
      <section className="welcome-panel" aria-label="About HouseShare">
        <a className="brand" href="/" aria-label="HouseShare home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <path d="M4.5 14.2 16 4.8l11.5 9.4v12.3H18.8v-8.2h-5.6v8.2H4.5V14.2Z" />
              <path d="M22.4 8.9V5.8h3.1v5.6" />
            </svg>
          </span>
          <span>house<span className="brand-light">share</span></span>
        </a>

        <div className="welcome-copy">
          <span className="eyebrow"><span /> A better way to live together</span>
          <h1>Find your place.<br />Meet your people.</h1>
          <p>
            Good homes are made even better by the people you share them with.
            Let’s find yours.
          </p>
        </div>

        <div className="home-illustration" aria-hidden="true">
          <div className="sun" />
          <div className="landscape landscape-back" />
          <div className="landscape landscape-front" />
          <div className="house-illustration">
            <div className="roof" />
            <div className="house-body">
              <div className="window window-left"><span /><span /></div>
              <div className="window window-right"><span /><span /></div>
              <div className="door"><span /></div>
            </div>
          </div>
          <div className="plant plant-one"><i /><i /><i /><b /></div>
          <div className="plant plant-two"><i /><i /><i /><b /></div>
          <div className="path" />
        </div>

        <div className="welcome-footer">
          <span>Make room for good things.</span>
          <span className="footer-dots" aria-hidden="true"><i /><i /><i /></span>
        </div>
      </section>

      <section className="form-panel" aria-label={isRegistering ? "Create your account" : "Sign in"}>
        <div className="form-wrap">
          <>
              <div className="mobile-brand">
                <span className="brand-mark" aria-hidden="true">
                  <svg viewBox="0 0 32 32" fill="none">
                    <path d="M4.5 14.2 16 4.8l11.5 9.4v12.3H18.8v-8.2h-5.6v8.2H4.5V14.2Z" />
                    <path d="M22.4 8.9V5.8h3.1v5.6" />
                  </svg>
                </span>
                <span>house<span className="brand-light">share</span></span>
              </div>
              <div className="form-heading">
                <span className="form-kicker">{isRegistering ? "YOUR NEXT CHAPTER" : "WELCOME BACK"}</span>
                <h2>{isRegistering ? "Create your account" : "Sign in to HouseShare"}</h2>
                <p>
                  {isRegistering
                    ? "A great place to call home starts here."
                    : "Good to see you again. Let’s get you home."}
                </p>
              </div>

              <div className="mode-switch" role="group" aria-label="Account action">
                <button
                  type="button"
                  aria-pressed={!isRegistering}
                  className={!isRegistering ? "active" : ""}
                  onClick={() => changeMode("login")}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  aria-pressed={isRegistering}
                  className={isRegistering ? "active" : ""}
                  onClick={() => changeMode("register")}
                >
                  Create account
                </button>
              </div>

              <form className="auth-form" onSubmit={handleSubmit}>
                <label htmlFor="username">Username</label>
                <div className="input-wrap">
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="12" cy="8" r="3.5" />
                    <path d="M5 20c.7-3.5 3.1-5.3 7-5.3s6.3 1.8 7 5.3" />
                  </svg>
                  <input
                    id="username"
                    name="username"
                    type="text"
                    autoComplete="username"
                    placeholder="Your username"
                    minLength={isRegistering ? 3 : undefined}
                    maxLength={50}
                    value={form.username}
                    onChange={(event) => setForm({ ...form, username: event.target.value })}
                    required
                  />
                </div>

                <div className="password-label">
                  <label htmlFor="password">Password</label>
                </div>
                <div className="input-wrap">
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <rect x="4.5" y="10" width="15" height="10" rx="2" />
                    <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v2" />
                  </svg>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete={isRegistering ? "new-password" : "current-password"}
                    placeholder={isRegistering ? "At least 8 characters" : "Your password"}
                    minLength={isRegistering ? 8 : undefined}
                    maxLength={72}
                    value={form.password}
                    onChange={(event) => setForm({ ...form, password: event.target.value })}
                    required
                  />
                </div>
                {isRegistering && (
                  <p className="field-hint">Use 8 or more characters for your password.</p>
                )}

                {error && <p className="form-error" role="alert">{error}</p>}

                <button className="primary-button" type="submit" disabled={isSubmitting}>
                  {isSubmitting
                    ? (isRegistering ? "Creating account…" : "Signing in…")
                    : (isRegistering ? "Create account" : "Sign in")}
                  {!isSubmitting && <span aria-hidden="true">→</span>}
                </button>
              </form>

              <p className="form-terms">Secure sign-in for your HouseShare account.</p>
          </>
        </div>
        <span className="copyright">HouseShare. Find a place to belong.</span>
      </section>
    </main>
  );
}
