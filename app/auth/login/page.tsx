import Link from "next/link";
import { login } from "../actions";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const params = await searchParams;
  return <main className="auth-shell">
    <div className="bubble bubble-one"/><div className="bubble bubble-two"/><div className="bubble bubble-three"/>
    <Link className="brand auth-brand" href="/"><span className="fox-mark">⌁</span><span>FAX <b>STUDIO</b></span></Link>
    <section className="auth-card">
      <span className="eyebrow">خوش برگشتی</span><h1>ورود به حساب</h1><p className="muted">پروژه‌هایت منتظر ادامه‌اند.</p>
      {params.error && <p className="notice error" role="alert">{params.error}</p>}
      {params.message && <p className="notice" role="status">{params.message}</p>}
      <form action={login} className="form-stack">
        <label>ایمیل<input name="email" type="email" autoComplete="email" required placeholder="you@example.com"/></label>
        <label>رمز عبور<input name="password" type="password" autoComplete="current-password" required minLength={8} placeholder="حداقل ۸ نویسه"/></label>
        <button className="button primary full" type="submit">ورود امن <span>←</span></button>
      </form>
      <div className="auth-links"><Link href="/auth/reset">فراموشی رمز؟</Link><span>حساب نداری؟ <Link href="/auth/signup">ثبت‌نام</Link></span></div>
      <p className="secure-note">اطلاعات ورود با سرویس احراز هویت امن مدیریت می‌شود.</p>
    </section>
  </main>;
}
