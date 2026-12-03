"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
const value = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
const encoded = (text: string) => encodeURIComponent(text);
export async function login(form: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: value(form, "email"), password: String(form.get("password") ?? "") });
  if (error) redirect(`/auth/login?error=${encoded("ایمیل یا رمز عبور درست نیست.")}`);
  redirect("/dashboard");
}
export async function signup(form: FormData) {
  const email = value(form, "email"), password = String(form.get("password") ?? ""), displayName = value(form, "displayName").slice(0, 60);
  if (password.length < 8) redirect(`/auth/signup?error=${encoded("رمز عبور باید حداقل ۸ نویسه باشد.")}`);
  const supabase = await createClient(), site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { display_name: displayName }, emailRedirectTo: `${site}/auth/callback?next=/dashboard` } });
  if (error) redirect(`/auth/signup?error=${encoded("ثبت‌نام انجام نشد. ایمیل را بررسی یا بعداً دوباره تلاش کن.")}`);
  if (data.session) redirect("/dashboard");
  redirect("/auth/check-email");
}
export async function requestPasswordReset(form: FormData) {
  const supabase = await createClient(), site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { error } = await supabase.auth.resetPasswordForEmail(value(form, "email"), { redirectTo: `${site}/auth/callback?next=/auth/update-password` });
  if (error) redirect(`/auth/reset?error=${encoded("ارسال لینک انجام نشد؛ تنظیمات ایمیل سرویس را بررسی کن.")}`);
  redirect("/auth/reset?sent=1");
}
export async function updatePassword(form: FormData) {
  const password = String(form.get("password") ?? ""), supabase = await createClient();
  if (password.length < 8) redirect(`/auth/update-password?error=${encoded("رمز عبور باید حداقل ۸ نویسه باشد.")}`);
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?error=لینک+بازیابی+معتبر+نیست");
  const { error } = await supabase.auth.updateUser({ password });
  if (error) redirect(`/auth/update-password?error=${encoded("ذخیره رمز جدید انجام نشد.")}`);
  redirect(`/auth/login?message=${encoded("رمز عبور تغییر کرد؛ حالا وارد شو.")}`);
}
export async function logout() { const supabase = await createClient(); await supabase.auth.signOut(); redirect("/"); }
