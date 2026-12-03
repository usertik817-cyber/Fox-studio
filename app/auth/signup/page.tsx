import Link from "next/link";
import { signup } from "../actions";

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <main className="auth-shell">
    <div className="bubble bubble-one"/><div className="bubble bubble-two"/><div className="bubble bubble-three"/>
    <Link className="brand auth-brand" href="/"><span className="fox-mark">⌁</span><span>FAX <b>STUDIO</b></span></Link>
    <section className="auth-card">
      <span className="eyebrow">شروع ساختن</span><h1>حساب خودت را بساز</h1><p className="muted">رایگان ثبت‌نام کن و اولین ایده‌ات را شروع کن.</p>
      {error && <p className="notice error" role="alert">{error}</p>}
      <form action={signup} className="form-stack">
        <label>نام نمایشی<input name="displayName" type="text" autoComplete="name" required maxLength={60} placeholder="نام شما"/></label>
        <label>ایمیل<input name="email" type="email" autoComplete="email" required placeholder="you@example.com"/></label>
        <label>رمز عبور<input name="password" type="password" autoComplete="new-password" required minLength={8} placeholder="حداقل ۸ نویسه"/></label>
        <button className="button primary full" type="submit">ساخت حساب <span>←</span></button>
      </form>
      <div className="auth-links"><span>قبلاً ثبت‌نام کردی؟ <Link href="/auth/login">وارد شو</Link></span></div>
      <p className="secure-note">با ثبت‌نام، اطلاعات حساب روی پایگاه داده سرور ذخیره می‌شود.</p>
    </section>
  </main>;
}
