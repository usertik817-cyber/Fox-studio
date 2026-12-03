"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
export async function createProject(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim().slice(0, 80);
  if (!name) redirect("/dashboard?error=نام+پروژه+را+وارد+کن");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");
  const { error } = await supabase.from("projects").insert({ user_id: user.id, name, category: "website" });
  if (error) redirect("/dashboard?error=ساخت+پروژه+انجام+نشد");
  redirect("/dashboard?created=1");
}
