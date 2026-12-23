import { useEffect, useMemo, useState } from "react";
import {
  Activity, Bookmark, BookOpen, ExternalLink, FileText, HelpCircle,
  Link2, Menu, Plus, Search, ShieldCheck, Trash2, X
} from "lucide-react";

type SavedThread = {
  id: string;
  url: string;
  title: string;
  note: string;
  tags: string[];
  savedAt: string;
};

const STORAGE_KEY = "srh-threads-library-v1";

function normalizeThreadsUrl(raw: string): string | null {
  try {
    const parsed = new URL(raw.trim());
    const host = parsed.hostname.toLowerCase();
    if (!["threads.com", "www.threads.com", "threads.net", "www.threads.net"].includes(host)) return null;
    const path = parsed.pathname.replace(/\/+$/, "");
    const isPost = /^\/@[^/]+\/post\/[A-Za-z0-9_-]+$/.test(path);
    const isShortPost = /^\/t\/[A-Za-z0-9_-]+$/.test(path);
    if (!isPost && !isShortPost) return null;
    return "https://www.threads.com" + path;
  } catch {
    return null;
  }
}

function App() {
  const [active, setActive] = useState("Reader");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchSort, setSearchSort] = useState<"default" | "recent">("default");
  const [currentUrl, setCurrentUrl] = useState("");
  const [embedHtml, setEmbedHtml] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<SavedThread[]>(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]") as SavedThread[]; }
    catch { return []; }
  });
  const [selectedId, setSelectedId] = useState("");
  const [noteDraft, setNoteDraft] = useState("");
  const [titleDraft, setTitleDraft] = useState("");
  const [tagDraft, setTagDraft] = useState("");
  const [filter, setFilter] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  }, [saved]);

  useEffect(() => {
    if (!embedHtml) return;
    const scriptId = "threads-embed-script";
    if (!document.getElementById(scriptId)) {
      const script = document.createElement("script");
      script.id = scriptId;
      script.src = "https://www.threads.com/embed.js";
      script.async = true;
      document.body.appendChild(script);
    } else {
      const win = window as Window & { Threads?: { _loadEmbeds?: () => void } };
      win.Threads?._loadEmbeds?.();
    }
  }, [embedHtml]);

  const selected = saved.find((item) => item.id === selectedId);
  const filteredSaved = useMemo(() => saved.filter((item) => {
    const haystack = [item.title, item.url, item.note, ...item.tags].join(" ").toLowerCase();
    return haystack.includes(filter.toLowerCase());
  }), [saved, filter]);

  function searchThreads() {
    const query = searchQuery.trim();
    if (!query) return;
    const target = new URL("https://www.threads.com/search");
    target.searchParams.set("q", query);
    target.searchParams.set("serp_type", searchSort);
    window.open(target.toString(), "_blank", "noopener,noreferrer");
  }

  async function openThread(raw = urlInput) {
    const normalized = normalizeThreadsUrl(raw);
    if (!normalized) {
      setError("URL tidak valid. Gunakan tautan postingan publik Threads, misalnya threads.com/@username/post/ID atau threads.com/t/ID.");
      setEmbedHtml("");
      return;
    }
    setLoading(true);
    setError("");
    setEmbedHtml("");
    setCurrentUrl(normalized);
    try {
      const endpoint = new URL("https://graph.threads.com/v1.0/oembed");
      endpoint.searchParams.set("url", normalized);
      endpoint.searchParams.set("maxwidth", "650");
      const response = await fetch(endpoint.toString(), { headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error("Threads tidak mengembalikan embed untuk postingan ini (HTTP " + response.status + ").");
      const data = await response.json() as { html?: string };
      if (!data.html || !data.html.includes("threads")) throw new Error("Respons embed tidak berisi konten Threads yang valid.");
      setEmbedHtml(data.html);
      setTitleDraft("");
      setNoteDraft("");
      setTagDraft("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat utas. Coba buka postingan aslinya.");
    } finally {
      setLoading(false);
    }
  }

  function saveCurrent() {
    if (!currentUrl) return;
    const existing = saved.find((item) => item.url === currentUrl);
    if (existing) {
      setSelectedId(existing.id);
      setActive("Saved Threads");
      return;
    }
    const item: SavedThread = {
      id: crypto.randomUUID(),
      url: currentUrl,
      title: titleDraft.trim() || "Utas tanpa judul",
      note: noteDraft.trim(),
      tags: tagDraft.split(",").map((tag) => tag.trim()).filter(Boolean),
      savedAt: new Date().toISOString()
    };
    setSaved((items) => [item, ...items]);
    setSelectedId(item.id);
    setActive("Saved Threads");
  }

  function updateSelected(patch: Partial<SavedThread>) {
    if (!selected) return;
    setSaved((items) => items.map((item) => item.id === selected.id ? { ...item, ...patch } : item));
  }

  function deleteSaved(id: string) {
    setSaved((items) => items.filter((item) => item.id !== id));
    if (selectedId === id) setSelectedId("");
  }

  const nav = [
    { label: "Search Threads", icon: Search },
    { label: "Reader", icon: BookOpen },
    { label: "Saved Threads", icon: Bookmark },
    { label: "Research Notes", icon: BookOpen },
    { label: "About & Limits", icon: HelpCircle }
  ];

  return (
    <div className="app-shell">
      {mobileOpen && <button className="mobile-backdrop" aria-label="Close menu" onClick={() => setMobileOpen(false)} />}
      <aside className={"sidebar " + (mobileOpen ? "sidebar-open" : "")}>
        <div className="brand">
          <div className="brand-mark"><Activity size={21} /></div>
          <div><strong>Social Research</strong><span>THREADS READER <i>v1.1</i></span></div>
          <button className="icon-button mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close"><X size={18}/></button>
        </div>
        <div className="workspace-switch"><div className="workspace-avatar">R</div><div><strong>Research Workspace</strong><span>Local library</span></div></div>
        <nav>
          <div className="nav-group"><p>THREADS LIBRARY</p>
            {nav.map(({ label, icon: Icon }) => (
              <button key={label} className={"nav-item " + (active === label ? "active" : "")} onClick={() => { setActive(label); setMobileOpen(false); }}>
                <Icon size={17}/><span>{label}</span>{label === "Saved Threads" && <b className="nav-count">{saved.length}</b>}
              </button>
            ))}
          </div>
        </nav>
        <div className="sidebar-bottom"><ShieldCheck size={16}/><span>No social login or password stored</span></div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" aria-label="Open menu" onClick={() => setMobileOpen(true)}><Menu size={20}/></button>
          <div className="breadcrumbs">Threads Reader <span>/</span> <strong>{active}</strong></div>
          <div className="top-actions"><span className="environment-tag"><i/> Public embeds</span><div className="user-avatar">SR</div></div>
        </header>

        <div className="page-content">
          {active === "Search Threads" && <section>
            <div className="page-heading"><div><div className="eyebrow">PUBLIC THREADS DISCOVERY</div><h1>Search Threads posts</h1><p>Cari postingan berdasarkan kata kunci, lalu buka hasilnya di Threads.</p></div><span className="free-chip">Free · No API token</span></div>
            <div className="panel search-panel">
              <label htmlFor="search-query">Kata kunci atau frasa</label>
              <div className="keyword-entry"><Search size={18}/><input id="search-query" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") searchThreads(); }} placeholder="Contoh: kebijakan pendidikan, perubahan iklim, AI..." /><button className="primary-button" onClick={searchThreads} disabled={!searchQuery.trim()}><Search size={15}/> Cari di Threads</button></div>
              <div className="sort-options"><span>Urutan hasil</span><button className={searchSort === "default" ? "sort-active" : ""} onClick={() => setSearchSort("default")}>Relevan</button><button className={searchSort === "recent" ? "sort-active" : ""} onClick={() => setSearchSort("recent")}>Terbaru</button></div>
              <p className="helper-text">Pencarian dijalankan di situs resmi Threads pada tab baru. Anda mungkin perlu masuk ke akun Threads untuk melihat hasil lengkap.</p>
            </div>
            <div className="panel search-explainer"><h2>Alur kerja pencarian</h2><ol><li>Masukkan kata kunci atau frasa yang ingin diteliti.</li><li>Klik <strong>Cari di Threads</strong> untuk membuka hasil pencarian resmi.</li><li>Pilih postingan yang relevan dan salin tautan postingannya.</li><li>Kembali ke menu Reader, tempel URL, lalu simpan catatan penelitian.</li></ol><div className="notice"><ShieldCheck size={17}/><div><strong>Tanpa scraping</strong><span>SRH tidak mengambil atau menyalin hasil pencarian secara otomatis. Konten tetap ditampilkan dan dikendalikan oleh Threads.</span></div></div></div>
          </section>}

          {active === "Reader" && <>
            <section className="page-heading">
              <div><div className="eyebrow">PUBLIC THREADS POST READER</div><h1>Read a Threads post</h1><p>Tempel tautan utas publik untuk menampilkannya melalui embed resmi Meta.</p></div>
              <span className="free-chip">No API token required</span>
            </section>
            <section className="panel reader-input-panel">
              <label htmlFor="thread-url">Threads post URL</label>
              <div className="url-entry">
                <Link2 size={18}/>
                <input id="thread-url" value={urlInput} onChange={(event) => setUrlInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") void openThread(); }} placeholder="https://www.threads.com/@username/post/..." />
                <button className="primary-button" onClick={() => void openThread()} disabled={loading || !urlInput.trim()}>{loading ? "Loading..." : "Read post"}</button>
              </div>
              <p className="helper-text">Mendukung tautan postingan publik threads.com, threads.net, dan tautan pendek /t/. Akun privat atau postingan yang dihapus mungkin tidak dapat ditampilkan.</p>
              {error && <div className="error-message">{error}</div>}
            </section>
            {embedHtml ? <section className="reader-layout">
              <div className="panel embed-panel">
                <div className="panel-heading"><div><h2>Post preview</h2><p>Konten ditampilkan oleh embed resmi Threads</p></div><span className="live-chip">PUBLIC POST</span></div>
                <div className="threads-embed" dangerouslySetInnerHTML={{ __html: embedHtml }} />
                <a className="original-link" href={currentUrl} target="_blank" rel="noreferrer"><ExternalLink size={15}/> Open original on Threads</a>
              </div>
              <div className="panel save-panel">
                <div className="panel-heading"><div><h2>Save to research library</h2><p>Simpan referensi dan catatan di browser ini</p></div><Bookmark size={18}/></div>
                <label htmlFor="thread-title">Judul / label</label>
                <input id="thread-title" value={titleDraft} onChange={(event) => setTitleDraft(event.target.value)} placeholder="Contoh: Diskusi kebijakan pendidikan"/>
                <label htmlFor="thread-tags">Tag (pisahkan dengan koma)</label>
                <input id="thread-tags" value={tagDraft} onChange={(event) => setTagDraft(event.target.value)} placeholder="pendidikan, kebijakan, Indonesia"/>
                <label htmlFor="thread-note">Catatan penelitian</label>
                <textarea id="thread-note" rows={5} value={noteDraft} onChange={(event) => setNoteDraft(event.target.value)} placeholder="Tuliskan konteks, ide, atau catatan analisis..."/>
                <button className="primary-button full-button" onClick={saveCurrent}><Plus size={16}/> Save reference</button>
                <p className="helper-text">SRH menyimpan URL, label, tag, dan catatan. Konten asli tetap berada di Threads.</p>
              </div>
            </section> : <section className="panel empty-reader">
              <div className="empty-icon"><BookOpen size={27}/></div><h2>Paste a public Threads link</h2><p>SRH akan menampilkan embed resmi jika postingan memenuhi syarat publikasi dan ketersediaan Meta.</p>
              <div className="feature-points"><span><ShieldCheck size={15}/> Tanpa login akun Threads</span><span><Bookmark size={15}/> Simpan referensi lokal</span><span><FileText size={15}/> Catatan penelitian</span></div>
            </section>}
          </>}

          {active === "Saved Threads" && <section>
            <div className="page-heading"><div><div className="eyebrow">PERSONAL RESEARCH LIBRARY</div><h1>Saved Threads</h1><p>{saved.length} referensi tersimpan di browser ini.</p></div><span className="free-chip">Local storage</span></div>
            <div className="search-inline"><Search size={17}/><input value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Cari judul, tag, URL, atau catatan..."/></div>
            {filteredSaved.length ? <div className="saved-layout">
              <div className="saved-list">{filteredSaved.map((item) => <article className={"saved-card " + (selectedId === item.id ? "selected" : "")} key={item.id}>
                <button className="saved-card-main" onClick={() => { setSelectedId(item.id); setActive("Research Notes"); }}>
                  <span className="saved-card-icon"><Bookmark size={16}/></span><span className="saved-card-copy"><strong>{item.title}</strong><small>{new Date(item.savedAt).toLocaleDateString("id-ID")} · {item.tags.join(", ") || "Tanpa tag"}</small></span>
                </button>
                <button className="icon-button delete-button" aria-label="Delete saved thread" onClick={() => deleteSaved(item.id)}><Trash2 size={15}/></button>
              </article>)}</div>
              <div className="panel saved-detail"><h2>{saved.find((item) => item.id === selectedId)?.title || "Pilih referensi"}</h2>{saved.find((item) => item.id === selectedId) ? <>
                <p>{saved.find((item) => item.id === selectedId)?.note || "Belum ada catatan."}</p>
                <a className="original-link" href={saved.find((item) => item.id === selectedId)?.url} target="_blank" rel="noreferrer"><ExternalLink size={15}/> Open original Threads post</a>
              </> : <p>Pilih referensi di sebelah kiri untuk melihat detailnya.</p>}</div>
            </div> : <div className="panel empty-reader"><div className="empty-icon"><Bookmark size={26}/></div><h2>Belum ada referensi tersimpan</h2><p>Buka Reader, tempel URL Threads, lalu simpan referensinya.</p></div>}
          </section>}

          {active === "Research Notes" && <section>
            <div className="page-heading"><div><div className="eyebrow">ANNOTATION WORKSPACE</div><h1>Research Notes</h1><p>Kelola catatan untuk setiap referensi Threads yang disimpan.</p></div></div>
            {selected ? <div className="panel notes-editor">
              <h2>{selected.title}</h2><a className="original-link" href={selected.url} target="_blank" rel="noreferrer"><ExternalLink size={15}/> Open original post</a>
              <label htmlFor="edit-title">Judul / label</label><input id="edit-title" value={selected.title} onChange={(event) => updateSelected({ title: event.target.value })}/>
              <label htmlFor="edit-tags">Tag</label><input id="edit-tags" value={selected.tags.join(", ")} onChange={(event) => updateSelected({ tags: event.target.value.split(",").map((tag) => tag.trim()).filter(Boolean) })}/>
              <label htmlFor="edit-note">Catatan penelitian</label><textarea id="edit-note" rows={9} value={selected.note} onChange={(event) => updateSelected({ note: event.target.value })}/>
              <p className="helper-text">Perubahan tersimpan otomatis di browser ini.</p>
            </div> : <div className="panel empty-reader"><h2>Pilih referensi terlebih dahulu</h2><p>Buka Saved Threads dan pilih item yang ingin diberi anotasi.</p><button className="primary-button" onClick={() => setActive("Saved Threads")}>Open saved library</button></div>}
          </section>}

          {active === "About & Limits" && <section>
            <div className="page-heading"><div><div className="eyebrow">TRANSPARENCY & DATA POLICY</div><h1>About & limitations</h1><p>SRH Threads Reader adalah alat pembaca dan pengelola referensi, bukan crawler.</p></div></div>
            <div className="panel limits-panel">
              <h2>Yang bisa dilakukan</h2><ul><li>Menampilkan postingan publik Threads melalui endpoint oEmbed resmi Meta.</li><li>Menerima tautan postingan panjang dan tautan pendek yang didukung.</li><li>Menyimpan URL, judul, tag, dan catatan pada local storage browser.</li><li>Membuka postingan asli di Threads.</li></ul>
              <h2>Batasan yang disengaja</h2><ul><li>Pencarian kata kunci membuka situs Threads; hasilnya belum diimpor otomatis ke SRH.</li><li>Tidak mengimpor akun, meminta password, atau menyimpan access token.</li><li>Tidak mengambil seluruh postingan, komentar, likes, atau data profil secara massal.</li><li>Post privat, dihapus, dibatasi, atau tidak didukung Meta mungkin gagal ditampilkan.</li><li>Daftar referensi tersimpan hanya tersedia pada browser dan perangkat yang sama; belum tersinkron antar pengguna.</li></ul>
              <div className="notice"><ShieldCheck size={17}/><div><strong>Privacy by design</strong><span>SRH tidak meminta kredensial Threads. Saat membuka embed, browser menghubungi layanan Meta dan memuat konten sesuai kebijakan privasi Meta.</span></div></div>
            </div>
          </section>}
          <footer>Social Research Hub · Threads Reader <span>·</span> Konten dan hak akses tetap mengikuti ketentuan Threads / Meta.</footer>
        </div>
      </main>
    </div>
  );
}

export default App;
