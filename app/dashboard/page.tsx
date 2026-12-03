import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logout } from "../actions";
import { createProject } from "./actions";
import CopyId from "./copy-id";

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ error?: string; created?: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");
  const [{ data: profile }, { data: projects }] = await Promise.all([
    supabase.from("profiles").select("fax_id, display_name, created_at").eq("user_id", user.id).maybeSingle(),
    supabase.from("projects").select("id, name, category, updated_at").eq("user_id", user.id).order("updated_at", { ascending: false }).limit(12),
  ]);
  const params = await searchParams;
  const displayName = profile?.display_name || user.user_metadata?.display_name || user.email?.split("@")[0] || "سازنده";
  return <main className="dashboard-shell">
    <header className="dash-header"><Link className="brand" href="/"><span className="fox-mark">⌁</span><span>FAX <b>STUDIO</b></span></Link><div className="dash-user"><span className="avatar">{displayName.slice(0, 1)}</span><span className="dash-user-name">{displayName}</span><form action={logout}><button className="text-button">خروج</button></form></div></header>
    <div className="dash-content"><div className="welcome-row"><div><span className="eyebrow">فضای کار تو</span><h1>سلام، {displayName} <span className="orange">✦</span></h1><p className="muted">ایده‌ات را به چیزی واقعی تبدیل کن.</p></div></div>
      {params.error && <p className="notice error">{params.error}</p>}{params.created && <p className="notice">پروژه ساخته شد.</p>}
      <section className="account-panel"><div><span className="panel-label">شناسه اختصاصی</span><strong className="fax-id">{profile?.fax_id ?? "در حال ساخت"}</strong></div><CopyId value={profile?.fax_id ?? ""}/><div className="subscription"><span className="status-dot"/>اشتراک پایه <span className="muted">· پرو فعال نیست</span></div></section>
      <section className="projects-section"><div className="section-heading"><div><span className="eyebrow">میز کار</span><h2>پروژه‌های من</h2></div><form action={createProject} className="new-project-form"><input aria-label="نام پروژه جدید" name="name" required maxLength={80} placeholder="نام پروژه جدید"/><button className="button primary" type="submit">＋ ساخت پروژه</button></form></div>
        {projects?.length ? <div className="project-grid">{projects.map((project) => <article className="project-card" key={project.id}><div className="project-icon">✳</div><div><h3>{project.name}</h3><p className="muted">{project.category === "game" ? "بازی" : "وب‌سایت"} · به‌روزرسانی {new Date(project.updated_at).toLocaleDateString("fa-IR")}</p></div><span className="project-arrow">↗</span></article>)}</div> : <div className="empty-state"><div className="empty-icon">＋</div><h3>اولین پروژه‌ات را شروع کن</h3><p className="muted">یک نام وارد کن و فضای پروژه‌ات را بساز. ابزارهای ویرایش در مرحله‌های بعدی اضافه می‌شوند.</p></div>}
      </section>
      <div className="dash-footer"><span>حساب: {user.email}</span><span>اطلاعات به حساب کاربری متصل است.</span></div>
    </div>
  </main>;
}
