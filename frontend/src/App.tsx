import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import LandingScene, { DiagramSample } from "./components/landing/LandingScene";
import "./landing.css";
import "./auth.css";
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
        <img src={import.meta.env.BASE_URL + "designmind-mark.svg"} width="24" height="24" alt="" />
      </div>
      <img
        className="brand-name brand-wordmark"
        src={import.meta.env.BASE_URL + "designmind-wordmark.svg"}
        alt="DesignMind"
      />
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

function SparkIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M10 2c.4 4.5 2.8 7 7 7-4.2 0-6.6 2.5-7 7-.4-4.5-2.8-7-7-7 4.2 0 6.6-2.5 7-7Z" />
    </svg>
  );
}

const workflow = [
  {
    title: "Describe the idea",
    detail: "Write what you want to map in plain language.",
    preview: "Map the steps from creating an account to opening a workspace.",
  },
  {
    title: "Let AI find the structure",
    detail: "DesignMind identifies the steps and how they relate.",
    preview: "Account creation → Email verification → Workspace access",
  },
  {
    title: "Generate the diagram",
    detail: "See the steps and connections on the canvas.",
    preview: "A flowchart with three connected steps",
  },
  {
    title: "Refine and share",
    detail: "Review the visual and share it with your team.",
    preview: "Account onboarding · Flowchart",
  },
];

const homeEntryKey = "designmind:home-entry";
const homeEntryDuration = 1500;

function HomeEntry() {
  const [visible, setVisible] = useState(() => {
    if (window.location.hash || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return false;
    }

    try {
      return window.sessionStorage.getItem(homeEntryKey) === null;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!visible) return;

    try {
      window.sessionStorage.setItem(homeEntryKey, "seen");
    } catch {
      // The current animation can still finish if storage becomes unavailable.
    }

    const dismiss = () => setVisible(false);
    const timer = window.setTimeout(dismiss, homeEntryDuration);
    window.addEventListener("keydown", dismiss);
    window.addEventListener("pointerdown", dismiss);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", dismiss);
      window.removeEventListener("pointerdown", dismiss);
    };
  }, [visible]);

  return visible ? (
    <div
      className="dm-entry"
      aria-hidden="true"
      style={{ animationDuration: homeEntryDuration + "ms" }}
    >
      <div className="dm-entry-lockup dm-logo">
        <DesignMindLogo compact />
      </div>
    </div>
  ) : null;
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
  const [activeStep, setActiveStep] = useState(0);
  const start = () => onNavigate("signup");
  const logoutText = logoutPending ? "Signing out..." : "Log out";
  const step = workflow[activeStep];

  return (
    <div className="dm-page">
      <HomeEntry />
      <header className="dm-header">
        <div className="dm-header-inner dm-shell">
          <a className="dm-logo" href="/" aria-label="DesignMind home">
            <DesignMindLogo compact />
          </a>
          <nav className="dm-nav" aria-label="Main navigation">
            <a href="#features">Features</a>
            <a href="#how-it-works">How it works</a>
          </nav>
          <div className="dm-header-actions">
            {isAuthenticated ? (
              <button
                className="dm-button dm-outline"
                type="button"
                onClick={onLogout}
                disabled={logoutPending}
              >
                {logoutText}
              </button>
            ) : (
              <>
                <button className="dm-login" type="button" onClick={() => onNavigate("login")}>
                  Log in
                </button>
                <button className="dm-button dm-outline" type="button" onClick={start}>
                  Get started <ArrowIcon />
                </button>
              </>
            )}
          </div>
        </div>
      </header>
      <main>
        {sessionError && (
          <p className="landing-session-error" role="alert">
            {sessionError}
          </p>
        )}
        <section className="dm-hero dm-shell" aria-labelledby="dm-hero-title">
          <div className="dm-hero-copy">
            <p className="dm-kicker dm-mono">AI diagram workspace</p>
            <h1 id="dm-hero-title">
              Give ideas
              <br />a <em>visible</em> structure.
            </h1>
            <div className="dm-hero-side">
              <p className="dm-lede">
                Describe what you have in mind. DesignMind turns your words into flowcharts, UML
                diagrams, and system maps you can build on.
              </p>
              <div className="dm-actions">
                <button className="dm-button dm-primary" type="button" onClick={start}>
                  Start creating <ArrowIcon />
                </button>
                <a className="dm-button dm-outline" href="#features">
                  Explore features <span aria-hidden="true">↓</span>
                </a>
              </div>
            </div>
          </div>
          <LandingScene />
        </section>
        <section
          className="dm-section dm-features dm-shell"
          id="features"
          aria-labelledby="dm-features-title"
        >
          <div className="dm-section-index dm-mono">Features</div>
          <div>
            <h2 id="dm-features-title">Make the relationships clear.</h2>
            <div className="dm-feature-list">
              <article>
                <div>
                  <SparkIcon />
                  <h3>Start with your own words</h3>
                  <p>
                    Describe a process or a system in plain language and get a diagram you can
                    refine.
                  </p>
                </div>
                <blockquote>“Map how a new user joins a workspace.”</blockquote>
              </article>
              <article>
                <div>
                  <DiagramIcon />
                  <h3>Map the system</h3>
                  <p>
                    Use flowcharts, UML, and architecture diagrams to show how the parts fit
                    together.
                  </p>
                </div>
                <DiagramSample nodes={["Web client", "Application API", "Database"]} />
              </article>
              <article>
                <div>
                  <ReportIcon />
                  <h3>Give the diagram context</h3>
                  <p>
                    Pair your diagram with a structured report to explain the process and capture
                    decisions.
                  </p>
                </div>
                <div className="dm-report">
                  <p className="dm-mono">Example report outline</p>
                  <ol>
                    <li>Overview</li>
                    <li>Process</li>
                    <li>Next steps</li>
                  </ol>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="dm-section dm-workflow dm-shell" id="how-it-works">
          <div>
            <p className="dm-kicker dm-mono">How it works</p>
            <h2>
              From first thought
              <br /> to finished diagram.
            </h2>
            <p className="dm-lede">
              See how a single prompt becomes a structured visual you can refine.
            </p>
            <button className="dm-button dm-outline" type="button" onClick={start}>
              Make your first diagram <ArrowIcon />
            </button>
          </div>
          <div className="dm-workflow-board">
            <ol aria-label="Workflow steps">
              {workflow.map(({ title, detail }, index) => (
                <li key={title}>
                  <button
                    type="button"
                    aria-pressed={activeStep === index}
                    onClick={() => setActiveStep(index)}
                  >
                    <span className="dm-step-index dm-mono">0{index + 1}</span>
                    <span>
                      <strong>{title}</strong>
                      <span>{detail}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="dm-workflow-example" aria-live="polite" aria-atomic="true">
              <p className="dm-mono">Example · {step.title}</p>
              {activeStep === 2 ? (
                <DiagramSample nodes={["Create account", "Verify email", "Open workspace"]} />
              ) : (
                <p>{step.preview}</p>
              )}
            </div>
          </div>
        </section>
        <section className="dm-final dm-shell">
          <h2>
            Your ideas deserve
            <br /> a clearer vision.
          </h2>
          <p>Start transforming your ideas into intelligent diagrams with DesignMind.</p>
          <button className="dm-button dm-primary" type="button" onClick={start}>
            Start creating <ArrowIcon />
          </button>
        </section>
      </main>
      <footer className="dm-footer">
        <div className="dm-footer-inner dm-shell">
          <div className="dm-footer-brand">
            <a className="dm-logo" href="/" aria-label="DesignMind home">
              <DesignMindLogo compact />
            </a>
            <p>Make your thinking visible.</p>
          </div>
          <nav className="dm-footer-nav" aria-labelledby="dm-footer-explore">
            <h2 className="dm-mono" id="dm-footer-explore">Explore</h2>
            <a href="#features">Features</a>
            <a href="#how-it-works">How it works</a>
          </nav>
          <div className="dm-footer-account">
            <h2 className="dm-mono">Account</h2>
            {isAuthenticated ? (
              <button
                className="dm-button dm-footer-button"
                type="button"
                onClick={onLogout}
                disabled={logoutPending}
              >
                {logoutText}
              </button>
            ) : (
              <button className="dm-button dm-footer-button" type="button" onClick={start}>
                Get started <ArrowIcon />
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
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
  const isSignIn = mode === "login";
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
    <main className={`dm-page dm-auth ${isSignIn ? "dm-signin" : "dm-signup"}`}>
      <header className="dm-signin-header">
        <a className="dm-logo" href="/" aria-label="DesignMind home">
          <DesignMindLogo compact />
        </a>
        <a className="dm-signin-home" href="/">
          Back to home <span aria-hidden="true">↗</span>
        </a>
      </header>
      <section className="auth-panel">
        <div className="auth-container">
          {isSignIn ? (
            <div className="dm-signin-heading">
              <p className="dm-mono">Workspace access</p>
              <h1>Sign in.</h1>
              <p>Enter your email and we'll send you a one-time sign-in code.</p>
            </div>
          ) : (
            <div className="dm-signup-heading dm-signin-heading">
              <p className="dm-mono">Get started with DesignMind</p>
              <h1>Create your account.</h1>
              <p>Enter your name and email. We’ll send a code to verify your address.</p>
            </div>
          )}
          {sessionError && (
            <p className="auth-session-error" role="alert">
              {sessionError}
            </p>
          )}

          <form onSubmit={submit} noValidate>
            {mode === "signup" && (
              <label className="field">
                <span>Full Name</span>
                <div className={`input-shell ${errors.name ? "input-shell--error" : ""}`}>
                  <input
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "sign-up-name-error" : undefined}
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
                {errors.name && <small id="sign-up-name-error">{errors.name}</small>}
              </label>
            )}

            <label className="field">
              <span>Email Address</span>
              <div className={`input-shell ${errors.email ? "input-shell--error" : ""}`}>
                <input
                  type="email"
                  aria-invalid={errors.email ? true : undefined}
                  aria-describedby={
                    errors.email
                      ? isSignIn
                        ? "sign-in-email-error"
                        : "sign-up-email-error"
                      : undefined
                  }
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
              {errors.email && (
                <small id={isSignIn ? "sign-in-email-error" : "sign-up-email-error"}>
                  {errors.email}
                </small>
              )}
            </label>

            {requestError && (
              <p className="auth-api-error" role="alert">
                {requestError}
              </p>
            )}
            <button className="primary-button auth-submit" type="submit" disabled={requestPending}>
              {requestPending ? (
                <>
                  <i className="spinner" /> Sending code...
                </>
              ) : (
                <>
                  {isSignIn ? "Send sign-in code" : "Sign Up"} <ArrowIcon />
                </>
              )}
            </button>
          </form>

          {!isSignIn && (
            <div className="trust-row">
              <span>
                <i>✓</i>No password required
              </span>
              <span>
                <i>✓</i>Secure OTP access
              </span>
            </div>
          )}

          <div className="switch-mode">
            <span>{mode === "signup" ? "Already have an account?" : "Don’t have an account?"}</span>
            <button
              type="button"
              onClick={() => switchMode(mode === "signup" ? "login" : "signup")}
            >
              {mode === "signup" ? "Login" : "Sign Up"}
            </button>
          </div>
        </div>
      </section>
      {isSignIn ? (
        <figure className="dm-signin-drawing dm-canvas">
          <figcaption className="dm-mono">
            Email verification <span aria-hidden="true">⊕</span>
          </figcaption>
          <ol className="dm-signin-steps">
            <li aria-current={!showOtp ? "step" : undefined}>
              <span>01</span>
              <strong>Enter your email</strong>
            </li>
            <li aria-current={showOtp ? "step" : undefined}>
              <span>02</span>
              <strong>Verify the code</strong>
            </li>
            <li>
              <span>03</span>
              <strong>Open your workspace</strong>
            </li>
          </ol>
          <p className="dm-mono">No password required</p>
        </figure>
      ) : (
        <section className="dm-signup-intro" aria-labelledby="signup-intro-title">
          <h2 id="signup-intro-title">
            Give your ideas
            <br /> a <em>structure.</em>
          </h2>
          <p>Turn a few lines of text into a diagram that makes the steps and connections clear.</p>
          <figure className="dm-signup-figure">
            <figcaption className="dm-mono">
              Prompt to flowchart <span aria-hidden="true">⊕</span>
            </figcaption>
            <blockquote>
              “Show how a draft moves from writing to review and publication.”
            </blockquote>
            <div className="dm-canvas">
              <DiagramSample nodes={["Write a draft", "Review", "Publish"]} />
            </div>
          </figure>
        </section>
      )}
      <footer className="dm-signin-footer dm-mono">
        © 2025 DesignMind <span>Privacy / Terms</span>
      </footer>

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
  const [hasGenerated, setHasGenerated] = useState(false);
  const [generationError, setGenerationError] = useState("");

  useEffect(() => {
    getSampleDiagram().then(setDiagram);
  }, []);

  const generateDiagram = async (prompt: string) => {
    console.log("User prompt:", prompt);

    setLoading(true);
    setGenerationError("");
    setSelectedNode(null);

    try {
      const result = await generateDiagramApi(prompt);
      setDiagram(result);
      setHasGenerated(true);
    } catch (error) {
      console.error("Unable to load diagram:", error);
      setGenerationError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  if (!diagram) {
    return (
      <div className="editor-loading" role="status">
        Loading DesignMind...
      </div>
    );
  }

  return (
    <main className="dm-page design-editor">
      <header className="editor-header">
        <div className="editor-brand">
          <div className="dm-logo">
            <DesignMindLogo compact />
          </div>
          <h1>Diagram Studio</h1>
        </div>

        <div className="editor-header-right">
          <span className="editor-status dm-mono" aria-live="polite">
            <i aria-hidden="true" />{" "}
            {loading ? "Generating diagram" : hasGenerated ? "Generated diagram" : "Sample diagram"}
          </span>

          <a href="/" className="editor-home-link">
            Back to home <ArrowIcon />
          </a>
        </div>
      </header>

      <section className="editor-main">
        <aside className="editor-left" aria-labelledby="studio-prompt-heading">
          <PromptInput onGenerate={generateDiagram} loading={loading} />
          {generationError && (
            <p className="editor-generation-error" role="alert">
              {generationError}
            </p>
          )}
        </aside>

        <section className="editor-center" aria-labelledby="studio-diagram-title">
          <DiagramCanvas diagram={diagram} onSelectNode={setSelectedNode} />
        </section>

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
