import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowDownUp, ArrowRight, Bell, Bookmark, BriefcaseBusiness,
  CalendarDays, Check, ChevronDown, CircleHelp, Clock3, Compass, ExternalLink,
  Filter, GraduationCap, LayoutDashboard, ListChecks, LogOut, Menu, Search,
  Settings2, SlidersHorizontal, Sparkles, Target, Trophy, UserRound, X,
  CheckCircle2, Plus, Trash2, Globe2
} from "lucide-react";

type Category = "Internship" | "Hackathon" | "Scholarship" | "Program" | "Competition";
type Status = "Interested" | "Applied" | "Assessment" | "Interview" | "Selected" | "Rejected";
type Opportunity = {
  id: string; title: string; organization: string; category: Category;
  description: string; deadline: string; location: string; mode: string;
  tags: string[]; eligibility: string; url: string; featured?: boolean;
  verified: boolean; source: string;
};
type Profile = {
  name: string; college: string; degree: string; year: string;
  skills: string[]; interests: string[]; location: string;
};
type Application = { opportunityId: string; status: Status; notes: string; updatedAt: string };

const demoOpportunities: Opportunity[] = [
  {
    id: "demo-1", title: "Student Software Engineering Internship", organization: "Demo listing · replace with verified employer",
    category: "Internship", description: "A sample internship listing to demonstrate the OpportunityOS discovery and tracking workflow. Replace this with an official opportunity before applying.",
    deadline: "2027-01-15", location: "India", mode: "Hybrid", tags: ["JavaScript", "React", "Problem Solving"],
    eligibility: "Illustrative eligibility: undergraduate students. Confirm requirements on the official source.",
    url: "https://example.com", featured: true, verified: false, source: "Demo data"
  },
  {
    id: "demo-2", title: "Build for Good Student Hackathon", organization: "Demo listing · sample organizer",
    category: "Hackathon", description: "A sample hackathon card showing how students can discover events, save them and track their submissions.",
    deadline: "2027-01-20", location: "Online", mode: "Online", tags: ["Teamwork", "Full Stack", "Innovation"],
    eligibility: "Illustrative eligibility: student teams. Check the organizer's official rules.",
    url: "https://example.com", verified: false, source: "Demo data"
  },
  {
    id: "demo-3", title: "Cloud Learning Scholarship", organization: "Demo listing · sample provider",
    category: "Scholarship", description: "A sample learning scholarship opportunity. Use the source field to store the official program page when adding real listings.",
    deadline: "2027-01-28", location: "India", mode: "Online", tags: ["Cloud", "AWS", "Learning"],
    eligibility: "Illustrative eligibility: students interested in cloud computing. Verify conditions with the provider.",
    url: "https://example.com", verified: false, source: "Demo data"
  },
  {
    id: "demo-4", title: "Open Source Contributor Program", organization: "Demo listing · sample community",
    category: "Program", description: "A sample developer program card for demonstrating skills-based discovery and personal tracking.",
    deadline: "2027-02-05", location: "Remote", mode: "Remote", tags: ["Git", "Open Source", "Python"],
    eligibility: "Illustrative eligibility: beginner and intermediate contributors. Check the official program page.",
    url: "https://example.com", verified: false, source: "Demo data"
  },
  {
    id: "demo-5", title: "University Innovation Challenge", organization: "Demo listing · sample institution",
    category: "Competition", description: "A sample innovation competition to demonstrate category filters and application tracking.",
    deadline: "2027-02-12", location: "India", mode: "Hybrid", tags: ["Product", "Pitching", "Design"],
    eligibility: "Illustrative eligibility: university students. Confirm the official competition rules.",
    url: "https://example.com", verified: false, source: "Demo data"
  }
];

const categories = ["All", "Internship", "Hackathon", "Scholarship", "Program", "Competition"] as const;
const statuses: Status[] = ["Interested", "Applied", "Assessment", "Interview", "Selected", "Rejected"];
const initialProfile: Profile = {
  name: "Student", college: "", degree: "B.Tech", year: "3rd Year",
  skills: ["Java", "React", "Problem Solving"], interests: ["Internship", "Hackathon"], location: "India"
};

function readStore<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch { return fallback; }
}
function formatDate(value: string) {
  if (!value) return "Date not set";
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(date);
}
function daysLeft(value: string) {
  const end = new Date(`${value}T23:59:59`).getTime();
  if (!value || Number.isNaN(end)) return null;
  return Math.ceil((end - Date.now()) / 86400000);
}
function IconFor({ category }: { category: Category }) {
  if (category === "Internship") return <BriefcaseBusiness size={20} />;
  if (category === "Hackathon") return <Trophy size={20} />;
  if (category === "Scholarship") return <GraduationCap size={20} />;
  if (category === "Competition") return <Target size={20} />;
  return <Sparkles size={20} />;
}

export default function App() {
  const [page, setPage] = useState("Dashboard");
  const [opportunities] = useState<Opportunity[]>(() => readStore("oos_opportunities", demoOpportunities));
  const [saved, setSaved] = useState<string[]>(() => readStore("oos_saved", []));
  const [applications, setApplications] = useState<Application[]>(() => readStore("oos_apps", []));
  const [profile, setProfile] = useState<Profile>(() => readStore("oos_profile", initialProfile));
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("deadline");
  const [onlyEligible, setOnlyEligible] = useState(false);
  const [selected, setSelected] = useState<Opportunity | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => { localStorage.setItem("oos_saved", JSON.stringify(saved)); }, [saved]);
  useEffect(() => { localStorage.setItem("oos_apps", JSON.stringify(applications)); }, [applications]);
  useEffect(() => { localStorage.setItem("oos_profile", JSON.stringify(profile)); }, [profile]);
  useEffect(() => { localStorage.setItem("oos_opportunities", JSON.stringify(opportunities)); }, [opportunities]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return opportunities.filter((item) => {
      const matchCategory = category === "All" || item.category === category;
      const searchable = [item.title, item.organization, item.description, item.location, ...item.tags].join(" ").toLowerCase();
      const matchQuery = !q || searchable.includes(q);
      const matchEligibility = !onlyEligible || item.tags.some((tag) => profile.skills.some((skill) => skill.toLowerCase() === tag.toLowerCase()));
      return matchCategory && matchQuery && matchEligibility;
    }).sort((a, b) => {
      if (sort === "title") return a.title.localeCompare(b.title);
      if (sort === "newest") return b.deadline.localeCompare(a.deadline);
      return a.deadline.localeCompare(b.deadline);
    });
  }, [opportunities, query, category, sort, onlyEligible, profile.skills]);

  const upcoming = opportunities.filter((item) => {
    const d = daysLeft(item.deadline);
    return d !== null && d >= 0;
  }).sort((a, b) => a.deadline.localeCompare(b.deadline)).slice(0, 3);
  const savedItems = opportunities.filter((item) => saved.includes(item.id));
  const appliedCount = applications.filter((a) => a.status !== "Interested").length;
  const daysToNext = upcoming[0] ? daysLeft(upcoming[0].deadline) : null;

  function notify(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2400);
  }
  function toggleSave(id: string) {
    setSaved((current) => current.includes(id) ? current.filter((x) => x !== id) : [...current, id]);
    notify(saved.includes(id) ? "Removed from saved" : "Added to your saved list");
  }
  function getApplication(id: string) {
    return applications.find((item) => item.opportunityId === id);
  }
  function updateApplication(id: string, status: Status) {
    setApplications((current) => {
      const existing = current.find((item) => item.opportunityId === id);
      if (existing) return current.map((item) => item.opportunityId === id ? { ...item, status, updatedAt: new Date().toISOString() } : item);
      return [...current, { opportunityId: id, status, notes: "", updatedAt: new Date().toISOString() }];
    });
    notify("Application tracker updated");
  }
  function updateNotes(id: string, notes: string) {
    setApplications((current) => current.map((item) => item.opportunityId === id ? { ...item, notes } : item));
  }
  function removeApplication(id: string) {
    setApplications((current) => current.filter((item) => item.opportunityId !== id));
    notify("Removed from tracker");
  }

  const nav = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Explore", icon: Compass },
    { name: "Saved", icon: Bookmark, count: saved.length },
    { name: "Applications", icon: ListChecks, count: applications.length },
    { name: "My Profile", icon: UserRound },
  ];

  function go(next: string) {
    setPage(next);
    setMobileOpen(false);
    setSelected(null);
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand-row">
          <div className="brand-mark"><Sparkles size={20} /></div>
          <div className="brand-name">opportunity<span>OS</span></div>
          <button className="mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={19} /></button>
        </div>
        <div className="workspace-label">YOUR WORKSPACE</div>
        <nav className="nav-list">
          {nav.map(({ name, icon: Icon, count }) => (
            <button key={name} className={`nav-item ${page === name ? "active" : ""}`} onClick={() => go(name)}>
              <Icon size={18} /><span>{name}</span>{count ? <b>{count}</b> : null}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-promo">
            <div className="promo-icon"><Sparkles size={17} /></div>
            <strong>Make your next move count.</strong>
            <p>One organized place for the opportunities that move you forward.</p>
            <button onClick={() => go("Explore")}>Explore now <ArrowRight size={14} /></button>
          </div>
          <div className="sidebar-user">
            <div className="user-avatar">{(profile.name || "S").slice(0, 1).toUpperCase()}</div>
            <div className="user-meta"><strong>{profile.name || "Student"}</strong><span>{profile.year} · {profile.degree}</span></div>
            <button className="tiny-icon" onClick={() => go("My Profile")} aria-label="Profile settings"><Settings2 size={17} /></button>
          </div>
        </div>
      </aside>

      {mobileOpen && <button className="scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
            <div className="crumb">Workspace <span>/</span> <strong>{page}</strong></div>
          </div>
          <div className="topbar-right">
            <div className="system-status"><span className="status-dot" /> Local workspace</div>
            <button className="icon-button" title="Notifications" onClick={() => notify("You're all caught up")}><Bell size={18} /></button>
            <button className="top-avatar" onClick={() => go("My Profile")}>{(profile.name || "S").slice(0, 1).toUpperCase()}</button>
          </div>
        </header>

        {page === "Dashboard" && (
          <div className="page-content">
            <section className="hero">
              <div className="hero-copy">
                <div className="eyebrow"><Sparkles size={14} /> YOUR CAREER COMMAND CENTER</div>
                <h1>Find your next <span>big opportunity.</span></h1>
                <p>Discover, organize and track the experiences that shape your future.</p>
                <button className="primary-button" onClick={() => go("Explore")}>Explore opportunities <ArrowRight size={16} /></button>
              </div>
              <div className="hero-visual" aria-hidden="true">
                <div className="orbit orbit-one" /><div className="orbit orbit-two" />
                <div className="hero-orb"><Compass size={58} strokeWidth={1.2} /></div>
                <div className="float-card float-top"><Sparkles size={15} /> Your next chapter</div>
                <div className="float-card float-bottom"><CheckCircle2 size={15} /> Stay on track</div>
              </div>
            </section>

            <section className="stats-grid">
              <StatCard icon={<Compass />} label="Opportunities" value={String(opportunities.length).padStart(2, "0")} hint="Available in this workspace" tone="violet" />
              <StatCard icon={<Bookmark />} label="Saved" value={String(saved.length).padStart(2, "0")} hint="Your personal shortlist" tone="blue" />
              <StatCard icon={<Activity />} label="In progress" value={String(appliedCount).padStart(2, "0")} hint="Tracked applications" tone="orange" />
              <StatCard icon={<CalendarDays />} label="Next deadline" value={daysToNext === null ? "—" : daysToNext === 0 ? "Today" : `${daysToNext}d`} hint={upcoming[0] ? upcoming[0].title : "No upcoming deadlines"} tone="green" />
            </section>

            <div className="dashboard-grid">
              <section className="panel opportunities-panel">
                <div className="panel-heading">
                  <div><div className="eyebrow">CURATED FOR YOUR JOURNEY</div><h2>Explore opportunities</h2><p>Find something worth going after.</p></div>
                  <button className="text-button" onClick={() => go("Explore")}>View all <ArrowRight size={15} /></button>
                </div>
                <div className="featured-grid">
                  {opportunities.slice(0, 2).map((item) => <OpportunityCard key={item.id} item={item} saved={saved.includes(item.id)} onSave={toggleSave} onOpen={setSelected} compact />)}
                </div>
              </section>
              <section className="panel deadline-panel">
                <div className="panel-heading"><div><div className="eyebrow">DON'T MISS OUT</div><h2>Upcoming deadlines</h2><p>Your next dates to watch.</p></div><CalendarDays size={20} className="heading-icon" /></div>
                {upcoming.length ? <div className="deadline-list">{upcoming.map((item) => {
                  const d = daysLeft(item.deadline);
                  return <button className="deadline-row" key={item.id} onClick={() => setSelected(item)}>
                    <div className="date-tile"><strong>{new Date(`${item.deadline}T00:00:00`).getDate()}</strong><span>{new Date(`${item.deadline}T00:00:00`).toLocaleString("en-IN", { month: "short" })}</span></div>
                    <div className="deadline-info"><strong>{item.title}</strong><span>{item.organization}</span></div>
                    <span className={`days-pill ${d !== null && d <= 7 ? "urgent" : ""}`}>{d === 0 ? "Today" : `${d} days`}</span>
                  </button>;
                })}</div> : <EmptyState title="No upcoming deadlines" text="Add opportunities with deadlines to see them here." />}
              </section>
            </div>
            <section className="insight-strip"><div className="insight-icon"><Target size={21} /></div><div><strong>Your profile powers better discovery.</strong><p>Add your skills and interests to make it easier to identify relevant opportunities.</p></div><button onClick={() => go("My Profile")}>Complete profile <ArrowRight size={15} /></button></section>
          </div>
        )}

        {page === "Explore" && (
          <div className="page-content">
            <PageTitle eyebrow="THE OPPORTUNITY DIRECTORY" title="Explore opportunities" subtitle="Search, filter and shortlist opportunities that match your goals." />
            <div className="explore-toolbar">
              <div className="search-field"><Search size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title, organization, skill..." /><kbd>⌘ K</kbd></div>
              <label className="sort-select"><ArrowDownUp size={16} /><select value={sort} onChange={(e) => setSort(e.target.value)}><option value="deadline">Deadline: soonest</option><option value="newest">Deadline: latest</option><option value="title">Title: A–Z</option></select><ChevronDown size={14} /></label>
            </div>
            <div className="filter-row">
              <div className="filter-label"><Filter size={15} /> FILTER BY</div>
              <div className="category-pills">{categories.map((c) => <button key={c} onClick={() => setCategory(c)} className={category === c ? "selected" : ""}>{c}</button>)}</div>
              <label className="eligible-toggle"><input type="checkbox" checked={onlyEligible} onChange={(e) => setOnlyEligible(e.target.checked)} /> Skill match</label>
            </div>
            <div className="results-line"><span><strong>{filtered.length}</strong> opportunities found</span><span>Demo directory · verify every listing before applying</span></div>
            <div className="opportunity-grid">
              {filtered.map((item) => <OpportunityCard key={item.id} item={item} saved={saved.includes(item.id)} onSave={toggleSave} onOpen={setSelected} />)}
            </div>
            {!filtered.length && <EmptyState title="No opportunities found" text="Try changing your search or removing a filter." action={<button className="secondary-button" onClick={() => { setQuery(""); setCategory("All"); setOnlyEligible(false); }}>Clear filters</button>} />}
            <div className="notice"><CircleHelp size={17} /><span>Listings marked as demo data are illustrative only. OpportunityOS does not claim these are open or verified opportunities.</span></div>
          </div>
        )}

        {page === "Saved" && (
          <div className="page-content">
            <PageTitle eyebrow="YOUR SHORTLIST" title="Saved opportunities" subtitle="Keep the opportunities you want to come back to in one place." />
            {savedItems.length ? <div className="opportunity-grid">{savedItems.map((item) => <OpportunityCard key={item.id} item={item} saved onSave={toggleSave} onOpen={setSelected} />)}</div> : <EmptyState title="Your shortlist is waiting" text="Save opportunities from Explore and they will appear here." action={<button className="primary-button" onClick={() => go("Explore")}>Explore opportunities <ArrowRight size={15} /></button>} />}
          </div>
        )}

        {page === "Applications" && (
          <div className="page-content">
            <PageTitle eyebrow="YOUR APPLICATION PIPELINE" title="Application tracker" subtitle="Track every step from interest to outcome. Your updates are saved in this browser." />
            {applications.length ? <div className="tracker-list">{applications.map((app) => {
              const item = opportunities.find((o) => o.id === app.opportunityId);
              if (!item) return null;
              return <article className="tracker-card" key={app.opportunityId}>
                <div className="tracker-main"><div className="op-icon"><IconFor category={item.category} /></div><div><span className="card-kicker">{item.category}</span><h3>{item.title}</h3><p>{item.organization}</p></div></div>
                <div className="tracker-controls"><label>Status<select value={app.status} onChange={(e) => updateApplication(item.id, e.target.value as Status)}>{statuses.map((s) => <option key={s}>{s}</option>)}</select></label><label>Notes<input value={app.notes} placeholder="Add a reminder..." onChange={(e) => updateNotes(item.id, e.target.value)} /></label><button className="icon-button danger" onClick={() => removeApplication(item.id)} title="Remove tracker"><Trash2 size={17} /></button></div>
              </article>;
            })}</div> : <EmptyState title="No applications tracked yet" text="Open an opportunity and add it to your tracker to monitor your progress." action={<button className="primary-button" onClick={() => go("Explore")}>Find opportunities <ArrowRight size={15} /></button>} />}
          </div>
        )}

        {page === "My Profile" && (
          <div className="page-content">
            <PageTitle eyebrow="YOUR STUDENT PROFILE" title="Build your profile" subtitle="Keep your background and interests up to date. This information stays in this browser." />
            <div className="profile-layout">
              <section className="panel profile-form">
                <div className="form-heading"><div className="large-avatar">{(profile.name || "S").slice(0, 1).toUpperCase()}</div><div><h2>Student information</h2><p>Tell OpportunityOS what you're working toward.</p></div></div>
                <div className="form-grid">
                  <FormField label="Your name"><input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} placeholder="Enter your name" /></FormField>
                  <FormField label="College / University"><input value={profile.college} onChange={(e) => setProfile({ ...profile, college: e.target.value })} placeholder="Your institution" /></FormField>
                  <FormField label="Degree"><select value={profile.degree} onChange={(e) => setProfile({ ...profile, degree: e.target.value })}><option>B.Tech</option><option>B.E.</option><option>B.Sc.</option><option>BCA</option><option>M.Tech</option><option>Other</option></select></FormField>
                  <FormField label="Current year"><select value={profile.year} onChange={(e) => setProfile({ ...profile, year: e.target.value })}>{["1st Year", "2nd Year", "3rd Year", "4th Year", "Graduate"].map((x) => <option key={x}>{x}</option>)}</select></FormField>
                  <FormField label="Location"><input value={profile.location} onChange={(e) => setProfile({ ...profile, location: e.target.value })} placeholder="City / Country" /></FormField>
                </div>
                <div className="form-section"><h3>Skills</h3><p>Separate skills with commas.</p><textarea rows={3} value={profile.skills.join(", ")} onChange={(e) => setProfile({ ...profile, skills: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) })} placeholder="Java, Python, React, SQL..." /></div>
                <div className="form-section"><h3>Interests</h3><p>What types of opportunities are you looking for?</p><div className="interest-options">{["Internship", "Hackathon", "Scholarship", "Program", "Competition"].map((x) => <button key={x} className={profile.interests.includes(x) ? "chosen" : ""} onClick={() => setProfile({ ...profile, interests: profile.interests.includes(x) ? profile.interests.filter((i) => i !== x) : [...profile.interests, x] })}>{profile.interests.includes(x) && <Check size={13} />}{x}</button>)}</div></div>
                <div className="save-profile-row"><span><CheckCircle2 size={15} /> Changes save automatically on this device.</span><button className="secondary-button" onClick={() => { setProfile(initialProfile); notify("Profile reset"); }}>Reset profile</button></div>
              </section>
              <aside className="panel profile-side"><div className="eyebrow">PROFILE SNAPSHOT</div><h2>{profile.name || "Your name"}</h2><p>{profile.degree} · {profile.year}</p><div className="snapshot-line"><GraduationCap size={16} /> {profile.college || "Add your college"}</div><div className="snapshot-line"><Globe2 size={16} /> {profile.location || "Add your location"}</div><div className="snapshot-divider" /><strong>Skills</strong><div className="tag-list">{profile.skills.length ? profile.skills.map((s) => <span key={s}>{s}</span>) : <small>No skills added yet</small>}</div><div className="snapshot-divider" /><strong>Interests</strong><div className="tag-list">{profile.interests.length ? profile.interests.map((s) => <span key={s}>{s}</span>) : <small>No interests selected</small>}</div></aside>
            </div>
          </div>
        )}

        <footer className="app-footer"><span>OpportunityOS</span><span>Discover more. Do more.</span><span>Local MVP · Your data stays in this browser</span></footer>
      </main>

      {selected && <OpportunityModal item={selected} saved={saved.includes(selected.id)} application={getApplication(selected.id)} onClose={() => setSelected(null)} onSave={toggleSave} onTrack={updateApplication} />}
      {toast && <div className="toast"><CheckCircle2 size={17} /> {toast}</div>}
    </div>
  );
}

function StatCard({ icon, label, value, hint, tone }: { icon: React.ReactNode; label: string; value: string; hint: string; tone: string }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><span>{label}</span><strong>{value}</strong><small title={hint}>{hint}</small></div>;
}
function PageTitle({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return <div className="page-title"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{subtitle}</p></div>;
}
function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="form-field"><span>{label}</span>{children}</label>;
}
function EmptyState({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return <div className="empty-state"><div className="empty-icon"><Search size={22} /></div><h3>{title}</h3><p>{text}</p>{action}</div>;
}
function OpportunityCard({ item, saved, onSave, onOpen, compact = false }: { item: Opportunity; saved: boolean; onSave: (id: string) => void; onOpen: (item: Opportunity) => void; compact?: boolean }) {
  const days = daysLeft(item.deadline);
  return <article className={`opportunity-card ${compact ? "compact-card" : ""}`}>
    <div className={`op-icon ${item.category.toLowerCase()}`}><IconFor category={item.category} /></div>
    <div className="card-body">
      <div className="card-topline"><span className="card-kicker">{item.category}</span>{item.featured && <span className="featured-label"><Sparkles size={12} /> Featured demo</span>}</div>
      <h3>{item.title}</h3><div className="organization">{item.organization}</div>
      <p>{item.description}</p>
      <div className="tag-list">{item.tags.slice(0, 4).map((tag) => <span key={tag}>{tag}</span>)}</div>
      <div className="card-meta"><span><CalendarDays size={14} /> {formatDate(item.deadline)}</span><span><Globe2 size={14} /> {item.mode}</span><span className={days !== null && days <= 7 && days >= 0 ? "urgent-text" : ""}><Clock3 size={14} /> {days === null ? "No deadline" : days < 0 ? "Deadline passed" : days === 0 ? "Due today" : `${days} days left`}</span></div>
      <div className="card-footer"><span className="demo-label"><span /> {item.verified ? "Source verified" : "Demo · not verified"}</span><div><button className={`save-button ${saved ? "is-saved" : ""}`} onClick={() => onSave(item.id)}><Bookmark size={15} fill={saved ? "currentColor" : "none"} /> {saved ? "Saved" : "Save"}</button><button className="details-button" onClick={() => onOpen(item)}>Details <ArrowRight size={14} /></button></div></div>
    </div>
  </article>;
}
function OpportunityModal({ item, saved, application, onClose, onSave, onTrack }: { item: Opportunity; saved: boolean; application?: Application; onClose: () => void; onSave: (id: string) => void; onTrack: (id: string, status: Status) => void }) {
  const [status, setStatus] = useState<Status>(application?.status || "Interested");
  const days = daysLeft(item.deadline);
  return <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <section className="detail-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <button className="modal-close" onClick={onClose} aria-label="Close details"><X size={20} /></button>
      <div className="modal-icon"><IconFor category={item.category} /></div>
      <div className="card-kicker">{item.category} · {item.mode}</div>
      <h2 id="modal-title">{item.title}</h2><p className="modal-org">{item.organization}</p>
      <div className="modal-badges"><span><CalendarDays size={14} /> Deadline: {formatDate(item.deadline)}</span><span><MapPinIcon /> {item.location}</span><span className="demo-label"><span /> {item.verified ? "Verified source" : "Demo listing"}</span></div>
      <div className="modal-section"><h3>About this opportunity</h3><p>{item.description}</p></div>
      <div className="modal-section"><h3>Eligibility notes</h3><p>{item.eligibility}</p></div>
      <div className="modal-section"><h3>Skills / topics</h3><div className="tag-list">{item.tags.map((tag) => <span key={tag}>{tag}</span>)}</div></div>
      <div className="modal-section"><h3>Application tracker</h3><p>Choose a status to add this opportunity to your personal tracker.</p><select className="status-select" value={status} onChange={(e) => setStatus(e.target.value as Status)}>{statuses.map((s) => <option key={s}>{s}</option>)}</select><button className="primary-button tracker-add" onClick={() => onTrack(item.id, status)}><ListChecks size={16} /> {application ? "Update tracker" : "Add to tracker"}</button></div>
      <div className="modal-actions"><button className="secondary-button" onClick={() => onSave(item.id)}><Bookmark size={16} fill={saved ? "currentColor" : "none"} /> {saved ? "Remove saved" : "Save opportunity"}</button><a className="primary-button" href={item.url} target="_blank" rel="noreferrer">Open source <ExternalLink size={15} /></a></div>
      {!item.verified && <div className="modal-warning"><CircleHelp size={16} /> Demo listing: do not rely on this sample as a real opportunity. Replace its source and verify dates and eligibility before applying.</div>}
    </section>
  </div>;
}
function MapPinIcon() { return <Globe2 size={14} />; }
