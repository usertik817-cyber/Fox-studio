import { updatePassword } from "../actions";
export default async function UpdatePasswordPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <main className="auth-shell"><section className="auth-card"><span className="eyebrow">بازیابی حساب</span><h1>رمز جدید</h1><p className="muted">رمز جدیدی با حداقل ۸ نویسه انتخاب کن.</p>{error && <p className="notice error" role="alert">{error}</p>}<form action={updatePassword} className="form-stack"><label>رمز جدید<input name="password" type="password" required minLength={8} autoComplete="new-password"/></label><button className="button primary full">ذخیره رمز جدید</button></form></section></main>;
}
