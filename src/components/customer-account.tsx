"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ShieldIcon } from "@/components/icons";
import {
  customerRequest,
  CustomerApiError,
  type CustomerProfile,
  type CustomerOrder,
} from "@/lib/customer-api";
import { inr } from "@/lib/money";
import styles from "./customer-account.module.css";

type Challenge = {
  challengeId: string;
  expiresInSeconds: number;
  resendAfterSeconds: number;
};
export function CustomerAccount() {
  const params = useSearchParams();
  const next = params.get("next");
  const checkoutReturn = next && /^\/checkout(?:\?|$)/.test(next) ? next : null;
  const [loading, setLoading] = useState(true);
  const [enabled, setEnabled] = useState(false);
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [register, setRegister] = useState(true);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [remaining, setRemaining] = useState(0);
  const [resendAt, setResendAt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [page, setPage] = useState(0);
  const [ordersBusy, setOrdersBusy] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  useEffect(() => {
    let active = true;
    Promise.all([
      customerRequest<{ enabled: boolean }>("/config"),
      customerRequest<CustomerProfile>("/me").catch((error) => {
        if (error instanceof CustomerApiError && error.status === 401)
          return null;
        throw error;
      }),
    ])
      .then(([config, user]) => {
        if (active) {
          setEnabled(config.enabled);
          setProfile(user);
        }
      })
      .catch(() => {
        if (active)
          setMessage(
            "Account services are unavailable. Please try again shortly.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (!resendAt) return;
    const tick = () =>
      setRemaining(Math.max(0, Math.ceil((resendAt - Date.now()) / 1000)));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [resendAt]);
  useEffect(() => {
    if (!profile) return;
    let active = true;
    customerRequest<CustomerOrder[]>("/orders?page=" + page)
      .then((data) => {
        if (active) {
          setOrders(data);
          setOrdersError("");
        }
      })
      .catch((error) => {
        if (active) {
          setOrdersError(
            "We could not load your orders. Try refreshing this page.",
          );
          if (error instanceof CustomerApiError && error.status === 401) {
            setProfile(null);
            setChallenge(null);
            setMessage("Your session expired. Please sign in again.");
          }
        }
      })
      .finally(() => {
        if (active) setOrdersBusy(false);
      });
    return () => {
      active = false;
    };
  }, [profile, page]);
  async function sendCode() {
    setBusy(true);
    setMessage("");
    try {
      const result = await customerRequest<Challenge>("/code", {
        email,
        fullName: register ? name : undefined,
        register,
      });
      setChallenge(result);
      setCode("");
      setResendAt(Date.now() + result.resendAfterSeconds * 1000);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Email could not be sent.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function verify() {
    if (!challenge) return;
    setBusy(true);
    setMessage("");
    try {
      const user = await customerRequest<CustomerProfile>("/verify", {
        challengeId: challenge.challengeId,
        code,
      });
      setProfile(user);
      setChallenge(null);
      setCode("");
      setOrdersBusy(true);
      setPage(0);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "We could not verify this code.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function signOut() {
    setBusy(true);
    setMessage("");
    try {
      await customerRequest("/logout", {});
      setProfile(null);
      setChallenge(null);
      setCode("");
      setOrders([]);
      setPage(0);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not sign out. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className={styles.page}>
      <div className={styles.container}>
        <Link href="/" className={styles.back}>
          ← Continue shopping
        </Link>
        {loading ? (
          <div className={styles.card} role="status">
            Loading your account…
          </div>
        ) : profile ? (
          <>
            <header className={styles.heading}>
              <div>
                <p className={styles.eyebrow}>YOUR LUCA BRASI ACCOUNT</p>
                <h1>Welcome, {profile.fullName}</h1>
                <p>{profile.email}</p>
              </div>
              <button
                className={styles.secondary}
                disabled={busy}
                onClick={() => void signOut()}
              >
                Sign out
              </button>
            </header>
            <div className={styles.verified}>
              <ShieldIcon />
              Email verified · Your account is ready
            </div>
            {checkoutReturn && (
              <Link className={styles.primaryLink} href={checkoutReturn}>
                Return to checkout →
              </Link>
            )}
            <section className={styles.card}>
              <div className={styles.orderHeading}>
                <h2>Your orders</h2>
                <span>Orders placed while signed in</span>
              </div>
              {ordersBusy ? (
                <p role="status">Loading your orders…</p>
              ) : ordersError ? (
                <p role="alert">{ordersError}</p>
              ) : orders.length === 0 ? (
                <div className={styles.empty}>
                  <h3>
                    {page ? "No more orders" : "Your collection starts here"}
                  </h3>
                  <p>
                    Your orders will appear here when you shop while signed in.
                  </p>
                  <Link href="/">Explore the collection →</Link>
                </div>
              ) : (
                <div className={styles.orders}>
                  {orders.map((order) => (
                    <article key={order.orderCode}>
                      <div>
                        <strong>{order.orderCode}</strong>
                        <small>
                          {new Date(order.createdAt).toLocaleDateString(
                            "en-IN",
                            { day: "numeric", month: "short", year: "numeric" },
                          )}
                        </small>
                      </div>
                      <div>
                        <span>{order.paymentStatus.replaceAll("_", " ")}</span>
                        <small>
                          {order.fulfillmentStatus.replaceAll("_", " ")}
                        </small>
                      </div>
                      <strong>{inr.format(order.totalRupees)}</strong>
                      <Link
                        href={
                          "/track-order?orderCode=" +
                          encodeURIComponent(order.orderCode)
                        }
                      >
                        Track order →
                      </Link>
                    </article>
                  ))}
                </div>
              )}
              {(page > 0 || orders.length === 20) && (
                <div className={styles.pagination}>
                  <button
                    disabled={page === 0 || ordersBusy}
                    onClick={() => {
                      setOrdersBusy(true);
                      setOrdersError("");
                      setPage(page - 1);
                    }}
                  >
                    Previous
                  </button>
                  <span>Page {page + 1}</span>
                  <button
                    disabled={orders.length < 20 || ordersBusy}
                    onClick={() => {
                      setOrdersBusy(true);
                      setOrdersError("");
                      setPage(page + 1);
                    }}
                  >
                    Next
                  </button>
                </div>
              )}
              <p className={styles.note}>
                Placed an order as a guest?{" "}
                <Link href="/track-order">
                  Track it using your order reference and contact details.
                </Link>
              </p>
            </section>
          </>
        ) : (
          <div className={styles.authGrid}>
            <aside className={styles.intro}>
              <p className={styles.eyebrow}>THE LUCA BRASI EXPERIENCE</p>
              <h1>
                Your account.
                <br />
                Your collection.
              </h1>
              <p>
                One place for your orders, with a secure code sent straight to
                your email.
              </p>
              <ul>
                <li>Verify your email to activate your account</li>
                <li>Sign in with a one-time code</li>
                <li>See orders placed while signed in</li>
              </ul>
              <Link href="/privacy">How we use your information →</Link>
            </aside>
            <section className={styles.card}>
              {!enabled ? (
                <>
                  <h2>Accounts are temporarily unavailable</h2>
                  <p>
                    Please try again shortly. You can still browse and use guest
                    checkout.
                  </p>
                  <Link href="/">Continue shopping →</Link>
                </>
              ) : challenge ? (
                <>
                  <p className={styles.eyebrow}>CHECK YOUR INBOX</p>
                  <h2>Verify your email</h2>
                  <p>
                    Enter the 6-digit code sent to <strong>{email}</strong>. The
                    code expires in 10 minutes.
                  </p>
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      void verify();
                    }}
                  >
                    <label>
                      Verification code
                      <input
                        name="otp"
                        autoFocus
                        required
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        pattern="[0-9]{6}"
                        maxLength={6}
                        placeholder="000000"
                        value={code}
                        onChange={(event) =>
                          setCode(event.target.value.replace(/\D/g, ""))
                        }
                      />
                    </label>
                    <button className={styles.primary} disabled={busy}>
                      {busy
                        ? "Verifying…"
                        : register
                          ? "Verify & create account"
                          : "Verify & sign in"}
                    </button>
                  </form>
                  <div className={styles.resend}>
                    <button
                      disabled={busy || remaining > 0}
                      onClick={() => void sendCode()}
                    >
                      {remaining > 0
                        ? `Resend code in ${remaining}s`
                        : "Resend code"}
                    </button>
                    <button
                      disabled={busy}
                      onClick={() => {
                        setChallenge(null);
                        setCode("");
                        setMessage("");
                      }}
                    >
                      Change email
                    </button>
                  </div>
                  <p className={styles.note}>
                    Check your spam folder too. Never share your code with
                    anyone.
                  </p>
                </>
              ) : (
                <>
                  <div
                    className={styles.tabs}
                    role="group"
                    aria-label="Account options"
                  >
                    <button
                      aria-pressed={register}
                      onClick={() => {
                        setRegister(true);
                        setMessage("");
                      }}
                    >
                      Create account
                    </button>
                    <button
                      aria-pressed={!register}
                      onClick={() => {
                        setRegister(false);
                        setMessage("");
                      }}
                    >
                      Sign in
                    </button>
                  </div>
                  <h2>{register ? "Welcome to Luca Brasi" : "Welcome back"}</h2>
                  <p>
                    {register
                      ? "Create your account by verifying your email."
                      : "We’ll send a one-time sign-in code to your verified email."}
                  </p>
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      void sendCode();
                    }}
                  >
                    {register && (
                      <label>
                        Full name
                        <input
                          name="fullName"
                          required
                          maxLength={150}
                          autoComplete="name"
                          placeholder="Your full name"
                          value={name}
                          onChange={(event) => setName(event.target.value)}
                        />
                      </label>
                    )}
                    <label>
                      Email address
                      <input
                        name="email"
                        required
                        type="email"
                        maxLength={180}
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                      />
                    </label>
                    <button
                      className={styles.primary}
                      disabled={busy || remaining > 0}
                    >
                      {busy
                        ? "Sending code…"
                        : remaining > 0
                          ? `Request again in ${remaining}s`
                          : "Send verification code →"}
                    </button>
                  </form>
                  <p className={styles.note}>
                    By continuing, you agree to our{" "}
                    <Link href="/terms">terms</Link> and{" "}
                    <Link href="/privacy">privacy policy</Link>. No password to
                    remember.
                  </p>
                </>
              )}
            </section>
          </div>
        )}
        {message && (
          <div className={styles.message} role="alert">
            {message}
          </div>
        )}
      </div>
    </section>
  );
}
