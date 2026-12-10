import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import {
  checkSession,
  getErrorMessage,
  logout,
  requestOtp,
  verifyOtp,
} from "./authApi";
import type { Node } from "@xyflow/react";

import DiagramCanvas from "./components/diagram/DiagramCanvas";
import PromptInput from "./components/editor/PromptInput";
import EditorSidebar from "./components/editor/EditorSidebar";
import {
  generateDiagram as generateDiagramApi,
  getSampleDiagram,
} from "./services/diagramApi";
import type { DiagramData } from "./types/diagram.types";

type AuthMode = "login" | "signup";
type AppRoute = "home" | "app" | AuthMode;
type OtpStatus = "idle" | "error" | "loading" | "success";

function DesignMindLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`brand ${compact ? "brand--compact" : ""}`}>
      <div className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 52 52" fill="none">
          <path d="M17 13.5 26 8l9 5.5v10L26 29l-9-5.5v-10Z" />
          <path d="M10 31.5 19 26l9 5.5v10L19 47l-9-5.5v-10Zm24-3 8-4.5v10l-8 4.5v-10Z" />
          <circle cx="26" cy="18.5" r="2.6" />
          <circle cx="19" cy="36.5" r="2.6" />
          <circle cx="42" cy="24" r="2.6" />
          <path d="m28.3 20 11.4 3M24.4 27.8 20.6 34" />
        </svg>
      </div>
      <span className="brand-name">DesignMind</span>
    </div>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M4 10h12m-4-4 4 4-4 4" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M3 5.5A1.5 1.5 0 0 1 4.5 4h11A1.5 1.5 0 0 1 17 5.5v9a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 14.5v-9Z" />
      <path d="m4 6 6 4 6-4" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="10" cy="7" r="3" />
      <path d="M4.5 16c.6-2.7 2.4-4 5.5-4s4.9 1.3 5.5 4" />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M10 2c.4 4.5 2.8 7 7 7-4.2 0-6.6 2.5-7 7-.4-4.5-2.8-7-7-7 4.2 0 6.6-2.5 7-7Z" />
    </svg>
  );
}

function DiagramArtwork() {
  return (
    <div className="artwork" aria-hidden="true">
      <div className="art-glow art-glow--one" />
      <div className="art-glow art-glow--two" />
      <svg className="connector-map" viewBox="0 0 620 620" fill="none">
        <path d="M108 153h80c28 0 38 19 38 40v23c0 23 15 38 38 38h85" />
        <path d="M352 156v55c0 25 17 43 42 43h113" />
        <path d="M178 394h50c20 0 34-14 34-34v-22c0-24 15-41 39-41h54" />
        <path d="M397 300v74c0 22-15 37-37 37h-61" />
        <path d="M397 375c0 34 19 55 52 55h60" />
        <circle cx="108" cy="153" r="4" fill="#A5B4FC" />
        <circle cx="507" cy="254" r="4" fill="#C4B5FD" />
        <circle cx="509" cy="430" r="4" fill="#93C5FD" />
      </svg>

      <div className="ai-card">
        <div className="ai-card__top">
          <span className="mini-spark">
            <SparkIcon />
          </span>
          <span>AI is generating</span>
          <span className="live-dot" />
        </div>
        <div className="prompt-lines">
          <span />
          <span />
          <span />
        </div>
        <div className="mini-flow">
          <div className="flow-node flow-node--start">Idea</div>
          <div className="flow-line">
            <i />
          </div>
          <div className="flow-node flow-node--decision">AI</div>
          <div className="flow-line">
            <i />
          </div>
          <div className="flow-node flow-node--end">Design</div>
        </div>
      </div>

      <div className="floating-card floating-card--uml">
        <span className="floating-label">UML CLASS</span>
        <div className="uml-box">
          <b>Diagram</b>
          <span>+ generate()</span>
          <span>+ export()</span>
        </div>
      </div>

      <div className="floating-card floating-card--report">
        <div className="report-icon">
          <svg viewBox="0 0 20 20" fill="none">
            <path d="M5 2.5h7l3 3v12H5v-15Z" />
            <path d="M12 2.5v3h3M7.5 10h5m-5 3h5" />
          </svg>
        </div>
        <div>
          <b>Report ready</b>
          <span>24 sections generated</span>
        </div>
        <span className="check">✓</span>
      </div>

      <div className="floating-card floating-card--types">
        <span className="type-dot type-dot--blue" />
        <span>Sequence</span>
        <span className="type-dot type-dot--purple" />
        <span>Architecture</span>
      </div>
    </div>
  );
}

function LandingPage({
  isAuthenticated,
  logoutPending,
  sessionError,
  onLogout,
  onNavigate,
}: {
  isAuthenticated: boolean;
  logoutPending: boolean;
  sessionError: string;
  onLogout: () => void;
  onNavigate: (next: AuthMode) => void;
}) {
  return (
    <main className="landing-page">
      <header className="landing-header">
        <a className="landing-logo" href="/" aria-label="DesignMind home">
          <DesignMindLogo compact />
        </a>
        <nav className="landing-nav" aria-label="Main navigation">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
        </nav>
        <div className="landing-header-actions">
          {isAuthenticated ? (
            <button
              className="landing-header-cta"
              type="button"
              onClick={onLogout}
              disabled={logoutPending}
            >
              {logoutPending ? "Signing out..." : "Log out"}
            </button>
          ) : (
            <>
              <button
                className="landing-signin"
                type="button"
                onClick={() => onNavigate("login")}
              >
                Log in
              </button>
              <button
                className="landing-header-cta"
                type="button"
                onClick={() => onNavigate("signup")}
              >
                Get started <ArrowIcon />
              </button>
            </>
          )}
        </div>
      </header>
      {sessionError && (
        <p className="landing-session-error" role="alert">
          {sessionError}
        </p>
      )}

      <section className="landing-hero">
        <div className="landing-hero-copy">
          <div className="pill">
            <SparkIcon /> AI-POWERED VISUAL THINKING
          </div>
          <h1>
            Big ideas deserve a <span>clearer picture.</span>
          </h1>
          <p>
            Turn a simple prompt into polished diagrams, system architecture,
            and structured reports. Think clearly, create faster, and bring your
            next idea to life.
          </p>
          <div className="landing-hero-actions">
            <button
              className="primary-button landing-primary"
              type="button"
              onClick={() => onNavigate("signup")}
            >
              Start creating free <ArrowIcon />
            </button>
            <a className="landing-secondary" href="#how-it-works">
              See how it works <span>↓</span>
            </a>
          </div>
          <div className="landing-proof">
            <span className="landing-proof-icon">
              <SparkIcon />
            </span>
            <span>From first thought to finished diagram—in seconds.</span>
          </div>
        </div>

        <div className="landing-preview">
          <div className="landing-preview-top">
            <div>
              <span className="landing-preview-label">DESIGNMIND STUDIO</span>
              <strong>Your ideas, in motion</strong>
            </div>
            <span className="landing-preview-status">
              <i /> LIVE PREVIEW
            </span>
          </div>
          <DiagramArtwork />
          <div className="landing-preview-bottom">
            <span>
              <i className="type-dot type-dot--blue" /> Flowcharts
            </span>
            <span>
              <i className="type-dot type-dot--purple" /> UML &amp; systems
            </span>
            <span className="landing-preview-generated">
              <SparkIcon /> AI generated
            </span>
          </div>
        </div>
      </section>

      <section className="landing-features" id="features">
        <div className="landing-section-heading">
          <span className="eyebrow">MADE FOR YOUR NEXT BIG IDEA</span>
          <h2>Less blank page. More breakthrough.</h2>
          <p>
            Everything you need to move from rough thought to ready-to-share
            work.
          </p>
        </div>
        <div className="landing-feature-grid">
          <article className="landing-feature-card">
            <span className="landing-feature-icon landing-feature-icon--blue">
              <SparkIcon />
            </span>
            <h3>Describe it. See it.</h3>
            <p>
              Write what you have in mind and let AI shape it into a clear
              visual starting point.
            </p>
          </article>
          <article className="landing-feature-card">
            <span className="landing-feature-icon landing-feature-icon--violet">
              <DiagramIcon />
            </span>
            <h3>Make complexity click.</h3>
            <p>
              Map workflows, UML, and system architecture in a format everyone
              can follow.
            </p>
          </article>
          <article className="landing-feature-card">
            <span className="landing-feature-icon landing-feature-icon--green">
              <ReportIcon />
            </span>
            <h3>Share the whole story.</h3>
            <p>
              Bring your diagrams together with structured reports that keep
              teams aligned.
            </p>
          </article>
        </div>
      </section>

      <section className="landing-workflow" id="how-it-works">
        <div className="landing-workflow-copy">
          <span className="eyebrow">A SIMPLE WAY TO GET THERE</span>
          <h2>From “what if?” to “there it is.”</h2>
          <p>
            Spend less time setting things up and more time making your best
            ideas real.
          </p>
          <button
            className="landing-workflow-cta"
            type="button"
            onClick={() => onNavigate("signup")}
          >
            Make your first diagram <ArrowIcon />
          </button>
        </div>
        <div className="landing-steps">
          <article className="landing-step">
            <span>01</span>
            <div>
              <h3>Start with a prompt</h3>
              <p>Share your idea in plain language.</p>
            </div>
          </article>
          <article className="landing-step">
            <span>02</span>
            <div>
              <h3>Let AI map it out</h3>
              <p>Get a structured visual you can build on.</p>
            </div>
          </article>
          <article className="landing-step">
            <span>03</span>
            <div>
              <h3>Refine and share</h3>
              <p>Polish your work and bring everyone along.</p>
            </div>
          </article>
        </div>
      </section>

      <footer className="landing-footer">
        <DesignMindLogo compact />
        <span>Make your thinking visible.</span>
        {isAuthenticated ? (
          <button type="button" onClick={onLogout} disabled={logoutPending}>
            {logoutPending ? "Signing out..." : "Log out"}
          </button>
        ) : (
          <button type="button" onClick={() => onNavigate("signup")}>
            Get started <ArrowIcon />
          </button>
        )}
      </footer>
    </main>
  );
}

function DiagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="4" width="6" height="5" rx="1.5" />
      <rect x="14.5" y="15" width="6" height="5" rx="1.5" />
      <path d="M9.5 6.5h3a2 2 0 0 1 2 2v3a2 2 0 0 0 2 2h1M6.5 9v7.5h8" />
    </svg>
  );
}

function ReportIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 3.5h7l4 4v13H7v-17Z" />
      <path d="M14 3.5v4h4M10 12h5m-5 4h5" />
    </svg>
  );
}

function OtpModal({
  name,
  email,
  mode,
  onClose,
  onVerified,
  onContinue,
}: {
  name: string;
  email: string;
  mode: AuthMode;
  onClose: () => void;
  onVerified: () => void;
  onContinue: () => void;
}) {
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [status, setStatus] = useState<OtpStatus>("idle");
  const [message, setMessage] = useState("");
  const [countdown, setCountdown] = useState(30);
  const [resending, setResending] = useState(false);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    inputs.current[0]?.focus();
    const timer = window.setInterval(() => {
      setCountdown((value) => (value > 0 ? value - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const setDigit = (index: number, value: string) => {
    const nextValue = value.replace(/\D/g, "").slice(-1);
    setDigits((current) =>
      current.map((digit, i) => (i === index ? nextValue : digit)),
    );
    if (status === "error") {
      setStatus("idle");
      setMessage("");
    }
    if (nextValue && index < 5) inputs.current[index + 1]?.focus();
  };

  const handleKey = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
    if (event.key === "ArrowLeft" && index > 0)
      inputs.current[index - 1]?.focus();
    if (event.key === "ArrowRight" && index < 5)
      inputs.current[index + 1]?.focus();
  };

  const handlePaste = (value: string) => {
    const pasted = value.replace(/\D/g, "").slice(0, 6).split("");
    if (!pasted.length) return;
    setDigits(Array.from({ length: 6 }, (_, index) => pasted[index] ?? ""));
    if (status === "error") {
      setStatus("idle");
      setMessage("");
    }
    inputs.current[Math.min(pasted.length, 6) - 1]?.focus();
  };

  const verify = async () => {
    if (digits.some((digit) => !digit)) {
      setStatus("error");
      setMessage("Enter the complete 6-digit verification code.");
      return;
    }
    setStatus("loading");
    setMessage("");
    try {
      await verifyOtp(mode, { name, email, otp: digits.join("") });
      const authenticated = await checkSession();
      if (!authenticated) {
        throw new Error(
          "The code was accepted, but no signed-in session was found. Please try again.",
        );
      }
      onVerified();
      setStatus("success");
    } catch (error) {
      setStatus("error");
      setMessage(getErrorMessage(error));
    }
  };

  const resend = async () => {
    if (countdown > 0 || resending) return;
    setResending(true);
    setMessage("");
    try {
      await requestOtp(mode, { name, email });
      setDigits(["", "", "", "", "", ""]);
      setCountdown(30);
      setStatus("idle");
      inputs.current[0]?.focus();
    } catch (error) {
      setStatus("error");
      setMessage(getErrorMessage(error));
    } finally {
      setResending(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.currentTarget === event.target) onClose();
      }}
    >
      <section
        className="otp-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="otp-title"
      >
        <button
          className="close-button"
          onClick={onClose}
          aria-label="Close verification dialog"
        >
          ×
        </button>
        {status === "success" ? (
          <div className="success-state">
            <div className="success-ring">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="m6.5 12.5 3.5 3.5 7.5-8" />
              </svg>
            </div>
            <span className="eyebrow">VERIFICATION COMPLETE</span>
            <h2 id="otp-title">
              {mode === "signup" ? "Account created!" : "Welcome back!"}
            </h2>
            <p>
              Your email has been verified successfully. You’re ready to
              continue with DesignMind.
            </p>
            <button className="primary-button" onClick={onContinue}>
              Continue <ArrowIcon />
            </button>
          </div>
        ) : (
          <>
            <div className="modal-icon">
              <MailIcon />
              <span />
            </div>
            <span className="eyebrow">SECURE VERIFICATION</span>
            <h2 id="otp-title">Verify Your Email</h2>
            <p>We’ve sent a verification code to your email address.</p>
            <div className="email-chip">{email}</div>

            <div
              className={`otp-inputs ${status === "error" ? "otp-inputs--error" : ""}`}
            >
              {digits.map((digit, index) => (
                <input
                  key={index}
                  ref={(element) => {
                    inputs.current[index] = element;
                  }}
                  value={digit}
                  onChange={(event) => setDigit(index, event.target.value)}
                  onKeyDown={(event) => handleKey(index, event)}
                  onPaste={(event) => {
                    event.preventDefault();
                    handlePaste(event.clipboardData.getData("text"));
                  }}
                  inputMode="numeric"
                  autoComplete={index === 0 ? "one-time-code" : "off"}
                  aria-label={`Verification digit ${index + 1}`}
                  maxLength={1}
                />
              ))}
            </div>

            <div className="otp-message" aria-live="polite">
              {status === "error" && <span>{message}</span>}
            </div>

            <button
              className="primary-button verify-button"
              onClick={verify}
              disabled={status === "loading" || resending}
            >
              {status === "loading" ? (
                <>
                  <i className="spinner" /> Verifying code...
                </>
              ) : (
                <>
                  Verify &amp; Continue <ArrowIcon />
                </>
              )}
            </button>

            <div className="resend-row">
              <span>Didn’t receive the code?</span>
              <button
                onClick={resend}
                disabled={countdown > 0 || resending || status === "loading"}
              >
                {resending ? "Sending..." : "Resend OTP"}{" "}
                {countdown > 0 && (
                  <b>00:{String(countdown).padStart(2, "0")}</b>
                )}
              </button>
            </div>
            <div className="secure-note">
              <svg viewBox="0 0 16 16" fill="none">
                <rect x="3.5" y="7" width="9" height="6.5" rx="1.5" />
                <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
              </svg>
              Protected by secure email verification
            </div>
          </>
        )}
      </section>
    </div>
  );
}

function AuthScreen({
  mode,
  sessionError,
  onAuthenticated,
  onContinue,
  onNavigate,
}: {
  mode: AuthMode;
  sessionError: string;
  onAuthenticated: () => void;
  onContinue: () => void;
  onNavigate: (next: AuthMode) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [showOtp, setShowOtp] = useState(false);
  const [requestPending, setRequestPending] = useState(false);
  const [requestError, setRequestError] = useState("");

  const switchMode = (next: AuthMode) => {
    setErrors({});
    setRequestError("");
    onNavigate(next);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: { name?: string; email?: string } = {};
    if (mode === "signup" && name.trim().length < 2)
      nextErrors.name = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      nextErrors.email = "Enter a valid email address.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setRequestPending(true);
    setRequestError("");
    try {
      await requestOtp(mode, { name: name.trim(), email: email.trim() });
      setShowOtp(true);
    } catch (error) {
      setRequestError(getErrorMessage(error));
    } finally {
      setRequestPending(false);
    }
  };

  return (
    <main className="auth-screen">
      <section className="auth-visual">
        <div className="visual-grid" />
        <header>
          <DesignMindLogo compact />
        </header>
        <div className="visual-copy">
          <div className="pill">
            <SparkIcon /> AI-POWERED CREATION
          </div>
          <h1>
            From a simple prompt
            <br />
            to a <span>clearer vision.</span>
          </h1>
          <p>
            Transform ideas into polished diagrams, system architecture, and
            structured reports—in seconds.
          </p>
        </div>
        <DiagramArtwork />
        <div className="visual-footer">
          <span>FLOWCHARTS</span>
          <i />
          <span>UML</span>
          <i />
          <span>REPORTS</span>
          <i />
          <span>ARCHITECTURE</span>
        </div>
      </section>

      <section className="auth-panel">
        <div className="mobile-brand">
          <DesignMindLogo compact />
        </div>
        <div className="auth-container">
          <div className="auth-heading" key={mode}>
            <span className="eyebrow">
              {mode === "signup"
                ? "BEGIN YOUR JOURNEY"
                : "GOOD TO SEE YOU AGAIN"}
            </span>
            <h2>
              {mode === "signup" ? "Create Your Account" : "Welcome Back"}
            </h2>
            <p>
              {mode === "signup"
                ? "Start transforming your ideas into intelligent diagrams and reports."
                : "Continue creating amazing diagrams and reports with DesignMind."}
            </p>
          </div>
          {sessionError && (
            <p className="auth-session-error" role="alert">
              {sessionError}
            </p>
          )}

          <form onSubmit={submit} noValidate>
            {mode === "signup" && (
              <label className="field">
                <span>Full Name</span>
                <div
                  className={`input-shell ${errors.name ? "input-shell--error" : ""}`}
                >
                  <UserIcon />
                  <input
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      if (errors.name)
                        setErrors((current) => ({
                          ...current,
                          name: undefined,
                        }));
                    }}
                    placeholder="Enter your full name"
                    autoComplete="name"
                  />
                </div>
                {errors.name && <small>{errors.name}</small>}
              </label>
            )}

            <label className="field">
              <span>Email Address</span>
              <div
                className={`input-shell ${errors.email ? "input-shell--error" : ""}`}
              >
                <MailIcon />
                <input
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (errors.email)
                      setErrors((current) => ({
                        ...current,
                        email: undefined,
                      }));
                  }}
                  placeholder="you@company.com"
                  autoComplete="email"
                />
              </div>
              {errors.email && <small>{errors.email}</small>}
            </label>

            {requestError && (
              <p className="auth-api-error" role="alert">
                {requestError}
              </p>
            )}
            <button
              className="primary-button auth-submit"
              type="submit"
              disabled={requestPending}
            >
              {requestPending ? (
                <>
                  <i className="spinner" /> Sending code...
                </>
              ) : (
                <>
                  {mode === "signup" ? "Sign Up" : "Login"} <ArrowIcon />
                </>
              )}
            </button>
          </form>

          <div className="trust-row">
            <span>
              <i>✓</i>No password required
            </span>
            <span>
              <i>✓</i>Secure OTP access
            </span>
          </div>

          <div className="switch-mode">
            <span>
              {mode === "signup"
                ? "Already have an account?"
                : "Don’t have an account?"}
            </span>
            <button
              type="button"
              onClick={() => switchMode(mode === "signup" ? "login" : "signup")}
            >
              {mode === "signup" ? "Login" : "Sign Up"}
            </button>
          </div>
        </div>
        <footer>
          © 2025 DesignMind <span /> Privacy <span /> Terms
        </footer>
      </section>

      {showOtp && (
        <OtpModal
          name={name.trim()}
          email={email.trim()}
          mode={mode}
          onClose={() => setShowOtp(false)}
          onVerified={onAuthenticated}
          onContinue={() => {
            setShowOtp(false);
            onContinue();
          }}
        />
      )}
    </main>
  );
}

function DesignEditor() {
  const [diagram, setDiagram] = useState<DiagramData | null>(null);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getSampleDiagram().then(setDiagram);
  }, []);

  const generateDiagram = async (prompt: string) => {
    console.log("User prompt:", prompt);

    setLoading(true);
    setSelectedNode(null);

    try {
      const result = await generateDiagramApi(prompt);
      setDiagram(result);
    } catch (error) {
      console.error("Unable to load diagram:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!diagram) {
    return <div className="editor-loading">Loading DesignMind...</div>;
  }

  return (
    <main className="design-editor">
      <header className="editor-header">
        <div className="editor-brand">
          <span className="editor-brand-icon">D</span>
          <strong>DesignMind</strong>
          <span className="editor-header-divider" />
          <span>Diagram Studio</span>
        </div>

        <div className="editor-header-right">
          <span className="editor-status">
            <i /> Sample diagram
          </span>

          <a href="/" className="editor-home-link">
            Back to home
          </a>
        </div>
      </header>

      <section className="editor-main">
        <div className="editor-left">
          <PromptInput onGenerate={generateDiagram} loading={loading} />
        </div>

        <div className="editor-center">
          <DiagramCanvas diagram={diagram} onSelectNode={setSelectedNode} />
        </div>

        <EditorSidebar selectedNode={selectedNode} />
      </section>
    </main>
  );
}

export default function App() {
  const normalizePath = () =>
    window.location.pathname.replace(/\/+$/, "") || "/";
  const getRoute = (): AppRoute => {
    const path = normalizePath();
    if (path === "/signup") return "signup";
    if (path === "/signin") return "login";
    if (path === "/app") return "app";
    return "home";
  };
  const [route, setRoute] = useState<AppRoute>(getRoute);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [sessionError, setSessionError] = useState("");
  const [logoutPending, setLogoutPending] = useState(false);
  const sessionVersion = useRef(0);

  useEffect(() => {
    const path = normalizePath();
    if (
      path !== "/" &&
      path !== "/signin" &&
      path !== "/signup" &&
      path !== "/app"
    ) {
      window.history.replaceState(null, "", "/");
    }

    const handlePopState = () => setRoute(getRoute());
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const version = sessionVersion.current;
    checkSession(controller.signal)
      .then((authenticated) => {
        if (!controller.signal.aborted && sessionVersion.current === version) {
          setIsAuthenticated(authenticated);
          setSessionError("");
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted && sessionVersion.current === version) {
          setSessionError(
            `Unable to check your sign-in status: ${getErrorMessage(error)}`,
          );
        }
      });

    return () => controller.abort();
  }, []);

  const navigate = (next: AppRoute) => {
    const path =
      next === "home"
        ? "/"
        : next === "signup"
          ? "/signup"
          : next === "login"
            ? "/signin"
            : "/app";
    if (normalizePath() !== path) window.history.pushState(null, "", path);
    setRoute(next);
  };

  const handleAuthenticated = () => {
    sessionVersion.current += 1;
    setIsAuthenticated(true);
    setSessionError("");
  };

  const handleLogout = async () => {
    setLogoutPending(true);
    setSessionError("");
    try {
      await logout();
      sessionVersion.current += 1;
      setIsAuthenticated(false);
    } catch (error) {
      setSessionError(`Unable to log out: ${getErrorMessage(error)}`);
    } finally {
      setLogoutPending(false);
    }
  };

  if (route === "app") {
    if (!isAuthenticated) {
      if (normalizePath() !== "/signin") {
        window.history.replaceState(null, "", "/signin");
      }
      return (
        <AuthScreen
          mode="login"
          sessionError={sessionError}
          onAuthenticated={handleAuthenticated}
          onContinue={() => navigate("app")}
          onNavigate={navigate}
        />
      );
    }

    return <DesignEditor />;
  }

  if (route === "home") {
    return (
      <LandingPage
        isAuthenticated={isAuthenticated}
        logoutPending={logoutPending}
        sessionError={sessionError}
        onLogout={handleLogout}
        onNavigate={navigate}
      />
    );
  }
  return (
    <AuthScreen
      mode={route}
      sessionError={sessionError}
      onAuthenticated={handleAuthenticated}
      onContinue={() => navigate("app")}
      onNavigate={navigate}
    />
  );
}
