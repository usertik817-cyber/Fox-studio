import Link from "next/link";
import { requestPasswordReset } from "../actions";
export default async function ResetPage({ searchParams }: { searchParams: Promise<{ sent?: string; error?: string }> }) {
  const params = await searchParams;
  return <main className="auth-shell"><section className="auth-card"><span className="eyebrow">بازیابی حساب</span><h1>رمزت را فراموش کردی؟</h1><p className="muted">ایمیل حساب را وارد کن تا لینک بازیابی برایت ارسال شود.</p>
    {params.sent && <p className="notice" role="status">اگر حسابی با این ایمیل وجود داشته باشد، راهنمای بازیابی ارسال می‌شود.</p>}{params.error && <p className="notice error" role="alert">{params.error}</p>}
    <form action={requestPasswordReset} className="form-stack"><label>ایمیل<input name="email" type="email" required autoComplete="email"/></label><button className="button primary full">ارسال لینک بازیابی</button></form><div className="auth-links"><Link href="/auth/login">بازگشت به ورود</Link></div>
  </section></main>;
}
