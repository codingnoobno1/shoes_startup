"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ShieldIcon } from "@/components/icons";
import { CustomerAuthForm } from "@/components/customer-auth-form";
import { customerRequest, CustomerApiError, type CustomerProfile, type CustomerOrder } from "@/lib/customer-api";
import { inr } from "@/lib/money";
import styles from "./customer-account.module.css";

export function CustomerAccount({ initialMode = "signin" }: { initialMode?: "signin" | "register" }) {
  const params = useSearchParams();
  const next = params.get("next");
  const checkoutReturn = next && /^\/checkout(?:\?|$)/.test(next) ? next : null;
  const [loading, setLoading] = useState(true);
  const [enabled, setEnabled] = useState(false);
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [page, setPage] = useState(0);
  const [ordersBusy, setOrdersBusy] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  useEffect(() => {
    let active = true;
    Promise.all([customerRequest<{ enabled: boolean }>("/config"), customerRequest<CustomerProfile>("/me").catch(error => {
      if (error instanceof CustomerApiError && error.status === 401) return null;
      throw error;
    })]).then(([config, user]) => { if (active) { setEnabled(config.enabled); setProfile(user); } })
      .catch(() => { if (active) setMessage("Account services are unavailable. Please try again shortly."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (!profile) return;
    let active = true;
    customerRequest<CustomerOrder[]>("/orders?page=" + page).then(data => { if (active) { setOrders(data); setOrdersError(""); } })
      .catch(error => { if (active) { setOrdersError("We could not load your orders. Please refresh and try again.");
        if (error instanceof CustomerApiError && error.status === 401) { setProfile(null); setMessage("Your session expired. Please sign in again."); }
      } }).finally(() => { if (active) setOrdersBusy(false); });
    return () => { active = false; };
  }, [profile, page]);
  async function signOut() {
    setBusy(true);setMessage("");
    try { await customerRequest("/logout", {});setProfile(null);setOrders([]);setPage(0); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Could not sign out. Please try again."); }
    finally { setBusy(false); }
  }
  return <section className={styles.page}><div className={styles.container}>
    <Link href="/shop" className={styles.back}>← Continue shopping</Link>
    {loading ? <div className={styles.card} role="status">Loading your account…</div> : profile ? <>
      <header className={styles.heading}><div><p className={styles.eyebrow}>YOUR LUCA BRASI ACCOUNT</p>
        <h1>Welcome, {profile.fullName}</h1><p>{profile.email}</p></div>
        <button className={styles.secondary} disabled={busy} onClick={() => void signOut()}>Sign out</button>
      </header>
      <div className={styles.verified}><ShieldIcon />Email verified · Your account is ready</div>
      {checkoutReturn && <Link className={styles.primaryLink} href={checkoutReturn}>Return to checkout →</Link>}
      <div className={styles.profileGrid}>
        <section className={styles.card}><p className={styles.eyebrow}>CONTACT DETAILS</p><h2>Your profile</h2>
          <dl className={styles.profileDetails}><dt>Name</dt><dd>{profile.fullName}</dd><dt>Email</dt><dd>{profile.email}</dd>
            <dt>Phone</dt><dd>{profile.phone ? "+91 " + profile.phone : "Not provided"}</dd></dl>
        </section>
        <section className={styles.card}><p className={styles.eyebrow}>DELIVERY DETAILS</p><h2>Your saved address</h2>
          {profile.address ? <address>{profile.address}<br />{profile.city}, {profile.state} — {profile.pincode}
            {profile.landmark && <><br />Near {profile.landmark}</>}</address> : <p>You can enter an address at checkout.</p>}
          <p className={styles.note}>Your saved details will fill in at checkout. You can change the delivery address for each order.</p>
        </section>
      </div>
      <section className={styles.card}><div className={styles.orderHeading}><h2>Your orders</h2><span>Orders placed while signed in</span></div>
        {ordersBusy ? <p role="status">Loading your orders…</p> : ordersError ? <p role="alert">{ordersError}</p> : orders.length === 0 ?
          <div className={styles.empty}><h3>{page ? "No more orders" : "Your collection starts here"}</h3><p>Your orders will appear here when you shop while signed in.</p><Link href="/shop">Explore the collection →</Link></div> :
          <div className={styles.orders}>{orders.map(order => <article key={order.orderCode}><div><strong>{order.orderCode}</strong>
            <small>{new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</small></div>
            <div><span>{order.paymentStatus.replaceAll("_", " ")}</span><small>{order.fulfillmentStatus.replaceAll("_", " ")}</small></div>
            <strong>{inr.format(order.totalRupees)}</strong><Link href={"/track-order?orderCode=" + encodeURIComponent(order.orderCode)}>Track order →</Link>
          </article>)}</div>}
        {(page > 0 || orders.length === 20) && <div className={styles.pagination}>
          <button disabled={page === 0 || ordersBusy} onClick={() => { setOrdersBusy(true);setOrdersError("");setPage(page - 1); }}>Previous</button>
          <span>Page {page + 1}</span><button disabled={orders.length < 20 || ordersBusy} onClick={() => { setOrdersBusy(true);setOrdersError("");setPage(page + 1); }}>Next</button>
        </div>}
        <p className={styles.note}>Placed an order as a guest? <Link href="/track-order">Track it using your order reference and contact details.</Link></p>
      </section>
    </> : <CustomerAuthForm initialMode={initialMode} enabled={enabled} checkoutReturn={checkoutReturn} onAuthenticated={user => {
      setProfile(user);setMessage("");setOrdersBusy(true);setPage(0);
    }} />}
    {message && <div className={styles.message} role="alert">{message}</div>}
  </div></section>;
}
