"use client";
import Link from "next/link";
import { useEffect, useState, type InputHTMLAttributes } from "react";
import { ShieldIcon } from "@/components/icons";
import { customerRequest, CustomerApiError, type CustomerProfile } from "@/lib/customer-api";
import styles from "./customer-account.module.css";

type Challenge = { challengeId: string; expiresInSeconds: number; resendAfterSeconds: number };
const emptyDetails = { fullName: "", phone: "", password: "", confirmPassword: "", address: "", city: "", state: "", pincode: "", landmark: "" };
type Details = typeof emptyDetails;
export function CustomerAuthForm({ initialMode, enabled, checkoutReturn, onAuthenticated }: {
  initialMode: "signin" | "register"; enabled: boolean; checkoutReturn: string | null; onAuthenticated: (user: CustomerProfile) => void;
}) {
  const [email, setEmail] = useState("");
  const [details, setDetails] = useState<Details>(emptyDetails);
  const [loginPassword, setLoginPassword] = useState("");
  const [useCode, setUseCode] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);
  const [code, setCode] = useState("");
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [completeRegistration, setCompleteRegistration] = useState(false);
  const [resendAt, setResendAt] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const register = initialMode === "register" || completeRegistration;
  const verifying = challenge !== null && !completeRegistration;
  useEffect(() => {
    if (!resendAt) return;
    const tick = () => setRemaining(Math.max(0, Math.ceil((resendAt - Date.now()) / 1000)));
    tick();const timer = setInterval(tick, 1000);return () => clearInterval(timer);
  }, [resendAt]);
  function field(key: keyof Details, label: string, props: InputHTMLAttributes<HTMLInputElement> = {}) {
    return <label>{label}<input name={key} required={key !== "landmark"} value={details[key]} {...props}
      onChange={event => setDetails(current => ({ ...current, [key]: event.target.value }))} /></label>;
  }
  function report(error: unknown) {
    if (error instanceof CustomerApiError && error.code === "REGISTRATION_REQUIRED") setCompleteRegistration(true);
    setMessage(error instanceof Error ? error.message : "We could not complete this request. Please try again.");
  }
  function validateDetails() {
    if (details.password !== details.confirmPassword) throw new Error("Passwords do not match. Re-enter your confirmation password.");
    if (new TextEncoder().encode(details.password).length > 72) throw new Error("Use a password of at most 72 UTF-8 bytes.");
  }
  function authenticated(profile: CustomerProfile) {
    setDetails(emptyDetails);setLoginPassword("");setCode("");setChallenge(null);onAuthenticated(profile);
  }
  async function sendCode() {
    setBusy(true);setMessage("");
    try {
      if (register) validateDetails();
      const result = await customerRequest<Challenge>("/code", { email, register, registration: register ? details : undefined });
      setChallenge(result);setCompleteRegistration(false);setCode("");setResendAt(Date.now() + result.resendAfterSeconds * 1000);
    } catch (error) { report(error); } finally { setBusy(false); }
  }
  async function verify() {
    if (!challenge) return;
    setBusy(true);setMessage("");
    try {
      if (completeRegistration) validateDetails();
      authenticated(await customerRequest<CustomerProfile>("/verify", { challengeId: challenge.challengeId, code, registration: completeRegistration ? details : undefined }));
    } catch (error) { report(error); } finally { setBusy(false); }
  }
  async function signIn() {
    setBusy(true);setMessage("");
    try { authenticated(await customerRequest<CustomerProfile>("/login", { email, password: loginPassword })); }
    catch (error) { report(error); } finally { setBusy(false); }
  }
  const query = checkoutReturn ? "?next=" + encodeURIComponent(checkoutReturn) : "";
  const passwordType = showPasswords ? "text" : "password";
  const showPasswordToggle = <label className={styles.checkLabel}><input type="checkbox" checked={showPasswords} onChange={event => setShowPasswords(event.target.checked)} />Show {register ? "passwords" : "password"}</label>;
  return <div className={styles.authGrid}>
    <aside className={styles.intro}>
      <p className={styles.eyebrow}>THE LUCA BRASI EXPERIENCE</p><h1>Your account.<br />A better way to shop.</h1>
      <p>Keep your delivery details, follow your orders and find your next favourite piece.</p>
      <ul><li>Verify your email once to get started</li><li>Sign in with your password or an email code</li><li>Save time with your address ready at checkout</li></ul>
      <div className={styles.trustNote}><ShieldIcon /><span>Your details stay private. We never ask for your password or verification code by phone.</span></div>
      <Link href="/privacy">How we use your information →</Link>
    </aside>
    <section className={styles.card}>
      {!enabled ? <><h2>Accounts are temporarily unavailable</h2><p>Please try again shortly. You can still use guest checkout.</p><Link href="/shop">Continue shopping →</Link></> : <>
        <nav className={styles.tabs} aria-label="Account options">
          <Link href={"/account/sign-in" + query} aria-current={!register ? "page" : undefined}>Sign in</Link>
          <Link href={"/account/create" + query} aria-current={register ? "page" : undefined}>Create account</Link>
        </nav>
        <p className={styles.eyebrow}>{verifying ? "STEP 2 OF 2 · EMAIL VERIFICATION" : completeRegistration ? "EMAIL VERIFIED · COMPLETE YOUR DETAILS" : register ? "STEP 1 OF 2 · YOUR DETAILS" : "WELCOME BACK"}</p>
        <h2>{verifying ? "Verify your email" : register ? "Create your account" : "Sign in to Luca Brasi"}</h2>
        <p>{verifying ? <>Enter the six-digit code sent to <strong>{email}</strong>. It expires in 10 minutes. Use the newest email if you requested another code.</> : completeRegistration ? "Your code was correct. Fill in your details to finish creating your account." : register ? "A few details now, an easier checkout every time. We’ll verify your email before activating your account." : "Use your email and password to see your orders and saved delivery details."}</p>
        {message && <div className={styles.message} role="alert">{message}</div>}
        {verifying ? <>
          <form onSubmit={event => { event.preventDefault();void verify(); }}>
            <label>Verification code<input name="otp" autoFocus required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={32} placeholder="000000" value={code} onChange={event => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} /></label>
            <button className={styles.primary} disabled={busy}>{busy ? "Verifying…" : register ? "Verify & create account" : "Verify & sign in"}</button>
          </form>
          <div className={styles.resend}><button disabled={busy || remaining > 0} onClick={() => void sendCode()}>{remaining > 0 ? `Resend code in ${remaining}s` : "Resend code"}</button>
            <button disabled={busy} onClick={() => { setChallenge(null);setCode("");setMessage(""); }}>Change details</button></div>
          <p className={styles.note}>Check your spam folder if needed. Requesting another code makes older codes unusable.</p>
        </> : <form onSubmit={event => { event.preventDefault();if (completeRegistration) void verify();else if (register || useCode) void sendCode();else void signIn(); }}>
          {register && <fieldset className={styles.formSection}><legend>Personal details</legend><div className={styles.formColumns}>
            {field("fullName", "Full name", { maxLength: 150, autoComplete: "name", placeholder: "Your full name" })}
            {field("phone", "Phone number", { type: "tel", inputMode: "tel", autoComplete: "tel-national", pattern: "(?:\\+91 ?)?[6-9][0-9]{9}", maxLength: 15, placeholder: "10-digit mobile number" })}
          </div></fieldset>}
          <label>Email address<input name="email" required type="email" maxLength={180} autoComplete="email" placeholder="you@example.com" readOnly={completeRegistration} value={email} onChange={event => setEmail(event.target.value)} /></label>
          {register ? <>
            <fieldset className={styles.formSection}><legend>Account security</legend><div className={styles.formColumns}>
              {field("password", "Password", { type: passwordType, minLength: 12, maxLength: 72, autoComplete: "new-password", "aria-describedby": "password-hint" })}
              {field("confirmPassword", "Confirm password", { type: passwordType, maxLength: 72, autoComplete: "new-password" })}
            </div><p id="password-hint" className={styles.fieldHint}>Use at least 12 characters. A longer, memorable phrase works well.</p>{showPasswordToggle}</fieldset>
            <fieldset className={styles.formSection}><legend>Delivery address</legend>
              <label>Address<textarea name="address" required minLength={8} maxLength={500} rows={2} autoComplete="street-address"
                placeholder="House / flat, building, street and area" value={details.address}
                onChange={event => setDetails(current => ({ ...current, address: event.target.value }))} /></label>
              <div className={styles.formColumns}>
                {field("city", "City", { minLength: 2, maxLength: 80, autoComplete: "address-level2" })}
                {field("state", "State", { minLength: 2, maxLength: 80, autoComplete: "address-level1" })}
                {field("pincode", "PIN code", { inputMode: "numeric", pattern: "[1-9][0-9]{5}", maxLength: 6, autoComplete: "postal-code", placeholder: "6-digit delivery PIN" })}
                {field("landmark", "Landmark (optional)", { maxLength: 160, placeholder: "Nearby place or building" })}
              </div>
            </fieldset>
          </> : !useCode && <><label>Password<input name="password" required type={passwordType} maxLength={72} autoComplete="current-password" value={loginPassword} onChange={event => setLoginPassword(event.target.value)} /></label>{showPasswordToggle}</>}
          <button className={styles.primary} disabled={busy || ((register || useCode) && !completeRegistration && remaining > 0)}>
            {busy ? "Please wait…" : completeRegistration ? "Create verified account" : register ? "Continue to email verification →" : useCode ? "Send sign-in code →" : "Sign in →"}
          </button>
          {!register && <button className={styles.textButton} type="button" disabled={busy} onClick={() => { setUseCode(!useCode);setLoginPassword("");setMessage(""); }}>{useCode ? "Sign in with a password instead" : "Forgot password? Sign in with an email code"}</button>}
          {completeRegistration && <button className={styles.textButton} type="button" disabled={busy || remaining > 0} onClick={() => { setChallenge(null);setCompleteRegistration(false);setMessage(""); }}>Start again with a new code</button>}
        </form>}
        <p className={styles.note}>By continuing, you agree to our <Link href="/terms">terms</Link> and <Link href="/privacy">privacy policy</Link>. Your phone number and address are used for your orders.</p>
      </>}
    </section>
  </div>;
}
