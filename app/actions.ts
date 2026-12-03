"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function formValue(formData: FormData, key: string) { return String(formData.get(key) ?? "").trim(); }
function safeError(message: string) { return encodeURIComponent(message); }

export async function login(formData: FormData) {
  const email = formValue(formData, "email");
  const password = String(formData.get("password") ?? "");
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect(`/auth/login?error=${safeError("ایمیل یا رمز عبور درست نیست.")}`);
  redirect("/dashboard");
}

export async function signup(formData: FormData) {
  const displayName = formValue(formData, "displayName").slice(0, 60);
  const email = formValue(formData, "email");
  const password = String(formData.get("password") ?? "");
  if (password.length < 8) redirect(`/auth/signup?error=${safeError("رمز عبور باید حداقل ۸ نویسه باشد.")}`);
  const supabase = await createClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { data, error } = await supabase.auth.signUp({
    email, password,
    options: { data: { display_name: displayName }, emailRedirectTo: `${siteUrl}/auth/callback?next=/dashboard` },
  });
  if (error) redirect(`/auth/signup?error=${safeError("ثبت‌نام انجام نشد. ایمیل را بررسی یا بعداً دوباره تلاش کن.")}`);
  if (data.session) redirect("/dashboard");
  redirect("/auth/check-email");
}

export async function requestPasswordReset(formData: FormData) {
  const email = formValue(formData, "email");
  const supabase = await createClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${siteUrl}/auth/callback?next=/auth/update-password` });
  if (error) redirect(`/auth/reset?error=${safeError("ارسال لینک انجام نشد؛ تنظیمات ایمیل سرویس را بررسی کن.")}`);
  redirect("/auth/reset?sent=1");
}

export async function updatePassword(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  if (password.length < 8) redirect(`/auth/update-password?error=${safeError("رمز عبور باید حداقل ۸ نویسه باشد.")}`);
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/auth/login?error=${safeError("لینک بازیابی معتبر نیست یا منقضی شده است.")}`);
  const { error } = await supabase.auth.updateUser({ password });
  if (error) redirect(`/auth/update-password?error=${safeError("ذخیره رمز جدید انجام نشد. دوباره تلاش کن.")}`);
  redirect(`/auth/login?message=${safeError("رمز عبور تغییر کرد؛ حالا وارد شو.")}`);
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
