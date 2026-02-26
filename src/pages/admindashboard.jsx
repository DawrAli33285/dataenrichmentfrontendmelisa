import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import axios from 'axios';
import { BASE_URL } from './baseurl';

const TOAST_ID = "adminDashboard";

const C = {
  pageBg:   "#f5f7fa",
  white:    "#ffffff",
  navy:     "#1a2e4a",
  navyLight:"#2d4a6e",
  teal:     "#13c1cc",
  tealDk:   "#0fa8b2",
  tealXlt:  "#e8f9fa",
  border:   "#e2e8f0",
  inputBg:  "#f9fbfc",
  bodyText: "#4a5568",
  muted:    "#8fa3b8",
  danger:   "#e53e3e",
  dangerBg: "#fff5f5",
  footerBg: "#192a3e",
  success:  "#38a169",
  successBg:"#f0fff4",
  warning:  "#d69e2e",
  warningBg:"#fffff0",
  rowHover: "#f8fbfc",
};

const tealBtn = {
  background: `linear-gradient(135deg, ${C.teal}, ${C.tealDk})`,
  color: "#ffffff", border: "none", borderRadius: 6,
  fontWeight: 700, fontSize: 13, cursor: "pointer",
  letterSpacing: ".3px", boxShadow: `0 4px 14px rgba(19,193,204,.3)`,
  transition: "box-shadow .2s, opacity .2s",
};

const ghostBtn = {
  background: "transparent",
  color: C.navy, border: `1px solid ${C.border}`, borderRadius: 6,
  fontWeight: 600, fontSize: 13, cursor: "pointer",
  transition: "background .15s, border-color .15s",
};

// ── Icons ─────────────────────────────────────────────────────────────────

const Icon = ({ d, size = 16, stroke = "currentColor", strokeWidth = 2, fill = "none", viewBox = "0 0 24 24", extra }) => (
  <svg width={size} height={size} viewBox={viewBox} fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" style={extra}>
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);

const DownloadIcon = () => <Icon d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />;
const EditIcon = () => <Icon d={["M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7", "M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"]} />;
const SearchIcon = () => <Icon d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />;
const RefreshIcon = () => <Icon d="M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />;
const FileIcon = () => <Icon d={["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z", "M14 2v6h6", "M16 13H8", "M16 17H8", "M10 9H8"]} />;
const UserIcon = () => <Icon d={["M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2", "M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8"]} />;
const CheckIcon = () => <Icon d="M20 6L9 17l-5-5" strokeWidth={2.5} />;
const CloseIcon = () => <Icon d="M18 6L6 18M6 6l12 12" />;
const ChevronLeft = () => <Icon d="M15 18l-6-6 6-6" />;
const ChevronRight = () => <Icon d="M9 18l6-6-6-6" />;
const Spinner = ({ size = 16 }) => (
  <svg style={{ width: size, height: size, animation: "spin 1s linear infinite", verticalAlign: "middle", flexShrink: 0 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
    <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
  </svg>
);

// ── Helpers ───────────────────────────────────────────────────────────────

const fmt = (n) => n?.toLocaleString() ?? '—';
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';
const fmtCurrency = (n) => n != null ? `$${Number(n).toFixed(2)}` : '—';

const Badge = ({ enriched }) => (
  <span style={{
    display: "inline-flex", alignItems: "center", gap: 5,
    padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700,
    background: enriched ? C.successBg : C.warningBg,
    color: enriched ? C.success : C.warning,
    border: `1px solid ${enriched ? '#c6f6d5' : '#fefcbf'}`,
  }}>
    {enriched ? <CheckIcon /> : <span style={{ width: 7, height: 7, borderRadius: '50%', background: C.warning, display: 'inline-block' }} />}
    {enriched ? 'Enriched' : 'Pending'}
  </span>
);

const StatCard = ({ icon, label, value, sub, color = C.teal }) => (
  <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 10, padding: "18px 20px", display: "flex", alignItems: "center", gap: 14, boxShadow: "0 2px 8px rgba(26,46,74,.06)", flex: 1, minWidth: 160 }}>
    <div style={{ width: 44, height: 44, borderRadius: 10, background: `${color}18`, display: "flex", alignItems: "center", justifyContent: "center", color, flexShrink: 0 }}>
      {icon}
    </div>
    <div>
      <div style={{ fontSize: 22, fontWeight: 800, color: C.navy, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 12, color: C.muted, marginTop: 3, fontWeight: 600 }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color: C.muted, marginTop: 1 }}>{sub}</div>}
    </div>
  </div>
);

// ── Edit Modal ────────────────────────────────────────────────────────────

const EditModal = ({ file, onClose, onSave }) => {
  const [form, setForm] = useState({ enriched: file.enriched ?? false });
  const [saving, setSaving] = useState(false);

  const authHeaders = () => {
    const token = localStorage.getItem('adminToken');
    return { Authorization: `Bearer ${token}` };
  };

  const handleFileUpload = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setUploadingFile(true);
    try {
      const fd = new FormData();
      fd.append('file', f);
      const res = await axios.post(`${BASE_URL}/upload`, fd, { headers: authHeaders() });
      setForm(p => ({ ...p, cloudinaryUrl: res.data.url, originalName: p.originalName || f.name }));
      toast.success('File uploaded successfully', { containerId: TOAST_ID });
    } catch {
      toast.error('File upload failed', { containerId: TOAST_ID });
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await axios.put(`${BASE_URL}/files/${file._id}`, form, { headers: authHeaders() });
      toast.success('File updated successfully', { containerId: TOAST_ID });
      onSave({ ...file, ...form });
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Update failed', { containerId: TOAST_ID });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(26,46,74,.55)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ background: C.white, borderRadius: 14, width: '100%', maxWidth: 520, boxShadow: '0 20px 60px rgba(0,0,0,.2)', overflow: 'hidden', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
        {/* Modal header */}
        <div style={{ background: C.tealXlt, borderBottom: `1px solid rgba(19,193,204,.2)`, padding: '16px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: 8, background: `linear-gradient(135deg, ${C.teal}, ${C.tealDk})`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
              <EditIcon />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: C.navy }}>Edit File Record</h3>
              <p style={{ margin: 0, fontSize: 12, color: C.muted }}>Update file metadata and status</p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.muted, display: 'flex', padding: 4 }}><CloseIcon /></button>
        </div>

        {/* Modal body */}
        <div style={{ padding: '24px 22px', display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* File info (read-only) */}
          <div style={{ background: C.inputBg, border: `1px solid ${C.border}`, borderRadius: 8, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ color: C.teal, flexShrink: 0 }}><FileIcon /></span>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: C.navy, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.originalName || 'Unnamed File'}</div>
              <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{file.user?.email || '—'}</div>
            </div>
          </div>

          {/* Enriched option cards */}
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: C.navy, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '.5px' }}>Enrichment Status</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>

              {/* True */}
              <button type="button" onClick={() => setForm(p => ({ ...p, enriched: true }))}
                style={{ padding: '18px 12px', borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit', border: `2px solid ${form.enriched ? C.teal : C.border}`, background: form.enriched ? C.tealXlt : C.white, transition: 'all .15s', textAlign: 'center' }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: form.enriched ? `linear-gradient(135deg, ${C.teal}, ${C.tealDk})` : C.border, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px', transition: 'background .15s', boxShadow: form.enriched ? `0 4px 12px rgba(19,193,204,.35)` : 'none' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: form.enriched ? C.teal : C.bodyText }}>Enriched</div>
                <div style={{ fontSize: 11, color: C.muted, marginTop: 3 }}>true</div>
              </button>

              {/* False */}
              <button type="button" onClick={() => setForm(p => ({ ...p, enriched: false }))}
                style={{ padding: '18px 12px', borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit', border: `2px solid ${!form.enriched ? C.warning : C.border}`, background: !form.enriched ? C.warningBg : C.white, transition: 'all .15s', textAlign: 'center' }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: !form.enriched ? C.warning : C.border, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px', transition: 'background .15s', boxShadow: !form.enriched ? `0 4px 12px rgba(214,158,46,.35)` : 'none' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: !form.enriched ? C.warning : C.bodyText }}>Pending</div>
                <div style={{ fontSize: 11, color: C.muted, marginTop: 3 }}>false</div>
              </button>
            </div>
          </div>

          {/* Confirmation indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 8, background: form.enriched ? C.successBg : C.warningBg, border: `1px solid ${form.enriched ? '#c6f6d5' : '#fefcbf'}` }}>
            <span style={{ color: form.enriched ? C.success : C.warning, flexShrink: 0 }}>
              {form.enriched
                ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              }
            </span>
            <span style={{ fontSize: 12, fontWeight: 600, color: form.enriched ? C.success : C.warning }}>
              Will be saved as: <strong>enriched = {form.enriched ? 'true' : 'false'}</strong>
            </span>
          </div>
        </div>

        {/* Modal footer */}
        <div style={{ padding: '14px 22px', borderTop: `1px solid ${C.border}`, display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={{ ...ghostBtn, padding: '9px 20px' }}>Cancel</button>
          <button onClick={handleSave} disabled={saving} style={{ ...tealBtn, padding: '9px 24px', display: 'flex', alignItems: 'center', gap: 7, opacity: saving ? .7 : 1 }}>
            {saving ? <><Spinner size={13} /> Saving…</> : <><CheckIcon /> Save Changes</>}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Main Dashboard ────────────────────────────────────────────────────────

const PAGE_SIZE = 10;

export default function AdminDashboard() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // all | enriched | pending
  const [sortKey, setSortKey] = useState('createdAt');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(1);
  const [editFile, setEditFile] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [focusSearch, setFocusSearch] = useState(false);

  const authHeaders = () => {
    const token = localStorage.getItem('adminToken');
    return { headers: { Authorization: `Bearer ${token}` } };
  };

  const fetchFiles = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${BASE_URL}/getFiles`, authHeaders());
      setFiles(res.data.files || []);
    } catch {
      toast.error('Failed to fetch files', { containerId: TOAST_ID });
    } finally {
      setLoading(false);
    }
  };

  const navigate=useNavigate()

  useEffect(() => { fetchFiles(); }, []);

  // ── Stats ────────────────────────────────────────────────────────────────
  const totalFiles = files.length;
  const enrichedCount = files.filter(f => f.enriched).length;
  const totalRecords = files.reduce((s, f) => s + (f.totalRecords || 0), 0);
  const totalRevenue = files.reduce((s, f) => s + (f.amountCharged || 0), 0);

  // ── Filter + sort ────────────────────────────────────────────────────────
  const filtered = files
    .filter(f => {
      const q = search.toLowerCase();
      const matchSearch = !q ||
        (f.originalName || '').toLowerCase().includes(q) ||
        (f.user?.email || '').toLowerCase().includes(q) ||
        (f.user?.name || '').toLowerCase().includes(q);
      const matchStatus = filterStatus === 'all' || (filterStatus === 'enriched' ? f.enriched : !f.enriched);
      return matchSearch && matchStatus;
    })
    .sort((a, b) => {
      let av = a[sortKey], bv = b[sortKey];
      if (sortKey === 'user') { av = a.user?.email || ''; bv = b.user?.email || ''; }
      if (sortKey === 'createdAt') { av = new Date(av); bv = new Date(bv); }
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
    setPage(1);
  };

  const handleDownload = async (file) => {
    setDownloadingId(file._id);
    try {
      const res = await axios.get(file.cloudinaryUrl, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = file.originalName || 'download';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Download started', { containerId: TOAST_ID });
    } catch {
      // fallback: open in new tab
      window.open(file.cloudinaryUrl, '_blank');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleSaved = (updated) => {
    setFiles(prev => prev.map(f => f._id === updated._id ? updated : f));
    setEditFile(null);
  };

  const SortArrow = ({ col }) => {
    if (sortKey !== col) return <span style={{ color: C.border, marginLeft: 4, fontSize: 10 }}>↕</span>;
    return <span style={{ color: C.teal, marginLeft: 4, fontSize: 10 }}>{sortDir === 'asc' ? '↑' : '↓'}</span>;
  };

  const thStyle = (col, extra = {}) => ({
    padding: '11px 14px', fontSize: 11, fontWeight: 700, color: C.muted,
    textTransform: 'uppercase', letterSpacing: '.6px', textAlign: 'left',
    cursor: 'pointer', userSelect: 'none', whiteSpace: 'nowrap',
    borderBottom: `1px solid ${C.border}`, background: '#fafbfc', ...extra,
  });

  const tdStyle = (extra = {}) => ({
    padding: '13px 14px', fontSize: 13, color: C.bodyText,
    borderBottom: `1px solid ${C.border}`, verticalAlign: 'middle', ...extra,
  });

  return (
    <div style={{ minHeight: '100vh', fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif", background: C.pageBg, display: 'flex', flexDirection: 'column' }}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        input::placeholder { color: ${C.muted}; }
        .tr-hover:hover td { background: ${C.rowHover}; }
        .icon-btn:hover { background: ${C.tealXlt} !important; color: ${C.teal} !important; }
        .dl-btn:hover { opacity: .85; }
        .filter-btn { transition: all .15s; }
        .filter-btn:hover { border-color: ${C.teal} !important; color: ${C.teal} !important; }
      `}</style>

      <ToastContainer containerId={TOAST_ID} position="top-right" autoClose={3000} newestOnTop closeOnClick pauseOnHover draggable theme="light" />

      {/* Header */}
      <header style={{ background: C.white, borderBottom: `1px solid ${C.border}`, padding: '0 28px', height: 70, display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 1px 6px rgba(0,0,0,.06)', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <img src="./logonew.jpeg" alt="Enrichify Data" style={{ height: 38, objectFit: 'contain' }} />
          <div style={{ width: 1, height: 30, background: C.border }} />
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: C.navy, lineHeight: 1.2 }}>Admin Dashboard</div>
            <div style={{ fontSize: 11, color: C.muted }}>File Management</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            onClick={fetchFiles}
            style={{ ...ghostBtn, padding: '8px 14px', display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}
            onMouseEnter={e => { e.currentTarget.style.background = C.tealXlt; e.currentTarget.style.borderColor = C.teal; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = C.border; }}
          >
            <RefreshIcon /> Refresh
          </button>
          <p onClick={()=>{
            localStorage.removeItem('adminToken')
            navigate('/adminlogin')
          }} style={{ ...tealBtn, padding: '8px 18px', fontSize: 12, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            ← Logout
          </p>
        </div>
      </header>

      {/* Hero */}
      <div style={{ background: `linear-gradient(135deg, ${C.navy} 0%, #1e3a5f 60%, #15505a 100%)`, padding: '28px 28px 24px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -60, right: -60, width: 260, height: 260, borderRadius: '50%', background: 'rgba(19,193,204,.08)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: -70, left: -30, width: 200, height: 200, borderRadius: '50%', background: 'rgba(19,193,204,.06)', pointerEvents: 'none' }} />
        <p style={{ color: C.teal, fontSize: 11, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', margin: '0 0 6px' }}>Admin Access</p>
        <h1 style={{ color: '#fff', fontSize: 24, fontWeight: 700, margin: '0 0 16px', letterSpacing: '-.3px' }}>Enriched Files Overview</h1>

        {/* Stat cards */}
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <StatCard icon={<FileIcon />} label="Total Files" value={fmt(totalFiles)} />
          <StatCard icon={<CheckIcon />} label="Enriched" value={fmt(enrichedCount)} sub={`${totalFiles ? Math.round(enrichedCount / totalFiles * 100) : 0}% of total`} color={C.success} />
          <StatCard icon={<UserIcon />} label="Total Records" value={fmt(totalRecords)} color="#805ad5" />
          
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, padding: '24px 28px 48px', maxWidth: 1300, width: '100%', boxSizing: 'border-box', margin: '0 auto' }}>

        {/* Toolbar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
          {/* Search */}
          <div style={{ position: 'relative', flex: '1 1 260px', minWidth: 220 }}>
            <span style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: C.muted, display: 'flex', pointerEvents: 'none' }}><SearchIcon /></span>
            <input
              type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by file name or user email…"
              onFocus={() => setFocusSearch(true)} onBlur={() => setFocusSearch(false)}
              style={{ width: '100%', boxSizing: 'border-box', padding: '9px 12px 9px 36px', borderRadius: 7, border: `1px solid ${focusSearch ? C.teal : C.border}`, boxShadow: focusSearch ? `0 0 0 3px rgba(19,193,204,.12)` : 'none', background: C.white, color: C.navy, fontSize: 13, outline: 'none', transition: 'border-color .2s, box-shadow .2s', fontFamily: 'inherit' }}
            />
          </div>

          {/* Status filters */}
          {['all', 'enriched', 'pending'].map(s => (
            <button
              key={s}
              onClick={() => { setFilterStatus(s); setPage(1); }}
              className="filter-btn"
              style={{ padding: '8px 16px', borderRadius: 7, border: `1px solid ${filterStatus === s ? C.teal : C.border}`, background: filterStatus === s ? C.tealXlt : C.white, color: filterStatus === s ? C.teal : C.bodyText, fontWeight: 700, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', textTransform: 'capitalize' }}
            >
              {s === 'all' ? `All (${totalFiles})` : s === 'enriched' ? `Enriched (${enrichedCount})` : `Pending (${totalFiles - enrichedCount})`}
            </button>
          ))}
        </div>

        {/* Table */}
        <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 12, boxShadow: '0 4px 20px rgba(26,46,74,.07)', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 800 }}>
              <thead>
                <tr>
                  <th style={thStyle('originalName')} onClick={() => handleSort('originalName')}>File Name <SortArrow col="originalName" /></th>
                  <th style={thStyle('user')} onClick={() => handleSort('user')}>User <SortArrow col="user" /></th>
                  <th style={thStyle('totalRecords')} onClick={() => handleSort('totalRecords')}>Records <SortArrow col="totalRecords" /></th>
                
                 
                  <th style={thStyle('enriched')} onClick={() => handleSort('enriched')}>Status <SortArrow col="enriched" /></th>
                  <th style={thStyle('createdAt')} onClick={() => handleSort('createdAt')}>Date <SortArrow col="createdAt" /></th>
                  <th style={{ ...thStyle(), cursor: 'default', textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={8} style={{ padding: '48px 0', textAlign: 'center', color: C.muted }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                      <Spinner size={28} />
                      <span style={{ fontSize: 13 }}>Loading files…</span>
                    </div>
                  </td></tr>
                ) : paginated.length === 0 ? (
                  <tr><td colSpan={8} style={{ padding: '48px 0', textAlign: 'center', color: C.muted }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                      <FileIcon />
                      <span style={{ fontSize: 13 }}>No files found</span>
                    </div>
                  </td></tr>
                ) : paginated.map(file => (
                  <tr key={file._id} className="tr-hover" style={{ transition: 'background .12s' }}>
                    <td style={tdStyle()}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ color: C.teal, flexShrink: 0 }}><FileIcon /></span>
                        <span style={{ fontWeight: 600, color: C.navy, maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={file.originalName}>
                          {file.originalName || <em style={{ color: C.muted }}>Unnamed</em>}
                        </span>
                      </div>
                    </td>
                    <td style={tdStyle()}>
                      <div>
                        <div style={{ fontWeight: 600, color: C.navy, fontSize: 13 }}>{file.user?.name || '—'}</div>
                        <div style={{ fontSize: 11, color: C.muted }}>{file.user?.email || '—'}</div>
                      </div>
                    </td>
                    <td style={tdStyle({ textAlign: 'right', fontVariantNumeric: 'tabular-nums' })}>{fmt(file.totalRecords)}</td>
                   
                 
                    <td style={tdStyle()}><Badge enriched={file.enriched} /></td>
                    <td style={tdStyle({ color: C.muted, fontSize: 12 })}>{fmtDate(file.createdAt)}</td>
                    <td style={tdStyle({ textAlign: 'center' })}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                        {/* Download */}
                        <button
                          onClick={() => handleDownload(file)}
                          disabled={downloadingId === file._id}
                          className="icon-btn dl-btn"
                          title="Download file"
                          style={{ width: 32, height: 32, borderRadius: 7, border: `1px solid ${C.border}`, background: C.white, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.bodyText, transition: 'all .15s', padding: 0, opacity: downloadingId === file._id ? .6 : 1 }}
                        >
                          {downloadingId === file._id ? <Spinner size={13} /> : <DownloadIcon />}
                        </button>
                        {/* Edit */}
                        <button
                          onClick={() => setEditFile(file)}
                          className="icon-btn"
                          title="Edit file"
                          style={{ width: 32, height: 32, borderRadius: 7, border: `1px solid ${C.border}`, background: C.white, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.bodyText, transition: 'all .15s', padding: 0 }}
                        >
                          <EditIcon />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {!loading && filtered.length > 0 && (
            <div style={{ padding: '12px 18px', borderTop: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <span style={{ fontSize: 12, color: C.muted }}>
                Showing {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} files
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                  style={{ ...ghostBtn, padding: '6px 10px', display: 'flex', alignItems: 'center', opacity: page === 1 ? .4 : 1 }}>
                  <ChevronLeft />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1).reduce((acc, p, idx, arr) => {
                  if (idx > 0 && arr[idx - 1] !== p - 1) acc.push('…');
                  acc.push(p);
                  return acc;
                }, []).map((p, i) =>
                  p === '…' ? <span key={`ellipsis-${i}`} style={{ fontSize: 12, color: C.muted, padding: '0 4px' }}>…</span> :
                    <button key={p} onClick={() => setPage(p)}
                      style={{ width: 30, height: 30, borderRadius: 6, border: `1px solid ${p === page ? C.teal : C.border}`, background: p === page ? C.tealXlt : C.white, color: p === page ? C.teal : C.bodyText, fontWeight: p === page ? 700 : 400, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>
                      {p}
                    </button>
                )}
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                  style={{ ...ghostBtn, padding: '6px 10px', display: 'flex', alignItems: 'center', opacity: page === totalPages ? .4 : 1 }}>
                  <ChevronRight />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {editFile && <EditModal file={editFile} onClose={() => setEditFile(null)} onSave={handleSaved} />}
    </div>
  );
}