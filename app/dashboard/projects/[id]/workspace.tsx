"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import {
  addProjectFile,
  createProjectVersion,
  removeProjectFile,
  renameProjectFile,
  restoreProjectVersion,
  saveProjectFile,
} from "../actions";

type ProjectFile = { path: string; content: string };
type Version = { id: string; label: string; created_at: string };
type Tab = "visual" | "code" | "files" | "library" | "templates" | "history";
type Snippet = { id: string; title: string; category: string; description: string; html: string; css: string };
type Template = { id: string; title: string; category: string; description: string; files: ProjectFile[] };

const snippets: Snippet[] = [
  { id: "hero", title: "بخش معرفی", category: "صفحه", description: "عنوان، توضیح و دعوت به اقدام", html: '<section class="fx-hero"><span class="fx-kicker">نام برند شما</span><h1>ایده‌ات را به واقعیت تبدیل کن</h1><p>یک توضیح کوتاه و روشن درباره چیزی که می‌سازی.</p><a class="fx-button" href="#more">بیشتر بدان</a></section>', css: ".fx-hero{padding:64px 24px;text-align:center;background:linear-gradient(135deg,#fff7f0,#fff);border-radius:24px}.fx-hero h1{font-size:clamp(2rem,6vw,4rem);margin:14px auto;max-width:760px}.fx-hero p{color:#67615c;line-height:1.9}.fx-kicker{color:#e96e2c}.fx-button{display:inline-block;background:#f27832;color:white;padding:12px 20px;border-radius:10px;text-decoration:none}" },
  { id: "navbar", title: "نوار ناوبری", category: "ناوبری", description: "هدر جمع‌وجور با لینک‌های قابل ویرایش", html: '<nav class="fx-nav"><a class="fx-brand" href="#top">نام برند</a><div><a href="#about">درباره</a><a href="#services">خدمات</a><a href="#contact">تماس</a></div></nav>', css: ".fx-nav{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:18px 24px;border-bottom:1px solid #eee}.fx-nav div{display:flex;gap:18px;flex-wrap:wrap}.fx-nav a{color:#24211f;text-decoration:none}.fx-brand{font-weight:800}" },
  { id: "button", title: "دکمهٔ دعوت", category: "دکمه", description: "دکمهٔ نارنجی با لینک قابل تنظیم", html: '<a class="fx-button" href="#contact">با ما شروع کن</a>', css: ".fx-button{display:inline-flex;align-items:center;justify-content:center;padding:12px 20px;border-radius:10px;background:#f27832;color:#fff;text-decoration:none;font-weight:700;box-shadow:0 6px 18px #f2783230}" },
  { id: "features", title: "کارت‌های خدمات", category: "کارت", description: "سه کارت واکنش‌گرا برای معرفی خدمات", html: '<section class="fx-cards"><article><b>✳</b><h3>خدمت اول</h3><p>توضیح مختصر خدمت شما.</p></article><article><b>◈</b><h3>خدمت دوم</h3><p>توضیح مختصر خدمت شما.</p></article><article><b>⌁</b><h3>خدمت سوم</h3><p>توضیح مختصر خدمت شما.</p></article></section>', css: ".fx-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:16px;padding:20px}.fx-cards article{padding:22px;border:1px solid #eee;border-radius:16px;background:white}.fx-cards article>b{color:#f27832;font-size:24px}.fx-cards p{color:#716b65;line-height:1.8}" },
  { id: "contact", title: "فرم تماس", category: "فرم", description: "فرم نمایشی سمت مرورگر؛ برای ارسال واقعی باید API متصل شود", html: '<form class="fx-form" onsubmit="event.preventDefault();this.querySelector(\'output\').textContent=\'فرم آزمایشی ثبت شد. برای ارسال واقعی سرویس لازم است.\'"><h2>با ما در تماس باش</h2><label>نام<input required name="name" placeholder="نام شما"></label><label>ایمیل<input required type="email" name="email" placeholder="you@example.com"></label><label>پیام<textarea required name="message" rows="4"></textarea></label><button class="fx-button">ثبت آزمایشی</button><output aria-live="polite"></output></form>', css: ".fx-form{max-width:520px;margin:20px auto;padding:24px;border:1px solid #eee;border-radius:16px;display:grid;gap:13px}.fx-form label{display:grid;gap:6px}.fx-form input,.fx-form textarea{padding:11px;border:1px solid #ddd;border-radius:8px;font:inherit}.fx-form output{color:#567345}" },
  { id: "gallery", title: "گالری تصاویر", category: "رسانه", description: "سه جایگاه تصویر با نشانی قابل تغییر", html: '<section class="fx-gallery"><figure><img src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=700&q=80" alt="فضای کاری"><figcaption>فضای کاری</figcaption></figure><figure><img src="https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=700&q=80" alt="جزئیات"><figcaption>جزئیات</figcaption></figure><figure><img src="https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=700&q=80" alt="استودیو"><figcaption>استودیو</figcaption></figure></section>', css: ".fx-gallery{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;padding:20px}.fx-gallery figure{margin:0}.fx-gallery img{width:100%;height:180px;object-fit:cover;border-radius:12px}.fx-gallery figcaption{padding:7px;color:#68615b}" },
  { id: "quote", title: "نظر مشتری", category: "کارت", description: "نقل‌قول ساده برای بازخورد", html: '<blockquote class="fx-quote"><p>«همکاری با این تیم تجربهٔ فوق‌العاده‌ای بود.»</p><footer>نام مشتری · مشتری راضی</footer></blockquote>', css: ".fx-quote{margin:20px;padding:24px;border-right:4px solid #f27832;background:#fff8f2;border-radius:12px}.fx-quote p{font-size:1.2rem;line-height:1.9}.fx-quote footer{color:#777}" },
];

const makeFiles = (title: string, heading: string, description: string, accent: string, extra = ""): ProjectFile[] => [
  { path: "index.html", content: `<!doctype html>\n<html lang="fa" dir="rtl">\n<head>\n<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="${description}"><title>${title}</title><link rel="stylesheet" href="style.css">\n</head>\n<body>\n<nav class="site-nav"><a href="#top">${title}</a><div><a href="#about">درباره</a><a href="#work">نمونه‌کار</a><a href="#contact">تماس</a></div></nav>\n<main id="top"><section class="hero"><span class="eyebrow">${title}</span><h1>${heading}</h1><p>${description}</p><a class="button" href="#contact">${extra || "بیشتر بدان"}</a></section><section id="about" class="section"><span class="eyebrow">درباره</span><h2>داستان ما</h2><p>این بخش را با داستان و ارزش‌های خودتان جایگزین کنید.</p></section><section id="work" class="section cards"><article><b>01</b><h2>خدمت اول</h2><p>توضیحی کوتاه درباره خدمت یا محصول.</p></article><article><b>02</b><h2>خدمت دوم</h2><p>توضیحی کوتاه درباره خدمت یا محصول.</p></article><article><b>03</b><h2>خدمت سوم</h2><p>توضیحی کوتاه درباره خدمت یا محصول.</p></article></section><section id="contact" class="section"><h2>در ارتباط باش</h2><p>نشانی و راه‌های ارتباطی خود را اینجا قرار بده.</p></section></main><footer>ساخته شده با FAX STUDIO · متن و محتوا قابل ویرایش است.</footer><script src="script.js"></script>\n</body>\n</html>` },
  { path: "style.css", content: `:root{font-family:system-ui,sans-serif;color:#211e1b;background:#fff;--accent:${accent}}*{box-sizing:border-box}body{margin:0}a{color:inherit}.site-nav{position:sticky;top:0;background:#ffffffed;backdrop-filter:blur(12px);padding:16px 6%;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #eee}.site-nav>a{font-weight:800;text-decoration:none}.site-nav div{display:flex;gap:18px;flex-wrap:wrap}.site-nav div a{text-decoration:none;font-size:.9rem}.hero{padding:clamp(55px,10vw,120px) 8%;background:linear-gradient(135deg,#fff8f2,#fff);text-align:center}.hero h1{font-size:clamp(2.2rem,7vw,5.4rem);max-width:850px;margin:16px auto;line-height:1.25}.hero p,.section>p{color:#716b65;line-height:2;max-width:680px;margin:12px auto}.eyebrow{color:var(--accent);font-size:.85rem}.button{display:inline-block;background:var(--accent);color:white;padding:13px 20px;border-radius:9px;text-decoration:none;margin-top:12px}.section{padding:60px 8%;text-align:center}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px}.cards article{text-align:right;border:1px solid #eee;padding:22px;border-radius:14px}.cards article>b{color:var(--accent)}footer{text-align:center;border-top:1px solid #eee;padding:22px;color:#777;font-size:.85rem}@media(max-width:520px){.site-nav{align-items:flex-start;gap:12px}.site-nav div{gap:9px}.site-nav div a{font-size:.75rem}.section{padding:42px 6%}}` },
  { path: "script.js", content: "document.querySelectorAll('a[href^=\"#\"]').forEach((link)=>link.addEventListener('click',(event)=>{const target=document.querySelector(link.getAttribute('href'));if(target){event.preventDefault();target.scrollIntoView({behavior:'smooth'});}}));" },
];

const templates: Template[] = [
  { id: "portfolio", title: "سایت شخصی", category: "شخصی", description: "صفحهٔ معرفی و نمونه‌کار مینیمال", files: makeFiles("استودیو من", "طراحی خوب، تجربه‌ای ماندگار", "من به کسب‌وکارها کمک می‌کنم ایده‌هایشان را به تجربه‌های دیجیتال تبدیل کنند.", "#f27832", "دیدن نمونه‌کارها") },
  { id: "business", title: "معرفی شرکتی", category: "شرکتی", description: "صفحهٔ معرفی خدمات و راه‌های تماس", files: makeFiles("راهکار نو", "راهکارهایی برای رشد کسب‌وکار", "تیمی همراه برای ساختن تجربه‌های بهتر و رشد پایدار.", "#ec7433", "درخواست مشاوره") },
  { id: "journal", title: "وبلاگ ساده", category: "وبلاگ", description: "قالب خوانا برای نوشته‌ها و مقاله‌ها", files: makeFiles("دفتر یادداشت", "ایده‌ها را با جهان قسمت کن", "یادداشت‌ها، تجربه‌ها و داستان‌های تازه را اینجا منتشر کن.", "#d97035", "خواندن نوشته‌ها") },
  { id: "store", title: "فروشگاه محصول", category: "فروشگاهی", description: "معرفی محصول؛ بدون پرداخت آنلاین فعال", files: makeFiles("فروشگاه من", "محصولی که دوستش داری", "محصول‌ها را معرفی کن. این قالب پرداخت یا سفارش واقعی ایجاد نمی‌کند.", "#e87531", "مشاهدهٔ محصولات") },
  { id: "app", title: "صفحهٔ اپلیکیشن", category: "برنامه", description: "صفحهٔ معرفی اپ و ویژگی‌ها", files: makeFiles("اپلیکیشن من", "یک راه ساده‌تر برای هر روز", "ویژگی‌های برنامه و روش دریافت نسخهٔ واقعی را معرفی کن.", "#f27832", "آشنایی با برنامه") },
  { id: "game", title: "معرفی بازی", category: "بازی", description: "صفحهٔ معرفی بازی؛ بازی‌ساز در مرحلهٔ بعدی", files: makeFiles("بازی من", "ماجراجویی تازه آغاز می‌شود", "داستان، شخصیت‌ها و دنیای بازی‌ات را به بازیکنان معرفی کن.", "#ef7a36", "آشنایی با بازی") },
];

const safeHtml = (html: string, css: string, js: string) => {
  const cleanHtml = html.replace(/<base\b[^>]*>/gi, "").replace(/<meta\b[^>]*http-equiv=["']?content-security-policy["']?[^>]*>/gi, "");
  const style = css.replace(/<\/style/gi, "<\\/style");
  const script = js.replace(/<\/script/gi, "<\\/script");
  const policy = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: https:; style-src 'unsafe-inline' https:; font-src https: data:; script-src 'unsafe-inline'; connect-src 'none'; form-action 'none'; base-uri 'none'">`;
  const report = `<script>addEventListener('error',e=>parent.postMessage({type:'fax-preview-error',message:e.message||'خطای اجرای جاوااسکریپت'},'*'));addEventListener('unhandledrejection',e=>parent.postMessage({type:'fax-preview-error',message:String(e.reason)},'*'))</script>`;
  let result = cleanHtml.replace(/<link\b[^>]*href=["']style\.css["'][^>]*>/gi, "").replace(/<script\b[^>]*src=["']script\.js["'][^>]*>\s*<\/script>/gi, "");
  result = result.replace(/<head\b[^>]*>/i, (match) => `${match}${policy}<style>${style}</style>`);
  result = result.replace(/<\/body>/i, `${report}<script>${script}</script></body>`);
  return result;
};

export default function Workspace({ projectId, title, initialFiles, initialVersions }: { projectId: string; title: string; initialFiles: ProjectFile[]; initialVersions: Version[] }) {
  const [files, setFiles] = useState(initialFiles);
  const [selected, setSelected] = useState(initialFiles[0]?.path ?? "index.html");
  const [tab, setTab] = useState<Tab>("visual");
  const [status, setStatus] = useState("ذخیره‌شده");
  const [message, setMessage] = useState("");
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");
  const [versions, setVersions] = useState(initialVersions);
  const [newName, setNewName] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("همه");
  const [runtimeErrors, setRuntimeErrors] = useState<string[]>([]);
  const [, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const current = files.find((file) => file.path === selected) ?? files[0];
  const html = files.find((file) => file.path === "index.html")?.content ?? "";
  const css = files.find((file) => file.path === "style.css")?.content ?? "";
  const js = files.find((file) => file.path === "script.js")?.content ?? "";
  const srcDoc = useMemo(() => safeHtml(html, css, js), [html, css, js]);
  const categories = ["همه", ...new Set(snippets.map((item) => item.category))];
  const filteredSnippets = snippets.filter((item) => (category === "همه" || item.category === category) && `${item.title} ${item.description}`.includes(search.trim()));

  const updateLocal = (path: string, content: string) => {
    setFiles((rows) => rows.map((file) => file.path === path ? { ...file, content } : file));
    setStatus("در انتظار ذخیره…");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      startTransition(async () => {
        try { await saveProjectFile(projectId, path, content); setStatus("ذخیره شد"); }
        catch (error) { setStatus("ذخیره ناموفق"); setMessage(error instanceof Error ? error.message : "ذخیره انجام نشد."); }
      });
    }, 650);
  };
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      if (event.source !== document.getElementById("fax-preview")?.contentWindow || event.data?.type !== "fax-preview-error") return;
      setRuntimeErrors((errors) => [...errors.slice(-4), String(event.data.message).slice(0, 300)]);
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, []);

  const appendMarkup = (markup: string, style = "") => {
    const nextHtml = html.includes("</main>") ? html.replace("</main>", `\n${markup}\n</main>`) : html.replace("</body>", `<main>${markup}</main></body>`);
    updateLocal("index.html", nextHtml);
    if (style) updateLocal("style.css", `${css}\n${style}`);
    setMessage("قطعه به صفحه اضافه شد و ذخیره می‌شود.");
  };
  const addSnippet = (item: Snippet) => appendMarkup(item.html, item.css);
  const addQuickBlock = (kind: "heading" | "text" | "button") => {
    const blocks = {
      heading: '<section class="fx-block"><h2>عنوان بخش جدید</h2></section>',
      text: '<section class="fx-block"><p>متن بخش جدید را اینجا بنویس.</p></section>',
      button: '<section class="fx-block"><a class="fx-button" href="#contact">دکمه جدید</a></section>',
    };
    appendMarkup(blocks[kind], ".fx-block{padding:22px}.fx-button{display:inline-block;background:#f27832;color:#fff;padding:11px 18px;border-radius:9px;text-decoration:none}");
  };
  const applyTemplate = (template: Template) => {
    if (!window.confirm(`قالب «${template.title}» جایگزین فایل‌های فعلی می‌شود. قبل از جایگزینی یک نسخه پشتیبان ساخته می‌شود. ادامه می‌دهی؟`)) return;
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    startTransition(async () => {
      try {
        await createProjectVersion(projectId, `پیش از قالب ${template.title}`);
        for (const file of template.files) await saveProjectFile(projectId, file.path, file.content);
        const keep = new Set(template.files.map((file) => file.path));
        for (const file of files) if (!keep.has(file.path)) await removeProjectFile(projectId, file.path);
        setFiles(template.files); setSelected("index.html"); setTab("visual"); setStatus("قالب ذخیره شد"); setMessage(`قالب «${template.title}» اعمال شد. نسخهٔ قبلی در تاریخچه موجود است.`);
        setVersions((rows) => [{ id: crypto.randomUUID(), label: `پیش از قالب ${template.title}`, created_at: new Date().toISOString() }, ...rows]);
      } catch (error) { setMessage(error instanceof Error ? error.message : "قالب اعمال نشد؛ نسخهٔ پشتیبان را بررسی کن."); setStatus("نیاز به بررسی ذخیره"); }
    });
  };
  const saveVersion = () => startTransition(async () => {
    try { await createProjectVersion(projectId, "ذخیره نسخه دستی"); setVersions((rows) => [{ id: crypto.randomUUID(), label: "نسخه جدید", created_at: new Date().toISOString() }, ...rows]); setMessage("نسخهٔ پشتیبان ساخته شد."); }
    catch (error) { setMessage(error instanceof Error ? error.message : "ذخیره نسخه ناموفق بود."); }
  });
  const createFile = () => {
    const path = newName.trim(); if (!path) return;
    startTransition(async () => { try { await addProjectFile(projectId, path); setFiles((rows) => [...rows, { path, content: "" }]); setSelected(path); setNewName(""); setMessage("فایل ساخته شد."); } catch (error) { setMessage(error instanceof Error ? error.message : "ساخت فایل ناموفق بود."); } });
  };
  const renameFile = () => {
    if (!current || !newName.trim()) return;
    const oldPath = current.path, path = newName.trim();
    startTransition(async () => { try { await renameProjectFile(projectId, oldPath, path); setFiles((rows) => rows.map((file) => file.path === oldPath ? { ...file, path } : file)); setSelected(path); setNewName(""); setMessage("نام فایل تغییر کرد."); } catch (error) { setMessage(error instanceof Error ? error.message : "تغییر نام ناموفق بود."); } });
  };
  const deleteFile = () => {
    if (!current || !window.confirm(`فایل ${current.path} حذف شود؟`)) return;
    const path = current.path;
    startTransition(async () => { try { await removeProjectFile(projectId, path); setFiles((rows) => rows.filter((file) => file.path !== path)); setSelected(files.find((file) => file.path !== path)?.path ?? ""); setMessage("فایل حذف شد."); } catch (error) { setMessage(error instanceof Error ? error.message : "حذف ناموفق بود."); } });
  };
  const restore = (id: string) => {
    if (!window.confirm("فایل‌های فعلی با این نسخه جایگزین شوند؟")) return;
    startTransition(async () => { try { await restoreProjectVersion(projectId, id); window.location.reload(); } catch (error) { setMessage(error instanceof Error ? error.message : "بازیابی ناموفق بود."); } });
  };

  return <main className="workspace">
    <header className="workspace-head"><a className="brand" href="/dashboard"><span className="fox-mark">⌁</span> FAX <b>STUDIO</b></a><div className="workspace-title"><span>پروژه</span><strong>{title}</strong></div><div className="workspace-actions"><span className="save-state">{status}</span><button className="button primary" onClick={saveVersion}>ذخیره نسخه</button><a className="button secondary" href="/dashboard">داشبورد</a></div></header>
    <nav className="workspace-tabs" aria-label="ابزارهای پروژه">{([["visual", "ویرایش بصری"], ["code", "ویرایش کد"], ["files", "فایل‌ها"], ["library", "کتابخانه قطعات"], ["templates", "قالب‌ها"], ["history", "نسخه‌ها"]] as [Tab, string][]).map(([id, label]) => <button key={id} className={tab === id ? "active" : ""} onClick={() => setTab(id)}>{label}</button>)}</nav>
    {message && <div className="workspace-message" role="status">{message}<button aria-label="بستن پیام" onClick={() => setMessage("")}>×</button></div>}
    <section className="workspace-body"><div className="editor-pane">
      {tab === "visual" && <><div className="pane-heading"><div><span className="eyebrow">ویرایشگر بصری</span><h2>ساختار صفحه</h2></div></div><p className="muted editor-help">عناصر به انتهای محتوای اصلی اضافه می‌شوند. تغییرها در پیش‌نمایش زنده بازتاب پیدا می‌کنند.</p><div className="block-actions"><button onClick={() => addQuickBlock("heading")}>＋ عنوان</button><button onClick={() => addQuickBlock("text")}>＋ متن</button><button onClick={() => addQuickBlock("button")}>＋ دکمه</button></div><label className="visual-label">ویرایش متن/ساختار HTML<textarea className="visual-source" value={html} onChange={(event) => updateLocal("index.html", event.target.value)} spellCheck={false}/></label><label className="visual-label">رنگ اصلی صفحه<input className="color-input" type="color" value={((css.match(/--accent:\s*(#[0-9a-f]{6})/i)?.[1]) ?? "#f27832")} onChange={(event) => updateLocal("style.css", css.replace(/--accent:\s*#[0-9a-f]{6}/i, `--accent:${event.target.value}`))}/></label></>}
      {tab === "code" && <><div className="pane-heading"><div><span className="eyebrow">ویرایشگر کد</span><h2>HTML · CSS · JavaScript</h2></div><select aria-label="انتخاب فایل" value={selected} onChange={(event) => setSelected(event.target.value)}>{files.map((file) => <option key={file.path} value={file.path}>{file.path}</option>)}</select></div><textarea className="code-editor" aria-label={`ویرایش ${selected}`} value={current?.content ?? ""} onChange={(event) => current && updateLocal(current.path, event.target.value)} spellCheck={false} autoCapitalize="off" autoCorrect="off"/></>}
      {tab === "files" && <><div className="pane-heading"><div><span className="eyebrow">مدیریت فایل‌ها</span><h2>فایل‌های پروژه</h2></div></div><div className="file-list">{files.map((file) => <button className={file.path === selected ? "selected" : ""} key={file.path} onClick={() => setSelected(file.path)}><span>▤</span>{file.path}<small>{file.content.length.toLocaleString("fa-IR")} نویسه</small></button>)}</div><div className="file-tools"><input value={newName} onChange={(event) => setNewName(event.target.value)} placeholder="نام فایل مثل about.html" aria-label="نام یا نام جدید فایل"/><button className="button primary" onClick={createFile}>＋ فایل</button><button className="button secondary" onClick={renameFile} disabled={!current}>تغییر نام</button><button className="button secondary danger-button" onClick={deleteFile} disabled={!current}>حذف</button></div><p className="muted editor-help">فایل‌های کد در پایگاه داده و در محدودهٔ مالک پروژه ذخیره می‌شوند. بارگذاری رسانه در مرحلهٔ بعد توسعه می‌یابد.</p></>}
      {tab === "library" && <><div className="pane-heading"><div><span className="eyebrow">قطعات آماده</span><h2>به صفحه اضافه کن</h2></div><span className="catalog-count">{filteredSnippets.length} قطعه</span></div><label className="catalog-search">جست‌وجو<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="مثلاً فرم یا گالری"/></label><div className="category-filters">{categories.map((item) => <button key={item} className={category === item ? "active" : ""} onClick={() => setCategory(item)}>{item}</button>)}</div><div className="snippet-grid">{filteredSnippets.map((item) => <article className="snippet-card" key={item.id}><div className="snippet-preview"><span>{item.category}</span><strong>{item.title}</strong><i>✳</i></div><h3>{item.title}</h3><p>{item.description}</p><button className="button primary" onClick={() => addSnippet(item)}>افزودن به پروژه ＋</button></article>)}</div></>}
      {tab === "templates" && <><div className="pane-heading"><div><span className="eyebrow">قالب‌های شروع</span><h2>یک نقطهٔ شرو�� انتخاب کن</h2></div></div><p className="muted editor-help">قالب انتخابی فایل‌های فعلی را جایگزین می‌کند؛ پیش از اعمال، نسخهٔ پشتیبان ساخته می‌شود. پرداخت یا امکانات خارجی در قالب‌ها فعال نیست.</p><div className="template-grid">{templates.map((template) => <article className="template-card" key={template.id}><div className={`template-cover cover-${template.id}`}><span>FAX / TEMPLATE</span><strong>{template.title}</strong><i>✳</i></div><div className="template-info"><span className="eyebrow">{template.category}</span><h3>{template.title}</h3><p>{template.description}</p><button className="button primary" onClick={() => applyTemplate(template)}>استفاده از قالب</button></div></article>)}</div></>}
      {tab === "history" && <><div className="pane-heading"><div><span className="eyebrow">بازگشت امن</span><h2>نسخه‌های ذخیره‌شده</h2></div></div><p className="muted editor-help">ذخیره خودکار فایل‌ها تاریخچه ایجاد نمی‌کند. نسخه‌ها با ذخیرهٔ دستی و پیش از اعمال قالب ساخته می‌شوند.</p><div className="version-list">{versions.length ? versions.map((version) => <article key={version.id}><div><strong>{version.label}</strong><small>{new Date(version.created_at).toLocaleString("fa-IR")}</small></div><button className="button secondary" onClick={() => restore(version.id)}>بازیابی</button></article>) : <p className="muted">هنوز نسخه‌ای ذخیره نشده است.</p>}</div></>}
    </div><aside className="preview-pane"><div className="preview-toolbar"><strong>پیش‌نمایش زنده</strong><div className="device-switch"><button className={previewMode === "desktop" ? "active" : ""} onClick={() => setPreviewMode("desktop")}>دسکتاپ</button><button className={previewMode === "mobile" ? "active" : ""} onClick={() => setPreviewMode("mobile")}>موبایل</button></div><button onClick={() => { setRuntimeErrors([]); document.getElementById("fax-preview")?.contentWindow?.location.reload(); }}>↻ اجرا</button></div><div className={`preview-frame ${previewMode}`}><iframe id="fax-preview" title="پیش‌نمایش ایزولهٔ پروژه" sandbox="allow-scripts" srcDoc={srcDoc}/></div>{runtimeErrors.length > 0 && <div className="runtime-errors" role="alert"><strong>خطای اجرای JavaScript در پیش‌نمایش</strong>{runtimeErrors.map((error, index) => <code key={`${index}-${error}`}>{error}</code>)}</div>}<p className="preview-safety">پیش‌نمایش در iframe ایزوله اجرا می‌شود؛ دسترسی شبکه و فرم‌ها مسدود است.</p></aside></section>
  </main>;
}
