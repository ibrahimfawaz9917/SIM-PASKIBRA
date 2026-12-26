/* SIM PASKIBRA Kuningan — prototipe versi pertama */
{
const LOGO = document.querySelector('#root img')?.src || '';
const SB = (window.SIM_CONFIG && window.SIM_CONFIG.supabaseUrl && window.supabase) ? window.SIM_CONFIG : null;
const APP_URL = SB ? location.origin + location.pathname : 'https://claude.ai/artifact/C8FcMQLeRxTYfZLbhZQuXA';
const toEmail = u => String(u).includes('@') ? String(u).trim().toLowerCase() : `${String(u).trim().toLowerCase()}@${(SB && SB.emailDomain) || 'paskibra-kuningan.local'}`;
async function loginEmail(ident, pw) {
  ident = String(ident || '').trim();
  if (ident.includes('@')) return ident.toLowerCase();
  try { const r = await St.sb.rpc('login_email', { p_username: ident, p_password: pw }); if (!r.error && r.data) return r.data; } catch (e) { }
  return toEmail(ident);
}
const realEmail = e => !!e && !/@paskibra-kuningan\.local$/i.test(e) && !(SB && SB.emailDomain && e.toLowerCase().endsWith('@' + SB.emailDomain));
async function createAuthUser(username, pw) {
  const tmp = window.supabase.createClient(SB.supabaseUrl, SB.supabaseAnonKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'sim-tmp-' + Math.random() } });
  const { data, error } = await tmp.auth.signUp({ email: toEmail(username), password: pw });
  if (error) throw new Error(error.message);
  if (!data.user || (data.user.identities && !data.user.identities.length)) throw new Error('Nama pengguna sudah terdaftar');
  return data.user.id;
}
const sbErr = e => ({ code: (e && (e.code === '42501' || /row-level security|berwenang|permission/i.test(e.message || ''))) ? 'invalid_argument' : 'unavailable', message: e && e.message });
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = (n = 12) => { const a = crypto.getRandomValues(new Uint8Array(n)); return [...a].map(b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join(''); };
const pad = (n, l = 2) => String(n).padStart(l, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const nowIso = () => new Date().toISOString();
const BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const pdate = s => { if (!s) return null; const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
const fdate = s => { const d = s && s.length > 10 ? new Date(s) : pdate(s); return d && !isNaN(d) ? `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}` : '-'; };
const fdt = s => { const d = new Date(s); return isNaN(d) ? '-' : `${d.getDate()} ${BULAN[d.getMonth()].slice(0,3)} ${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const rp = n => 'Rp' + Number(n || 0).toLocaleString('id-ID');
const ROMAN = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const initials = n => String(n || '?').replace(/[^\p{L}\s]/gu, '').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || '?';

/* ---------- Konstanta domain ---------- */
const ROLES = {
  superadmin: 'Super Admin', admin_kab: 'Admin Kabupaten', ketua: 'Ketua / Pengurus', sekretaris: 'Sekretaris',
  bendahara: 'Bendahara', admin_kec: 'Admin Kecamatan', admin_sekolah: 'Admin Sekolah', personel: 'Personel'
};
const KAB = ['superadmin', 'admin_kab', 'ketua', 'sekretaris', 'bendahara'];
const KAT = { anggota: 'Anggota Aktif', alumni: 'Alumni', pelatih: 'Pelatih', pembina: 'Pembina' };
const STATUS = { aktif: 'Aktif', nonaktif: 'Nonaktif', alumni: 'Alumni' };
const VS = { draft: ['Draft', ''], menunggu: ['Menunggu Verifikasi', 'p-warn'], disetujui: ['Disetujui', 'p-ok'], perbaikan: ['Perlu Perbaikan', 'p-bad'], nonaktif: ['Nonaktif / Alumni', 'p-nav'] };
const ABS = { H: ['Hadir', 'p-ok'], I: ['Izin', 'p-warn'], S: ['Sakit', 'p-gold'], A: ['Tanpa Keterangan', 'p-bad'] };
const SURAT_KAT = ['Undangan', 'Surat Tugas', 'SK', 'Proposal', 'LPJ', 'Notulen', 'Dokumentasi', 'Pemberitahuan', 'Lainnya'];
const AKSES = { admin: 'Semua admin', kab: 'Pengurus kabupaten', sek: 'Sekretaris & Super Admin' };
const COLS = ['users', 'members', 'regions', 'schools', 'positions', 'periods', 'appointments', 'dues', 'payments', 'events', 'attendance', 'letters', 'announcements', 'audit', 'settings', 'resets', 'cash', 'posts', 'likes', 'comments'];

/* ---------- Ikon ---------- */
const I = {
  book: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H19v15H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H19v-3"/><path d="M8 7h7M8 10.5h5"/>',
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.6c2.7.1 4.6 1.8 5.4 5"/>',
  sitemap: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>',
  card: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><circle cx="8" cy="11" r="2.2"/><path d="M5 16c.6-1.6 1.7-2.3 3-2.3s2.4.7 3 2.3M14 10h5M14 13h4"/>',
  money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.8"/><path d="M6 9.5v5M18 9.5v5"/>',
  cal: '<rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M3 9h18M8 3v3M16 3v3M8 14l2.5 2.5L16 12"/>',
  chat: '<path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4V6a1 1 0 0 1 1-1z"/><path d="M8 10h8M8 13h5"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  file: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M8 13h8M8 17h6"/>',
  bell: '<path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9M10 20a2 2 0 0 0 4 0"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.4 4.2-6.5 8-6.5s7 2.1 8 6.5"/>',
  more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  up: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
  down: '<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
  log: '<path d="M12 8v4l3 2"/><circle cx="12" cy="12" r="9"/>',
  out: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 16l-4-4 4-4M6 12h10"/>',
  qr: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM18 18h3v3M14 21h1"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>'
};
const ic = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${I[n] || ''}</svg>`;

/* ---------- Penyimpanan data (db artefak, cadangan lokal) ---------- */
const S = Object.fromEntries(COLS.map(c => [c, new Map()]));
const St = {
  db: null, assets: null, dl: null, mode: 'loading', ready: new Set(), q: new Map(), listeners: [],
  async init() {
    if (SB) return this.sbInit();
    const t = setTimeout(() => { if (this.mode === 'loading') { this.mode = 'slow'; render(); } }, 10000);
    let db = null;
    try { db = await claude.use('db'); } catch (e) { db = null; }
    try { this.assets = await claude.use('assets'); } catch (e) { }
    try { this.dl = await claude.use('downloads'); } catch (e) { }
    if (!db) { clearTimeout(t); this.local(); return; }
    this.db = db;
    COLS.forEach(c => {
      let q = db.collection(c);
      if (c === 'audit') q = q.orderBy('date', 'desc').limit(90);
      q.onSnapshot(snap => {
        const m = new Map(); snap.docs.forEach(d => m.set(d.id, { ...d.data(), id: d.id }));
        S[c] = m;
        if (!snap.metadata.fromCache) this.ready.add(c);
        if (this.ready.size === COLS.length && this.mode !== 'db') { this.mode = 'db'; clearTimeout(t); }
        schedule();
      }, err => { this.ready.add(c); toast('Gagal memuat ' + c + ': ' + (err?.code || ''), 1); schedule(); });
    });
  },
  async sbInit() {
    const rec = /type=recovery/.test(location.hash + location.search), recErr = /error_code=|error=access_denied/.test(location.hash + location.search);
    const sb = window.supabase.createClient(SB.supabaseUrl, SB.supabaseAnonKey);
    this.sb = sb;
    try { const r = await sb.rpc('has_users'); if (r.error) throw r.error; this.hasUsers = !!r.data; }
    catch (e) { this.mode = 'sberr'; this.err = e.message || String(e); render(); return; }
    const { data } = await sb.auth.getSession();
    if (data.session) { this.uid = data.session.user.id; try { await this.sbLoad(); } catch (e) { this.uid = null; } }
    COLS.forEach(c => this.ready.add(c)); this.mode = 'db';
    if (recErr) { history.replaceState(null, '', location.pathname); setTimeout(() => toast('Tautan atur ulang sandi tidak berlaku atau sudah kedaluwarsa. Minta tautan baru.', 1), 300); }
    render();
    if (rec && data.session) setTimeout(recoveryDialog, 200);
  },
  async sbLoad() {
    const rows = [];
    for (let from = 0; ; from += 1000) { const { data, error } = await this.sb.from('docs').select('col,id,data').order('col').order('id').range(from, from + 999); if (error) throw error; rows.push(...data); if (data.length < 1000) break; }
    COLS.forEach(c => S[c] = new Map()); rows.forEach(r => { if (S[r.col]) S[r.col].set(r.id, { ...r.data, id: r.id }); });
    if (!this.ch) this.ch = this.sb.channel('docs-ch').on('postgres_changes', { event: '*', schema: 'public', table: 'docs' }, p => {
      if (p.eventType === 'DELETE') { if (p.old && S[p.old.col]) S[p.old.col].delete(p.old.id); }
      else if (p.new && S[p.new.col]) S[p.new.col].set(p.new.id, { ...p.new.data, id: p.new.id });
      schedule();
    }).subscribe();
    schedule();
  },
  sbClear() { COLS.forEach(c => S[c] = new Map()); if (this.ch) { this.sb.removeChannel(this.ch); this.ch = null; } this.uid = null; },
  async sbRefresh(c, id) { try { const { data } = await this.sb.from('docs').select('data').eq('col', c).eq('id', id).maybeSingle(); if (data) S[c].set(id, { ...data.data, id }); else S[c].delete(id); schedule(); } catch (e) { } },
  async sbDo(c, id, q) { const { error } = await q(); if (error) { const e = sbErr(error); if (e.code === 'invalid_argument') this.sbRefresh(c, id); throw e; } },
  local() {
    this.mode = 'local';
    try { const raw = JSON.parse(localStorage.getItem('simpsk') || '{}'); COLS.forEach(c => { S[c] = new Map(Object.entries(raw[c] || {})); }); } catch (e) { }
    COLS.forEach(c => this.ready.add(c));
    render();
  },
  saveLocal() { try { localStorage.setItem('simpsk', JSON.stringify(Object.fromEntries(COLS.map(c => [c, Object.fromEntries(S[c])])))); } catch (e) { } },
  chain(path, fn) {
    const p = (this.q.get(path) || Promise.resolve()).then(fn, fn);
    this.q.set(path, p.catch(() => { })); return p;
  },
  async retry(fn) {
    for (let i = 0; i < 9; i++) {
      try { return await fn(); } catch (e) {
        if (e?.code === 'quota_exceeded') { toast('Kapasitas database penuh. Hapus data lama terlebih dahulu.', 1); throw e; }
        if (e?.code === 'invalid_argument') { toast(SB ? 'Penyimpanan ditolak: Anda tidak berwenang atas data ini.' : 'Penyimpanan ditolak. Akun Claude Anda mungkin hanya memiliki akses lihat.', 1); throw e; }
        if (i === 8) { toast('Gagal menyimpan: ' + (e?.code || e), 1); throw e; }
        await new Promise(r => setTimeout(r, Math.min(8000, 500 * 2 ** i) + Math.random() * 400));
      }
    }
  },
  set(c, id, obj) {
    const body = JSON.parse(JSON.stringify({ ...obj })); delete body.id;
    S[c].set(id, { ...body, id });
    if (this.sb) { schedule(); return this.chain(c + '/' + id, () => this.retry(() => this.sbDo(c, id, () => this.sb.from('docs').upsert({ col: c, id, data: body })))); }
    if (!this.db) { this.saveLocal(); schedule(); return Promise.resolve(); }
    schedule();
    return this.chain(c + '/' + id, () => this.retry(() => this.db.collection(c).doc(id).set(body)));
  },
  upd(c, id, patch) {
    const cur = S[c].get(id) || { id };
    const merged = deepMerge(JSON.parse(JSON.stringify(cur)), patch);
    S[c].set(id, merged);
    if (this.sb) { schedule(); return this.chain(c + '/' + id, () => this.retry(() => this.sbDo(c, id, () => this.sb.rpc('doc_merge', { p_col: c, p_id: id, p_patch: JSON.parse(JSON.stringify(patch)) })))); }
    if (!this.db) { this.saveLocal(); schedule(); return Promise.resolve(); }
    schedule();
    return this.chain(c + '/' + id, () => this.retry(() => this.db.collection(c).doc(id).update(JSON.parse(JSON.stringify(patch)))));
  },
  del(c, id) {
    S[c].delete(id);
    if (this.sb) { schedule(); return this.chain(c + '/' + id, () => this.retry(() => this.sbDo(c, id, () => this.sb.from('docs').delete().eq('col', c).eq('id', id)))); }
    if (!this.db) { this.saveLocal(); schedule(); return Promise.resolve(); }
    schedule();
    return this.chain(c + '/' + id, () => this.retry(() => this.db.collection(c).doc(id).delete()));
  },
  async bulk(c, items, prog) {
    if (this.sb) {
      for (let i = 0; i < items.length; i += 200) {
        const part = items.slice(i, i + 200);
        part.forEach(it => S[c].set(it.id, JSON.parse(JSON.stringify(it))));
        const rows = part.map(it => { const d = JSON.parse(JSON.stringify(it)); delete d.id; return { col: c, id: it.id, data: d }; });
        await this.retry(() => this.sbDo(c, '', () => this.sb.from('docs').upsert(rows)));
        prog && part.forEach((_, k) => prog(i + k + 1, items.length));
      }
      schedule(); return;
    }
    let done = 0; const N = 3; let i = 0;
    const work = async () => { while (i < items.length) { const it = items[i++]; await this.set(c, it.id, it); done++; prog && prog(done, items.length); } };
    await Promise.all(Array.from({ length: N }, work));
  }
};
function deepMerge(a, b) { for (const k in b) { if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) deepMerge(a[k], b[k]); else a[k] = b[k]; } return a; }
const all = c => [...S[c].values()];
const get = (c, id) => S[c].get(id);
const cfg = () => ({ kecVerify: false, duesEnabled: true, niaPrefix: 'PSK', cardYears: 3, ...(get('settings', 'main') || {}) });

/* ---------- Audit log ---------- */
function audit(action, obj, id, detail) {
  if (!U) return;
  const date = today(), key = date + '_' + U.id;
  const cur = get('audit', key);
  const entries = [...(cur?.entries || []), { t: nowIso(), a: action, o: obj, i: id || '', d: String(detail || '').slice(0, 300) }].slice(-400);
  St.set('audit', key, { date, uid: U.id, uname: U.name, entries });
}

/* ---------- Sesi & hak akses ---------- */
let U = null;
async function hash(pw, salt) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pw)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
/* Peran dari jabatan: akun personel yang menjabat Sekretaris/Bendahara (atau wakilnya) di periode aktif mendapat hak peran itu */
function jabRole(mid) {
  const per = all('periods').find(x => x.active); if (!per || !mid) return '';
  const names = all('appointments').filter(a => a.memberId === mid && a.periodId === per.id && (!a.end || a.end >= today())).map(a => norm(get('positions', a.positionId)?.name || ''));
  return names.some(n => /^(wakil)?sekretaris\d*$/.test(n)) ? 'sekretaris' : names.some(n => /^(wakil)?bendahara\d*$/.test(n)) ? 'bendahara' : '';
}
function withJab(u) {
  if (!u) return u; const base = u.baseRole || u.role;
  const r = base === 'personel' && u.memberId ? jabRole(u.memberId) : '';
  if (r) return u.role === r && u.baseRole ? u : { ...u, role: r, baseRole: base };
  if (u.baseRole) { const { baseRole, ...rest } = u; return { ...rest, role: base }; }
  return u;
}
function restore() { if (SB) { const u = St.uid && get('users', St.uid); if (u && u.active !== false) U = u; return; } try { const id = sessionStorage.getItem('simpsk_u'); const u = id && get('users', id); if (u && u.active !== false) U = u; } catch (e) { } }
const isKab = () => U && KAB.includes(U.role);
const isAdm = () => U && ['superadmin', 'admin_kab'].includes(U.role);
const can = {
  editMember: m => U && (isAdm() || U.role === 'sekretaris' || (U.role === 'admin_kec' && m.regionId === U.regionId) || (U.role === 'admin_sekolah' && m.schoolId === U.schoolId)),
  addMember: () => U && ['superadmin', 'admin_kab', 'sekretaris', 'admin_kec', 'admin_sekolah'].includes(U.role),
  verify: m => U && (isAdm() || (U.role === 'admin_kec' && cfg().kecVerify && m.regionId === U.regionId)),
  org: () => U && ['superadmin', 'admin_kab', 'sekretaris'].includes(U.role),
  dues: () => U && ['superadmin', 'bendahara'].includes(U.role),
  cash: () => U && U.role === 'bendahara',
  payRecord: () => U && ['superadmin', 'bendahara', 'admin_kec', 'admin_sekolah'].includes(U.role),
  events: () => U && ['superadmin', 'admin_kab', 'sekretaris', 'admin_kec', 'admin_sekolah'].includes(U.role),
  letters: () => U && ['superadmin', 'admin_kab', 'sekretaris'].includes(U.role),
  announce: () => U && ['superadmin', 'admin_kab', 'ketua', 'sekretaris', 'admin_kec'].includes(U.role),
  settings: () => isAdm(),
  audit: () => isAdm()
};
function scopeMembers() {
  const ms = all('members');
  if (!U) return [];
  if (isKab()) return ms;
  if (U.role === 'admin_kec') return ms.filter(m => m.regionId === U.regionId);
  if (U.role === 'admin_sekolah') return ms.filter(m => m.schoolId === U.schoolId);
  return ms.filter(m => m.id === U.memberId);
}
const scopeLabel = () => !U ? '' : isKab() ? 'Kabupaten Kuningan' : U.role === 'admin_kec' ? 'Kec. ' + (get('regions', U.regionId)?.name || '-') : U.role === 'admin_sekolah' ? (get('schools', U.schoolId)?.name || '-') : 'Profil pribadi';
const regName = id => get('regions', id)?.name || '-';
const schName = id => get('schools', id)?.name || '-';
const sortName = (a, b) => String(a.name).localeCompare(String(b.name), 'id');
const regionsSorted = () => all('regions').sort(sortName);
/* Urutan sekolah: abjad, tetapi nomor sekolah dibaca sebagai angka setelah nama tempat (SMA Negeri 1/2/3 Kuningan berurutan) */
const schoolKey = n => String(n || '').replace(/^(.*?)\s+(\d+)\s+(.+)$/, (_, a, d, c) => `${a} ${c} ${d.padStart(3, '0')}`);
const sortSchool = (a, b) => schoolKey(a.name).localeCompare(schoolKey(b.name), 'id', { numeric: true });
const schoolsSorted = (rid) => all('schools').filter(s => !rid || s.regionId === rid).sort(sortSchool);

/* ---------- Sasaran (kegiatan, iuran, pengumuman) ---------- */
function matchTarget(m, t) {
  if (!t || t.type === 'all') return true;
  if (t.type === 'region') return m.regionId === t.val;
  if (t.type === 'school') return m.schoolId === t.val;
  if (t.type === 'cat') return m.category === t.val;
  if (t.type === 'gen') return String(m.gen) === String(t.val);
  return true;
}
const targetLabel = t => !t || t.type === 'all' ? 'Seluruh organisasi' : t.type === 'region' ? 'Kec. ' + regName(t.val) : t.type === 'school' ? schName(t.val) : t.type === 'cat' ? 'Kategori ' + (KAT[t.val] || t.val) : 'Angkatan ' + t.val;
const official = m => m.vstatus === 'disetujui';
function targetFields(t = { type: 'all' }, lock) {
  const opts = (U.role === 'admin_kec') ? [['region', 'Kecamatan saya'], ['school', 'Sekolah/unit tertentu']] : [['all', 'Seluruh organisasi'], ['region', 'Kecamatan'], ['school', 'Sekolah/unit'], ['cat', 'Kategori personel'], ['gen', 'Angkatan']];
  if (U.role === 'admin_sekolah') return `<input type="hidden" name="ttype" value="school"><input type="hidden" name="tval" value="${esc(U.schoolId)}"><p class="small mute">Sasaran: ${esc(schName(U.schoolId))}</p>`;
  return `<div class="fg"><label class="f">Sasaran<select name="ttype" data-tt>${opts.map(([v, l]) => `<option value="${v}" ${t.type === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
  <label class="f">Pilihan sasaran<select name="tval" data-tv>${targetValOpts(t.type, t.val)}</select></label></div>`;
}
function targetValOpts(type, val) {
  const o = (v, l) => `<option value="${esc(v)}" ${String(val) === String(v) ? 'selected' : ''}>${esc(l)}</option>`;
  if (type === 'region') return (U.role === 'admin_kec' ? [get('regions', U.regionId)].filter(Boolean) : regionsSorted()).map(r => o(r.id, r.name)).join('');
  if (type === 'school') return schoolsSorted(U.role === 'admin_kec' ? U.regionId : '').map(s => o(s.id, s.name)).join('');
  if (type === 'cat') return Object.entries(KAT).map(([k, v]) => o(k, v)).join('');
  if (type === 'gen') return gens().map(g => o(g, 'Angkatan ' + g)).join('');
  return '<option value="">—</option>';
}
function bindTarget(root) { const tt = $('[data-tt]', root), tv = $('[data-tv]', root); if (tt) tt.onchange = () => { tv.innerHTML = targetValOpts(tt.value); }; }
const readTarget = fd => ({ type: fd.get('ttype') || 'all', val: fd.get('tval') || '' });
const gens = () => { const s = new Set(all('members').map(m => m.gen).filter(Boolean)); const y = new Date().getFullYear(); for (let i = y - 6; i <= y; i++) s.add(i); return [...s].map(Number).sort((a, b) => b - a); };

/* ---------- UI dasar ---------- */
let view = 'dashboard', param = null, tab = {}, filt = { q: '', reg: '', sch: '', cat: '', st: '', vs: '', gen: '' }, page = 0;
let rq = 0;
function schedule() { if (rq) return; rq = requestAnimationFrame(() => { rq = 0; render(); }); }
function toast(msg, err) { const t = document.createElement('div'); t.className = 'toast' + (err ? ' err' : ''); t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 3200); }
// Kolom isian dengan daftar pilihan (pengganti <datalist> agar pilihan langsung tampil saat diklik)
function enhanceLists(root) {
  $$('input[list]', root).forEach(inp => {
    const dl = $('#' + CSS.escape(inp.getAttribute('list')), root);
    if (!dl) return;
    const opts = [...dl.options].map(o => ({ v: o.value, l: o.textContent.trim() }));
    inp.removeAttribute('list'); inp.setAttribute('autocomplete', 'off'); dl.remove();
    const wrap = document.createElement('div'); wrap.className = 'acw';
    inp.parentNode.insertBefore(wrap, inp); wrap.appendChild(inp);
    const box = document.createElement('div'); box.className = 'ac'; box.hidden = true; box.setAttribute('role', 'listbox'); wrap.appendChild(box);
    let items = [], cur = -1;
    const norm = t => (t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const show = () => {
      const q = norm(inp.value).trim();
      const exact = opts.some(o => norm(o.v) === q);
      items = opts.filter(o => !q || exact || norm(o.v).includes(q) || norm(o.l).includes(q)).slice(0, 60);
      cur = -1;
      box.innerHTML = items.length ? items.map((o, i) => `<div class="aci" role="option" data-i="${i}"><b>${esc(o.v)}</b>${o.l ? `<span>${esc(o.l)}</span>` : ''}</div>`).join('')
        + (opts.length > items.length && !q ? `<div class="acn">Ketik untuk mencari dari ${opts.length} nama…</div>` : '')
        : '<div class="acn">Nama tidak ditemukan</div>';
      box.hidden = false;
    };
    const hide = () => { box.hidden = true; };
    const pick = i => { const o = items[i]; if (!o) return; inp.value = o.v; hide(); inp.dispatchEvent(new Event('change', { bubbles: true })); };
    const mark = () => $$('.aci', box).forEach((d, i) => { d.classList.toggle('on', i === cur); if (i === cur) d.scrollIntoView({ block: 'nearest' }); });
    inp.addEventListener('focus', show);
    inp.addEventListener('click', show);
    inp.addEventListener('input', show);
    inp.addEventListener('blur', () => setTimeout(hide, 150));
    inp.addEventListener('keydown', e => {
      if (box.hidden && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { show(); e.preventDefault(); return; }
      if (e.key === 'ArrowDown') { cur = Math.min(cur + 1, items.length - 1); mark(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { cur = Math.max(cur - 1, 0); mark(); e.preventDefault(); }
      else if (e.key === 'Enter' && !box.hidden && cur >= 0) { pick(cur); e.preventDefault(); }
      else if (e.key === 'Escape' && !box.hidden) { hide(); e.stopPropagation(); }
    });
    box.addEventListener('mousedown', e => { const d = e.target.closest('.aci'); if (d) { e.preventDefault(); pick(+d.dataset.i); } });
  });
}
function modal(title, html, onMount) {
  const m = $('#modal');
  m.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div><div class="mh"><h2>${esc(title)}</h2><button class="iconbtn" data-close aria-label="Tutup">${ic('x')}</button></div><div class="mb">${html}</div></div></div>`;
  const close = () => { m.innerHTML = ''; };
  $('[data-close]', m).onclick = close;
  $('.modal', m).onclick = e => { if (e.target.classList.contains('modal')) close(); };
  enhanceLists($('.mb', m));
  onMount && onMount($('.mb', m), close);
  const f = $('input,select,textarea', m); f && f.focus();
  return close;
}
function confirmBox(msg, okLabel = 'Ya, lanjutkan') { return new Promise(res => { modal('Konfirmasi', `<p>${esc(msg)}</p><div class="row" style="justify-content:flex-end"><button class="btn ghost" data-n>Batal</button><button class="btn red" data-y>${esc(okLabel)}</button></div>`, (b, close) => { $('[data-n]', b).onclick = () => { close(); res(false); }; $('[data-y]', b).onclick = () => { close(); res(true); }; }); }); }
const pill = (t, c = '') => `<span class="pill ${c}">${esc(t)}</span>`;
const vpill = v => pill((VS[v] || VS.draft)[0], (VS[v] || VS.draft)[1]);
const ava = (m, cls = '') => m?.photo && /^data:image\//.test(m.photo) ? `<img class="ava ${cls}" src="${esc(m.photo)}" alt="">` : `<span class="ava ${cls}">${esc(initials(m?.name))}</span>`;
function go(v, p = null) { view = v; param = p; page = 0; $('#modal').innerHTML = ''; window.scrollTo(0, 0); render(); }

async function save(filename, data, mime) {
  if (St.dl) { try { await St.dl.save({ filename, data }); return; } catch (e) { if (e?.code !== 'cancelled' && e?.name !== 'AbortError') toast('Unduhan dibatalkan atau ditolak', 1); return; } }
  const CP = window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins;
  if (CP?.Filesystem && CP?.Share) {
    // Di aplikasi Android: simpan berkas lalu tampilkan menu Bagikan/Simpan (WebView tidak mendukung unduhan biasa).
    try { const blob = data instanceof Blob ? data : new Blob([data], { type: mime || 'application/octet-stream' }); const b64 = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = rej; r.readAsDataURL(blob); }); const w = await CP.Filesystem.writeFile({ path: filename, data: b64, directory: 'CACHE' }); await CP.Share.share({ title: filename, files: [w.uri], dialogTitle: 'Simpan atau bagikan ' + filename }); } catch (e) { if (!/cancel/i.test(e?.message || '')) toast('Gagal menyimpan berkas', 1); }
    return;
  }
  try { const blob = data instanceof Blob ? data : new Blob([data], { type: mime || 'application/octet-stream' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click(); } catch (e) { toast('Unduhan tidak tersedia di tampilan ini', 1); }
}
function xlsxBlob(rows, sheet = 'Data') { const ws = XLSX.utils.json_to_sheet(rows); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, sheet); const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }); return new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }); }
function exportX(name, rows) { if (!window.XLSX) return toast('Pustaka Excel belum termuat', 1); if (!rows.length) return toast('Tidak ada data untuk diekspor', 1); save(name + '_' + today() + '.xlsx', xlsxBlob(rows)); audit('export', name, '', rows.length + ' baris'); }

function resizeImg(file, max = 360, q = .78) {
  return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const s = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', q)); }; im.onerror = rej; im.src = r.result; }; r.onerror = rej; r.readAsDataURL(file); });
}
async function uploadFile(file) {
  if (!file || !file.size) return null;
  if (SB && !/^image\//.test(file.type)) { const path = uid(10) + '-' + file.name.replace(/[^\w.\-]+/g, '_').slice(-80); const { error } = await St.sb.storage.from('berkas').upload(path, file); if (!error) return { path, name: file.name }; toast('Gagal mengunggah berkas: ' + error.message, 1); return { name: file.name }; }
  if (St.assets) { try { const a = await St.assets.upload(file); return { url: a.url || ('/_blob/' + a.id), id: a.id, name: file.name }; } catch (e) { } }
  if (/^image\//.test(file.type)) return { url: await resizeImg(file, 1000, .7), name: file.name };
  toast('Penyimpanan berkas tidak tersedia; hanya nama berkas yang dicatat', 1);
  return { url: '', name: file.name };
}
const fileLink = f => !f ? '-' : f.path ? `<a href="#" data-sbf="${esc(f.path)}">${esc(f.name || 'Lihat berkas')}</a>` : (f.url && (/^\/_blob\//.test(f.url) || /^https:\/\//.test(f.url) || /^data:image\//.test(f.url))) ? `<a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.name || 'Lihat berkas')}</a>` : esc(f.name || '-');

/* ---------- QR ---------- */
function qrSvg(text, size = 220) {
  if (!window.qrcode) return `<div class="small mute">QR belum termuat</div>`;
  const q = qrcode(0, 'M'); q.addData(text); q.make();
  const n = q.getModuleCount(), m = 2; let p = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) p += `M${c + m} ${r + m}h1v1h-1z`;
  return `<svg viewBox="0 0 ${n + m * 2} ${n + m * 2}" width="${size}" height="${size}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${p}" fill="#142D4E"/></svg>`;
}
function qrCanvasDraw(ctx, text, x, y, size) {
  if (!window.qrcode) return; const q = qrcode(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(); const cell = size / (n + 2);
  ctx.fillStyle = '#fff'; ctx.fillRect(x, y, size, size); ctx.fillStyle = '#142D4E';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) ctx.fillRect(x + (c + 1) * cell, y + (r + 1) * cell, Math.ceil(cell), Math.ceil(cell));
}
function decodeQrFile(file) {
  return new Promise((res) => { if (!window.jsQR) return res(null); const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const s = Math.min(1, 1200 / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = im.width * s; c.height = im.height * s; const x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height); const d = x.getImageData(0, 0, c.width, c.height); const out = jsQR(d.data, c.width, c.height); res(out ? out.data : null); }; im.onerror = () => res(null); im.src = r.result; }; r.readAsDataURL(file); });
}
const verifyUrl = tok => (APP_URL.startsWith('http') ? APP_URL : '') + '#v-' + tok;
const checkinUrl = tok => (APP_URL.startsWith('http') ? APP_URL : '') + '#a-' + tok;
const tokenFrom = (s, pre) => { const m = String(s || '').match(new RegExp('#' + pre + '-([a-z0-9]+)')); return m ? m[1] : String(s || '').trim(); };

/* ---------- Render utama ---------- */
function render() {
  const root = $('#root');
  const h = location.hash.slice(1);
  if (St.mode === 'loading' || St.mode === 'slow') {
    root.innerHTML = `<div class="verify"><div class="card"><img src="${LOGO}" alt="" style="width:80px"><h2 style="margin-top:12px">SIM PASKIBRA Kuningan</h2><p class="mute">${St.mode === 'slow' ? 'Database belum dapat dijangkau. Periksa koneksi; halaman akan memuat otomatis ketika tersambung.' : 'Menghubungkan ke database…'}</p></div></div>`;
    return;
  }
  if (St.mode === 'sberr') { root.innerHTML = `<div class="verify"><div class="card"><img src="${LOGO}" alt="" style="width:80px"><h2 style="margin-top:12px">Tidak dapat terhubung ke database</h2><p class="mute">Periksa isi config.js (alamat dan anon key Supabase) dan pastikan supabase.sql sudah dijalankan.</p><p class="small" style="color:var(--red)">${esc(St.err)}</p></div></div>`; return; }
  if (/^v-[a-z0-9]+$/.test(h)) return SB ? renderVerifySb(root, h.slice(2)) : renderVerify(root, h.slice(2));
  if (SB ? !St.hasUsers : !all('users').length) return renderSetup(root);
  if (!U) restore();
  if (U) U = withJab(U);
  if (!U) return renderLogin(root);
  if (/^a-[a-z0-9]+$/.test(h)) return renderCheckin(root, h.slice(2));
  renderShell(root);
}

// Utas disembunyikan sementara (2026-12-26). Ubah ke true untuk menampilkannya lagi; postingan lama tetap tersimpan.
const UTAS_ON = false;
const MENU = [
  ['dashboard', 'Dashboard', 'home', () => true],
  ['utas', 'Utas', 'chat', () => UTAS_ON],
  ['personel', 'Personel', 'users', () => U.role !== 'personel'],
  ['kepengurusan', 'Kepengurusan', 'sitemap', () => true],
  ['kartu', 'Kartu Digital', 'card', () => true],
  ['iuran', 'Iuran', 'money', () => cfg().duesEnabled],
  ['kas', 'Buku Kas', 'book', () => isKab()],
  ['kegiatan', 'Kegiatan & Absensi', 'cal', () => true],
  ['laporan', 'Laporan', 'chart', () => U.role !== 'personel'],
  ['surat', 'Surat & Arsip', 'file', () => U.role !== 'personel' && U.role !== 'admin_sekolah'],
  ['pengumuman', 'Pengumuman', 'bell', () => true],
  ['pengaturan', 'Pengaturan', 'gear', () => can.settings()],
  ['audit', 'Audit Log', 'log', () => can.audit()],
  ['profil', 'Profil', 'user', () => true]
];
function pendingCount() { return scopeMembers().filter(m => m.vstatus === 'menunggu' && can.verify(m)).length; }
function unreadAnn() { return myAnnouncements().filter(a => !(a.reads || {})[U.id]).length; }
function myAnnouncements() {
  const me = U.memberId && get('members', U.memberId);
  return all('announcements').filter(a => {
    if (isKab() || a.by === U.id) return true;
    const t = a.target || { type: 'all' };
    if (t.type === 'all') return true;
    if (me) return matchTarget(me, t);
    if (U.role === 'admin_kec') return (t.type === 'region' && t.val === U.regionId) || (t.type === 'school' && get('schools', t.val)?.regionId === U.regionId);
    if (U.role === 'admin_sekolah') return (t.type === 'school' && t.val === U.schoolId) || (t.type === 'region' && get('schools', U.schoolId)?.regionId === t.val);
    return t.type === 'cat' || t.type === 'gen';
  }).sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

function renderShell(root) {
  const items = MENU.filter(m => m[3]() && m[0] !== 'profil');
  const pend = pendingCount(), un = unreadAnn();
  const navBtn = ([k, l, i]) => `<button class="${view === k ? 'on' : ''}" data-go="${k}">${ic(i)}<span>${l}</span>${k === 'personel' && pend ? `<span class="cnt">${pend}</span>` : ''}${k === 'pengumuman' && un ? `<span class="cnt">${un}</span>` : ''}</button>`;
  const mob = [['dashboard', 'Beranda', 'home'], [U.role === 'personel' ? 'kartu' : 'personel', U.role === 'personel' ? 'Kartu' : 'Personel', U.role === 'personel' ? 'card' : 'users'], ['kegiatan', 'Kegiatan', 'cal'], ...(UTAS_ON ? [['utas', 'Utas', 'chat'], ['pengumuman', 'Info', 'bell']] : [['pengumuman', 'Info', 'bell'], ['profil', 'Profil', 'user']]), ['_more', 'Lainnya', 'more']];
  root.innerHTML = `<div class="app">
  <aside class="side"><div class="brand"><img src="${LOGO}" alt="Logo PASKIBRA Kuningan"><div><b>PASKIBRA Kuningan</b><span>Sistem Informasi Manajemen</span></div></div><div class="ribbon"></div>
  <nav class="nav">${items.map(navBtn).join('')}</nav>
  <div class="foot">${St.mode === 'local' ? 'Mode lokal (data hanya di peramban ini)' : SB ? 'Tersambung ke Supabase' : 'Tersambung ke database'}<br>Satu Data • Satu Organisasi • Satu Sistem</div></aside>
  <div class="main">
   <header class="top">
    <div class="brandm"><img src="${LOGO}" alt=""><div><b>PASKIBRA</b><span>Kabupaten Kuningan</span></div></div>
    ${U.role !== 'personel' ? `<div class="search">${ic('search')}<input type="search" id="gs" placeholder="Cari personel (nama, NRA, sekolah)…" aria-label="Pencarian cepat" autocomplete="off"><div class="sres hide" id="gsr"></div></div>` : '<div style="flex:1"></div>'}
    <div style="margin-left:auto" class="row">
     <button class="iconbtn" data-go="pengumuman" aria-label="Notifikasi">${ic('bell')}${(un + (isKab() || U.role === 'admin_kec' ? pend : 0)) ? `<span class="dot">${un + (isKab() || U.role === 'admin_kec' ? pend : 0)}</span>` : ''}</button>
     <button class="who" data-go="profil">${U.memberId && get('members', U.memberId)?.photo ? ava(get('members', U.memberId)) : `<span class="ava">${esc(initials(U.name))}</span>`}<span class="nm"><b style="display:block;font-size:13px;line-height:1.2">${esc(U.name)}</b><span class="small mute">${esc(ROLES[U.role])}</span></span></button>
    </div>
   </header>
   ${St.mode === 'local' ? '<div style="padding:10px clamp(14px,3vw,28px) 0"><div class="banner">Database bersama tidak tersedia di tampilan ini, jadi data disimpan di peramban ini saja. Buka aplikasi dari tautan claude.ai dalam keadaan masuk agar data tersimpan bersama.</div></div>' : ''}
   ${SB && view === 'dashboard' && !realEmail(U.email) ? `<div style="padding:12px clamp(14px,3vw,28px) 0"><div class="banner row" style="justify-content:space-between"><span>Isi <b>email pemulihan</b> di Profil agar Anda bisa mengatur ulang kata sandi sendiri bila lupa.</span><button class="btn sm" data-go="profil">Isi sekarang</button></div></div>` : ''}
   <main class="content${view === 'dashboard' && !(SB && !realEmail(U.email)) ? ' home' : ''}" id="view"></main>
  </div>
  <nav class="bnav">${mob.map(([k, l, i]) => `<button class="${view === k ? 'on' : ''}" data-go="${k}">${ic(i)}<span>${l}</span></button>`).join('')}</nav>
  </div>`;
  $$('[data-go]', root).forEach(b => b.onclick = () => b.dataset.go === '_more' ? moreMenu(items) : go(b.dataset.go));
  const gs = $('#gs'); if (gs) bindSearch(gs);
  if (view === 'utas' && !UTAS_ON) view = 'dashboard';
  const V = VIEWS[view] || VIEWS.dashboard;
  try { V($('#view')); } catch (e) { console.error(e); $('#view').innerHTML = `<div class="card">Terjadi kesalahan saat menampilkan halaman: ${esc(e.message)}</div>`; }
}
function moreMenu(items) {
  modal('Menu', `<div class="nav" style="padding:0">${items.map(([k, l, i]) => `<button data-m="${k}" class="btn ghost" style="justify-content:flex-start;width:100%">${ic(i)} ${l}</button>`).join('')}<button data-m="_out" class="btn ghost" style="justify-content:flex-start;width:100%">${ic('out')} Keluar</button></div>`, (b) => {
    $$('[data-m]', b).forEach(x => x.onclick = () => x.dataset.m === '_out' ? logout() : go(x.dataset.m));
    $$('.nav', b).forEach(n => n.style.gap = '6px');
  });
}
function bindSearch(inp) {
  const box = $('#gsr');
  let keep = '';
  inp.value = keep;
  inp.oninput = () => {
    const q = norm(inp.value); if (q.length < 2) { box.classList.add('hide'); return; }
    const r = scopeMembers().filter(m => norm(m.name).includes(q) || norm(m.nia).includes(q) || norm(schName(m.schoolId)).includes(q)).slice(0, 8);
    box.innerHTML = r.length ? r.map(m => `<button data-id="${esc(m.id)}">${ava(m)}<span><b>${esc(m.name)}</b><br><span class="small mute">${esc(m.nia || 'Belum ada NRA')} · ${esc(schName(m.schoolId))}</span></span></button>`).join('') : '<div class="empty">Tidak ditemukan</div>';
    box.classList.remove('hide');
    $$('button', box).forEach(b => b.onclick = () => go('detail', b.dataset.id));
  };
  inp.onblur = () => setTimeout(() => box.classList.add('hide'), 200);
}
function logout() { try { sessionStorage.removeItem('simpsk_u'); } catch (e) { } audit('logout', 'users', U.id); U = null; fotoClear(); if (SB) { St.sb.auth.signOut(); St.sbClear(); } view = 'dashboard'; $('#modal').innerHTML = ''; render(); }

/* ---------- Setup awal ---------- */
function renderSetup(root) {
  root.innerHTML = `<div class="login"><div class="art"><div class="flag"></div><div class="gold"></div><div style="position:relative"><img src="${LOGO}" alt="Logo PASKIBRA Kuningan"><h1>Inisialisasi<br>SIM PASKIBRA<br>Kuningan</h1><p>Database masih kosong. Buat akun Super Admin pertama untuk mulai mengelola data organisasi.</p></div><p class="small" style="position:relative">Versi prototipe 1.0</p></div>
  <form id="sf"><h2>Akun Super Admin</h2>
  <label class="f">Nama lengkap<input type="text" name="name" required value="Super Admin"></label>
  <label class="f">Nama pengguna<input type="text" name="username" required value="admin" autocomplete="username"></label>
  <label class="f">Kata sandi (min. 8 karakter)<input type="password" name="pw" required minlength="8" autocomplete="new-password"></label>
  <label class="chk"><input type="checkbox" name="sample" checked> Isi dengan data contoh (32 kecamatan Kuningan, sekolah, ±150 personel fiktif, kegiatan, iuran, surat) beserta akun contoh untuk tiap peran</label>
  <button class="btn gold" type="submit">Buat dan masuk</button><p class="small mute" id="sp"></p></form></div>`;
  $('#sf').onsubmit = async e => {
    e.preventDefault(); const fd = new FormData(e.target); const b = $('button', e.target); b.disabled = true;
    const salt = uid(8); let u;
    if (SB) {
      const un = fd.get('username').trim().toLowerCase();
      const { data, error } = await St.sb.auth.signUp({ email: toEmail(un), password: fd.get('pw') });
      if (error) { $('#sp').textContent = 'Gagal membuat akun: ' + error.message; b.disabled = false; return; }
      if (!data.session) { $('#sp').textContent = 'Akun dibuat tetapi belum aktif. Matikan "Confirm email" di Supabase (Authentication › Sign In / Providers › Email), lalu muat ulang halaman ini dan masuk.'; return; }
      St.uid = data.user.id;
      u = { id: St.uid, username: un, name: fd.get('name').trim(), role: 'superadmin', active: true, createdAt: nowIso() };
      await St.set('users', u.id, u); St.hasUsers = true; await St.sbLoad();
    } else {
      u = { id: uid(), username: fd.get('username').trim().toLowerCase(), name: fd.get('name').trim(), role: 'superadmin', salt, pass: await hash(fd.get('pw'), salt), active: true, createdAt: nowIso() };
      await St.set('users', u.id, u);
    }
    U = u; try { sessionStorage.setItem('simpsk_u', u.id); } catch (er) { }
    St.set('settings', 'main', { kecVerify: false, duesEnabled: true, niaPrefix: 'PSK', cardYears: 3 });
    if (fd.get('sample')) await seed(t => { $('#sp').textContent = t; });
    audit('setup', 'system', '', '');
    render();
  };
}

/* ---------- Login ---------- */
function renderLogin(root) {
  const demo = all('users').some(u => u.demo);
  root.innerHTML = `<div class="login"><div class="art"><div class="flag"></div><div class="gold"></div><div style="position:relative"><img src="${LOGO}" alt="Logo PASKIBRA Kuningan"><h1>Sistem Informasi<br>Manajemen<br>PASKIBRA Kuningan</h1><p>Pusat data anggota, alumni, pelatih, dan pembina. Satu data, satu organisasi, satu sistem.</p></div><p class="small" style="position:relative;color:#c9d6e6">Kabupaten · Kecamatan · Sekolah/Unit</p></div>
  <form id="lf"><h2>Masuk</h2><p class="mute small" style="margin:0">Gunakan akun Anda. Anggota baru dapat mendaftar sendiri lalu menunggu persetujuan admin.</p>
  <label class="f">Nama pengguna atau email<input type="text" name="u" required autocomplete="username" autocapitalize="none" spellcheck="false"></label>
  <label class="f">Kata sandi<input type="password" name="p" required autocomplete="current-password"></label>
  <button class="btn" type="submit">Masuk</button>
  <button class="btn gold" type="button" id="reg">Daftar akun baru</button>
  <button class="btn ghost" type="button" id="forgot">Lupa kata sandi / pemulihan akses</button>
  ${demo ? `<div class="banner">Akun contoh (kata sandi <b>paskibra123</b>): <b>kabupaten</b>, <b>ketua</b>, <b>sekretaris</b>, <b>bendahara</b>, <b>kec.kuningan</b>, <b>sman1kng</b>, <b>anggota</b>. Hapus akun contoh di Pengaturan sebelum dipakai resmi.</div>` : ''}
  <p class="small" id="lerr" style="color:var(--red)"></p></form></div>`;
  $('#lf').onsubmit = async e => {
    e.preventDefault(); const fd = new FormData(e.target);
    if (SB) {
      const bt = $('#lf button[type=submit]'); bt.disabled = true;
      const { data, error } = await St.sb.auth.signInWithPassword({ email: await loginEmail(fd.get('u'), fd.get('p')), password: fd.get('p') });
      if (error) { bt.disabled = false; $('#lerr').textContent = 'Nama pengguna atau kata sandi salah.'; return; }
      St.uid = data.user.id; try { await St.sbLoad(); } catch (er) { }
      const su = get('users', St.uid);
      if (!su || su.active === false) { await St.sb.auth.signOut(); St.sbClear(); bt.disabled = false; $('#lerr').textContent = su?.pending ? 'Akun Anda sudah terdaftar dan sedang menunggu persetujuan admin.' : su?.rejected ? 'Pendaftaran akun Anda tidak disetujui. Hubungi admin untuk informasi lebih lanjut.' : 'Akun nonaktif atau belum terdaftar di sistem.'; return; }
      U = su; St.sb.rpc('touch_login'); audit('login', 'users', su.id); view = 'dashboard'; render(); return;
    }
    const u = all('users').find(x => x.username === fd.get('u').trim().toLowerCase());
    if (u && u.pending && u.pass === await hash(fd.get('p'), u.salt)) { $('#lerr').textContent = 'Akun Anda sudah terdaftar dan sedang menunggu persetujuan admin.'; return; }
    if (!u || u.active === false || u.pass !== await hash(fd.get('p'), u.salt)) { $('#lerr').textContent = 'Nama pengguna atau kata sandi salah, atau akun nonaktif.'; return; }
    U = u; try { sessionStorage.setItem('simpsk_u', u.id); } catch (er) { }
    St.upd('users', u.id, { lastLogin: nowIso() }); audit('login', 'users', u.id);
    view = 'dashboard'; render();
  };
  $('#reg').onclick = () => registerDialog();
  $('#forgot').onclick = () => modal('Lupa kata sandi', `${SB ? `<form id="ef" class="grid"><p class="small mute" style="margin:0">Masukkan email yang terdaftar di akun Anda. Kami kirim tautan untuk membuat kata sandi baru. Periksa juga folder Spam.</p><label class="f">Email<input type="email" name="e" required autocomplete="email" autocapitalize="none"></label><p id="efm" class="small" style="margin:0"></p><button class="btn">Kirim tautan atur ulang</button></form>
  <hr style="border:0;border-top:1px solid var(--line);margin:16px 0"><p class="small mute">Belum mengisi email di akun? Minta bantuan admin:</p>` : `<p class="small mute">Permintaan akan diteruskan ke Super Admin / Admin Kabupaten. Admin akan mengatur ulang kata sandi Anda dan menghubungi Anda melalui kontak yang diisi.</p>`}
  <form id="rf" class="grid"><label class="f">Nama pengguna<input type="text" name="u" required></label><label class="f">Nomor HP / kontak<input type="tel" name="c" required></label><button class="btn ghost">Kirim permintaan ke admin</button></form>`, (b, close) => {
    $('#rf', b).onsubmit = e => { e.preventDefault(); const fd = new FormData(e.target); const id = uid(); const rd = { username: fd.get('u').trim().toLowerCase(), contact: fd.get('c'), ts: nowIso(), done: false }; if (SB) St.sb.from('docs').insert({ col: 'resets', id, data: rd }).then(() => { }); else St.set('resets', id, rd); close(); toast('Permintaan pemulihan terkirim ke admin'); };
    $('#ef', b) && ($('#ef', b).onsubmit = async e => { e.preventDefault(); const em = new FormData(e.target).get('e').trim().toLowerCase(); const bt = $('#ef button', b), m = $('#efm', b); bt.disabled = true; m.style.color = ''; m.textContent = 'Mengirim…';
      const { error } = await St.sb.auth.resetPasswordForEmail(em, { redirectTo: location.origin + location.pathname });
      bt.disabled = false;
      if (error) { m.style.color = 'var(--red)'; m.textContent = /rate|limit|seconds/i.test(error.message) ? 'Terlalu sering. Tunggu beberapa menit lalu coba lagi.' : 'Gagal mengirim email: ' + error.message; return; }
      m.style.color = 'var(--ok)'; m.textContent = 'Jika email terdaftar, tautan atur ulang sudah dikirim. Buka email Anda dan klik tautannya dari perangkat ini.'; });
  });
}
function recoveryDialog() {
  modal('Buat kata sandi baru', `<form id="nf" class="grid"><p class="small mute" style="margin:0">Masukkan kata sandi baru untuk akun Anda.</p><label class="f">Kata sandi baru (min. 8 karakter)<input type="password" name="a" minlength="8" required autocomplete="new-password"></label><label class="f">Ulangi kata sandi baru<input type="password" name="b" minlength="8" required autocomplete="new-password"></label><p id="nfe" class="small" style="color:var(--red);margin:0"></p><button class="btn">Simpan kata sandi</button></form>`, (b, close) => {
    $('#nf', b).onsubmit = async e => { e.preventDefault(); const fd = new FormData(e.target); if (fd.get('a') !== fd.get('b')) { $('#nfe', b).textContent = 'Kedua kata sandi tidak sama.'; return; }
      const bt = $('#nf button', b); bt.disabled = true; const { error } = await St.sb.auth.updateUser({ password: fd.get('a') }); bt.disabled = false;
      if (error) { $('#nfe', b).textContent = /different|same/i.test(error.message) ? 'Kata sandi baru tidak boleh sama dengan yang lama.' : error.message; return; }
      close(); if (U) { audit('update', 'users', U.id, 'atur ulang sandi lewat email'); toast('Kata sandi baru tersimpan. Anda sudah masuk.'); } else { await St.sb.auth.signOut(); St.sbClear(); render(); toast('Kata sandi baru tersimpan. Silakan masuk.'); } };
  });
}

/* ---------- Pendaftaran akun mandiri ---------- */
async function registerDialog() {
  let opt;
  if (SB) {
    const { data, error } = await St.sb.rpc('reg_options');
    if (error) return toast('Tidak dapat memuat formulir pendaftaran. Periksa koneksi lalu coba lagi.', 1);
    if (!data) return toast('Pendaftaran mandiri sedang ditutup. Hubungi admin.', 1);
    opt = data; opt.schools = [...(opt.schools || [])].sort(sortSchool);
  } else {
    if (cfg().selfReg === false) return toast('Pendaftaran mandiri sedang ditutup. Hubungi admin.', 1);
    opt = { regions: regionsSorted().map(r => ({ id: r.id, name: r.name })), schools: schoolsSorted().map(x => ({ id: x.id, name: x.name, regionId: x.regionId })) };
  }
  if (!opt.regions.length) return toast('Data kecamatan belum tersedia. Hubungi admin.', 1);
  const y = new Date().getFullYear();
  modal('Daftar akun baru', `<form class="grid" id="regf" autocomplete="off">
   <p class="small mute" style="margin:0">Isi data diri dengan benar. Setelah dikirim, akun Anda menunggu persetujuan admin. Anda baru bisa masuk setelah disetujui.</p>
   <h3 style="margin:6px 0 0">Data diri</h3>
   <label class="f">Nama lengkap<input type="text" name="name" required minlength="3" maxlength="120"></label>
   <div class="fg"><label class="f">Jenis kelamin<select name="gender"><option value="L">Laki-laki</option><option value="P">Perempuan</option></select></label>
   <label class="f">Kategori<select name="category">${Object.entries(KAT).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
   <label class="f">Tempat lahir<input type="text" name="pob" maxlength="80"></label><label class="f">Tanggal lahir<input type="date" name="dob"></label>
   <label class="f">Nomor HP<input type="tel" name="phone" required maxlength="30" placeholder="08…"></label><label class="f">Angkatan (tahun)<input type="number" name="gen" min="1970" max="${y + 1}" value="${y}" required></label></div>
   <label class="f">Alamat<input type="text" name="address" maxlength="300"></label>
   <div class="f" style="display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600">Peran tambahan (pilih minimal satu)<div class="row">${Object.entries(KAT).map(([k, v]) => `<label class="chk" style="font-weight:400"><input type="checkbox" name="extra" value="${k}">${v}</label>`).join('')}</div></div>
   <div class="row" style="align-items:flex-start;flex-wrap:nowrap;gap:12px"><span id="rgava"><span class="ava lg">?</span></span><label class="f" style="flex:1">Foto formal (JPG/PNG)<input type="file" name="photo" accept="image/jpeg,image/png" required><span class="small mute" style="font-weight:400">Foto formal & rapi: tampak depan, wajah jelas, latar polos (merah/biru/putih), berpakaian rapi (seragam sekolah/PDH/kemeja berkerah), tanpa kacamata hitam, topi, atau filter. Format JPG/PNG.</span></label></div>
   <div class="fg"><label class="f">Kecamatan<select name="regionId" id="rgr" required><option value="">Pilih kecamatan…</option>${opt.regions.map(r => `<option value="${esc(r.id)}">${esc(r.name)}</option>`).join('')}</select></label>
   <label class="f">Sekolah/unit (wajib)<select name="schoolId" id="rgs" required><option value="">Pilih kecamatan dulu</option></select></label></div>
   <h3 style="margin:6px 0 0">Akun untuk masuk</h3>
   <div class="fg"><label class="f">Nama pengguna<input type="text" name="username" required pattern="[a-z0-9._\\-]{3,30}" maxlength="30" placeholder="mis. budi.santoso" autocapitalize="none" spellcheck="false"></label>
   <label class="f">Kata sandi (min. 8 karakter)<input type="password" name="pw" required minlength="8" autocomplete="new-password"></label>
   <label class="f">Ulangi kata sandi<input type="password" name="pw2" required minlength="8" autocomplete="new-password"></label></div>
   <label class="f">Email (untuk masuk dan memulihkan kata sandi bila lupa)<input type="email" name="email" required maxlength="120" autocomplete="email" autocapitalize="none" spellcheck="false" placeholder="nama@gmail.com"></label>
   <p class="small mute" style="margin:0">Nama pengguna memakai huruf kecil, angka, titik, garis bawah, atau tanda minus.</p>
   <p id="rgerr" class="small" style="color:var(--red);margin:0"></p>
   <button class="btn">Kirim pendaftaran</button></form>`, (b, close) => {
    const rs = $('#rgr', b), ss = $('#rgs', b);
    // Sekolah wajib dipilih; kecamatan yang belum punya sekolah menampilkan sekolah dari semua kecamatan agar pendaftar tidak terhenti
    rs.onchange = () => {
      const own = opt.schools.filter(x => x.regionId === rs.value), l = !rs.value ? [] : own.length ? own : opt.schools;
      const kec = x => own.length ? '' : ' · Kec. ' + (opt.regions.find(r => r.id === x.regionId)?.name || '-');
      ss.innerHTML = `<option value="">${!rs.value ? 'Pilih kecamatan dulu' : own.length ? 'Pilih sekolah/unit…' : l.length ? 'Pilih sekolah di kecamatan lain…' : 'Data sekolah belum tersedia, hubungi admin'}</option>` + l.map(x => `<option value="${esc(x.id)}">${esc(x.name + kec(x))}</option>`).join('');
    };
    let rgPhoto = '';
    $('[name=photo]', b).onchange = async ev => { const fl = ev.target.files[0]; rgPhoto = ''; if (!fl) return; try { rgPhoto = await resizeImg(fl, 300, .8); $('#rgava', b).innerHTML = `<img class="ava lg" src="${esc(rgPhoto)}" alt="">`; } catch (e) { toast('Foto tidak dapat dibaca', 1); } };
    const un = $('[name=username]', b); un.oninput = () => { un.value = un.value.toLowerCase().replace(/\s+/g, '.'); };
    $('#regf', b).onsubmit = async e => {
      e.preventDefault(); const fd = new FormData(e.target), err = $('#rgerr', b), bt = $('#regf button.btn', b);
      if (fd.get('pw') !== fd.get('pw2')) { err.textContent = 'Ulangan kata sandi tidak sama.'; return; }
      const p = Object.fromEntries(['name', 'gender', 'category', 'pob', 'dob', 'phone', 'gen', 'address', 'regionId', 'schoolId', 'username', 'email'].map(k => [k, String(fd.get(k) || '').trim()])); p.email = p.email.toLowerCase();
      p.username = p.username.toLowerCase();
      p.extraCats = fd.getAll('extra'); p.photo = rgPhoto;
      if (!p.schoolId) { err.textContent = 'Sekolah/unit wajib dipilih.'; return; }
      if (!p.extraCats.length) { err.textContent = 'Peran tambahan wajib dipilih minimal satu.'; return; }
      if (!p.photo) { err.textContent = 'Foto wajib diunggah (foto formal & rapi).'; return; }
      if (!/^[a-z0-9._-]{3,30}$/.test(p.username)) { err.textContent = 'Nama pengguna tidak valid.'; return; }
      bt.disabled = true; err.textContent = ''; bt.textContent = 'Mengirim…';
      try {
        if (SB) {
          const tmp = window.supabase.createClient(SB.supabaseUrl, SB.supabaseAnonKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'sim-reg-' + Math.random() } });
          let { data, error } = await tmp.auth.signUp({ email: toEmail(p.username), password: fd.get('pw') });
          if (error && /already|registered|exists/i.test(error.message)) ({ data, error } = await tmp.auth.signInWithPassword({ email: toEmail(p.username), password: fd.get('pw') }));
          else if (!error && data.user && data.user.identities && !data.user.identities.length) ({ data, error } = await tmp.auth.signInWithPassword({ email: toEmail(p.username), password: fd.get('pw') }));
          if (error) throw new Error(/invalid login/i.test(error.message) ? 'Nama pengguna sudah dipakai. Pilih nama pengguna lain.' : /rate limit/i.test(error.message) ? 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.' : error.message);
          if (!data.session) throw new Error('Pendaftaran membutuhkan konfirmasi email. Minta admin mematikan "Confirm email" di Supabase.');
          const r = await tmp.rpc('self_register', { p });
          if (!r.error && p.email) { const r2 = await tmp.rpc('set_my_email', { p_email: p.email }); if (r2.error) toast('Pendaftaran tersimpan, tetapi email belum tersimpan: ' + r2.error.message + '. Isi lagi email di menu Profil setelah akun disetujui.', 1); }
          await tmp.auth.signOut();
          if (r.error) throw new Error(r.error.message);
        } else {
          if (all('users').some(u => u.username === p.username)) throw new Error('Nama pengguna sudah dipakai. Pilih nama pengguna lain.');
          const mid = uid(), id = uid(), salt = uid(8);
          St.set('members', mid, { name: p.name, gender: p.gender, pob: p.pob, dob: p.dob, phone: p.phone, address: p.address, email: '', gen: +p.gen || '', regionId: p.regionId, schoolId: p.schoolId, category: p.category, extraCats: p.extraCats, photo: p.photo, status: p.category === 'alumni' ? 'alumni' : 'aktif', joinDate: today(), vstatus: 'menunggu', selfReg: true, createdAt: nowIso() });
          St.set('users', id, { username: p.username, name: p.name, role: 'personel', memberId: mid, active: false, pending: true, selfReg: true, salt, pass: await hash(fd.get('pw'), salt), createdAt: nowIso() });
        }
        close();
        modal('Pendaftaran terkirim', `<p>Terima kasih, <b>${esc(p.name)}</b>. Pendaftaran Anda sudah kami terima dengan nama pengguna <b>${esc(p.username)}</b>.</p><p class="mute">Akun Anda sedang menunggu persetujuan admin. Setelah disetujui, Anda bisa masuk dengan nama pengguna dan kata sandi yang baru dibuat.</p><button class="btn" data-close>Mengerti</button>`, (b2, c2) => { $('[data-close]', b2).onclick = c2; });
      } catch (ex) { err.textContent = ex.message || 'Pendaftaran gagal. Coba lagi.'; bt.disabled = false; bt.textContent = 'Kirim pendaftaran'; }
    };
  });
}

/* ---------- Halaman verifikasi QR (publik) ---------- */
function renderVerify(root, tok) {
  const m = all('members').find(x => x.card && x.card.token === tok);
  const valid = m && m.card.status === 'aktif' && official(m) && (!m.card.expires || m.card.expires >= today());
  root.innerHTML = `<div class="verify"><div class="card">
   <img src="${LOGO}" alt="" style="width:64px"><p class="small mute" style="margin:4px 0 14px">Verifikasi Kartu Anggota · PASKIBRA Kabupaten Kuningan</p>
   ${!m ? `<div class="seal" style="background:var(--red)">✕</div><h2>Kartu tidak dikenal</h2><p class="mute">Kode QR ini tidak terdaftar atau telah dicabut.</p>` : `
   <div class="seal" style="background:${valid ? '#1f7a4a' : 'var(--red)'}">${valid ? '✓' : '!'}</div>
   <h2>${valid ? 'Kartu SAH' : 'Kartu TIDAK BERLAKU'}</h2>
   <div style="display:flex;gap:14px;align-items:center;text-align:left;margin:16px 0">${ava(m, 'lg')}<div><b style="font-size:18px">${esc(m.name)}</b><br><span class="mute">${esc(m.nia || '-')}</span><br>${pill(KAT[m.category] || '-', 'p-nav')}</div></div>
   <dl class="kv" style="text-align:left"><dt>Sekolah/unit</dt><dd>${esc(schName(m.schoolId))}</dd><dt>Angkatan</dt><dd>${esc(m.gen || '-')}</dd><dt>Status</dt><dd>${esc(STATUS[m.status] || '-')}</dd><dt>Berlaku s.d.</dt><dd>${esc(m.card.expires ? fdate(m.card.expires) : 'Tidak dibatasi')}</dd></dl>`}
   <p class="small mute" style="margin-top:16px">Halaman ini hanya menampilkan data verifikasi yang diizinkan.</p>
   <button class="btn ghost" id="vb">Buka aplikasi</button></div></div>`;
  $('#vb').onclick = () => { history.replaceState(null, '', location.pathname + location.search); render(); };
}

/* ---------- Check-in kegiatan via QR ---------- */
async function renderCheckinSb(root, tok) {
  root.innerHTML = `<div class="verify"><div class="card"><p class="mute">Mencatat kehadiran…</p></div></div>`;
  const { data, error } = await St.sb.rpc('self_checkin', { p_token: tok });
  const ok = !error && data === 'OK'; const msg = error ? error.message : ok ? 'Kehadiran Anda tercatat.' : data;
  root.innerHTML = `<div class="verify"><div class="card"><div class="seal" style="background:${ok ? '#1f7a4a' : 'var(--red)'}">${ok ? '✓' : '!'}</div><h2>Absensi kegiatan</h2><p>${esc(msg)}</p><button class="btn" id="cb">Kembali ke aplikasi</button></div></div>`;
  $('#cb').onclick = () => { history.replaceState(null, '', location.pathname + location.search); render(); };
}
async function renderVerifySb(root, tok) {
  root.innerHTML = `<div class="verify"><div class="card"><p class="mute">Memeriksa kartu…</p></div></div>`;
  const { data: v } = await St.sb.rpc('verify_card', { p_token: tok });
  root.innerHTML = `<div class="verify"><div class="card"><img src="${LOGO}" alt="" style="width:64px"><p class="small mute" style="margin:4px 0 14px">Verifikasi Kartu Anggota · PASKIBRA Kabupaten Kuningan</p>
   ${!v ? `<div class="seal" style="background:var(--red)">✕</div><h2>Kartu tidak dikenal</h2><p class="mute">Kode QR ini tidak terdaftar atau telah dicabut.</p>` : `
   <div class="seal" style="background:${v.valid ? '#1f7a4a' : 'var(--red)'}">${v.valid ? '✓' : '!'}</div><h2>${v.valid ? 'Kartu SAH' : 'Kartu TIDAK BERLAKU'}</h2>
   <div style="display:flex;gap:14px;align-items:center;text-align:left;margin:16px 0">${ava(v, 'lg')}<div><b style="font-size:18px">${esc(v.name)}</b><br><span class="mute">${esc(v.nia || '-')}</span><br>${pill(KAT[v.category] || '-', 'p-nav')}</div></div>
   <dl class="kv" style="text-align:left"><dt>Sekolah/unit</dt><dd>${esc(v.school || '-')}</dd><dt>Angkatan</dt><dd>${esc(v.gen || '-')}</dd><dt>Status</dt><dd>${esc(STATUS[v.status] || '-')}</dd><dt>Berlaku s.d.</dt><dd>${esc(v.expires ? fdate(v.expires) : 'Tidak dibatasi')}</dd></dl>`}
   <p class="small mute" style="margin-top:16px">Halaman ini hanya menampilkan data verifikasi yang diizinkan.</p><button class="btn ghost" id="vb">Buka aplikasi</button></div></div>`;
  $('#vb').onclick = () => { history.replaceState(null, '', location.pathname + location.search); render(); };
}
function renderCheckin(root, tok) {
  if (SB) return renderCheckinSb(root, tok);
  const ev = all('events').find(e => e.qr && e.qr.token === tok);
  const me = U.memberId && get('members', U.memberId);
  let msg, ok = false;
  const st = ev && evState(ev);
  if (!ev) msg = 'Kode QR kegiatan tidak dikenal.';
  else if (ev.qr.expires < nowIso()) msg = 'Kode QR kegiatan sudah kedaluwarsa.';
  else if (st !== 'berlangsung') msg = 'Kegiatan belum dimulai atau sudah selesai.';
  else if (!me) msg = 'Akun ini tidak terhubung dengan data personel. Minta panitia mencatat kehadiran melalui pemindaian kartu.';
  else if (!participants(ev).some(p => p.id === me.id)) msg = 'Anda tidak terdaftar sebagai peserta kegiatan ini.';
  else { ok = true; msg = 'Kehadiran Anda tercatat.'; mark(ev.id, me.id, 'H', 'qr-kegiatan'); }
  root.innerHTML = `<div class="verify"><div class="card"><div class="seal" style="background:${ok ? '#1f7a4a' : 'var(--red)'}">${ok ? '✓' : '!'}</div><h2>${esc(ev?.title || 'Absensi kegiatan')}</h2><p>${esc(msg)}</p><button class="btn" id="cb">Kembali ke aplikasi</button></div></div>`;
  $('#cb').onclick = () => { history.replaceState(null, '', location.pathname + location.search); render(); };
}

/* ---------- VIEWS ---------- */
const VIEWS = {};

/* Beranda gaya m-banking: sapaan, kartu ringkasan, menu cepat */
const greet = () => { const h = new Date().getHours(); return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam'; };
function heroHtml(sub, btn) {
  return `<section class="hero"><div class="hi"><div><span>${greet()},</span><h1>${esc(U.name)}</h1><span class="chip">${esc(sub)}</span></div>${btn || ''}</div></section>`;
}
function quickMenu(extra) {
  const pend = pendingCount(), un = unreadAnn();
  const items = (extra || []).concat(MENU.filter(m => m[3]() && m[0] !== 'dashboard').map(([k, l, i]) => ({ k, l: { 'Kegiatan & Absensi': 'Kegiatan', 'Kartu Digital': 'Kartu Digital', 'Surat & Arsip': 'Surat & Arsip' }[l] || l, i, n: k === 'personel' ? pend : k === 'pengumuman' ? un : 0 })));
  return `<section class="card qm"><h2>Menu</h2><div class="qg">${items.map(x => `<button class="qi${x.pri ? ' pri' : ''}" data-q="${x.k}"><i>${ic(x.i)}</i>${esc(x.l)}${x.n ? `<span class="cnt">${x.n}</span>` : ''}</button>`).join('')}</div></section>`;
}
function bindQuick(el) { $$('[data-q]', el).forEach(b => b.onclick = () => b.dataset.q === '_add' ? go('form') : go(b.dataset.q)); }

VIEWS.dashboard = el => {
  if (U.role === 'personel') return personelHome(el);
  const ms = scopeMembers(), off = ms.filter(official);
  const cnt = k => off.filter(m => m.category === k).length;
  const act = off.filter(m => m.category === 'anggota' && m.status === 'aktif').length;
  const pend = ms.filter(m => m.vstatus === 'menunggu').length;
  const byReg = {}; off.forEach(m => byReg[m.regionId] = (byReg[m.regionId] || 0) + 1);
  const regRows = Object.entries(byReg).map(([k, v]) => [regName(k), v]).sort((a, b) => b[1] - a[1]);
  const y = new Date().getFullYear();
  /* Pertumbuhan dihitung dari tahun angkatan (gen). Angkatan tahun depan bisa sudah terdaftar, jadi grafik diperpanjang sampai y + 1 bila ada. */
  const gensOff = off.map(m => +m.gen || 0).filter(g => g && g <= y + 1);
  const yEnd = Math.max(y, ...gensOff), years = Array.from({ length: 6 }, (_, i) => yEnd - 5 + i);
  const growth = years.map(yr => [yr, gensOff.filter(g => g <= yr).length, gensOff.filter(g => g === yr).length]);
  const noGen = off.length - gensOff.length;
  const gmax = Math.max(1, ...growth.map(g => g[1]));
  const evs = scopeEvents().filter(e => e.date >= today()).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
  const acts = recentActivity(8);
  const max = Math.max(1, ...regRows.map(r => r[1]));
  const n = v => v.toLocaleString('id-ID');
  el.innerHTML = `${heroHtml(ROLES[U.role] + ' · ' + scopeLabel(), can.addMember() ? `<button class="hbtn" id="add">${ic('plus')}Tambah</button>` : '')}
  <section class="sum"><span class="lbl">Total personel ${isKab() ? 'Kabupaten Kuningan' : esc(scopeLabel())}</span><b class="big">${n(off.length)}<small>orang</small></b><span class="small mute">Data disetujui per ${fdate(today())}</span>
   <div class="sub"><div><b>${n(act)}</b><span>Anggota aktif</span></div><div><b>${n(cnt('alumni'))}</b><span>Alumni</span></div><div><b>${n(cnt('pelatih') + cnt('pembina'))}</b><span>Pelatih / Pembina</span></div><div class="alert" role="button" tabindex="0" id="pendc"><b>${pend}</b><span>Menunggu verifikasi ›</span></div></div></section>
  ${pendingUsers().length ? `<div class="banner row" style="justify-content:space-between"><span><b>${pendingUsers().length} pendaftaran akun baru</b> menunggu persetujuan Anda.</span><button class="btn sm" id="gopend">Periksa sekarang</button></div>` : ''}
  ${quickMenu(can.addMember() ? [{ k: '_add', l: 'Tambah Personel', i: 'plus', pri: 1 }] : [])}
  <div class="grid g2">
   <section class="card"><h2>Pertumbuhan personel</h2><p class="small mute" style="margin:2px 0 0">Jumlah kumulatif berdasarkan tahun angkatan. Tanda + adalah jumlah personel angkatan itu.${noGen ? ` ${noGen} personel belum dihitung karena tahun angkatannya kosong atau tidak valid.` : ''}</p>
    <div class="cols">${growth.map(([yr, v, add]) => `<div><span>${v}</span><i class="${yr === y ? 'cur' : ''}" style="height:${(v / gmax * 110).toFixed(1)}px"></i><span class="mute">${yr}</span><span class="small mute">${add ? '+' + add : '–'}</span></div>`).join('')}</div></section>
   <section class="card"><h2>Sebaran ${isKab() ? 'kecamatan' : 'wilayah'}</h2><p class="small mute" style="margin:2px 0 10px">10 wilayah dengan personel terbanyak</p>
    <div class="bars">${regRows.slice(0, 10).map(([n, v]) => `<div class="bar"><span>${esc(n)}</span><span class="t"><i style="width:${(v / max * 100).toFixed(1)}%"></i></span><span>${v}</span></div>`).join('') || '<div class="empty">Belum ada data</div>'}</div></section>
   <section class="card"><h2>Agenda mendatang</h2><div class="list">${evs.map(evLi).join('') || '<div class="empty">Belum ada agenda</div>'}</div></section>
   <section class="card"><h2>Aktivitas terbaru</h2><div class="list">${acts.map(a => `<div class="li"><span class="ava" style="width:30px;height:30px;font-size:11px">${esc(initials(a.uname))}</span><div><b style="font-size:14px">${esc(a.uname)}</b> <span class="small">${esc(actText(a))}</span><br><span class="small mute">${fdt(a.t)}</span></div></div>`).join('') || '<div class="empty">Belum ada aktivitas</div>'}</div></section>
  </div>`;
  $('#gopend') && ($('#gopend').onclick = () => { if (!isAdm()) return go('personel'); tab.set = 'pengguna'; go('pengaturan'); });
  $('#add') && ($('#add').onclick = () => go('form'));
  $('#pendc').onclick = () => { filt = { ...filt, vs: 'menunggu' }; go('personel'); };
  bindQuick(el);
  $$('[data-ev]', el).forEach(b => b.onclick = () => go('event', b.dataset.ev));
};
function recentActivity(n) { return all('audit').flatMap(d => (d.entries || []).map(e => ({ ...e, uname: d.uname }))).filter(e => !['login', 'logout', 'export'].includes(e.a)).sort((a, b) => b.t.localeCompare(a.t)).slice(0, n); }
const ACT = { create: 'menambah', update: 'memperbarui', delete: 'menghapus', approve: 'menyetujui', reject: 'meminta perbaikan', submit: 'mengajukan verifikasi', import: 'mengimpor', issue: 'menerbitkan kartu', revoke: 'mencabut kartu', pay: 'mencatat pembayaran', verifypay: 'memverifikasi pembayaran', attend: 'mencatat absensi', setup: 'menginisialisasi sistem', login: 'masuk', logout: 'keluar', export: 'mengekspor', publish: 'menerbitkan', reset: 'mengatur ulang sandi' };
const OBJ = { members: 'personel', users: 'akun', events: 'kegiatan', payments: 'pembayaran', dues: 'iuran', letters: 'surat', announcements: 'pengumuman', posts: 'postingan utas', appointments: 'jabatan', periods: 'periode', positions: 'jabatan', regions: 'kecamatan', schools: 'sekolah', settings: 'pengaturan', attendance: 'absensi', system: 'sistem' };
const actText = a => `${ACT[a.a] || a.a} ${OBJ[a.o] || a.o || ''}${a.d ? ': ' + a.d : ''}`;
const evLi = e => { const d = pdate(e.date); return `<div class="li" role="button" tabindex="0" data-ev="${esc(e.id)}" style="cursor:pointer"><div class="when"><b>${d.getDate()}</b><span>${BULAN[d.getMonth()].slice(0, 3)}</span></div><div><b>${esc(e.title)}</b><br><span class="small mute">${esc(e.start || '')}–${esc(e.end || '')} · ${esc(e.location || '')}</span><br><span class="small">${esc(targetLabel(e.target))}</span></div></div>`; };

function personelHome(el) {
  const m = get('members', U.memberId);
  const anns = myAnnouncements().slice(0, 3);
  const evs = m ? all('events').filter(e => participants(e).some(p => p.id === m.id) && e.date >= today()).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4) : [];
  el.innerHTML = `${heroHtml(m ? (KAT[m.category] + ' · ' + schName(m.schoolId)) : 'Akun belum terhubung ke data personel', '')}
  <section class="sum"><span class="lbl">Nomor Registrasi Anggota</span><b class="big" style="font-size:24px">${esc(m?.nia || 'Belum ada NRA')}</b><span class="small mute">${m ? esc(regName(m.regionId)) : 'Hubungi admin sekolah/unit Anda'}</span>
   <div class="sub"><div><b>${evs.length}</b><span>Agenda mendatang</span></div><div><b>${unreadAnn()}</b><span>Info belum dibaca</span></div><div><b>${m ? esc(m.gen || '-') : '-'}</b><span>Angkatan</span></div><div><b style="font-size:15px">${m ? esc((m.status || '-').replace(/^./, c => c.toUpperCase())) : '-'}</b><span>Status</span></div></div></section>
  ${quickMenu()}
  <div class="grid g2"><section class="card">${m ? cardHtml(m) : '<div class="empty">Kartu belum tersedia</div>'}</section>
  <section class="card"><h2>Agenda saya</h2><div class="list">${evs.map(evLi).join('') || '<div class="empty">Tidak ada agenda mendatang</div>'}</div></section>
  <section class="card"><h2>Pengumuman terbaru</h2><div class="list">${anns.map(a => `<div class="li"><div><b>${esc(a.title)}</b><br><span class="small mute">${fdt(a.date)}</span></div></div>`).join('') || '<div class="empty">Belum ada pengumuman</div>'}</div></section>
  ${m && cfg().duesEnabled ? `<section class="card"><h2>Iuran saya</h2>${myDues(m)}</section>` : ''}</div>`;
  mountCards(el); bindQuick(el);
  $$('[data-ev]', el).forEach(b => b.onclick = () => go('event', b.dataset.ev));
}

/* ----- Personel ----- */
function filteredMembers() {
  const q = norm(filt.q);
  return scopeMembers().filter(m => (!q || norm(m.name).includes(q) || norm(m.nia).includes(q) || norm(m.phone).includes(q)) && (!filt.reg || m.regionId === filt.reg) && (!filt.sch || m.schoolId === filt.sch) && (!filt.cat || m.category === filt.cat) && (!filt.st || m.status === filt.st) && (!filt.vs || m.vstatus === filt.vs) && (!filt.gen || String(m.gen) === filt.gen)).sort(sortName);
}
VIEWS.personel = el => {
  const list = filteredMembers(), PER = 50, pages = Math.max(1, Math.ceil(list.length / PER)); page = Math.min(page, pages - 1);
  const o = (v, l, cur) => `<option value="${esc(v)}" ${cur === String(v) ? 'selected' : ''}>${esc(l)}</option>`;
  const pendAll = list.filter(m => m.vstatus === 'menunggu' && can.verify(m));
  el.innerHTML = `<div class="ph"><div><h1>Database Personel</h1><p class="mute">${esc(scopeLabel())} · ${list.length.toLocaleString('id-ID')} data</p></div>
   <div class="row">${pendAll.length ? `<button class="btn gold" id="apall">✓ Setujui semua (${pendAll.length})</button>` : ''}${can.addMember() ? `<button class="btn ghost" id="imp">${ic('up')} Import Excel</button>` : ''}<button class="btn ghost" id="exp">${ic('down')} Excel</button><button class="btn ghost" id="ppdf">${ic('down')} PDF</button>${can.addMember() ? `<button class="btn gold" id="add">${ic('plus')} Tambah</button>` : ''}</div></div>
  ${isAdm() ? '' : pendingCard()}
  <div class="card"><div class="filters">
   <input type="search" id="fq" placeholder="Cari nama, NRA, atau HP" value="${esc(filt.q)}" aria-label="Cari">
   ${isKab() ? `<select id="freg" aria-label="Kecamatan"><option value="">Semua kecamatan</option>${regionsSorted().map(r => o(r.id, r.name, filt.reg)).join('')}</select>` : ''}
   ${U.role !== 'admin_sekolah' ? `<select id="fsch" aria-label="Sekolah"><option value="">Semua sekolah/unit</option>${schoolsSorted(U.role === 'admin_kec' ? U.regionId : filt.reg).map(s => o(s.id, s.name, filt.sch)).join('')}</select>` : ''}
   <select id="fcat" aria-label="Kategori"><option value="">Semua kategori</option>${Object.entries(KAT).map(([k, v]) => o(k, v, filt.cat)).join('')}</select>
   <select id="fgen" aria-label="Angkatan"><option value="">Semua angkatan</option>${gens().map(g => o(g, g, filt.gen)).join('')}</select>
   <select id="fst" aria-label="Status"><option value="">Semua status</option>${Object.entries(STATUS).map(([k, v]) => o(k, v, filt.st)).join('')}</select>
   <select id="fvs" aria-label="Status data"><option value="">Semua status data</option>${Object.entries(VS).map(([k, v]) => o(k, v[0], filt.vs)).join('')}</select>
  </div></div>
  <div class="card" style="padding:6px 8px"><div class="scroll"><table class="stack"><thead><tr><th>Nama</th><th>NRA</th><th>Kategori</th><th>Sekolah/unit</th><th>Kecamatan</th><th class="num">Angkatan</th><th>Status data</th></tr></thead><tbody>
  ${list.slice(page * PER, page * PER + PER).map(m => `<tr class="click" data-id="${esc(m.id)}" tabindex="0"><td><span class="row" style="flex-wrap:nowrap">${ava(m)}<b>${esc(m.name)}</b></span></td><td>${esc(m.nia || '-')}</td><td>${esc(KAT[m.category] || '-')}</td><td>${esc(schName(m.schoolId))}</td><td>${esc(regName(m.regionId))}</td><td class="num">${esc(m.gen || '-')}</td><td>${vpill(m.vstatus)}</td></tr>`).join('') || `<tr><td colspan="7"><div class="empty">Tidak ada data yang cocok dengan filter</div></td></tr>`}
  </tbody></table></div>
  ${pages > 1 ? `<div class="row" style="justify-content:space-between;padding:10px"><span class="small mute">Halaman ${page + 1} dari ${pages}</span><span class="row"><button class="btn ghost sm" id="pv" ${page ? '' : 'disabled'}>Sebelumnya</button><button class="btn ghost sm" id="nx" ${page < pages - 1 ? '' : 'disabled'}>Berikutnya</button></span></div>` : ''}</div>`;
  let tmr; $('#fq').oninput = e => { clearTimeout(tmr); tmr = setTimeout(() => { filt.q = e.target.value; page = 0; render(); const f = $('#fq'); f.focus(); f.setSelectionRange(f.value.length, f.value.length); }, 250); };
  [['#freg', 'reg'], ['#fsch', 'sch'], ['#fcat', 'cat'], ['#fst', 'st'], ['#fvs', 'vs'], ['#fgen', 'gen']].forEach(([s, k]) => { const x = $(s); if (x) x.onchange = () => { filt[k] = x.value; if (k === 'reg') filt.sch = ''; page = 0; render(); }; });
  $$('tr[data-id]', el).forEach(r => { r.onclick = () => go('detail', r.dataset.id); r.onkeydown = e => e.key === 'Enter' && go('detail', r.dataset.id); });
  bindPending(el);
  $('#add') && ($('#add').onclick = () => go('form'));
  $('#imp') && ($('#imp').onclick = importDialog);
  $('#apall') && ($('#apall').onclick = async () => {
    const f = [filt.q && 'pencarian "' + filt.q + '"', filt.reg && 'Kec. ' + regName(filt.reg), filt.sch && schName(filt.sch), filt.cat && KAT[filt.cat], filt.gen && 'angkatan ' + filt.gen].filter(Boolean).join(', ');
    if (!(await confirmBox(`Setujui semua ${pendAll.length} data personel yang menunggu verifikasi${f ? ' (' + f + ')' : ''}? NRA akan diterbitkan otomatis untuk yang belum punya.`, 'Setujui semua'))) return;
    const ms = [...pendAll].sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')) || sortName(a, b));
    let nra = 0; ms.forEach(m => { if (approve(get('members', m.id), true)) nra++; });
    toast(`${ms.length} data disetujui` + (nra ? `, ${nra} NRA diterbitkan` : '')); render();
  });
  $('#exp').onclick = () => exportX('personel', list.map(memberRow));
  $('#ppdf').onclick = () => pdfMembers(list, [filt.q && 'Pencarian "' + filt.q + '"', filt.reg && 'Kec. ' + regName(filt.reg), filt.sch && schName(filt.sch), filt.cat && KAT[filt.cat], filt.gen && 'Angkatan ' + filt.gen, filt.st && STATUS[filt.st], filt.vs && VS[filt.vs][0]].filter(Boolean).join(', '));
  $('#pv') && ($('#pv').onclick = () => { page--; render(); }); $('#nx') && ($('#nx').onclick = () => { page++; render(); });
};
const memberRow = m => ({ NRA: m.nia || '', Nama: m.name, 'Jenis Kelamin': m.gender, 'Tempat Lahir': m.pob || '', 'Tanggal Lahir': m.dob || '', Alamat: m.address || '', 'No HP': m.phone || '', Email: m.email || '', Kategori: KAT[m.category] || '', Status: STATUS[m.status] || '', 'Tanggal Bergabung': m.joinDate || '', Angkatan: m.gen || '', Kecamatan: regName(m.regionId), 'Sekolah/Unit': schName(m.schoolId), 'Status Data': (VS[m.vstatus] || VS.draft)[0] });

VIEWS.detail = el => {
  const m = get('members', param);
  if (!m || !scopeMembers().some(x => x.id === m.id)) { el.innerHTML = '<div class="card empty">Data tidak ditemukan atau di luar kewenangan Anda.</div>'; return; }
  const appts = all('appointments').filter(a => a.memberId === m.id).sort((a, b) => String(b.start).localeCompare(String(a.start)));
  const hist = all('audit').flatMap(d => (d.entries || []).filter(e => e.i === m.id).map(e => ({ ...e, uname: d.uname }))).sort((a, b) => b.t.localeCompare(a.t));
  const evAtt = all('events').filter(e => participants(e).some(p => p.id === m.id)).map(e => [e, get('attendance', e.id)?.recs?.[m.id]?.s]);
  const pays = all('payments').filter(p => p.memberId === m.id);
  const acc = all('users').find(u => u.memberId === m.id);
  const t = tab.detail || 'profil';
  el.innerHTML = `<div class="ph"><div class="row" style="gap:16px">${ava(m, 'lg')}<div><h1>${esc(m.name)}</h1><p class="mute">${esc(m.nia || 'NRA belum diterbitkan')} · ${esc(KAT[m.category])}</p><div class="row" style="margin-top:6px">${vpill(m.vstatus)} ${pill(STATUS[m.status] || '-', 'p-nav')} ${(m.extraCats || []).filter(c => c !== m.category).map(c => pill(KAT[c], 'p-gold')).join(' ')}</div></div></div>
  <div class="row">${can.editMember(m) ? `<button class="btn ghost" id="ed">Ubah data</button>` : ''}
  ${can.editMember(m) && ['draft', 'perbaikan'].includes(m.vstatus) ? `<button class="btn" id="sub">Ajukan verifikasi</button>` : ''}
  ${can.verify(m) && m.vstatus === 'menunggu' ? `<button class="btn gold" id="ap">Setujui</button><button class="btn red" id="rj">Perlu perbaikan</button>` : ''}
  ${can.verify(m) && official(m) ? `<button class="btn ghost" id="na">Nonaktifkan / alumni</button>` : ''}
  ${isAdm() && !acc ? `<button class="btn ghost" id="mkacc">Buat akun personel</button>` : ''}
  ${isAdm() ? `<button class="btn ghost" id="del" style="color:var(--red)">Hapus</button>` : ''}</div></div>
  ${m.vstatus === 'perbaikan' && m.vnote ? `<div class="banner">Catatan perbaikan: ${esc(m.vnote)}</div>` : ''}
  <div class="tabs">${[['profil', 'Profil'], ['jabatan', 'Riwayat jabatan'], ['kegiatan', 'Kegiatan'], ['iuran', 'Iuran'], ['riwayat', 'Riwayat perubahan']].map(([k, l]) => `<button data-t="${k}" class="${t === k ? 'on' : ''}">${l}</button>`).join('')}</div>
  <div class="card">${t === 'profil' ? `<div class="grid g2"><dl class="kv">
   <dt>Jenis kelamin</dt><dd>${m.gender === 'P' ? 'Perempuan' : 'Laki-laki'}</dd><dt>Tempat, tgl lahir</dt><dd>${esc(m.pob || '-')}, ${fdate(m.dob)}</dd><dt>Alamat</dt><dd>${esc(m.address || '-')}</dd><dt>No HP</dt><dd>${esc(m.phone || '-')}</dd><dt>Email</dt><dd>${esc(m.email || '-')}</dd>
   <dt>Kontak darurat</dt><dd>${esc(m.emergName || '-')} ${m.emergPhone ? '(' + esc(m.emergPhone) + ')' : ''}</dd></dl>
   <dl class="kv"><dt>Kecamatan</dt><dd>${esc(regName(m.regionId))}</dd><dt>Sekolah/unit</dt><dd>${esc(schName(m.schoolId))}</dd><dt>Angkatan</dt><dd>${esc(m.gen || '-')}</dd><dt>Bergabung</dt><dd>${fdate(m.joinDate)}</dd>
   <dt>Persetujuan data/foto</dt><dd>${m.consent ? 'Ya' + (m.consentBy ? ' (oleh ' + esc(m.consentBy) + ')' : '') : 'Belum'}</dd><dt>Diinput</dt><dd>${fdt(m.createdAt)} oleh ${esc(get('users', m.createdBy)?.name || '-')}</dd><dt>Akun login</dt><dd>${acc ? esc(acc.username) : 'Belum ada'}</dd></dl></div>`
    : t === 'jabatan' ? (appts.length ? `<table class="stack"><thead><tr><th>Jabatan</th><th>Periode</th><th>Mulai</th><th>Selesai</th><th>SK</th></tr></thead><tbody>${appts.map(a => `<tr><td>${esc(get('positions', a.positionId)?.name || '-')}</td><td>${esc(get('periods', a.periodId)?.name || '-')}</td><td>${fdate(a.start)}</td><td>${a.end ? fdate(a.end) : 'Sekarang'}</td><td>${fileLink(a.sk)}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">Belum ada riwayat jabatan</div>')
    : t === 'kegiatan' ? (evAtt.length ? `<table class="stack"><thead><tr><th>Kegiatan</th><th>Tanggal</th><th>Kehadiran</th></tr></thead><tbody>${evAtt.map(([e, s]) => `<tr><td>${esc(e.title)}</td><td>${fdate(e.date)}</td><td>${s ? pill(ABS[s][0], ABS[s][1]) : (e.date < today() ? pill('Tanpa Keterangan', 'p-bad') : '<span class="mute">Belum</span>')}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">Belum mengikuti kegiatan</div>')
    : t === 'iuran' ? myDues(m, pays)
    : (hist.length ? `<div class="list">${hist.map(h => `<div class="li"><div><b>${esc(h.uname)}</b> <span class="small">${esc(actText(h))}</span><br><span class="small mute">${fdt(h.t)}</span></div></div>`).join('')}</div>` : '<div class="empty">Belum ada riwayat perubahan yang tercatat</div>')}</div>`;
  $$('[data-t]', el).forEach(b => b.onclick = () => { tab.detail = b.dataset.t; render(); });
  $('#ed') && ($('#ed').onclick = () => go('form', m.id));
  $('#sub') && ($('#sub').onclick = () => { St.upd('members', m.id, { vstatus: 'menunggu', vnote: '' }); audit('submit', 'members', m.id, m.name); toast('Diajukan untuk verifikasi'); });
  $('#ap') && ($('#ap').onclick = () => approve(m));
  $('#rj') && ($('#rj').onclick = () => modal('Perlu perbaikan', `<form class="grid"><label class="f">Catatan untuk admin penginput<textarea name="n" required></textarea></label><button class="btn red">Kirim</button></form>`, (b, close) => { $('form', b).onsubmit = e => { e.preventDefault(); const n = new FormData(e.target).get('n'); St.upd('members', m.id, { vstatus: 'perbaikan', vnote: n }); audit('reject', 'members', m.id, m.name + ' — ' + n); close(); }; }));
  $('#na') && ($('#na').onclick = () => modal('Ubah status keanggotaan', `<form class="grid"><label class="f">Status baru<select name="s"><option value="alumni">Alumni (purna)</option><option value="nonaktif">Nonaktif</option></select></label><p class="small mute">Riwayat tetap tersimpan. Kartu anggota akan dicabut.</p><button class="btn">Simpan</button></form>`, (b, close) => { $('form', b).onsubmit = e => { e.preventDefault(); const s = new FormData(e.target).get('s'); const patch = { status: s, vstatus: 'nonaktif' }; if (s === 'alumni') patch.category = 'alumni', patch.vstatus = 'disetujui'; if (m.card) patch.card = { status: s === 'alumni' ? m.card.status : 'dicabut' }; St.upd('members', m.id, patch); audit('update', 'members', m.id, 'Status → ' + s); close(); }; }));
  $('#mkacc') && ($('#mkacc').onclick = () => userForm({ role: 'personel', memberId: m.id, name: m.name, username: norm(m.name).slice(0, 12) + (m.nia ? m.nia.replace(/\D/g, '').slice(-5) : '') }));
  $('#del') && ($('#del').onclick = async () => { if (await confirmBox(`Hapus data ${m.name} secara permanen? Gunakan status Nonaktif bila hanya ingin menonaktifkan.`, 'Hapus')) { St.del('members', m.id); audit('delete', 'members', m.id, m.name); go('personel'); } });
  mountCards(el);
};
/* NRA = SSS.TT.NNN — SSS nomor urut sekolah (abjad), TT dua digit tahun angkatan, NNN nomor urut pendaftaran di sekolah & angkatan itu */
const schoolNo = id => { const s = get('schools', id); if (s && +s.no) return +s.no; const i = schoolsSorted().findIndex(x => x.id === id); return i + 1; };
const nextSchoolNo = () => all('schools').reduce((a, s) => Math.max(a, +s.no || 0), 0) + 1;
function nextNia(m) {
  const yy = String(m.gen || new Date().getFullYear()).slice(-2);
  const pre = `${pad(Math.max(0, schoolNo(m.schoolId)), 3)}.${yy}.`;
  const max = all('members').filter(x => x.id !== m.id && x.nia && x.nia.startsWith(pre)).map(x => +x.nia.slice(pre.length) || 0).reduce((a, b) => Math.max(a, b), 0);
  return pre + pad(max + 1, 3);
}
/* Pendaftaran akun yang boleh diverifikasi: admin kabupaten semuanya, admin kecamatan hanya dari kecamatannya */
const pendingUsers = () => all('users').filter(u => u.pending && (isAdm() || can.verify(get('members', u.memberId) || {}))).sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
/* Mengaktifkan/menolak akun. Admin kecamatan lewat RPC verify_account, yang memeriksa kecamatannya di database. */
function decideAccount(u, ok, after = Promise.resolve()) {
  const patch = ok ? { active: true, pending: false, approvedBy: U.id, approvedAt: nowIso() } : { active: false, pending: false, rejected: true, rejectedBy: U.id, rejectedAt: nowIso() };
  const m = get('members', u.memberId), dropMember = !ok && m && m.vstatus !== 'disetujui';
  audit(ok ? 'approve' : 'reject', 'users', u.id, ok ? 'akun ' + u.username + ' disetujui' : 'pendaftaran ' + u.username + ' ditolak');
  if (isAdm() || !St.sb) { St.upd('users', u.id, patch); if (dropMember) St.del('members', m.id); return; }
  S.users.set(u.id, { ...u, ...patch }); if (dropMember) S.members.delete(m.id); schedule();
  after.then(() => St.chain('users/' + u.id, () => St.retry(() => St.sbDo('users', u.id, () => St.sb.rpc('verify_account', { p_uid: u.id, p_ok: ok })))))
    .catch(() => { St.sbRefresh('users', u.id); if (m) St.sbRefresh('members', m.id); });
}
function pendingCard() {
  const us = pendingUsers(); if (!us.length) return '';
  return `<div class="card" style="padding:6px 8px;border-color:var(--gold);margin-bottom:14px"><div style="padding:10px"><h2>${us.length} pendaftaran menunggu persetujuan${isAdm() ? '' : ' · ' + esc(scopeLabel())}</h2><p class="small mute">Periksa data diri sebelum menyetujui. Saat disetujui, akun diaktifkan dan data personel disahkan beserta NRA-nya.</p></div><div class="scroll"><table class="stack"><thead><tr><th>Nama</th><th>Nama pengguna</th><th>Sekolah/unit</th><th>Angkatan</th><th>No HP</th><th>Daftar</th><th></th></tr></thead><tbody>${us.map(u => { const m = get('members', u.memberId) || {}; return `<tr><td><b>${esc(u.name)}</b><br><span class="small mute">${esc(KAT[m.category] || '-')} · ${m.gender === 'P' ? 'Perempuan' : 'Laki-laki'}</span></td><td>${esc(u.username)}</td><td>${esc(schName(m.schoolId))}<br><span class="small mute">Kec. ${esc(regName(m.regionId))}</span></td><td>${esc(m.gen || '-')}</td><td>${esc(m.phone || '-')}</td><td class="small">${u.createdAt ? fdt(u.createdAt) : '-'}</td><td><span class="row" style="flex-wrap:nowrap">${m.id ? `<button class="btn ghost sm" data-pv="${esc(m.id)}">Lihat data</button>` : ''}<button class="btn sm" data-pok="${esc(u.id)}">Setujui</button><button class="btn ghost sm" data-pno="${esc(u.id)}" style="color:var(--red)">Tolak</button></span></td></tr>`; }).join('')}</tbody></table></div></div>`;
}
function bindPending(el) {
  $$('[data-pv]', el).forEach(b => b.onclick = () => go('detail', b.dataset.pv));
  $$('[data-pok]', el).forEach(b => b.onclick = () => { const u = get('users', b.dataset.pok), m = u && get('members', u.memberId); if (!u) return; if (m && m.vstatus !== 'disetujui') approve(m); else decideAccount(u, true); toast('Akun ' + u.username + ' disetujui'); });
  $$('[data-pno]', el).forEach(b => b.onclick = async () => { const u = get('users', b.dataset.pno); if (!u || !(await confirmBox('Tolak pendaftaran ' + u.name + '? Akun tidak dapat dipakai masuk dan data personelnya dihapus.', 'Tolak'))) return; decideAccount(u, false); toast('Pendaftaran ditolak'); });
}
function approve(m, quiet) {
  const patch = { vstatus: 'disetujui', vnote: '', verifiedBy: U.id, verifiedAt: nowIso() };
  if (!m.nia) patch.nia = nextNia(m);
  const saved = St.upd('members', m.id, patch); audit('approve', 'members', m.id, m.name + (patch.nia ? ' · NRA ' + patch.nia : ''));
  pendingUsers().filter(u => u.memberId === m.id).forEach(u => decideAccount(u, true, saved));
  if (!quiet) toast('Data disetujui' + (patch.nia ? ', NRA ' + patch.nia + ' diterbitkan' : ''));
  return patch.nia;
}
function dupCheck(d, selfId) {
  const n = norm(d.name);
  return all('members').filter(m => m.id !== selfId && ((norm(m.name) === n && (m.dob && m.dob === d.dob || m.schoolId && m.schoolId === d.schoolId)) || (d.phone && norm(m.phone) === norm(d.phone) && norm(d.phone).length > 6)));
}

VIEWS.form = el => {
  const m = param ? get('members', param) : null;
  if (m && !can.editMember(m) || !m && !can.addMember()) { el.innerHTML = '<div class="card empty">Anda tidak berwenang mengubah data ini.</div>'; return; }
  const d = m ? { ...m } : { gender: 'L', category: 'anggota', status: 'aktif', joinDate: today(), gen: new Date().getFullYear(), regionId: U.regionId || (U.schoolId && get('schools', U.schoolId)?.regionId) || '', schoolId: U.schoolId || '' };
  let step = 0;
  const STEPS = ['Identitas', 'Biodata & kontak', 'Organisasi', 'Lampiran & persetujuan'];
  const draw = () => {
    const o = (v, l, cur) => `<option value="${esc(v)}" ${String(cur) === String(v) ? 'selected' : ''}>${esc(l)}</option>`;
    const regOpts = U.role === 'admin_kec' || U.role === 'admin_sekolah' ? [get('regions', d.regionId)].filter(Boolean) : regionsSorted();
    const schOpts = U.role === 'admin_sekolah' ? [get('schools', U.schoolId)].filter(Boolean) : schoolsSorted(d.regionId);
    el.innerHTML = `<div class="ph"><div><h1>${m ? 'Ubah data personel' : 'Tambah personel'}</h1><p class="mute">Kolom bertanda <span style="color:var(--red)">*</span> wajib diisi</p></div><button class="btn ghost" id="cancel">Batal</button></div>
    <form class="card" id="mf" novalidate><div class="steps">${STEPS.map((s, i) => `<span class="${i === step ? 'on' : i < step ? 'done' : ''}">${i + 1}. ${s}</span>`).join('')}</div>
    <div class="fg" ${step !== 0 ? 'hidden' : ''}>
     <label class="f">Nama lengkap <span class="req">*</span><input type="text" name="name" value="${esc(d.name || '')}" required></label>
     <label class="f">Jenis kelamin <span class="req">*</span><select name="gender">${o('L', 'Laki-laki', d.gender)}${o('P', 'Perempuan', d.gender)}</select></label>
     <label class="f">Kategori utama <span class="req">*</span><select name="category">${Object.entries(KAT).map(([k, v]) => o(k, v, d.category)).join('')}</select></label>
     <div class="f" style="display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600">Peran tambahan <span class="req">*</span><div class="row">${Object.entries(KAT).map(([k, v]) => `<label class="chk" style="font-weight:400"><input type="checkbox" name="extra" value="${k}" ${(d.extraCats || []).includes(k) ? 'checked' : ''}>${v}</label>`).join('')}</div><span class="small mute" style="font-weight:400">Pilih minimal satu.</span></div>
     <div class="row" style="grid-column:1/-1;align-items:flex-start;flex-wrap:nowrap;gap:14px"><span id="fava">${ava(d, 'lg')}</span><label class="f" style="flex:1">Foto (JPG/PNG) <span class="req">*</span><input type="file" name="photo" accept="image/jpeg,image/png"><span class="small mute" style="font-weight:400">Foto formal & rapi: tampak depan, wajah jelas, latar polos (merah/biru/putih), berpakaian rapi (seragam sekolah/PDH/kemeja berkerah), tanpa kacamata hitam, topi, atau filter. Format JPG/PNG.</span></label></div>
    </div>
    <div class="fg" ${step !== 1 ? 'hidden' : ''}>
     <label class="f">Tempat lahir<input type="text" name="pob" value="${esc(d.pob || '')}"></label>
     <label class="f">Tanggal lahir <span class="req">*</span><input type="date" name="dob" value="${esc(d.dob || '')}"></label>
     <label class="f" style="grid-column:1/-1">Alamat<textarea name="address">${esc(d.address || '')}</textarea></label>
     <label class="f">No HP<input type="tel" name="phone" value="${esc(d.phone || '')}"></label>
     <label class="f">Email (opsional)<input type="email" name="email" value="${esc(d.email || '')}"></label>
     <label class="f">Nama orang tua/wali / kontak darurat<input type="text" name="emergName" value="${esc(d.emergName || '')}"></label>
     <label class="f">No HP kontak darurat<input type="tel" name="emergPhone" value="${esc(d.emergPhone || '')}"></label>
    </div>
    <div class="fg" ${step !== 2 ? 'hidden' : ''}>
     <label class="f">Kecamatan <span class="req">*</span><select name="regionId" id="freg2"><option value="">Pilih…</option>${regOpts.map(r => o(r.id, r.name, d.regionId)).join('')}</select></label>
     <label class="f">Sekolah/unit<select name="schoolId"><option value="">—</option>${schOpts.map(s => o(s.id, s.name, d.schoolId)).join('')}</select></label>
     <label class="f">Angkatan <span class="req">*</span><input type="number" name="gen" min="1970" max="2100" value="${esc(d.gen || '')}"></label>
     <label class="f">Tanggal bergabung<input type="date" name="joinDate" value="${esc(d.joinDate || '')}"></label>
     <label class="f">Status keanggotaan<select name="status">${Object.entries(STATUS).map(([k, v]) => o(k, v, d.status)).join('')}</select></label>
     ${m?.nia ? `<label class="f">NRA<input type="text" value="${esc(m.nia)}" disabled></label>` : ''}
    </div>
    <div ${step !== 3 ? 'hidden' : ''} class="grid">
     <label class="chk"><input type="checkbox" name="consent" ${d.consent ? 'checked' : ''}> Personel (dan orang tua/wali bila di bawah umur) menyetujui pemrosesan data dan penggunaan foto untuk keperluan organisasi.</label>
     <label class="f">Persetujuan diberikan oleh<input type="text" name="consentBy" value="${esc(d.consentBy || '')}" placeholder="mis. nama orang tua/wali"></label>
     <p class="small mute">Data tidak meminta NIK. Simpan hanya data yang diperlukan untuk tujuan organisasi.</p>
     <div id="dup"></div>
    </div>
    <p id="ferr" class="small" style="color:var(--red)"></p>
    <div class="row" style="justify-content:space-between;margin-top:8px"><button type="button" class="btn ghost" id="prev" ${step ? '' : 'disabled'}>Sebelumnya</button>
    <span class="row">${step < 3 ? `<button type="button" class="btn" id="next">Berikutnya</button>` : `<button type="button" class="btn ghost" id="draft">Simpan draft</button><button type="submit" class="btn gold">${verifyDirect() ? 'Simpan & setujui' : 'Simpan & ajukan verifikasi'}</button>`}</span></div></form>`;
    const f = $('#mf');
    const collect = async () => { const fd = new FormData(f); for (const k of ['name', 'gender', 'category', 'pob', 'dob', 'address', 'phone', 'email', 'emergName', 'emergPhone', 'regionId', 'schoolId', 'joinDate', 'status', 'consentBy']) if (fd.has(k)) d[k] = String(fd.get(k)).trim(); d.gen = +fd.get('gen') || d.gen; d.extraCats = fd.getAll('extra'); d.consent = fd.get('consent') === 'on'; const ph = fd.get('photo'); if (ph && ph.size) { try { d.photo = await resizeImg(ph, 300, .8); } catch (e) { toast('Foto tidak dapat dibaca', 1); } } };
    const validate = () => { const e = []; if (step >= 0 && !d.name) e.push('Nama wajib diisi'); if (!(d.extraCats || []).length) e.push('Peran tambahan wajib dipilih minimal satu'); if (!d.photo) e.push('Foto wajib diunggah (foto formal & rapi)'); if (step >= 1 && !d.dob) e.push('Tanggal lahir wajib diisi'); if (step >= 2 && !d.regionId) e.push('Kecamatan wajib dipilih'); if (step >= 2 && !d.gen) e.push('Angkatan wajib diisi'); if (d.phone && !/^[0-9+\-\s]{8,16}$/.test(d.phone)) e.push('Format No HP tidak valid'); return e; };
    $('#cancel').onclick = () => m ? go('detail', m.id) : go('personel');
    $('[name=photo]', f).onchange = async ev => { const fl = ev.target.files[0]; if (!fl) return; try { d.photo = await resizeImg(fl, 300, .8); $('#fava').innerHTML = ava(d, 'lg'); } catch (e) { toast('Foto tidak dapat dibaca', 1); } };
    $('#prev').onclick = async () => { await collect(); step--; draw(); };
    $('#freg2').onchange = async () => { await collect(); d.schoolId = ''; draw(); };
    if ($('#next')) $('#next').onclick = async () => { await collect(); const e = validate(); if (e.length) { $('#ferr').textContent = e.join('. '); return; } step++; draw(); if (step === 3) showDup(); };
    const showDup = () => { const dp = dupCheck(d, m?.id); $('#dup').innerHTML = dp.length ? `<div class="banner"><b>Kemungkinan data ganda:</b> ${dp.slice(0, 5).map(x => `${esc(x.name)} (${esc(schName(x.schoolId))}, ${fdate(x.dob)})`).join('; ')}. Periksa sebelum menyimpan.</div>` : ''; };
    if (step === 3) showDup();
    const doSave = async (asDraft) => {
      await collect(); step = 3; const e = validate(); if (e.length) { $('#ferr').textContent = e.join('. '); return; }
      const id = m?.id || uid();
      const rec = { ...d, id, updatedAt: nowIso(), updatedBy: U.id };
      if (!m) { rec.createdAt = nowIso(); rec.createdBy = U.id; }
      const was = m?.vstatus;
      rec.vstatus = asDraft ? 'draft' : verifyDirect() ? 'disetujui' : (was === 'disetujui' && !isAdm() ? 'disetujui' : 'menunggu');
      if (rec.vstatus === 'disetujui' && !rec.nia) rec.nia = nextNia(rec);
      const changed = m ? Object.keys(rec).filter(k => !['updatedAt', 'updatedBy', 'photo'].includes(k) && JSON.stringify(rec[k]) !== JSON.stringify(m[k])).join(', ') : '';
      await St.set('members', id, rec);
      audit(m ? 'update' : 'create', 'members', id, rec.name + (changed ? ' (' + changed + ')' : ''));
      toast('Data tersimpan'); go('detail', id);
    };
    f.onsubmit = e => { e.preventDefault(); doSave(false); };
    $('#draft') && ($('#draft').onclick = () => doSave(true));
  };
  draw();
};
const verifyDirect = () => isAdm();

/* ----- Import Excel ----- */
const IMPORT_COLS = ['nama', 'jenis_kelamin', 'tempat_lahir', 'tanggal_lahir', 'alamat', 'no_hp', 'email', 'kategori', 'status', 'tanggal_bergabung', 'angkatan', 'kecamatan', 'sekolah', 'nama_wali', 'hp_wali'];
function importDialog() {
  modal('Import data personel dari Excel', `<ol class="small" style="padding-left:18px;margin-top:0"><li>Unduh templat, isi satu personel per baris.</li><li>Kolom wajib: nama, jenis_kelamin (L/P), tanggal_lahir (YYYY-MM-DD), kategori (anggota/alumni/pelatih/pembina), angkatan, kecamatan.</li><li>Baris yang gagal validasi dilaporkan tanpa membatalkan baris yang valid.</li></ol>
  <div class="row"><button class="btn ghost" id="tpl">${ic('down')} Unduh templat</button><label class="btn">${ic('up')} Pilih berkas .xlsx/.csv<input type="file" id="xf" accept=".xlsx,.xls,.csv" hidden></label></div><div id="ir" style="margin-top:14px"></div>`, (b) => {
    $('#tpl', b).onclick = () => { const r = {}; IMPORT_COLS.forEach(c => r[c] = ''); Object.assign(r, { nama: 'Contoh Nama', jenis_kelamin: 'L', tanggal_lahir: '2009-05-17', kategori: 'anggota', status: 'aktif', tanggal_bergabung: today(), angkatan: new Date().getFullYear(), kecamatan: regionsSorted()[0]?.name || 'Kuningan', sekolah: schoolsSorted()[0]?.name || '' }); save('templat_import_personel.xlsx', xlsxBlob([r], 'Personel')); };
    $('#xf', b).onchange = async e => {
      const file = e.target.files[0]; if (!file) return; if (!window.XLSX) return toast('Pustaka Excel belum termuat', 1);
      const wb = XLSX.read(await file.arrayBuffer(), { type: 'array', cellDates: true });
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '', raw: false, dateNF: 'yyyy-mm-dd' });
      const ok = [], bad = []; const seen = new Set();
      const ds = v => { if (!v) return ''; if (v instanceof Date) return `${v.getFullYear()}-${pad(v.getMonth() + 1)}-${pad(v.getDate())}`; const s = String(v).trim(); if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s; const mm = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/); return mm ? `${mm[3]}-${pad(mm[2])}-${pad(mm[1])}` : 'X'; };
      rows.forEach((r0, i) => {
        const r = {}; Object.keys(r0).forEach(k => r[k.toLowerCase().trim().replace(/\s+/g, '_')] = String(r0[k] ?? '').trim());
        const er = [];
        const reg = all('regions').find(x => norm(x.name) === norm(r.kecamatan));
        const sch = r.sekolah ? all('schools').find(x => norm(x.name) === norm(r.sekolah)) : null;
        const kat = String(r.kategori || '').toLowerCase().replace('anggota aktif', 'anggota');
        const g = String(r.jenis_kelamin || '').toUpperCase()[0];
        const dob = ds(r.tanggal_lahir), jd = ds(r.tanggal_bergabung);
        if (!r.nama) er.push('nama kosong');
        if (!['L', 'P'].includes(g)) er.push('jenis_kelamin harus L/P');
        if (!dob || dob === 'X') er.push('tanggal_lahir tidak valid');
        if (jd === 'X') er.push('tanggal_bergabung tidak valid');
        if (!KAT[kat]) er.push('kategori tidak dikenal');
        if (!/^\d{4}$/.test(r.angkatan)) er.push('angkatan harus 4 digit tahun');
        if (!reg) er.push('kecamatan tidak ditemukan');
        if (r.sekolah && !sch) er.push('sekolah tidak ditemukan');
        if (sch && reg && sch.regionId !== reg.id) er.push('sekolah bukan di kecamatan tsb');
        if (U.role === 'admin_kec' && reg && reg.id !== U.regionId) er.push('di luar kecamatan Anda');
        if (U.role === 'admin_sekolah' && (!sch || sch.id !== U.schoolId)) er.push('di luar sekolah Anda');
        const rec = { id: uid(), name: r.nama, gender: g, pob: r.tempat_lahir || '', dob, address: r.alamat || '', phone: r.no_hp || '', email: r.email || '', category: kat, status: STATUS[r.status?.toLowerCase()] ? r.status.toLowerCase() : (kat === 'alumni' ? 'alumni' : 'aktif'), joinDate: jd && jd !== 'X' ? jd : today(), gen: +r.angkatan, regionId: reg?.id || '', schoolId: sch?.id || '', emergName: r.nama_wali || '', emergPhone: r.hp_wali || '', consent: false, createdAt: nowIso(), createdBy: U.id, vstatus: verifyDirect() ? 'disetujui' : 'menunggu', importBatch: today() };
        const key = norm(rec.name) + rec.dob;
        if (!er.length && (seen.has(key) || dupCheck(rec).length)) er.push('kemungkinan data ganda');
        seen.add(key);
        er.length ? bad.push({ baris: i + 2, nama: r.nama, kesalahan: er.join('; ') }) : ok.push(rec);
      });
      $('#ir', b).innerHTML = `<div class="stats"><div class="stat"><span>Baris valid</span><b>${ok.length}</b></div><div class="stat warn"><span>Gagal validasi</span><b>${bad.length}</b></div></div>
      ${bad.length ? `<div class="scroll" style="max-height:220px;margin-top:10px"><table><thead><tr><th>Baris</th><th>Nama</th><th>Kesalahan</th></tr></thead><tbody>${bad.map(x => `<tr><td class="num">${x.baris}</td><td>${esc(x.nama)}</td><td class="small">${esc(x.kesalahan)}</td></tr>`).join('')}</tbody></table></div><button class="btn ghost sm" id="errx" style="margin-top:8px">Unduh laporan kesalahan</button>` : ''}
      <div class="row" style="margin-top:12px"><button class="btn gold" id="go" ${ok.length ? '' : 'disabled'}>Impor ${ok.length} data valid</button><span id="ip" class="small mute"></span></div>`;
      $('#errx', b) && ($('#errx', b).onclick = () => save('laporan_kesalahan_import.xlsx', xlsxBlob(bad)));
      $('#go', b).onclick = async ev => {
        ev.target.disabled = true; let n = 0;
        for (const r of ok) if (r.vstatus === 'disetujui') { r.nia = nextNia(r); S.members.set(r.id, r); }
        await St.bulk('members', ok, (d, t) => { $('#ip', b).textContent = `Menyimpan ${d}/${t}…`; n = d; });
        audit('import', 'members', '', `${n} data dari ${file.name}; ${bad.length} baris gagal`);
        $('#ip', b).textContent = `Selesai: ${n} data diimpor.`; toast(`${n} data berhasil diimpor`);
      };
    };
  });
}

/* ----- Kepengurusan ----- */
const JABATAN_STD = [['Koordinator Umum', 'Pimpinan', 1], ['Wakil Koordinator Umum', 'Pimpinan', 2], ['Sekretaris 1', 'Kesekretariatan', 3], ['Sekretaris 2', 'Kesekretariatan', 4], ['Bendahara 1', 'Keuangan', 5], ['Bendahara 2', 'Keuangan', 6], ['Koordinator Binlat', 'Bidang Pembinaan & Pelatihan', 7], ['Koordinator Humas', 'Bidang Humas', 8], ['Koordinator Personalia', 'Bidang Personalia', 9], ['Koordinator Peralatan', 'Bidang Peralatan', 10], ['Koordinator Konsumsi', 'Bidang Konsumsi', 11], ['Koordinator Pubdok', 'Bidang Publikasi & Dokumentasi', 12]];
/* Bagan struktur kepengurusan (pohon bertingkat) */
const tierOf = p => +p.tier || (p.field === 'Pimpinan' ? (p.order <= 1 ? 1 : 2) : ['Kesekretariatan', 'Keuangan'].includes(p.field) ? 3 : 4);
function orgChart(poss, appts) {
  const holders = p => appts.filter(a => a.positionId === p.id && !a.end).map(a => ({ a, m: get('members', a.memberId) }));
  const person = ({ a, m }) => `<div class="onp">${ava(m)}<div><b>${esc(m?.name || '-')}</b>${m?.nia ? `<span class="small mute">NRA ${esc(m.nia)}</span>` : ''}${a.regionId ? `<span class="small mute">${esc(regName(a.regionId))}</span>` : ''}</div></div>`;
  const node = (p, cls = '') => { const h = holders(p); return `<div class="on ${cls}"><div class="onh">${esc(p.name)}</div>${h.length ? h.map(person).join('') : '<div class="small mute" style="padding:6px 2px">Belum diisi</div>'}</div>`; };
  const group = (title, ps) => `<div class="on grp"><div class="onh">${esc(title)}</div>${ps.map(p => { const h = holders(p); return `<div class="ons"><span class="small" style="font-weight:700">${esc(p.name)}</span>${h.length ? h.map(person).join('') : '<div class="small mute">Belum diisi</div>'}</div>`; }).join('')}</div>`;
  const kab = poss.filter(p => p.level !== 'kec');
  const t1 = kab.filter(p => tierOf(p) === 1), t2 = kab.filter(p => tierOf(p) === 2), t3 = kab.filter(p => tierOf(p) === 3), t4 = kab.filter(p => tierOf(p) === 4);
  if (!kab.length) return '<div class="card empty">Belum ada jabatan. Tambahkan di tab Jabatan &amp; bidang.</div>';
  const f3 = [...new Set(t3.map(p => p.field || 'Lainnya'))];
  const g3 = f3.map(f => `<li>${group(f, t3.filter(p => (p.field || 'Lainnya') === f))}</li>`);
  const half = Math.ceil(g3.length / 2);
  const kids3 = g3.length ? `<ul>${g3.slice(0, half).join('')}${t4.length ? '<li class="trunk"><span></span></li>' : ''}${g3.slice(half).join('')}</ul>` : '';
  const bid = t4.length ? `<ul class="bid${g3.length ? '' : ' solo'}"><li><div class="on lbl"><div class="onh">Koordinator Bidang</div></div><ul>${t4.map(p => `<li>${node(p)}</li>`).join('')}</ul></li></ul>` : '';
  const lvl2 = t2.length ? `<ul><li>${t2.map(p => node(p)).join('')}${kids3}${bid}</li></ul>` : kids3 + bid;
  const tree = `<ul><li>${(t1.length ? t1 : [t2[0] || kab[0]]).map(p => node(p, 'otop')).join('')}${lvl2}</li></ul>`;
  const kec = poss.filter(p => p.level === 'kec').map(p => { const h = holders(p); return h.length ? `<div class="card" style="margin-top:12px"><h3>${esc(p.name)}</h3><div class="ocg" style="margin-top:8px">${h.map(x => `<div class="ocp">${person(x)}</div>`).join('')}</div></div>` : ''; }).join('');
  return `<div class="card" style="padding:14px"><div class="row" style="justify-content:space-between"><h2>Bagan Struktur Kepengurusan</h2><button class="btn ghost sm" id="orgprint">Cetak / simpan PDF</button></div><div class="orgw"><div class="org">${tree}</div></div></div>${kec}`;
}
VIEWS.kepengurusan = el => {
  const periods = all('periods').sort((a, b) => String(b.start).localeCompare(String(a.start)));
  const pid = tab.period && get('periods', tab.period) ? tab.period : (periods.find(p => p.active) || periods[0])?.id;
  const per = get('periods', pid);
  const appts = all('appointments').filter(a => a.periodId === pid);
  const poss = all('positions').sort((a, b) => (a.order || 99) - (b.order || 99));
  const bidang = [...new Set(poss.map(p => p.field || 'Lainnya'))];
  const t = tab.org || 'struktur';
  el.innerHTML = `<div class="ph"><div><h1>Struktur Kepengurusan</h1><p class="mute">${per ? esc(per.name) + ' · ' + fdate(per.start) + ' – ' + fdate(per.end) : 'Belum ada periode'}</p></div>
  <div class="row"><select id="psel" aria-label="Periode" style="width:auto">${periods.map(p => `<option value="${esc(p.id)}" ${p.id === pid ? 'selected' : ''}>${esc(p.name)}${p.active ? ' (aktif)' : ''}</option>`).join('')}</select>
  ${can.org() ? `<button class="btn ghost" id="np">Periode baru</button><button class="btn gold" id="na" ${per ? '' : 'disabled'}>${ic('plus')} Tetapkan jabatan</button>` : ''}</div></div>
  <div class="tabs">${[['struktur', 'Bagan struktur'], ['daftar', 'Daftar & riwayat'], ['jabatan', 'Jabatan & bidang']].map(([k, l]) => `<button data-t="${k}" class="${t === k ? 'on' : ''}">${l}</button>`).join('')}</div>
  ${t === 'struktur' ? orgChart(poss, appts)
    : t === 'daftar' ? `<div class="card" style="padding:6px 8px"><div class="scroll"><table class="stack"><thead><tr><th>Nama</th><th>Jabatan</th><th>Bidang</th><th>Mulai</th><th>Selesai</th><th>SK</th><th></th></tr></thead><tbody>${appts.sort((a, b) => (get('positions', a.positionId)?.order || 99) - (get('positions', b.positionId)?.order || 99)).map(a => { const p = get('positions', a.positionId); return `<tr><td><b>${esc(get('members', a.memberId)?.name || '-')}</b></td><td>${esc(p?.name || '-')}</td><td>${esc(p?.field || '-')}</td><td>${fdate(a.start)}</td><td>${a.end ? fdate(a.end) : pill('Menjabat', 'p-ok')}</td><td>${fileLink(a.sk)}</td><td>${can.org() ? `<button class="btn ghost sm" data-ea="${esc(a.id)}">Ubah</button>` : ''}</td></tr>`; }).join('') || '<tr><td colspan="7"><div class="empty">Belum ada data</div></td></tr>'}</tbody></table></div></div>`
    : `<div class="card"><div class="row" style="justify-content:space-between"><h2>Daftar jabatan</h2>${can.org() ? '<button class="btn sm" id="npos">Tambah jabatan</button>' : ''}</div><table class="stack" style="margin-top:8px"><thead><tr><th class="num">Urutan</th><th>Jabatan</th><th>Bidang</th><th>Tingkat</th><th></th></tr></thead><tbody>${poss.map(p => `<tr><td class="num">${esc(p.order)}</td><td>${esc(p.name)}</td><td>${esc(p.field)}</td><td>${esc(p.level === 'kec' ? 'Kecamatan' : 'Kabupaten')}</td><td>${can.org() ? `<button class="btn ghost sm" data-ep="${esc(p.id)}">Ubah</button>` : ''}</td></tr>`).join('')}</tbody></table></div>`}`;
  $$('[data-t]', el).forEach(b => b.onclick = () => { tab.org = b.dataset.t; render(); });
  $('#orgprint') && ($('#orgprint').onclick = () => { const w = window.open('', '_blank'); if (!w) return toast('Jendela cetak diblokir peramban', 1); w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Bagan Struktur Kepengurusan</title>${[...document.querySelectorAll('style')].map(x => x.outerHTML).join('')}<style>body{background:#fff;padding:16px}@page{size:A4 landscape;margin:10mm}.orgw{overflow:visible}</style></head><body><h2 style="text-align:center;margin:0 0 4px">BAGAN STRUKTUR KEPENGURUSAN</h2><p style="text-align:center;margin:0 0 14px">PASKIBRA Kabupaten Kuningan${per ? ' · ' + esc(per.name) : ''}</p>${$('.orgw', el).outerHTML}</body></html>`); w.document.close(); setTimeout(() => w.print(), 600); });
  $('#psel') && ($('#psel').onchange = e => { tab.period = e.target.value; render(); });
  $('#np') && ($('#np').onclick = () => modal('Periode kepengurusan baru', `<form class="grid"><label class="f">Nama periode<input type="text" name="name" required placeholder="mis. Periode 2027–2029"></label><div class="fg"><label class="f">Mulai<input type="date" name="start" required></label><label class="f">Selesai<input type="date" name="end" required></label></div><label class="chk"><input type="checkbox" name="active" checked> Jadikan periode aktif</label><button class="btn">Simpan</button></form>`, (b, close) => { $('form', b).onsubmit = e => { e.preventDefault(); const fd = new FormData(e.target); const id = uid(); if (fd.get('active')) all('periods').filter(p => p.active).forEach(p => St.upd('periods', p.id, { active: false })); St.set('periods', id, { name: fd.get('name'), start: fd.get('start'), end: fd.get('end'), active: !!fd.get('active') }); audit('create', 'periods', id, fd.get('name')); tab.period = id; close(); }; }));
  const apptForm = (a = {}) => modal(a.id ? 'Ubah penugasan' : 'Tetapkan jabatan', `<form class="grid">
   <label class="f">Personel<input type="text" list="mlist" name="mname" value="${esc(get('members', a.memberId)?.name || '')}" required placeholder="Ketik nama…"><datalist id="mlist">${all('members').filter(official).sort(sortName).map(m => `<option value="${esc(m.name)}">${esc(m.nia || '')} · ${esc(schName(m.schoolId))}</option>`).join('')}</datalist></label>
   <div class="fg"><label class="f">Jabatan<select name="positionId" required><option value="">${poss.length ? 'Pilih jabatan…' : 'Belum ada jabatan'}</option>${poss.map(p => `<option value="${esc(p.id)}" ${a.positionId === p.id ? 'selected' : ''}>${esc(p.name)} — ${esc(p.field)}</option>`).join('')}</select></label>
   <label class="f">Wilayah (untuk jabatan kecamatan)<select name="regionId"><option value="">Kabupaten</option>${regionsSorted().map(r => `<option value="${esc(r.id)}" ${a.regionId === r.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}</select></label>
   <label class="f">Tanggal mulai<input type="date" name="start" value="${esc(a.start || per?.start || '')}" required></label><label class="f">Tanggal akhir (isi bila diganti)<input type="date" name="end" value="${esc(a.end || '')}"></label></div>
   <label class="f">Dokumen SK${a.sk ? ' (saat ini: ' + esc(a.sk.name) + ')' : ''}<input type="file" name="sk" accept=".pdf,image/*"></label>
   ${poss.length ? '' : '<div class="banner">Daftar jabatan masih kosong. Tambahkan dulu di tab <b>Jabatan &amp; bidang</b>.</div>'}<p class="small" id="aerr" style="color:var(--red)"></p><div class="row" style="justify-content:space-between">${a.id ? '<button type="button" class="btn ghost" id="adel" style="color:var(--red)">Hapus</button>' : '<span></span>'}<button class="btn">Simpan</button></div></form>`, (b, close) => {
    $('form', b).onsubmit = async e => { e.preventDefault(); const fd = new FormData(e.target); const m = all('members').find(x => x.name === fd.get('mname')); if (!m) { $('#aerr', b).textContent = 'Pilih nama dari daftar personel yang sudah disetujui.'; return; } if (!fd.get('positionId')) { $('#aerr', b).textContent = 'Pilih jabatan terlebih dahulu.'; return; }
      const sk = await uploadFile(fd.get('sk')); const id = a.id || uid();
      St.set('appointments', id, { ...a, id, memberId: m.id, positionId: fd.get('positionId'), periodId: a.periodId || pid, regionId: fd.get('regionId'), start: fd.get('start'), end: fd.get('end'), sk: sk || a.sk || null });
      audit(a.id ? 'update' : 'create', 'appointments', m.id, `${get('positions', fd.get('positionId'))?.name} — ${m.name}`); close(); };
    $('#adel', b) && ($('#adel', b).onclick = () => { St.del('appointments', a.id); audit('delete', 'appointments', a.memberId); close(); });
  });
  $('#na') && ($('#na').onclick = () => apptForm());
  $$('[data-ea]', el).forEach(x => x.onclick = () => apptForm(get('appointments', x.dataset.ea)));
  const posForm = (p = {}) => modal(p.id ? 'Ubah jabatan' : 'Tambah jabatan', `<form class="grid"><div class="fg"><label class="f">Nama jabatan<input type="text" name="name" value="${esc(p.name || '')}" required></label><label class="f">Bidang<input type="text" name="field" value="${esc(p.field || '')}" required list="bdl"><datalist id="bdl">${bidang.map(x => `<option value="${esc(x)}">`).join('')}</datalist></label><label class="f">Urutan tampil<input type="number" name="order" value="${esc(p.order || 10)}"></label><label class="f">Tingkat<select name="level"><option value="kab">Kabupaten</option><option value="kec" ${p.level === 'kec' ? 'selected' : ''}>Kecamatan</option></select></label></div><button class="btn">Simpan</button></form>`, (b, close) => { $('form', b).onsubmit = e => { e.preventDefault(); const fd = new FormData(e.target); const id = p.id || uid(); St.set('positions', id, { name: fd.get('name'), field: fd.get('field'), order: +fd.get('order'), level: fd.get('level') }); audit(p.id ? 'update' : 'create', 'positions', id, fd.get('name')); close(); }; });
  $('#npos') && ($('#npos').onclick = () => posForm());
  $$('[data-ep]', el).forEach(x => x.onclick = () => posForm(get('positions', x.dataset.ep)));
};

/* ----- Kartu digital ----- */
function cardHtml(m) {
  if (!m.card || m.card.status !== 'aktif') return `<div class="empty">${m.card?.status === 'dicabut' ? 'Kartu telah dicabut.' : 'Kartu belum diterbitkan.'}</div>`;
  return `<div style="display:flex;flex-direction:column;gap:10px;align-items:flex-start"><div class="idcard"><canvas data-card="${esc(m.id)}" width="1012" height="638" aria-label="Kartu anggota ${esc(m.name)}"></canvas></div>
  <div class="row"><button class="btn sm" data-png="${esc(m.id)}">${ic('down')} Gambar (PNG)</button><button class="btn sm ghost" data-pdf="${esc(m.id)}">${ic('down')} PDF</button><button class="btn sm ghost" data-ver="${esc(m.id)}">${ic('qr')} Halaman verifikasi</button></div></div>`;
}
const imgCache = {};
const loadImg = src => imgCache[src] || (imgCache[src] = new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }));
// Motif sayap garuda (siluet dekoratif, bukan Lambang Negara Garuda Pancasila)
function drawWings(x, cx, cy, s, fill, alpha = 1) {
  if (alpha < 1) { const o = document.createElement('canvas'); o.width = x.canvas.width; o.height = x.canvas.height; drawWings(o.getContext('2d'), cx, cy, s, fill, 1); x.save(); x.globalAlpha = alpha; x.drawImage(o, 0, 0); x.restore(); return; }
  x.save(); x.fillStyle = fill; x.translate(cx, cy); x.scale(s, s);
  const feather = (px, py, ang, len, wid) => { x.save(); x.translate(px, py); x.rotate(ang); x.beginPath(); x.moveTo(-wid * .5, 0); x.quadraticCurveTo(-wid * .62, -len * .6, 0, -len); x.quadraticCurveTo(wid * .62, -len * .6, wid * .5, 0); x.closePath(); x.fill(); x.restore(); };
  for (const side of [-1, 1]) {
    x.save(); x.scale(side, 1);
    const N = 11;
    for (let i = 0; i < N; i++) { const t = i / (N - 1); const px = 16 + 118 * t, py = -4 - 44 * Math.pow(t, 1.3); feather(px, py, 0.1 + 0.95 * t, 58 + 44 * Math.sin(Math.PI * Math.min(1, t * 1.15)) - 18 * t, 15); }
    for (let i = 0; i < 8; i++) { const t = i / 7; const px = 14 + 92 * t, py = 6 - 30 * Math.pow(t, 1.3); feather(px, py, 0.35 + 0.9 * t, 30 + 10 * Math.sin(Math.PI * t), 13); }
    x.restore();
  }
  for (let i = -3; i <= 3; i++) feather(i * 5, 34, Math.PI + i * 0.22, 54 - Math.abs(i) * 5, 13);
  x.beginPath(); x.ellipse(0, 8, 17, 32, 0, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.ellipse(0, -26, 11, 13, 0, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.moveTo(6, -31); x.quadraticCurveTo(22, -29, 17, -19); x.lineTo(7, -21); x.fill();
  x.restore();
}
function roundRect(x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
async function drawCard(cv, m) {
  const x = cv.getContext('2d'), W = cv.width, H = cv.height;
  const RED = '#C8102E', DRED = '#8E0F22', GOLD = '#C7A34B', INK = '#1F2937';
  const F = (w, s) => `${w} ${s}px "Plus Jakarta Sans",sans-serif`;
  // Latar putih + motif garis halus
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H);
  x.save(); x.strokeStyle = 'rgba(200,16,46,.05)'; x.lineWidth = 2; for (let i = -H; i < W; i += 26) { x.beginPath(); x.moveTo(i, H); x.lineTo(i + H, 0); x.stroke(); } x.restore();
  // Watermark sayap garuda di tengah bawah
  const garuda = await loadImg('garuda.png'), kng = await loadImg('kuningan.png');
  if (garuda) { const gh = 380, gw = gh * garuda.width / garuda.height; x.save(); x.globalAlpha = .07; x.drawImage(garuda, W * .6 - gw / 2, H * .62 - gh / 2, gw, gh); x.restore(); }
  else drawWings(x, W * .6, H * .62, 2.2, RED, .07);
  // Kepala kartu merah dengan tepi gelombang
  const hb = 178;
  const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, DRED); g.addColorStop(.55, RED); g.addColorStop(1, '#E0263F');
  x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); x.lineTo(W, hb - 34); x.bezierCurveTo(W * .72, hb + 30, W * .38, hb - 46, 0, hb + 4); x.closePath(); x.fill();
  // garis emas mengikuti gelombang
  x.strokeStyle = GOLD; x.lineWidth = 5; x.beginPath(); x.moveTo(W, hb - 22); x.bezierCurveTo(W * .72, hb + 42, W * .38, hb - 34, 0, hb + 16); x.stroke();
  // Sayap garuda emas di kanan atas
  if (garuda) { const gh = 150, gw = gh * garuda.width / garuda.height; x.save(); x.shadowColor = 'rgba(0,0,0,.25)'; x.shadowBlur = 8; x.drawImage(garuda, W - gw - 40, 14, gw, gh); x.restore(); }
  else drawWings(x, W - 150, 92, .72, GOLD);
  // Logo
  const logo = await loadImg(LOGO);
  const badge = (cx, img, pad = 0) => { x.save(); x.shadowColor = 'rgba(0,0,0,.25)'; x.shadowBlur = 10; x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, 90, 56, 0, 7); x.fill(); x.restore(); x.strokeStyle = GOLD; x.lineWidth = 4; x.beginPath(); x.arc(cx, 90, 56, 0, 7); x.stroke();
    if (img) { x.save(); x.beginPath(); x.arc(cx, 90, 52, 0, 7); x.clip(); const sz = 96 - pad * 2, r = img.width / img.height, w = r >= 1 ? sz : sz * r, h = r >= 1 ? sz / r : sz; x.drawImage(img, cx - w / 2, 90 - h / 2, w, h); x.restore(); } };
  badge(76, kng, 6); badge(194, logo);
  // Judul
  x.fillStyle = '#fff'; x.font = F(800, 38); x.fillText('KARTU TANDA ANGGOTA', 268, 82);
  x.fillStyle = '#FFE7A3'; x.font = F(700, 23); x.fillText('PASKIBRA KABUPATEN KUNINGAN', 270, 118);
  x.fillStyle = 'rgba(255,255,255,.8)'; x.font = F(500, 16); x.fillText('Satu Data · Satu Organisasi · Satu Sistem', 270, 146);
  // Foto
  const px = 54, py = 222, pw = 226, ph = 282;
  x.save(); x.shadowColor = 'rgba(0,0,0,.18)'; x.shadowBlur = 14; x.fillStyle = RED; roundRect(x, px - 9, py - 9, pw + 18, ph + 18, 14); x.fill(); x.restore();
  x.fillStyle = '#fff'; roundRect(x, px - 3, py - 3, pw + 6, ph + 6, 9); x.fill();
  x.save(); roundRect(x, px, py, pw, ph, 7); x.clip();
  const ph0 = m.photo && /^data:image\//.test(m.photo) ? await loadImg(m.photo) : null;
  if (ph0) { const s = Math.max(pw / ph0.width, ph / ph0.height); const sw = pw / s, sh = ph / s; x.drawImage(ph0, (ph0.width - sw) / 2, (ph0.height - sh) / 2, sw, sh, px, py, pw, ph); }
  else { const gg = x.createLinearGradient(0, py, 0, py + ph); gg.addColorStop(0, '#fde8eb'); gg.addColorStop(1, '#f6f7f9'); x.fillStyle = gg; x.fillRect(px, py, pw, ph); x.fillStyle = RED; x.font = '800 92px sans-serif'; x.textAlign = 'center'; x.fillText(initials(m.name), px + pw / 2, py + ph / 2 + 32); x.textAlign = 'left'; }
  x.restore();
  // Nama & NRA
  const tx = 320; let ty = 252;
  x.fillStyle = DRED; x.font = F(800, 38);
  let nm = m.name.toUpperCase(); while (x.measureText(nm).width > 410 && nm.length > 4) nm = nm.slice(0, -2) + '…'; x.fillText(nm, tx, ty);
  ty += 16; const nia = m.nia || '-'; x.font = F(700, 24); const nw = x.measureText(nia).width + 34;
  x.fillStyle = RED; roundRect(x, tx, ty, nw, 40, 20); x.fill(); x.fillStyle = '#fff'; x.fillText(nia, tx + 17, ty + 28);
  // Rincian
  const rows = [['Kategori', KAT[m.category]], ['Sekolah/Unit', schName(m.schoolId)], ['Angkatan', String(m.gen || '-')], ['Berlaku s.d.', m.card.expires ? fdate(m.card.expires) : 'Selama aktif']];
  ty += 76; rows.forEach(([k, v]) => { x.fillStyle = '#7b8494'; x.font = F(600, 18); x.fillText(k.toUpperCase(), tx, ty); x.fillStyle = INK; x.font = F(700, 25); let s = v || '-'; while (x.measureText(s).width > 380 && s.length > 4) s = s.slice(0, -2) + '…'; x.fillText(s, tx, ty + 28); ty += 58; });
  // QR
  const qs = 186, qx = W - qs - 58, qy = H - qs - 92;
  x.save(); x.shadowColor = 'rgba(0,0,0,.15)'; x.shadowBlur = 12; x.fillStyle = '#fff'; roundRect(x, qx - 14, qy - 14, qs + 28, qs + 28, 14); x.fill(); x.restore();
  x.strokeStyle = RED; x.lineWidth = 4; roundRect(x, qx - 14, qy - 14, qs + 28, qs + 28, 14); x.stroke();
  qrCanvasDraw(x, verifyUrl(m.card.token), qx, qy, qs);
  x.fillStyle = '#6b7280'; x.font = F(600, 16); x.textAlign = 'center'; x.fillText('Pindai untuk verifikasi', qx + qs / 2, qy + qs + 40); x.textAlign = 'left';
  // Pita bendera merah-putih + emas di bawah
  x.fillStyle = RED; x.fillRect(0, H - 30, W, 15); x.fillStyle = '#fff'; x.fillRect(0, H - 15, W, 15);
  x.fillStyle = GOLD; x.fillRect(0, H - 33, W, 3);
  x.strokeStyle = '#e5e7eb'; x.lineWidth = 2; x.strokeRect(1, H - 15, W - 2, 14);
}
function mountCards(el) {
  $$('canvas[data-card]', el).forEach(cv => drawCard(cv, get('members', cv.dataset.card)));
  $$('[data-png]', el).forEach(b => b.onclick = async () => { const m = get('members', b.dataset.png); const cv = document.createElement('canvas'); cv.width = 1012; cv.height = 638; await drawCard(cv, m); cv.toBlob(bl => save(`kartu_${(m.nia || m.name).replace(/\W+/g, '_')}.png`, bl), 'image/png'); });
  $$('[data-pdf]', el).forEach(b => b.onclick = async () => { const m = get('members', b.dataset.pdf); if (!window.jspdf) return toast('Pustaka PDF belum termuat', 1); const cv = document.createElement('canvas'); cv.width = 1012; cv.height = 638; await drawCard(cv, m); const pdf = new jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: [85.6, 53.98] }); pdf.addImage(cv.toDataURL('image/png'), 'PNG', 0, 0, 85.6, 53.98); save(`kartu_${(m.nia || m.name).replace(/\W+/g, '_')}.pdf`, pdf.output('blob')); });
  $$('[data-ver]', el).forEach(b => b.onclick = () => { const m = get('members', b.dataset.ver); location.hash = 'v-' + m.card.token; });
}
VIEWS.kartu = el => {
  if (U.role === 'personel') { const m = get('members', U.memberId); el.innerHTML = `<div class="ph"><h1>Kartu Anggota Digital</h1></div><div class="card">${m ? cardHtml(m) : '<div class="empty">Akun belum terhubung ke data personel</div>'}</div>`; mountCards(el); return; }
  const ms = scopeMembers().filter(official);
  const q = norm(tab.kq || ''); const sel = tab.kid && get('members', tab.kid);
  const list = ms.filter(m => !q || norm(m.name).includes(q) || norm(m.nia).includes(q)).sort(sortName);
  const issued = ms.filter(m => m.card?.status === 'aktif').length;
  const isAdmin = can.addMember();
  el.innerHTML = `<div class="ph"><div><h1>Kartu Anggota Digital</h1><p class="mute">${issued} dari ${ms.length} personel disetujui memiliki kartu aktif</p></div>
  <div class="row">${isAdmin ? `<button class="btn ghost" id="bulk">Terbitkan semua yang belum</button>` : ''}<button class="btn" id="scan">${ic('qr')} Verifikasi kartu</button></div></div>
  <div class="grid g2"><div class="card"><input type="search" id="kq" placeholder="Cari nama atau NRA" value="${esc(tab.kq || '')}" aria-label="Cari"><div class="list" style="max-height:520px;overflow:auto;margin-top:8px">${list.slice(0, 200).map(m => `<div class="li" role="button" tabindex="0" data-k="${esc(m.id)}" style="cursor:pointer;align-items:center;${sel?.id === m.id ? 'background:var(--soft);border-radius:8px' : ''}">${ava(m)}<div style="flex:1"><b>${esc(m.name)}</b><br><span class="small mute">${esc(m.nia || '-')}</span></div>${m.card?.status === 'aktif' ? pill('Aktif', 'p-ok') : m.card?.status === 'dicabut' ? pill('Dicabut', 'p-bad') : pill('Belum', '')}</div>`).join('') || '<div class="empty">Tidak ada personel yang disetujui</div>'}</div></div>
  <div class="card">${sel ? `<div class="row" style="justify-content:space-between;margin-bottom:12px"><h2>${esc(sel.name)}</h2><span class="row">${isAdmin && can.editMember(sel) ? (sel.card?.status === 'aktif' ? `<button class="btn ghost sm" id="re">Terbitkan ulang</button><button class="btn red sm" id="rv">Cabut</button>` : `<button class="btn gold sm" id="is">Terbitkan kartu</button>`) : ''}</span></div>${cardHtml(sel)}${sel.card?.issued ? `<p class="small mute">Diterbitkan ${fdate(sel.card.issued)}. QR berisi token acak, bukan data pribadi.</p>` : ''}` : '<div class="empty">Pilih personel untuk melihat atau menerbitkan kartu</div>'}</div></div>`;
  let tmr; $('#kq').oninput = e => { clearTimeout(tmr); tmr = setTimeout(() => { tab.kq = e.target.value; render(); const f = $('#kq'); f.focus(); f.setSelectionRange(f.value.length, f.value.length); }, 250); };
  $$('[data-k]', el).forEach(x => x.onclick = () => { tab.kid = x.dataset.k; render(); });
  const issue = m => { const y = cfg().cardYears; const ex = y ? `${new Date().getFullYear() + +y}-${today().slice(5)}` : ''; St.upd('members', m.id, { card: { token: uid(16), issued: today(), expires: ex, status: 'aktif' } }); audit('issue', 'members', m.id, m.name); };
  $('#is') && ($('#is').onclick = () => issue(sel));
  $('#re') && ($('#re').onclick = async () => { if (await confirmBox('Terbitkan ulang kartu? QR lama tidak berlaku lagi.')) issue(sel); });
  $('#rv') && ($('#rv').onclick = async () => { if (await confirmBox('Cabut kartu ' + sel.name + '?', 'Cabut')) { St.upd('members', sel.id, { card: { status: 'dicabut' } }); audit('revoke', 'members', sel.id, sel.name); } });
  $('#bulk') && ($('#bulk').onclick = async () => { const todo = ms.filter(m => !m.card && can.editMember(m)); if (!todo.length) return toast('Semua personel sudah memiliki kartu'); if (await confirmBox(`Terbitkan kartu untuk ${todo.length} personel?`)) { todo.forEach(issue); toast(todo.length + ' kartu diterbitkan'); } });
  $('#scan').onclick = () => scanDialog('Verifikasi kartu anggota', tok => { location.hash = 'v-' + tokenFrom(tok, 'v'); });
  mountCards(el);
};
function scanDialog(title, onToken, extra = '') {
  modal(title, `<p class="small mute">Ambil foto kode QR dengan kamera HP atau pilih gambar, atau ketik token/NRA secara manual.</p>
  <div class="grid"><label class="btn">${ic('qr')} Foto / pilih gambar QR<input type="file" accept="image/*" capture="environment" hidden id="qf"></label>
  <form id="mf2" class="row" style="flex-wrap:nowrap"><input type="text" name="t" placeholder="Token, tautan, atau NRA" aria-label="Token"><button class="btn ghost">Periksa</button></form>${extra}<p id="qmsg" class="small"></p></div>`, (b, close) => {
    $('#qf', b).onchange = async e => { const f = e.target.files[0]; if (!f) return; $('#qmsg', b).textContent = 'Membaca QR…'; const t = await decodeQrFile(f); if (!t) { $('#qmsg', b).textContent = 'QR tidak terbaca. Coba foto lebih dekat dan terang.'; return; } const r = onToken(t, b); if (r !== false) close(); };
    $('#mf2', b).onsubmit = e => { e.preventDefault(); const t = new FormData(e.target).get('t').trim(); if (!t) return; const r = onToken(t, b); if (r !== false) close(); else e.target.reset(); };
  });
}

/* ----- Iuran ----- */
function duesFor(m) { return all('dues').filter(d => d.active !== false && matchTarget(m, d.target) && official(m) && m.status !== 'nonaktif'); }
// Ringkasan iuran satu anggota
function memberDues(m) {
  const ds = duesFor(m), ps = all('payments').filter(p => p.memberId === m.id);
  const ok = ps.filter(p => p.status === 'diterima');
  const per = ds.map(d => { const s = payStatus(d, m); return { d, paid: s.paid, sisa: Math.max(0, +d.amount - s.paid), pending: s.pending }; });
  return { ds, ps, per, bill: ds.reduce((a, d) => a + +d.amount, 0), paid: ok.reduce((a, p) => a + +p.amount, 0), n: ok.length, wait: ps.filter(p => p.status === 'menunggu').reduce((a, p) => a + +p.amount, 0), sisa: per.reduce((a, x) => a + x.sisa, 0) };
}
function memberDuesDialog(m) {
  if (!m) return; const x = memberDues(m);
  const pays = [...x.ps].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const stTxt = p => p.status === 'diterima' ? 'Diterima' : p.status === 'ditolak' ? 'Ditolak' : 'Menunggu';
  modal('Iuran: ' + m.name, `<p class="mute" style="margin-top:0">${esc(m.nia || '-')} · ${esc(schName(m.schoolId))} · Kec. ${esc(regName(m.regionId))}</p>
   <div class="stats"><div class="stat hl"><span>Sudah dibayar</span><b>${rp(x.paid)}</b><span>${x.n} transaksi diterima</span></div><div class="stat"><span>Total tagihan</span><b>${rp(x.bill)}</b></div><div class="stat"><span>Sisa</span><b style="${x.sisa ? 'color:var(--red)' : ''}">${rp(x.sisa)}</b></div>${x.wait ? `<div class="stat"><span>Menunggu verifikasi</span><b>${rp(x.wait)}</b></div>` : ''}</div>
   <h3 style="margin:18px 0 6px">Per jenis iuran</h3><div class="scroll"><table><thead><tr><th>Iuran</th><th class="num">Nominal</th><th class="num">Dibayar</th><th class="num">Sisa</th><th>Status</th></tr></thead><tbody>${x.per.map(r => `<tr><td>${esc(r.d.name)}<br><span class="small mute">${esc(r.d.period || '')}</span></td><td class="num">${rp(r.d.amount)}</td><td class="num">${rp(r.paid)}</td><td class="num">${r.sisa ? rp(r.sisa) : '-'}</td><td>${!r.sisa ? pill('Lunas', 'p-ok') : r.pending ? pill('Menunggu', 'p-warn') : pill(r.d.dueDate < today() ? 'Menunggak' : 'Belum bayar', 'p-bad')}</td></tr>`).join('') || '<tr><td colspan="5"><div class="empty">Tidak ada tagihan</div></td></tr>'}</tbody></table></div>
   <h3 style="margin:18px 0 6px">Riwayat pembayaran</h3><div class="scroll"><table><thead><tr><th>Tanggal</th><th>Iuran</th><th class="num">Jumlah</th><th>Status</th><th>Kuitansi</th></tr></thead><tbody>${pays.map(p => `<tr><td>${fdate(p.date)}</td><td>${esc(get('dues', p.dueId)?.name || '-')}<br><span class="small mute">${esc(get('dues', p.dueId)?.period || '')} · ${esc(p.method || '')}</span></td><td class="num">${rp(p.amount)}</td><td>${pill(stTxt(p), p.status === 'diterima' ? 'p-ok' : p.status === 'ditolak' ? 'p-bad' : 'p-warn')}</td><td>${p.status === 'diterima' ? `<button class="btn ghost sm" data-kw2="${esc(p.id)}">${esc(p.receiptNo || 'Kuitansi')}</button>` : '-'}</td></tr>`).join('') || '<tr><td colspan="5"><div class="empty">Belum ada pembayaran</div></td></tr>'}</tbody></table></div>
   <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" id="mdpdf">${ic('down')} Unduh PDF</button></div>`, b => {
    $$('[data-kw2]', b).forEach(k => k.onclick = () => receipt(get('payments', k.dataset.kw2)));
    $('#mdpdf', b).onclick = () => pdfReport({ title: 'Rekap Iuran Anggota', subtitle: m.name, file: 'iuran_' + norm(m.name).slice(0, 30),
      info: [['Nama', m.name], ['NRA', m.nia || '-'], ['Sekolah/unit', schName(m.schoolId)], ['Kecamatan', regName(m.regionId)], ['Kategori', KAT[m.category] || '-']],
      summary: [['Total tagihan', rp(x.bill)], ['Sudah dibayar', rp(x.paid)], ['Transaksi diterima', x.n], ['Menunggu verifikasi', rp(x.wait)], ['Sisa', rp(x.sisa)]],
      sections: [
        { heading: 'Per jenis iuran', head: ['No', 'Iuran', 'Periode', 'Jatuh tempo', 'Nominal', 'Dibayar', 'Sisa', 'Status'], body: x.per.map((r, i) => [i + 1, r.d.name, r.d.period || '-', fdate(r.d.dueDate), rp(r.d.amount), rp(r.paid), rp(r.sisa), !r.sisa ? 'Lunas' : r.pending ? 'Menunggu' : 'Belum lunas']), foot: ['', 'Jumlah', '', '', rp(x.bill), rp(x.per.reduce((a, r) => a + r.paid, 0)), rp(x.sisa), ''], cols: { 0: { halign: 'center', cellWidth: 9 }, 4: { halign: 'right' }, 5: { halign: 'right' }, 6: { halign: 'right' } }, color: (i, v) => i === 7 ? (v === 'Lunas' ? PDF_OK : v === 'Menunggu' ? PDF_WARN : PDF_RED) : null },
        { heading: 'Riwayat pembayaran', head: ['No', 'Tanggal', 'No. kuitansi', 'Iuran', 'Metode', 'Status', 'Jumlah'], body: [...pays].reverse().map((p, i) => [i + 1, fdate(p.date), p.receiptNo || '-', [get('dues', p.dueId)?.name, get('dues', p.dueId)?.period].filter(Boolean).join(' ') || '-', p.method === 'transfer' ? 'Transfer' : 'Tunai', stTxt(p), rp(p.amount)]), foot: ['', '', '', 'Total diterima', '', '', rp(x.paid)], cols: { 0: { halign: 'center', cellWidth: 9 }, 6: { halign: 'right' } }, color: (i, v) => i === 5 ? (v === 'Diterima' ? PDF_OK : v === 'Menunggu' ? PDF_WARN : PDF_RED) : null }
      ],
      signers: [['Mengetahui,', 'Koordinator Umum PASKIBRA Kab. Kuningan', ''], ['Kuningan, ' + fdate(today()), 'Bendahara', U?.role === 'bendahara' ? U.name : '']] });
  });
}
function payStatus(d, m) { const ps = all('payments').filter(p => p.dueId === d.id && p.memberId === m.id); const paid = ps.filter(p => p.status === 'diterima').reduce((s, p) => s + +p.amount, 0); return { ps, paid, lunas: paid >= +d.amount, pending: ps.some(p => p.status === 'menunggu') }; }
function myDues(m, pays) {
  if (!cfg().duesEnabled) return '<div class="empty">Modul iuran tidak digunakan</div>';
  const ds = duesFor(m);
  return ds.length ? `<table class="stack"><thead><tr><th>Iuran</th><th>Periode</th><th class="num">Nominal</th><th>Status</th></tr></thead><tbody>${ds.map(d => { const s = payStatus(d, m); return `<tr><td>${esc(d.name)}</td><td>${esc(d.period)}</td><td class="num">${rp(d.amount)}</td><td>${s.lunas ? pill('Lunas', 'p-ok') : s.pending ? pill('Menunggu verifikasi', 'p-warn') : pill(d.dueDate < today() ? 'Menunggak' : 'Belum bayar', 'p-bad')}</td></tr>`; }).join('')}</tbody></table>` : '<div class="empty">Tidak ada tagihan</div>';
}
VIEWS.iuran = el => {
  if (!cfg().duesEnabled) { el.innerHTML = `<div class="ph"><h1>Iuran & Pembayaran</h1></div><div class="card empty">Modul iuran dinonaktifkan. Super Admin dapat mengaktifkannya di Pengaturan.</div>`; return; }
  if (U.role === 'personel') { const m = get('members', U.memberId); el.innerHTML = `<div class="ph"><h1>Iuran saya</h1></div><div class="card">${m ? myDues(m) : '<div class="empty">-</div>'}</div>`; return; }
  const ms = scopeMembers().filter(official);
  const dues = all('dues').sort((a, b) => String(b.dueDate).localeCompare(String(a.dueDate)));
  const pays = all('payments').filter(p => ms.some(m => m.id === p.memberId)).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const t = tab.iuran || 'tagihan';
  const tot = pays.filter(p => p.status === 'diterima').reduce((s, p) => s + +p.amount, 0);
  const pend = pays.filter(p => p.status === 'menunggu');
  let arrears = 0, arrN = 0; dues.forEach(d => ms.filter(m => matchTarget(m, d.target) && m.status !== 'nonaktif').forEach(m => { const s = payStatus(d, m); if (!s.lunas && d.dueDate < today()) { arrears += +d.amount - s.paid; arrN++; } }));
  el.innerHTML = `<div class="ph"><div><h1>Iuran & Pembayaran</h1><p class="mute">${esc(scopeLabel())}</p></div><div class="row"><button class="btn ghost" id="ipdf">${ic('down')} Laporan PDF</button>${can.payRecord() ? `<button class="btn ghost" id="pay">${ic('plus')} Catat pembayaran</button>` : ''}${can.dues() ? `<button class="btn gold" id="nd">${ic('plus')} Jenis/periode iuran</button>` : ''}</div></div>
  <div class="stats"><div class="stat hl"><span>Pemasukan terverifikasi</span><b>${rp(tot)}</b></div><div class="stat warn"><span>Menunggu verifikasi</span><b>${pend.length}</b></div><div class="stat"><span>Tunggakan</span><b>${rp(arrears)}</b><span>${arrN} tagihan lewat jatuh tempo</span></div></div>
  <div class="tabs">${[['tagihan', 'Tagihan'], ['anggota', 'Per anggota'], ['bayar', 'Riwayat pembayaran'], ['tunggak', 'Tunggakan']].map(([k, l]) => `<button data-t="${k}" class="${t === k ? 'on' : ''}">${l}</button>`).join('')}</div>
  <div class="card" style="padding:6px 8px"><div class="scroll">${t === 'tagihan' ? `<table class="stack"><thead><tr><th>Iuran</th><th>Periode</th><th>Sasaran</th><th class="num">Nominal</th><th>Jatuh tempo</th><th class="num">Lunas</th><th></th></tr></thead><tbody>${dues.map(d => { const tg = ms.filter(m => matchTarget(m, d.target) && m.status !== 'nonaktif'); const l = tg.filter(m => payStatus(d, m).lunas).length; return `<tr><td><b>${esc(d.name)}</b> ${d.active === false ? pill('Nonaktif') : ''}</td><td>${esc(d.period)}</td><td>${esc(targetLabel(d.target))}</td><td class="num">${rp(d.amount)}</td><td>${fdate(d.dueDate)}</td><td class="num">${l}/${tg.length}</td><td>${can.dues() ? `<button class="btn ghost sm" data-ed="${esc(d.id)}">Ubah</button>` : ''}</td></tr>`; }).join('') || '<tr><td colspan="7"><div class="empty">Belum ada jenis iuran</div></td></tr>'}</tbody></table>`
      : t === 'anggota' ? (() => {
        const q = norm(tab.iq || ''); const rows = ms.filter(m => !q || norm(m.name).includes(q) || norm(m.nia).includes(q) || norm(schName(m.schoolId)).includes(q)).sort(sortName).map(m => [m, memberDues(m)]);
        const sum = k => rows.reduce((a, [, x]) => a + x[k], 0);
        return `<div class="row" style="padding:10px;justify-content:space-between"><input type="search" id="iq" placeholder="Cari nama, NRA, atau sekolah" value="${esc(tab.iq || '')}" style="max-width:340px" aria-label="Cari anggota"><span class="small mute">${rows.length} anggota · dibayar ${rp(sum('paid'))} · sisa ${rp(sum('sisa'))}</span></div>
        <table class="stack"><thead><tr><th>Nama</th><th>Sekolah/unit</th><th class="num">Total tagihan</th><th class="num">Sudah dibayar</th><th class="num">Menunggu verifikasi</th><th class="num">Sisa</th><th>Status</th><th></th></tr></thead><tbody>${rows.slice(0, 300).map(([m, x]) => `<tr class="click" data-md="${esc(m.id)}"><td><b>${esc(m.name)}</b><br><span class="small mute">${esc(m.nia || '-')}</span></td><td>${esc(schName(m.schoolId))}</td><td class="num">${rp(x.bill)}</td><td class="num"><b>${rp(x.paid)}</b><br><span class="small mute">${x.n} transaksi</span></td><td class="num">${x.wait ? rp(x.wait) : '-'}</td><td class="num">${x.sisa ? rp(x.sisa) : '-'}</td><td>${!x.bill ? pill('Tidak ada tagihan') : x.sisa ? pill('Belum lunas', 'p-bad') : pill('Lunas', 'p-ok')}</td><td><button class="btn ghost sm" data-md="${esc(m.id)}">Rincian</button></td></tr>`).join('') || '<tr><td colspan="8"><div class="empty">Nama tidak ditemukan</div></td></tr>'}</tbody></table>${rows.length > 300 ? '<p class="small mute" style="padding:10px">Menampilkan 300 pertama. Ketik nama untuk mempersempit.</p>' : ''}`;
      })()
      : t === 'bayar' ? `<table class="stack"><thead><tr><th>Tanggal</th><th>Personel</th><th>Iuran</th><th class="num">Jumlah</th><th>Metode</th><th>Bukti</th><th>Status</th><th></th></tr></thead><tbody>${pays.slice(0, 300).map(p => `<tr><td>${fdate(p.date)}</td><td>${esc(get('members', p.memberId)?.name || '-')}</td><td>${esc(get('dues', p.dueId)?.name || '-')}</td><td class="num">${rp(p.amount)}</td><td>${esc(p.method)}</td><td>${fileLink(p.proof)}</td><td>${pill(p.status === 'diterima' ? 'Diterima' : p.status === 'ditolak' ? 'Ditolak' : 'Menunggu', p.status === 'diterima' ? 'p-ok' : p.status === 'ditolak' ? 'p-bad' : 'p-warn')}</td><td class="row" style="flex-wrap:nowrap">${can.dues() && p.status === 'menunggu' ? `<button class="btn sm" data-ok="${esc(p.id)}">Terima</button><button class="btn ghost sm" data-no="${esc(p.id)}">Tolak</button>` : ''}${p.status === 'diterima' ? `<button class="btn ghost sm" data-kw="${esc(p.id)}">Kuitansi</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="8"><div class="empty">Belum ada pembayaran</div></td></tr>'}</tbody></table>`
      : `<table class="stack"><thead><tr><th>Personel</th><th>Sekolah/unit</th><th>Iuran</th><th class="num">Kurang</th><th>Jatuh tempo</th></tr></thead><tbody>${dues.flatMap(d => ms.filter(m => matchTarget(m, d.target) && m.status !== 'nonaktif').map(m => [d, m, payStatus(d, m)]).filter(([d0, , s]) => !s.lunas && d0.dueDate < today())).slice(0, 400).map(([d, m, s]) => `<tr><td>${esc(m.name)}</td><td>${esc(schName(m.schoolId))}</td><td>${esc(d.name)}</td><td class="num">${rp(+d.amount - s.paid)}</td><td>${fdate(d.dueDate)}</td></tr>`).join('') || '<tr><td colspan="5"><div class="empty">Tidak ada tunggakan</div></td></tr>'}</tbody></table>`}</div>
  <div class="row" style="padding:10px"><button class="btn ghost sm" id="xp">${ic('down')} Export laporan pemasukan</button></div></div>`;
  $$('[data-t]', el).forEach(b => b.onclick = () => { tab.iuran = b.dataset.t; render(); });
  let itm; $('#iq') && ($('#iq').oninput = e => { clearTimeout(itm); itm = setTimeout(() => { tab.iq = e.target.value; render(); const f = $('#iq'); f.focus(); f.setSelectionRange(f.value.length, f.value.length); }, 250); });
  $$('[data-md]', el).forEach(x => x.onclick = ev => { ev.stopPropagation(); memberDuesDialog(get('members', x.dataset.md)); });
  const dueForm = (d = { target: { type: 'all' } }) => modal(d.id ? 'Ubah iuran' : 'Jenis & periode iuran', `<form class="grid"><div class="fg"><label class="f">Nama iuran<input type="text" name="name" value="${esc(d.name || '')}" required placeholder="mis. Iuran Anggota"></label><label class="f">Periode<input type="text" name="period" value="${esc(d.period || '')}" required placeholder="mis. Semester 1 2027"></label><label class="f">Nominal (Rp)<input type="number" name="amount" min="0" step="500" value="${esc(d.amount || '')}" required></label><label class="f">Jatuh tempo<input type="date" name="dueDate" value="${esc(d.dueDate || '')}" required></label></div>${targetFields(d.target)}<label class="chk"><input type="checkbox" name="active" ${d.active !== false ? 'checked' : ''}> Aktif (ditagihkan)</label><button class="btn">Simpan</button></form>`, (b, close) => { bindTarget(b); $('form', b).onsubmit = e => { e.preventDefault(); const fd = new FormData(e.target); const id = d.id || uid(); St.set('dues', id, { name: fd.get('name'), period: fd.get('period'), amount: +fd.get('amount'), dueDate: fd.get('dueDate'), target: readTarget(fd), active: !!fd.get('active'), createdBy: d.createdBy || U.id }); audit(d.id ? 'update' : 'create', 'dues', id, fd.get('name') + ' ' + fd.get('period')); close(); }; });
  $('#nd') && ($('#nd').onclick = () => dueForm());
  $$('[data-ed]', el).forEach(x => x.onclick = () => dueForm(get('dues', x.dataset.ed)));
  $('#pay') && ($('#pay').onclick = () => modal('Catat pembayaran', `<form class="grid"><label class="f">Personel<input type="text" name="m" list="pml" required placeholder="Ketik nama…"><datalist id="pml">${ms.sort(sortName).map(m => `<option value="${esc(m.name)}">${esc([m.nia, schName(m.schoolId) !== '-' ? schName(m.schoolId) : ''].filter(Boolean).join(' · '))}</option>`).join('')}</datalist></label>
   <div class="fg"><label class="f">Iuran<select name="d">${dues.filter(d => d.active !== false).map(d => `<option value="${esc(d.id)}">${esc(d.name)} — ${esc(d.period)} (${rp(d.amount)})</option>`).join('')}</select></label><label class="f">Jumlah (Rp)<input type="number" name="a" min="0" required></label><label class="f">Tanggal<input type="date" name="dt" value="${today()}" required></label><label class="f">Metode<select name="me"><option value="tunai">Tunai</option><option value="transfer">Transfer</option></select></label></div>
   <label class="f">Bukti pembayaran (foto/PDF)<input type="file" name="pr" accept="image/*,.pdf"></label><label class="f">Catatan<input type="text" name="n"></label><p id="perr" class="small" style="color:var(--red)"></p><button class="btn">Simpan</button></form>`, (b, close) => {
    const dsel = $('[name=d]', b), am = $('[name=a]', b); const fill = () => { am.value = get('dues', dsel.value)?.amount || ''; }; fill(); dsel.onchange = fill;
    $('form', b).onsubmit = async e => { e.preventDefault(); const fd = new FormData(e.target); const m = ms.find(x => x.name === fd.get('m')); if (!m) { $('#perr', b).textContent = 'Pilih nama dari daftar.'; return; } const pr = await uploadFile(fd.get('pr')); const id = uid(); const auto = can.dues(); St.set('payments', id, { dueId: fd.get('d'), memberId: m.id, amount: +fd.get('a'), date: fd.get('dt'), method: fd.get('me'), proof: pr, note: fd.get('n'), status: auto ? 'diterima' : 'menunggu', by: U.id, ...(auto ? { verBy: U.id, verAt: nowIso(), receiptNo: receiptNo() } : {}) }); audit('pay', 'payments', m.id, `${m.name} ${rp(fd.get('a'))}`); close(); toast(auto ? 'Pembayaran dicatat & diterima' : 'Pembayaran dicatat, menunggu verifikasi bendahara'); };
  }));
  $$('[data-ok]', el).forEach(x => x.onclick = () => { const p = get('payments', x.dataset.ok); St.upd('payments', p.id, { status: 'diterima', verBy: U.id, verAt: nowIso(), receiptNo: receiptNo() }); audit('verifypay', 'payments', p.memberId, 'diterima ' + rp(p.amount)); });
  $$('[data-no]', el).forEach(x => x.onclick = () => { const p = get('payments', x.dataset.no); St.upd('payments', p.id, { status: 'ditolak', verBy: U.id, verAt: nowIso() }); audit('verifypay', 'payments', p.memberId, 'ditolak ' + rp(p.amount)); });
  $$('[data-kw]', el).forEach(x => x.onclick = () => receipt(get('payments', x.dataset.kw)));
  $('#ipdf').onclick = () => pdfFinanceDialog(ms);
  $('#xp').onclick = () => exportX('pemasukan_iuran', pays.filter(p => p.status === 'diterima').map(p => ({ Tanggal: p.date, Kuitansi: p.receiptNo || '', Nama: get('members', p.memberId)?.name, NRA: get('members', p.memberId)?.nia, Iuran: get('dues', p.dueId)?.name, Periode: get('dues', p.dueId)?.period, Jumlah: +p.amount, Metode: p.method })));
};
function receiptNo() { const y = new Date().getFullYear(); const n = all('payments').filter(p => (p.receiptNo || '').endsWith('/' + y)).length + 1; return `KW-${pad(n, 4)}/${y}`; }
function receipt(p) {
  const m = get('members', p.memberId), d = get('dues', p.dueId);
  if (!window.jspdf) return toast('Pustaka PDF belum termuat', 1);
  const pdf = new jspdf.jsPDF({ unit: 'mm', format: 'a5', orientation: 'landscape' });
  pdf.setFillColor(20, 45, 78); pdf.rect(0, 0, 210, 22, 'F'); pdf.setFillColor(185, 35, 50); pdf.rect(0, 22, 210, 2, 'F');
  try { pdf.addImage(LOGO, 'PNG', 8, 3, 16, 16); } catch (e) { }
  pdf.setTextColor(255); pdf.setFontSize(14); pdf.text('KUITANSI PEMBAYARAN IURAN', 28, 11); pdf.setFontSize(9); pdf.text('PASKIBRA Kabupaten Kuningan', 28, 17);
  pdf.setTextColor(30); pdf.setFontSize(10);
  const rows = [['No. Kuitansi', p.receiptNo || '-'], ['Telah diterima dari', `${m?.name || '-'} (${m?.nia || '-'})`], ['Sekolah/Unit', schName(m?.schoolId)], ['Untuk pembayaran', `${d?.name || '-'} — ${d?.period || ''}`], ['Jumlah', rp(p.amount)], ['Metode', p.method], ['Tanggal bayar', fdate(p.date)], ['Diverifikasi', `${get('users', p.verBy)?.name || '-'}, ${fdt(p.verAt)}`]];
  rows.forEach(([k, v], i) => { pdf.text(k, 14, 38 + i * 9); pdf.text(': ' + v, 60, 38 + i * 9); });
  pdf.setFontSize(8); pdf.setTextColor(110); pdf.text('Kuitansi elektronik dibuat oleh SIM PASKIBRA Kuningan.', 14, 140);
  save(`kuitansi_${(p.receiptNo || p.id).replace(/\W+/g, '_')}.pdf`, pdf.output('blob'));
}

/* ----- Kegiatan & absensi ----- */
function scopeEvents() {
  const evs = all('events');
  if (isKab()) return evs;
  if (U.role === 'personel') { const me = get('members', U.memberId); return me ? evs.filter(e => matchTarget(me, e.target)) : []; }
  return evs.filter(e => e.by === U.id || (e.target?.type === 'all') || scopeMembers().some(m => matchTarget(m, e.target)));
}
function participants(e) { return all('members').filter(m => official(m) && m.status !== 'nonaktif' && matchTarget(m, e.target) && (!e.cats?.length || e.cats.includes(m.category))); }
function evState(e) { const n = new Date(); const s = new Date(e.date + 'T' + (e.start || '00:00')), en = new Date(e.date + 'T' + (e.end || '23:59')); return n < s ? 'akan' : n > en ? 'selesai' : 'berlangsung'; }
const EVS = { akan: ['Akan datang', 'p-nav'], berlangsung: ['Berlangsung', 'p-ok'], selesai: ['Selesai', ''] };
function mark(eid, mid, s, via) { const a = get('attendance', eid); const rec = { [mid]: { s, t: nowIso(), by: U.id, via } }; if (a) St.upd('attendance', eid, { recs: rec }); else St.set('attendance', eid, { recs: rec }); audit('attend', 'attendance', mid, `${get('events', eid)?.title}: ${ABS[s][0]}`); }
VIEWS.kegiatan = el => {
  const evs = scopeEvents().sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const up = evs.filter(e => evState(e) !== 'selesai').reverse(), past = evs.filter(e => evState(e) === 'selesai');
  const row = e => { const p = participants(e).filter(m => U.role === 'personel' ? m.id === U.memberId : scopeMembers().some(x => x.id === m.id)); const a = get('attendance', e.id)?.recs || {}; const h = p.filter(m => a[m.id]?.s === 'H').length; return `<tr class="click" data-ev="${esc(e.id)}" tabindex="0"><td><b>${esc(e.title)}</b><br><span class="small mute">${esc(e.location || '')}</span></td><td>${fdate(e.date)}<br><span class="small mute">${esc(e.start || '')}–${esc(e.end || '')}</span></td><td>${esc(targetLabel(e.target))}</td><td class="num">${h}/${p.length}</td><td>${pill(...EVS[evState(e)])}</td></tr>`; };
  const tbl = rows => `<div class="scroll"><table class="stack"><thead><tr><th>Kegiatan</th><th>Waktu</th><th>Peserta</th><th class="num">Hadir</th><th>Status</th></tr></thead><tbody>${rows.map(row).join('') || '<tr><td colspan="5"><div class="empty">Tidak ada kegiatan</div></td></tr>'}</tbody></table></div>`;
  el.innerHTML = `<div class="ph"><div><h1>Kegiatan & Absensi</h1><p class="mute">${evs.length} kegiatan</p></div>${can.events() ? `<button class="btn gold" id="ne">${ic('plus')} Buat kegiatan</button>` : ''}</div>
  <div class="card" style="padding:6px 8px"><h2 style="padding:10px">Akan datang & berlangsung</h2>${tbl(up)}</div>
  <div class="card" style="padding:6px 8px"><h2 style="padding:10px">Riwayat kegiatan</h2>${tbl(past.slice(0, 100))}</div>`;
  $$('[data-ev]', el).forEach(r => { r.onclick = () => go('event', r.dataset.ev); r.onkeydown = e => e.key === 'Enter' && go('event', r.dataset.ev); });
  $('#ne') && ($('#ne').onclick = () => eventForm());
};
function eventForm(e = { target: { type: U.role === 'admin_kec' ? 'region' : 'all', val: U.regionId || '' }, date: today(), start: '07:00', end: '12:00' }) {
  modal(e.id ? 'Ubah kegiatan' : 'Buat kegiatan', `<form class="grid"><label class="f">Nama kegiatan<input type="text" name="title" value="${esc(e.title || '')}" required></label>
  <div class="fg"><label class="f">Tanggal<input type="date" name="date" value="${esc(e.date)}" required></label><label class="f">Mulai<input type="time" name="start" value="${esc(e.start)}" required></label><label class="f">Selesai<input type="time" name="end" value="${esc(e.end)}" required></label><label class="f">Lokasi<input type="text" name="location" value="${esc(e.location || '')}"></label></div>
  ${targetFields(e.target)}
  <div class="f" style="font-size:13px;font-weight:600">Kategori peserta<div class="row">${Object.entries(KAT).map(([k, v]) => `<label class="chk" style="font-weight:400"><input type="checkbox" name="cats" value="${k}" ${!e.cats?.length || e.cats.includes(k) ? 'checked' : ''}>${v}</label>`).join('')}</div></div>
  <label class="f">Keterangan<textarea name="desc">${esc(e.desc || '')}</textarea></label>
  <div class="row" style="justify-content:space-between">${e.id ? '<button type="button" class="btn ghost" id="edel" style="color:var(--red)">Hapus</button>' : '<span></span>'}<button class="btn">Simpan</button></div></form>`, (b, close) => {
    bindTarget(b);
    $('form', b).onsubmit = ev => { ev.preventDefault(); const fd = new FormData(ev.target); const id = e.id || uid(); const cats = fd.getAll('cats'); St.set('events', id, { ...e, id, title: fd.get('title'), date: fd.get('date'), start: fd.get('start'), end: fd.get('end'), location: fd.get('location'), target: readTarget(fd), cats: cats.length === 4 ? [] : cats, desc: fd.get('desc'), by: e.by || U.id, createdAt: e.createdAt || nowIso() }); if (!e.id) St.set('attendance', id, { recs: {} }); audit(e.id ? 'update' : 'create', 'events', id, fd.get('title')); close(); go('event', id); };
    $('#edel', b) && ($('#edel', b).onclick = async () => { close(); if (await confirmBox('Hapus kegiatan beserta catatan absensinya?', 'Hapus')) { St.del('events', e.id); St.del('attendance', e.id); audit('delete', 'events', e.id, e.title); go('kegiatan'); } });
  });
}
/* ----- LPJ kegiatan: rundown, dokumentasi, hasil & evaluasi ----- */
/* Hemat kuota: tiap foto punya versi kecil (sp) untuk daftar; berkas asli hanya diunduh saat dibuka.
   Foto yang sudah diunduh disimpan di perangkat (Cache API) sampai pengguna keluar. */
const FOTO_CACHE = 'sim-foto', FOTO_MAX = 400, fotoMem = new Map();
const fotoKey = path => new URL('_foto/' + encodeURIComponent(path), location.href).href;
async function photoUpload(file, pre = 'dok-') {
  if (!SB) return { url: await resizeImg(file, 900, .7), name: file.name };
  const toBlob = async (max, q) => (await fetch(await resizeImg(file, max, q))).blob();
  const big = await toBlob(1280, .7), small = await toBlob(720, .62), id = pre + uid(10);
  const put = (path, blob) => St.sb.storage.from('berkas').upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' });
  const { error } = await put(id + '.jpg', big);
  if (error) { toast('Gagal mengunggah foto: ' + error.message, 1); return null; }
  const r = { path: id + '.jpg', name: file.name };
  if (small.size < big.size * .8 && !(await put(id + '-s.jpg', small)).error) r.sp = id + '-s.jpg';
  return r;
}
function fotoLoad(path) {
  const hit = fotoMem.get(path); if (hit) return hit.p;
  const h = { u: '' }; fotoMem.set(path, h);
  h.p = (async () => {
    let c = null, blob = null;
    try { c = await caches.open(FOTO_CACHE); const r = await c.match(fotoKey(path)); if (r) blob = await r.blob(); } catch (e) { }
    if (!blob) {
      const { data, error } = await St.sb.storage.from('berkas').download(path); if (error || !data) throw error || new Error('kosong');
      blob = data;
      if (c && fotoMem.get(path) === h) try { await c.put(fotoKey(path), new Response(blob, { headers: { 'Content-Type': 'image/jpeg' } })); const ks = await c.keys(); for (const k of ks.slice(0, Math.max(0, ks.length - FOTO_MAX))) await c.delete(k); } catch (e) { }
    }
    return h.u = URL.createObjectURL(blob);
  })().catch(() => { if (fotoMem.get(path) === h) fotoMem.delete(path); return ''; });
  return h.p;
}
async function photoSrc(f, small) { return !f ? '' : f.url ? f.url : fotoLoad(small && f.sp || f.path); }
/* Foto di daftar baru dimuat saat mendekati layar */
function lazyPhoto(im, f) {
  if (!f) return;
  const now = f.url || fotoMem.get(f.sp || f.path)?.u; if (now) { im.src = now; return; }
  const load = async () => { const u = await photoSrc(f, true); if (u) im.src = u; };
  if (!window.IntersectionObserver) { load(); return; }
  const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); load(); } }, { rootMargin: '300px' }); io.observe(im);
}
function fotoRemove(fs) {
  const ps = fs.flatMap(f => [f?.path, f?.sp]).filter(Boolean); if (!SB || !ps.length) return;
  St.sb.storage.from('berkas').remove(ps);
  ps.forEach(x => { const h = fotoMem.get(x); if (h?.u) URL.revokeObjectURL(h.u); fotoMem.delete(x); });
  if (window.caches) caches.open(FOTO_CACHE).then(c => ps.forEach(x => c.delete(fotoKey(x)))).catch(() => { });
}
function fotoClear() { fotoMem.forEach(h => h.u && URL.revokeObjectURL(h.u)); fotoMem.clear(); if (window.caches) caches.delete(FOTO_CACHE).catch(() => { }); }
async function photoData(f) {
  const u = await photoSrc(f); if (!u) return null; if (/^data:/.test(u)) return u;
  const b = await (await fetch(u)).blob();
  return await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });
}
function lpjCards(e, mine) {
  const rd = e.rundown || [], dok = e.docs || [];
  return `<div class="grid g2">
  <div class="card"><div class="row" style="justify-content:space-between"><h2>Rundown acara</h2>${mine ? '<button class="btn ghost sm" id="rde">Ubah rundown</button>' : ''}</div>
   ${rd.length ? `<table class="stack" style="margin-top:8px"><thead><tr><th>Waktu</th><th>Acara</th><th>Penanggung jawab</th></tr></thead><tbody>${rd.map(r => `<tr><td>${esc(r.t || '')}</td><td>${esc(r.a || '')}</td><td>${esc(r.p || '-')}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">Rundown belum diisi</div>'}</div>
  <div class="card"><div class="row" style="justify-content:space-between"><h2>Hasil & evaluasi</h2>${mine ? '<button class="btn ghost sm" id="eve">Ubah</button>' : ''}</div>
   ${e.lpj && (e.lpj.hasil || e.lpj.evaluasi || e.lpj.ketua) ? `<dl class="kv" style="margin-top:8px">${e.lpj.ketua ? `<dt>Ketua pelaksana</dt><dd>${esc(e.lpj.ketua)}</dd>` : ''}${e.lpj.hasil ? `<dt>Hasil kegiatan</dt><dd style="white-space:pre-wrap">${esc(e.lpj.hasil)}</dd>` : ''}${e.lpj.evaluasi ? `<dt>Evaluasi & saran</dt><dd style="white-space:pre-wrap">${esc(e.lpj.evaluasi)}</dd>` : ''}</dl>` : '<div class="empty">Belum diisi</div>'}</div></div>
  <div class="card"><div class="row" style="justify-content:space-between"><h2>Dokumentasi (${dok.length} foto)</h2>${mine ? `<label class="btn ghost sm" style="cursor:pointer">${ic('plus')} Tambah foto<input type="file" id="dokf" accept="image/*" multiple hidden></label>` : ''}</div>
   ${dok.length ? `<div class="dokg">${dok.map((d, i) => `<figure><img data-dok="${i}" alt=""><figcaption>${esc(d.cap || '')}${mine ? ` <button class="btn ghost sm" data-dcap="${i}">Keterangan</button><button class="btn ghost sm" data-ddel="${i}" style="color:var(--red)">Hapus</button>` : ''}</figcaption></figure>`).join('')}</div>` : '<div class="empty">Belum ada foto dokumentasi</div>'}</div>`;
}
function bindLpj(el, e, mine) {
  const dok = e.docs || [];
  $$('[data-dok]', el).forEach(im => lazyPhoto(im, dok[+im.dataset.dok]));
  if (!mine) return;
  $('#rde') && ($('#rde').onclick = () => {
    const rows = (e.rundown || []).length ? e.rundown : [{ t: e.start || '', a: 'Pembukaan', p: '' }];
    const rowH = (r = {}) => `<div class="row rdr" style="flex-wrap:nowrap;gap:6px"><input type="text" name="t" value="${esc(r.t || '')}" placeholder="07.00–07.30" style="width:120px"><input type="text" name="a" value="${esc(r.a || '')}" placeholder="Acara"><input type="text" name="p" value="${esc(r.p || '')}" placeholder="PJ" style="width:150px"><button type="button" class="btn ghost sm" data-rx style="color:var(--red)">✕</button></div>`;
    modal('Rundown acara', `<form class="grid" id="rdf"><div id="rdl" class="grid" style="gap:6px">${rows.map(rowH).join('')}</div><button type="button" class="btn ghost sm" id="rda">${ic('plus')} Tambah baris</button><button class="btn">Simpan</button></form>`, (b, close) => {
      const bindX = () => $$('[data-rx]', b).forEach(x => x.onclick = () => x.closest('.rdr').remove());
      bindX(); $('#rda', b).onclick = () => { $('#rdl', b).insertAdjacentHTML('beforeend', rowH()); bindX(); };
      $('#rdf', b).onsubmit = ev => { ev.preventDefault(); const rd = $$('.rdr', b).map(r => ({ t: $('[name=t]', r).value.trim(), a: $('[name=a]', r).value.trim(), p: $('[name=p]', r).value.trim() })).filter(r => r.t || r.a); St.upd('events', e.id, { rundown: rd }); audit('update', 'events', e.id, 'rundown'); close(); };
    });
  });
  $('#eve') && ($('#eve').onclick = () => { const l = e.lpj || {}; modal('Hasil & evaluasi kegiatan', `<form class="grid"><label class="f">Ketua pelaksana<input type="text" name="ketua" list="kpl" value="${esc(l.ketua || '')}"><datalist id="kpl">${all('members').filter(official).sort(sortName).map(m => `<option value="${esc(m.name)}">${esc(m.nia || '')}</option>`).join('')}</datalist></label><label class="f">Hasil kegiatan<textarea name="hasil" rows="4">${esc(l.hasil || '')}</textarea></label><label class="f">Evaluasi & saran<textarea name="evaluasi" rows="4">${esc(l.evaluasi || '')}</textarea></label><button class="btn">Simpan</button></form>`, (b, close) => { $('form', b).onsubmit = ev => { ev.preventDefault(); const fd = new FormData(ev.target); St.upd('events', e.id, { lpj: { ketua: String(fd.get('ketua') || '').trim(), hasil: String(fd.get('hasil') || '').trim(), evaluasi: String(fd.get('evaluasi') || '').trim() } }); close(); }; }); });
  $('#dokf') && ($('#dokf').onchange = async ev => {
    const fs = [...ev.target.files]; if (!fs.length) return; toast('Mengunggah ' + fs.length + ' foto…');
    const add = []; for (const f of fs) { try { const r = await photoUpload(f); if (r) add.push({ ...r, cap: '' }); } catch (x) { toast('Foto ' + f.name + ' tidak dapat dibaca', 1); } }
    if (add.length) { St.upd('events', e.id, { docs: [...(get('events', e.id).docs || []), ...add] }); audit('update', 'events', e.id, add.length + ' foto dokumentasi'); toast(add.length + ' foto ditambahkan'); }
  });
  $$('[data-dcap]', el).forEach(x => x.onclick = () => { const i = +x.dataset.dcap; const d = [...(get('events', e.id).docs || [])]; modal('Keterangan foto', `<form class="grid"><label class="f">Keterangan<input type="text" name="c" value="${esc(d[i]?.cap || '')}" maxlength="140"></label><button class="btn">Simpan</button></form>`, (b, close) => { $('form', b).onsubmit = ev => { ev.preventDefault(); d[i] = { ...d[i], cap: new FormData(ev.target).get('c') }; St.upd('events', e.id, { docs: d }); close(); }; }); });
  $$('[data-ddel]', el).forEach(x => x.onclick = async () => { if (!(await confirmBox('Hapus foto ini dari dokumentasi?', 'Hapus'))) return; const d = [...(get('events', e.id).docs || [])]; const [rm] = d.splice(+x.dataset.ddel, 1); St.upd('events', e.id, { docs: d }); fotoRemove([rm]); });
}
async function pdfLpj(e) {
  if (!window.jspdf || !jspdf.jsPDF.API.autoTable) return toast('Pustaka PDF belum termuat. Periksa koneksi internet lalu muat ulang halaman.', 1);
  toast('Menyiapkan LPJ…');
  const st = evState(e), recs = get('attendance', e.id)?.recs || {};
  const ps = participants(e).filter(m => scopeMembers().some(x => x.id === m.id)).sort((a, b) => schName(a.schoolId).localeCompare(schName(b.schoolId)) || sortName(a, b));
  const sOf = m => recs[m.id]?.s || (st === 'selesai' ? 'A' : ''); const cnt = k => ps.filter(m => sOf(m) === k).length;
  const sa = schoolAtt(ps.map(m => ({ m, s: sOf(m) })));
  const kop = { ...KOP, ...(JSON.parse(localStorage.getItem('sim-surat') || '{}').kop || {}) };
  const doc = new jspdf.jsPDF({ unit: 'mm', format: 'a4' }); const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), L = 18, R = W - 18;
  drawKop(doc, await logoPng(), kop);
  doc.setFont('times', 'bold'); doc.setFontSize(14); doc.text('LAPORAN PERTANGGUNGJAWABAN KEGIATAN', W / 2, 50, { align: 'center' });
  doc.setFontSize(12); doc.splitTextToSize(String(e.title || '').toUpperCase(), R - L).forEach((t, i) => doc.text(t, W / 2, 57 + i * 6, { align: 'center' }));
  let y = 57 + doc.splitTextToSize(String(e.title || ''), R - L).length * 6 + 4;
  const T = { theme: 'grid', margin: { left: L, right: W - R }, styles: { font: 'times', fontSize: 10, cellPadding: 1.8, textColor: 20, lineColor: 140, lineWidth: 0.15 }, headStyles: { fillColor: [200, 16, 46], textColor: 255, fontStyle: 'bold' } };
  const head = t => { if (y > H - 30) { doc.addPage(); y = 20; } doc.setFont('times', 'bold'); doc.setFontSize(12); doc.setTextColor(0); doc.text(t, L, y); y += 3; };
  const after = () => { y = doc.lastAutoTable.finalY + 9; };
  const hari = pdate(e.date) ? HARI[pdate(e.date).getDay()] : '';
  head('A. Informasi Kegiatan');
  doc.autoTable({ ...T, startY: y, theme: 'plain', styles: { ...T.styles, cellPadding: 1.2 }, columnStyles: { 0: { cellWidth: 45, fontStyle: 'bold' } }, body: [['Nama kegiatan', e.title || '-'], ['Hari, tanggal', `${hari ? hari + ', ' : ''}${tglPanjang(e.date)}`], ['Waktu', `${e.start || '-'} – ${e.end || '-'} WIB`], ['Tempat', e.location || '-'], ['Peserta sasaran', targetLabel(e.target) + (e.cats?.length ? ' (' + e.cats.map(k => KAT[k]).join(', ') + ')' : '')], ...(e.lpj?.ketua ? [['Ketua pelaksana', e.lpj.ketua]] : []), ...(e.desc ? [['Latar belakang / tujuan', e.desc]] : [])] }); after();
  head('B. Rundown Acara');
  doc.autoTable({ ...T, startY: y, head: [['No', 'Waktu', 'Acara', 'Penanggung jawab']], body: (e.rundown || []).length ? e.rundown.map((r, i) => [i + 1, r.t || '-', r.a || '-', r.p || '-']) : [[{ content: 'Rundown belum diisi', colSpan: 4, styles: { halign: 'center' } }]], columnStyles: { 0: { cellWidth: 10, halign: 'center' }, 1: { cellWidth: 32 }, 3: { cellWidth: 45 } } }); after();
  head('C. Rekap Kehadiran');
  doc.autoTable({ ...T, startY: y, head: [['Total peserta', 'Hadir', 'Hadir L', 'Hadir P', 'Izin', 'Sakit', 'Tanpa ket.', '% Hadir']], body: [[ps.length, cnt('H'), sa.t.hL, sa.t.hP, cnt('I'), cnt('S'), cnt('A'), pct(cnt('H'), ps.length)]], styles: { ...T.styles, halign: 'center' }, headStyles: { ...T.headStyles, halign: 'center' } }); after();
  { const gs = gaSection(groupAtt(ps, sOf)); doc.setFont('times', 'normal'); doc.setFontSize(10.5); doc.text('Rekap kehadiran per angkatan / kategori:', L, y - 2); y += 1;
    doc.autoTable({ ...T, startY: y, styles: { ...T.styles, fontSize: 9, cellPadding: 1.4 }, head: [gs.head], body: gs.body, foot: [gs.foot], footStyles: { fillColor: [245, 245, 245], textColor: 20, fontStyle: 'bold' }, columnStyles: { 0: { cellWidth: 9, halign: 'center' }, ...Object.fromEntries([2, 3, 4, 5, 6, 7, 8, 9].map(i => [i, { halign: 'center', cellWidth: 15 }])) } }); after(); }
  doc.setFont('times', 'normal'); doc.setFontSize(10.5); doc.text(`Rekap kehadiran per sekolah/unit (${sa.count} sekolah/unit):`, L, y - 2); y += 1;
  doc.autoTable({ ...T, startY: y, styles: { ...T.styles, fontSize: 8.5, cellPadding: 1.2 }, head: [['No', 'Sekolah/unit', 'Peserta', 'Hadir L', 'Hadir P', 'Jml hadir', 'Izin', 'Sakit', 'Alpa', '%']], body: sa.section.body.map(r => [r[0], r[1], r[5], r[6], r[7], r[8], r[9], r[10], r[11], r[12]]), foot: [['', 'Jumlah', sa.t.nL + sa.t.nP, sa.t.hL, sa.t.hP, sa.t.hL + sa.t.hP, sa.t.I, sa.t.S, sa.t.A, pct(sa.t.hL + sa.t.hP, sa.t.nL + sa.t.nP)]], footStyles: { fillColor: [245, 245, 245], textColor: 20, fontStyle: 'bold' }, columnStyles: { 0: { cellWidth: 9, halign: 'center' }, ...Object.fromEntries([2, 3, 4, 5, 6, 7, 8, 9].map(i => [i, { halign: 'center', cellWidth: 14 }])) } }); after();
  head('D. Daftar Hadir Peserta'); y += 2;
  const ga = groupAtt(ps, sOf);
  if (!ga.length) { doc.setFont('times', 'italic'); doc.setFontSize(10.5); doc.text('Belum ada peserta.', L, y + 2); y += 10; }
  ga.forEach(g => { if (y > H - 35) { doc.addPage(); y = 20; } doc.setFont('times', 'bold'); doc.setFontSize(10.5); doc.text(`${g.name} — ${g.n} orang, hadir ${g.H} (${pct(g.H, g.n)})`, L, y + 1); y += 3;
    doc.autoTable({ ...T, startY: y, styles: { ...T.styles, fontSize: 8.5, cellPadding: 1.2 }, head: [['No', 'Nama', 'NRA', 'Sekolah/unit', 'Kehadiran']], body: g.ms.map((m, i) => { const s = sOf(m); return [i + 1, m.name, m.nia || '-', schName(m.schoolId), s ? ABS[s][0] : 'Belum tercatat']; }), columnStyles: { 0: { cellWidth: 9, halign: 'center' }, 2: { cellWidth: 26 }, 4: { cellWidth: 28, halign: 'center' } }, didParseCell: d => { if (d.section === 'body' && d.column.index === 4 && ABS_COLOR[d.cell.raw]) d.cell.styles.textColor = ABS_COLOR[d.cell.raw]; } }); after(); });
  const dok = e.docs || [];
  head('E. Dokumentasi Kegiatan');
  if (!dok.length) { doc.setFont('times', 'italic'); doc.setFontSize(10.5); doc.text('Belum ada foto dokumentasi.', L, y + 4); y += 12; }
  else {
    const cw = (R - L - 6) / 2, ch = 62; let col = 0; y += 2;
    for (const d of dok) {
      if (y + ch + 8 > H - 15) { doc.addPage(); y = 20; col = 0; }
      const x = L + col * (cw + 6);
      try { const src = await photoData(d); if (src) { const im = await loadImg(src); const sc = Math.min(cw / im.width, ch / im.height); const w = im.width * sc, h = im.height * sc; doc.addImage(src, 'JPEG', x + (cw - w) / 2, y + (ch - h) / 2, w, h); } } catch (x) { }
      doc.setDrawColor(180); doc.setLineWidth(0.2); doc.rect(x, y, cw, ch);
      doc.setFont('times', 'italic'); doc.setFontSize(9); doc.text(doc.splitTextToSize(d.cap || '', cw).slice(0, 2), x + cw / 2, y + ch + 4, { align: 'center' });
      if (col === 1) { y += ch + 12; col = 0; } else col = 1;
    }
    if (col === 1) y += ch + 12;
  }
  head('F. Hasil dan Evaluasi');
  doc.setFont('times', 'normal'); doc.setFontSize(11);
  const para = (lbl, t) => { if (!t) return; doc.setFont('times', 'bold'); if (y > H - 25) { doc.addPage(); y = 20; } doc.text(lbl, L, y + 4); y += 9; doc.setFont('times', 'normal'); doc.splitTextToSize(t, R - L).forEach(line => { if (y > H - 15) { doc.addPage(); y = 20; } doc.text(line, L, y); y += 5.4; }); y += 2; };
  if (!e.lpj?.hasil && !e.lpj?.evaluasi) { doc.setFont('times', 'italic'); doc.text('Belum diisi.', L, y + 4); y += 10; }
  para('Hasil kegiatan', e.lpj?.hasil); para('Evaluasi dan saran', e.lpj?.evaluasi);
  y += 4; if (y > H - 75) { doc.addPage(); y = 25; }
  doc.setFont('times', 'normal'); doc.setFontSize(11.5);
  const sigs = [['Ketua Pelaksana', e.lpj?.ketua || ''], ['Sekretaris', currentHolder('Sekretaris 1') || currentHolder('Sekretaris')]];
  doc.text(`Kuningan, ${tglPanjang(today())}`, W - 55, y, { align: 'center' }); y += 6;
  sigs.forEach(([j, n], i) => { const x = i ? W - 55 : 55; doc.setFont('times', 'normal'); doc.text(j, x, y, { align: 'center' }); doc.setFont('times', 'bold'); const nm = n || '(………………………)'; doc.text(nm, x, y + 24, { align: 'center' }); if (n) { const w = doc.getTextWidth(nm); doc.setLineWidth(0.3); doc.line(x - w / 2, y + 24.8, x + w / 2, y + 24.8); } });
  y += 34; doc.setFont('times', 'normal'); doc.text('Mengetahui,', W / 2, y, { align: 'center' }); doc.text('Koordinator Umum', W / 2, y + 5.5, { align: 'center' });
  const ku = currentHolder('Koordinator Umum'); doc.setFont('times', 'bold'); doc.text(ku || '(………………………)', W / 2, y + 30, { align: 'center' }); if (ku) { const w = doc.getTextWidth(ku); doc.setLineWidth(0.3); doc.line(W / 2 - w / 2, y + 30.8, W / 2 + w / 2, y + 30.8); }
  const n = doc.internal.getNumberOfPages(); for (let i = 1; i <= n; i++) { doc.setPage(i); doc.setFont('times', 'italic'); doc.setFontSize(8.5); doc.setTextColor(110); doc.text(`LPJ ${e.title} · halaman ${i} dari ${n}`, W / 2, H - 8, { align: 'center' }); doc.setTextColor(0); }
  await save(`LPJ_${norm(e.title).slice(0, 30) || 'kegiatan'}_${e.date}.pdf`, doc.output('blob'), 'application/pdf');
}
/* ---------- Utas: anggota berbagi status & kegiatan (foto + tulisan), suka dan komentar ---------- */
const canDelSocial = x => x && (x.by === U.id || isAdm());
let utasBusy = false; let utasN = 15, utasFiles = []; const utasOpen = new Set(), utasDraft = {};
function postAuthor(p) { const m = p.mid && get('members', p.mid); return { m, name: m?.name || p.name || 'Anggota', sub: m ? schName(m.schoolId) : (p.sch || '') }; }
function relTime(s) { const d = (Date.now() - new Date(s)) / 1000; if (!(d >= 0)) return fdt(s); if (d < 60) return 'baru saja'; if (d < 3600) return Math.floor(d / 60) + ' menit lalu'; if (d < 86400) return Math.floor(d / 3600) + ' jam lalu'; if (d < 7 * 86400) return Math.floor(d / 86400) + ' hari lalu'; return fdt(s); }
VIEWS.utas = el => {
  const ae = document.activeElement, focusPid = ae && ae.dataset && (ae.dataset.cin || (ae.id === 'ptx' ? '_new' : '')), caret = focusPid ? ae.selectionStart : 0;
  const posts = all('posts').filter(p => !p.hidden).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  const likes = all('likes'), coms = all('comments');
  const me = U.memberId && get('members', U.memberId);
  const meAva = me ? ava(me) : `<span class="ava">${esc(initials(U.name))}</span>`;
  const card = p => {
    const a = postAuthor(p), lk = likes.filter(l => l.pid === p.id), liked = lk.some(l => l.uid === U.id);
    const cs = coms.filter(c => c.pid === p.id).sort((x, y) => String(x.t).localeCompare(String(y.t))), open = utasOpen.has(p.id), shown = open ? cs : cs.slice(-2);
    const ph = p.photos || [];
    return `<article class="card post" data-post="${esc(p.id)}">
     <header class="row" style="flex-wrap:nowrap;justify-content:space-between"><span class="row" style="flex-wrap:nowrap">${a.m ? ava(a.m) : `<span class="ava">${esc(initials(a.name))}</span>`}<span><b>${esc(a.name)}</b><br><span class="small mute">${esc([a.sub, relTime(p.createdAt)].filter(Boolean).join(' · '))}</span></span></span>${canDelSocial(p) ? `<button class="btn ghost sm" data-pdel="${esc(p.id)}" style="color:var(--red)">Hapus</button>` : ''}</header>
     ${p.text ? `<p class="ptext">${esc(p.text)}</p>` : ''}
     ${ph.length ? `<div class="pph n${Math.min(ph.length, 4)}">${ph.slice(0, 4).map((f, i) => `<img data-pimg="${esc(p.id)}" data-i="${i}" alt="Foto postingan">`).join('')}</div>` : ''}
     <div class="pact"><button class="${liked ? 'on' : ''}" data-like="${esc(p.id)}" aria-pressed="${liked}">${liked ? '♥' : '♡'} <span>${lk.length || ''} Suka</span></button><button data-cfocus="${esc(p.id)}">💬 <span>${cs.length || ''} Komentar</span></button></div>
     ${lk.length ? `<div class="small mute" style="padding:0 2px 6px">Disukai ${esc(lk.slice(-2).map(l => l.name || 'anggota').join(', '))}${lk.length > 2 ? ` dan ${lk.length - 2} lainnya` : ''}</div>` : ''}
     ${cs.length > shown.length ? `<button class="linkb small" data-call="${esc(p.id)}">Lihat semua ${cs.length} komentar</button>` : ''}
     <div class="pcom">${shown.map(c => `<div class="cm"><b>${esc(c.name || 'Anggota')}</b> ${esc(c.text)} <span class="small mute">· ${esc(relTime(c.t))}</span>${canDelSocial(c) ? ` <button class="linkb small" data-cdel="${esc(c.id)}" style="color:var(--red)">hapus</button>` : ''}</div>`).join('')}</div>
     <form class="row cform" data-cform="${esc(p.id)}" style="flex-wrap:nowrap;margin-top:6px"><input type="text" data-cin="${esc(p.id)}" placeholder="Tulis komentar…" maxlength="500" value="${esc(utasDraft[p.id] || '')}" aria-label="Komentar"><button class="btn sm">Kirim</button></form>
    </article>`;
  };
  el.innerHTML = `<div class="ph"><div><h1>Utas</h1><p class="mute">Bagikan kegiatan dan cerita sesama anggota PASKIBRA Kuningan</p></div></div>
  <div class="feed">
   <form class="card" id="pnew"><div class="row" style="flex-wrap:nowrap;align-items:flex-start">${meAva}<textarea name="text" id="ptx" maxlength="2000" rows="3" placeholder="Apa kegiatanmu hari ini?" style="flex:1">${esc(utasDraft._new || '')}</textarea></div>
    <div id="pprev" class="pph n0" style="margin-top:8px"></div>
    <div class="row" style="justify-content:space-between;margin-top:8px"><label class="btn ghost sm" style="cursor:pointer">📷 Foto (maks. 4)<input type="file" id="pfile" accept="image/*" multiple hidden></label><button class="btn" id="psend">Posting</button></div>
    <p class="small mute" style="margin:6px 0 0">Jaga sopan santun. Admin dapat menghapus postingan atau komentar yang tidak pantas.</p></form>
   ${posts.length ? posts.slice(0, utasN).map(card).join('') : '<div class="card empty">Belum ada postingan. Jadilah yang pertama berbagi!</div>'}
   ${posts.length > utasN ? '<button class="btn ghost" id="pmore" style="width:100%">Muat lebih banyak</button>' : ''}
  </div>`;
  const prev = $('#pprev');
  const drawPrev = () => { prev.className = 'pph n' + utasFiles.length; prev.innerHTML = utasFiles.map((f, i) => `<img src="${f.u}" alt="" data-rm="${i}" title="Ketuk untuk membatalkan foto ini">`).join(''); $$('[data-rm]', prev).forEach(im => im.onclick = () => { utasFiles.splice(+im.dataset.rm, 1); drawPrev(); }); };
  drawPrev();
  $('#ptx').oninput = e => { utasDraft._new = e.target.value; };
  $('#pfile').onchange = e => { utasFiles = [...utasFiles, ...[...e.target.files].map(f => ({ f, u: URL.createObjectURL(f) }))].slice(0, 4); e.target.value = ''; drawPrev(); };
  $('#pnew').onsubmit = async ev => {
    ev.preventDefault(); const text = $('#ptx').value.trim(); if (utasBusy) return; if (!text && !utasFiles.length) return toast('Tulis sesuatu atau pilih foto dulu', 1);
    utasBusy = true; const bt = $('#psend'); bt.disabled = true; bt.textContent = 'Mengunggah…';
    const files = utasFiles.map(x => x.f); const photos = []; for (const f of files) { try { const r = await photoUpload(f, 'post-'); if (r) photos.push(r); } catch (x) { toast('Foto ' + f.name + ' tidak dapat dibaca', 1); } }
    utasBusy = false; if (files.length && !photos.length) { bt.disabled = false; bt.textContent = 'Posting'; return; }
    const id = uid(); St.set('posts', id, { by: U.id, mid: U.memberId || '', name: U.name, sch: me ? schName(me.schoolId) : (ROLES[U.role] || ''), text, photos, createdAt: nowIso() });
    utasDraft._new = ''; utasFiles = []; toast('Postingan dibagikan'); render();
  };
  $$('[data-pimg]', el).forEach(im => { const p = get('posts', im.dataset.pimg), f = p?.photos?.[+im.dataset.i]; if (!f) return; lazyPhoto(im, f); im.onclick = () => modal(postAuthor(p).name, `<img id="pbig" src="${esc(im.src)}" alt="Foto postingan" style="width:100%;border-radius:12px">`, async b => { const u = await photoSrc(f); if (u) $('#pbig', b).src = u; }); });
  $$('[data-like]', el).forEach(b => b.onclick = () => { const pid = b.dataset.like, id = pid + '~' + U.id; if (get('likes', id)) St.del('likes', id); else St.set('likes', id, { pid, uid: U.id, name: U.name, t: nowIso() }); });
  $$('[data-cfocus]', el).forEach(b => b.onclick = () => $(`[data-cin="${b.dataset.cfocus}"]`, el).focus());
  $$('[data-call]', el).forEach(b => b.onclick = () => { utasOpen.add(b.dataset.call); render(); });
  $$('[data-cin]', el).forEach(i => i.oninput = () => { utasDraft[i.dataset.cin] = i.value; });
  $$('[data-cform]', el).forEach(f => f.onsubmit = ev => { ev.preventDefault(); const pid = f.dataset.cform, inp = $('[data-cin]', f), text = inp.value.trim(); if (!text) return; utasDraft[pid] = ''; St.set('comments', uid(), { pid, by: U.id, name: U.name, text, t: nowIso() }); });
  $$('[data-pdel]', el).forEach(b => b.onclick = async () => { if (!(await confirmBox('Hapus postingan ini beserta komentarnya?', 'Hapus'))) return; const pid = b.dataset.pdel, p = get('posts', pid); all('comments').filter(c => c.pid === pid && (canDelSocial(c) || isAdm())).forEach(c => St.del('comments', c.id)); all('likes').filter(l => l.pid === pid && (l.uid === U.id || isAdm())).forEach(l => St.del('likes', l.id)); St.del('posts', pid); if (p?.by !== U.id) audit('delete', 'posts', pid, 'postingan ' + (p?.name || '')); fotoRemove(p?.photos || []); toast('Postingan dihapus'); });
  $$('[data-cdel]', el).forEach(b => b.onclick = async () => { if (!(await confirmBox('Hapus komentar ini?', 'Hapus'))) return; St.del('comments', b.dataset.cdel); });
  $('#pmore') && ($('#pmore').onclick = () => { utasN += 15; render(); });
  if (focusPid) { const i = focusPid === '_new' ? $('#ptx') : $(`[data-cin="${focusPid}"]`, el); if (i) { i.focus(); try { i.setSelectionRange(caret, caret); } catch (x) { } } }
};
VIEWS.event = el => {
  const e = get('events', param); if (!e) { el.innerHTML = '<div class="card empty">Kegiatan tidak ditemukan</div>'; return; }
  const st = evState(e), mine = can.events() && (isKab() || e.by === U.id || U.role === 'admin_kec' || U.role === 'admin_sekolah');
  const ps = participants(e).filter(m => U.role === 'personel' ? m.id === U.memberId : scopeMembers().some(x => x.id === m.id)).sort(sortName);
  const recs = get('attendance', e.id)?.recs || {};
  const cnt = k => ps.filter(m => (recs[m.id]?.s || (st === 'selesai' ? 'A' : '')) === k).length;
  const qrOk = e.qr && e.qr.expires > nowIso();
  el.innerHTML = `<div class="ph"><div><h1>${esc(e.title)}</h1><p class="mute">${fdate(e.date)} · ${esc(e.start)}–${esc(e.end)} · ${esc(e.location || '-')}</p><div class="row" style="margin-top:6px">${pill(...EVS[st])} ${pill(targetLabel(e.target), 'p-nav')}</div></div>
  <div class="row"><button class="btn ghost" id="back">Kembali</button>${U.role !== 'personel' ? `<button class="btn ghost" id="lpj">${ic('down')} LPJ (PDF)</button>` : ''}${mine ? `<button class="btn ghost" id="ee">Ubah</button><button class="btn" id="qr">${ic('qr')} QR kegiatan</button><button class="btn gold" id="sc">${ic('qr')} Pindai kartu peserta</button>` : ''}</div></div>
  ${e.desc ? `<div class="card">${esc(e.desc)}</div>` : ''}
  ${U.role !== 'personel' ? lpjCards(e, mine) : ''}
  <div class="stats">${Object.entries(ABS).map(([k, [l]]) => `<div class="stat ${k === 'H' ? 'hl' : ''}"><span>${l}</span><b>${cnt(k)}</b></div>`).join('')}<div class="stat"><span>Total peserta</span><b>${ps.length}</b></div></div>
  ${mine && qrOk ? `<div class="card row" style="gap:20px"><div class="qrbox">${qrSvg(checkinUrl(e.qr.token))}</div><div><h2>QR absensi aktif</h2><p class="mute">Berlaku sampai ${fdt(e.qr.expires)}. Peserta yang masuk dengan akun personel memindai QR ini untuk mencatat hadir. Token hanya diterima saat kegiatan berlangsung.</p><button class="btn ghost sm" id="qx">Nonaktifkan QR</button></div></div>` : ''}
  ${(() => { const sa = schoolAtt(ps.map(m => ({ m, s: recs[m.id]?.s || (st === 'selesai' ? 'A' : '') }))); return `<div class="card" style="padding:6px 8px"><div style="padding:10px"><h2>Rekap hadir per sekolah/unit</h2><p class="small mute">${sa.count} sekolah/unit · hadir ${sa.t.hL + sa.t.hP} orang (${sa.t.hL} laki-laki, ${sa.t.hP} perempuan)</p></div><div class="scroll"><table><thead><tr>${['Sekolah/unit', 'Peserta L', 'Peserta P', 'Hadir L', 'Hadir P', 'Jml hadir', '% Hadir'].map((h, i) => `<th class="${i ? 'num' : ''}">${h}</th>`).join('')}</tr></thead><tbody>${sa.section.body.map(r => `<tr><td><b>${esc(r[1])}</b><br><span class="small mute">Kec. ${esc(r[2])}</span></td>${[r[3], r[4], r[6], r[7], r[8], r[12]].map(v => `<td class="num">${v}</td>`).join('')}</tr>`).join('')}</tbody><tfoot><tr><th>Jumlah</th>${[sa.t.nL, sa.t.nP, sa.t.hL, sa.t.hP, sa.t.hL + sa.t.hP, pct(sa.t.hL + sa.t.hP, sa.t.nL + sa.t.nP)].map(v => `<th class="num">${v}</th>`).join('')}</tr></tfoot></table></div></div>`; })()}
  <div class="card" style="padding:6px 8px"><div class="row" style="justify-content:space-between;padding:10px"><h2>Daftar hadir</h2><span class="row">${mine ? `<input type="search" id="aq" placeholder="Cari peserta" style="width:200px" aria-label="Cari peserta">` : ''}<button class="btn ghost sm" id="ax">${ic('down')} Excel</button><button class="btn sm" id="apdf">${ic('down')} PDF daftar hadir</button></span></div>
  <div class="scroll"><table class="stack"><thead><tr><th>Nama</th><th>Sekolah/unit</th><th>Status</th><th>Dicatat</th>${mine ? '<th>Ubah status</th>' : ''}</tr></thead><tbody id="atb">${ps.map(m => { const r = recs[m.id]; const s = r?.s || (st === 'selesai' ? 'A' : ''); return `<tr data-n="${esc(norm(m.name))}"><td><b>${esc(m.name)}</b><br><span class="small mute">${esc(m.nia || '')}</span></td><td>${esc(schName(m.schoolId))}</td><td>${s ? pill(ABS[s][0], ABS[s][1]) : '<span class="mute">Belum</span>'}</td><td class="small mute">${r ? fdt(r.t) + (r.via ? ' · ' + esc(r.via) : '') : ''}</td>${mine ? `<td><span class="row" style="flex-wrap:nowrap">${Object.keys(ABS).map(k => `<button class="btn sm ${s === k ? '' : 'ghost'}" data-m="${esc(m.id)}" data-s="${k}" title="${ABS[k][0]}">${k}</button>`).join('')}</span></td>` : ''}</tr>`; }).join('') || `<tr><td colspan="5"><div class="empty">Tidak ada peserta sesuai sasaran</div></td></tr>`}</tbody></table></div></div>`;
  $('#back').onclick = () => go('kegiatan');
  $('#lpj') && ($('#lpj').onclick = () => pdfLpj(get('events', e.id)));
  if (U.role !== 'personel') bindLpj(el, e, mine);
  $('#ee') && ($('#ee').onclick = () => eventForm(e));
  $('#qr') && ($('#qr').onclick = () => modal('QR kegiatan', `<form class="grid"><p class="small mute">Token acak baru dibuat; token lama otomatis tidak berlaku.</p><label class="f">Masa berlaku QR<select name="d"><option value="30">30 menit</option><option value="60" selected>1 jam</option><option value="180">3 jam</option><option value="720">12 jam</option></select></label><button class="btn">Buat QR</button></form>`, (b, close) => { $('form', b).onsubmit = ev => { ev.preventDefault(); const mins = +new FormData(ev.target).get('d'); St.upd('events', e.id, { qr: { token: uid(16), expires: new Date(Date.now() + mins * 60000).toISOString() } }); close(); }; }));
  $('#qx') && ($('#qx').onclick = () => St.upd('events', e.id, { qr: { expires: nowIso() } }));
  $$('[data-m]', el).forEach(b => b.onclick = () => mark(e.id, b.dataset.m, b.dataset.s, 'manual'));
  $('#aq') && ($('#aq').oninput = ev => { const q = norm(ev.target.value); $$('#atb tr', el).forEach(r => r.hidden = q && !(r.dataset.n || '').includes(q)); });
  $('#ax').onclick = () => exportX('absensi_' + norm(e.title).slice(0, 20), [...ps].sort((a, b) => grpKey(a).localeCompare(grpKey(b))).map(m => { const r = recs[m.id]; const s = r?.s || (st === 'selesai' ? 'A' : ''); return { 'Angkatan/Kategori': grpName(m), Nama: m.name, NRA: m.nia, 'Sekolah/Unit': schName(m.schoolId), Kecamatan: regName(m.regionId), Status: s ? ABS[s][0] : 'Belum tercatat', Waktu: r ? fdt(r.t) : '' }; }));
  $('#apdf').onclick = () => pdfEvent(e);
  $('#sc') && ($('#sc').onclick = () => {
    if (st !== 'berlangsung') { toast('Absensi pindai hanya dapat dipakai saat kegiatan berlangsung', 1); return; }
    scanDialog('Pindai kartu peserta', (t, b) => {
      const tok = tokenFrom(t, 'v'); const m = all('members').find(x => (x.card?.token === tok && x.card.status === 'aktif') || (x.nia && x.nia.toLowerCase() === t.toLowerCase()));
      const msg = $('#qmsg', b);
      if (!m) { msg.textContent = 'Kartu tidak dikenal atau sudah dicabut.'; msg.style.color = 'var(--red)'; return false; }
      if (!participants(e).some(p => p.id === m.id)) { msg.textContent = m.name + ' bukan peserta kegiatan ini.'; msg.style.color = 'var(--red)'; return false; }
      if (evState(get('events', e.id)) !== 'berlangsung') { msg.textContent = 'Kegiatan tidak sedang berlangsung.'; return false; }
      mark(e.id, m.id, 'H', 'pindai kartu'); msg.textContent = '✓ ' + m.name + ' tercatat hadir. Pindai berikutnya.'; msg.style.color = 'var(--ok)'; return false;
    });
  });
};

/* ----- Laporan ----- */
VIEWS.laporan = el => {
  const f = tab.lap || (tab.lap = { reg: '', sch: '', gen: '', st: '' });
  const ms = scopeMembers().filter(official).filter(m => (!f.reg || m.regionId === f.reg) && (!f.sch || m.schoolId === f.sch) && (!f.gen || String(m.gen) === f.gen) && (!f.st || m.status === f.st));
  const grp = (key, lab) => { const o = {}; ms.forEach(m => { const k = key(m); o[k] = (o[k] || 0) + 1; }); return Object.entries(o).map(([k, v]) => [lab(k), v]).sort((a, b) => b[1] - a[1]); };
  const bars = (rows, cls = '') => { const mx = Math.max(1, ...rows.map(r => r[1])); return `<div class="bars">${rows.map(([n, v]) => `<div class="bar"><span>${esc(n)}</span><span class="t"><i class="${cls}" style="width:${(v / mx * 100).toFixed(1)}%"></i></span><span>${v}</span></div>`).join('') || '<div class="empty">Tidak ada data</div>'}</div>`; };
  const byReg = grp(m => m.regionId, regName), bySch = grp(m => m.schoolId || '', k => k ? schName(k) : 'Tanpa sekolah'), byGen = grp(m => m.gen, k => 'Angkatan ' + k).sort((a, b) => b[0].localeCompare(a[0])), byCat = grp(m => m.category, k => KAT[k]), bySt = grp(m => m.status, k => STATUS[k]);
  const evs = scopeEvents().filter(e => evState(e) === 'selesai');
  const part = evs.map(e => { const p = participants(e).filter(m => ms.some(x => x.id === m.id)); const r = get('attendance', e.id)?.recs || {}; const h = p.filter(m => r[m.id]?.s === 'H').length; return [e, h, p.length]; });
  const tp = part.reduce((s, x) => s + x[2], 0), th = part.reduce((s, x) => s + x[1], 0);
  const dues = all('dues'); const duesRows = dues.map(d => { const tg = ms.filter(m => matchTarget(m, d.target) && m.status !== 'nonaktif'); const l = tg.filter(m => payStatus(d, m).lunas).length; const masuk = all('payments').filter(p => p.dueId === d.id && p.status === 'diterima' && tg.some(m => m.id === p.memberId)).reduce((s, p) => s + +p.amount, 0); return { d, n: tg.length, l, masuk }; });
  const o = (v, l, cur) => `<option value="${esc(v)}" ${cur === String(v) ? 'selected' : ''}>${esc(l)}</option>`;
  el.innerHTML = `<div class="ph"><div><h1>Laporan & Statistik</h1><p class="mute">${ms.length} personel disetujui sesuai filter · bersumber langsung dari database</p></div><div class="row"><button class="btn ghost" id="xall">${ic('down')} Rekap Excel</button><button class="btn" id="lp1">${ic('down')} PDF Anggota</button><button class="btn" id="lp2">${ic('down')} PDF Absensi</button>${cfg().duesEnabled ? `<button class="btn" id="lp3">${ic('down')} PDF Keuangan</button>` : ''}</div></div>
  <div class="card filters">${isKab() ? `<select id="lr" aria-label="Kecamatan"><option value="">Semua kecamatan</option>${regionsSorted().map(r => o(r.id, r.name, f.reg)).join('')}</select>` : ''}${U.role !== 'admin_sekolah' ? `<select id="ls" aria-label="Sekolah"><option value="">Semua sekolah/unit</option>${schoolsSorted(U.role === 'admin_kec' ? U.regionId : f.reg).map(s => o(s.id, s.name, f.sch)).join('')}</select>` : ''}<select id="lg" aria-label="Angkatan"><option value="">Semua angkatan</option>${gens().map(g => o(g, g, f.gen)).join('')}</select><select id="lt" aria-label="Status"><option value="">Semua status</option>${Object.entries(STATUS).map(([k, v]) => o(k, v, f.st)).join('')}</select></div>
  <div class="stats"><div class="stat hl"><span>Personel</span><b>${ms.length}</b></div>${byCat.map(([n, v]) => `<div class="stat"><span>${esc(n)}</span><b>${v}</b></div>`).join('')}<div class="stat"><span>Partisipasi kegiatan</span><b>${tp ? Math.round(th / tp * 100) : 0}%</b><span>${th} hadir dari ${tp} undangan</span></div></div>
  <div class="grid g2">
   <section class="card"><h2>Sebaran kecamatan</h2><div style="margin-top:10px;max-height:460px;overflow:auto">${bars(byReg)}</div></section>
   <section class="card"><h2>Sebaran sekolah/unit</h2><div style="margin-top:10px;max-height:460px;overflow:auto">${bars(bySch.slice(0, 30), 'g')}</div></section>
   <section class="card"><h2>Per angkatan</h2><div style="margin-top:10px">${bars(byGen)}</div></section>
   <section class="card"><h2>Status keanggotaan</h2><div style="margin-top:10px">${bars(bySt, 'r')}</div></section>
   <section class="card"><h2>Partisipasi per kegiatan</h2><div class="bars" style="margin-top:10px">${part.slice(-10).map(([e, h, n]) => `<div class="bar"><span>${esc(e.title)}</span><span class="t"><i style="width:${n ? (h / n * 100).toFixed(1) : 0}%"></i></span><span>${n ? Math.round(h / n * 100) : 0}%</span></div>`).join('') || '<div class="empty">Belum ada kegiatan selesai</div>'}</div></section>
   ${cfg().duesEnabled ? `<section class="card"><h2>Rekap iuran</h2><table class="stack" style="margin-top:8px"><thead><tr><th>Iuran</th><th class="num">Lunas</th><th class="num">Pemasukan</th></tr></thead><tbody>${duesRows.map(r => `<tr><td>${esc(r.d.name)} ${esc(r.d.period)}</td><td class="num">${r.l}/${r.n}</td><td class="num">${rp(r.masuk)}</td></tr>`).join('') || '<tr><td colspan="3"><div class="empty">Belum ada iuran</div></td></tr>'}</tbody></table></section>` : ''}
  </div>`;
  [['#lr', 'reg'], ['#ls', 'sch'], ['#lg', 'gen'], ['#lt', 'st']].forEach(([s, k]) => { const x = $(s); if (x) x.onchange = () => { f[k] = x.value; if (k === 'reg') f.sch = ''; render(); }; });
  const ftxt = [f.reg && 'Kec. ' + regName(f.reg), f.sch && schName(f.sch), f.gen && 'Angkatan ' + f.gen, f.st && STATUS[f.st]].filter(Boolean).join(', ');
  $('#lp1').onclick = () => pdfMembers(ms, ftxt);
  $('#lp2').onclick = () => pdfAttendance(ms, ftxt);
  $('#lp3') && ($('#lp3').onclick = () => pdfFinanceDialog(ms));
  $('#xall').onclick = () => {
    if (!window.XLSX) return toast('Pustaka Excel belum termuat', 1);
    const wb = XLSX.utils.book_new(); const add = (n, rows) => XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows.length ? rows : [{ Keterangan: 'Tidak ada data' }]), n);
    add('Kecamatan', byReg.map(([k, v]) => ({ Kecamatan: k, Jumlah: v }))); add('Sekolah', bySch.map(([k, v]) => ({ 'Sekolah/Unit': k, Jumlah: v }))); add('Angkatan', byGen.map(([k, v]) => ({ Angkatan: k, Jumlah: v }))); add('Kategori', byCat.map(([k, v]) => ({ Kategori: k, Jumlah: v }))); add('Kegiatan', part.map(([e, h, n]) => ({ Kegiatan: e.title, Tanggal: e.date, Hadir: h, Peserta: n, Persen: n ? Math.round(h / n * 100) : 0 }))); add('Iuran', duesRows.map(r => ({ Iuran: r.d.name, Periode: r.d.period, Sasaran: r.n, Lunas: r.l, Pemasukan: r.masuk }))); add('Personel', ms.map(memberRow));
    save('rekap_paskibra_' + today() + '.xlsx', new Blob([XLSX.write(wb, { bookType: 'xlsx', type: 'array' })])); audit('export', 'laporan', '', 'rekap');
  };
};

/* ----- Laporan PDF ----- */
let _logoPng = null;
async function logoPng() {
  if (_logoPng !== null) return _logoPng;
  try {
    const img = new Image(); img.src = LOGO; await img.decode();
    const c = document.createElement('canvas'); c.width = c.height = 240; const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, 240, 240);
    const s = Math.min(240 / img.width, 240 / img.height); x.drawImage(img, (240 - img.width * s) / 2, (240 - img.height * s) / 2, img.width * s, img.height * s);
    _logoPng = c.toDataURL('image/png');
  } catch { _logoPng = ''; }
  return _logoPng;
}
const PDF_NAVY = [20, 45, 78], PDF_GOLD = [199, 163, 75], PDF_RED = [185, 35, 50], PDF_OK = [22, 120, 70], PDF_WARN = [176, 112, 0];
// o: { title, subtitle, info: [[label, value]], summary: [[label, value]], sections: [{ heading, head, body, foot, cols, color, note }], landscape, signers: [[left title], [right title]], file }
async function pdfReport(o) {
  if (!window.jspdf || !jspdf.jsPDF.API.autoTable) return toast('Pustaka PDF belum termuat. Periksa koneksi internet lalu muat ulang halaman.', 1);
  toast('Menyiapkan PDF…');
  const doc = new jspdf.jsPDF({ unit: 'mm', format: 'a4', orientation: o.landscape ? 'landscape' : 'portrait' });
  const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), M = 14;
  const lg = await logoPng();
  // Kop
  if (lg) doc.addImage(lg, 'PNG', M, 9, 21, 21);
  doc.setTextColor(...PDF_NAVY); doc.setFont('helvetica', 'bold'); doc.setFontSize(15);
  doc.text('PASKIBRA KABUPATEN KUNINGAN', W / 2, 16, { align: 'center' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(80);
  doc.text('Sistem Informasi Manajemen PASKIBRA Kabupaten Kuningan', W / 2, 21.5, { align: 'center' });
  doc.text('Satu Data  ·  Satu Organisasi  ·  Satu Sistem', W / 2, 26, { align: 'center' });
  doc.setDrawColor(...PDF_NAVY); doc.setLineWidth(1); doc.line(M, 32.5, W - M, 32.5);
  doc.setDrawColor(...PDF_GOLD); doc.setLineWidth(0.5); doc.line(M, 34.2, W - M, 34.2);
  // Judul
  doc.setTextColor(20); doc.setFont('helvetica', 'bold'); doc.setFontSize(13);
  doc.text(o.title.toUpperCase(), W / 2, 42, { align: 'center' });
  let y = 42;
  if (o.subtitle) { doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(70); doc.text(o.subtitle, W / 2, y += 5.5, { align: 'center' }); }
  y += 5;
  const base = { theme: 'grid', margin: { left: M, right: M, top: 16, bottom: 18 }, styles: { font: 'helvetica', fontSize: 8.2, cellPadding: 1.7, lineColor: [214, 221, 230], lineWidth: 0.15, textColor: 30, overflow: 'linebreak', valign: 'middle' }, headStyles: { fillColor: PDF_NAVY, textColor: 255, fontStyle: 'bold', halign: 'center' }, footStyles: { fillColor: [233, 238, 244], textColor: 20, fontStyle: 'bold' }, alternateRowStyles: { fillColor: [246, 248, 251] } };
  if (o.info?.length) {
    doc.autoTable({ ...base, theme: 'plain', startY: y, body: o.info.map(([k, v]) => [k, ':', v ?? '-']), styles: { ...base.styles, fontSize: 9, cellPadding: 0.9 }, alternateRowStyles: {}, columnStyles: { 0: { cellWidth: 38, fontStyle: 'bold' }, 1: { cellWidth: 3 } } });
    y = doc.lastAutoTable.finalY + 3;
  }
  if (o.summary?.length) {
    const per = o.landscape ? 10 : 7;
    for (let i = 0; i < o.summary.length; i += per) {
      const ch = o.summary.slice(i, i + per);
      doc.autoTable({ ...base, startY: y, head: [ch.map(x => x[0])], body: [ch.map(x => String(x[1]))], headStyles: { fillColor: [233, 238, 244], textColor: [70, 80, 95], fontStyle: 'normal', fontSize: 8, halign: 'center' }, bodyStyles: { fontStyle: 'bold', fontSize: 11.5, halign: 'center', textColor: PDF_NAVY, cellPadding: 2.4 }, alternateRowStyles: {} });
      y = doc.lastAutoTable.finalY + 1.5;
    }
    y += 2;
  }
  for (const s of o.sections || []) {
    if (y > H - 45) { doc.addPage(); y = 18; }
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.setTextColor(...PDF_NAVY); doc.text(s.heading, M, y + 4);
    doc.setFillColor(...PDF_GOLD); doc.rect(M, y + 5.6, 18, 0.7, 'F');
    y += 8;
    if (s.note) { doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(90); const ln = doc.splitTextToSize(s.note, W - 2 * M); doc.text(ln, M, y + 2.5); y += ln.length * 3.8 + 1; }
    const body = s.body.length ? s.body : [[{ content: 'Tidak ada data', colSpan: s.head.length, styles: { halign: 'center', textColor: 120, fontStyle: 'italic' } }]];
    doc.autoTable({ ...base, startY: y, head: [s.head], body, foot: s.foot && s.body.length ? [s.foot] : undefined, showFoot: 'lastPage', columnStyles: s.cols || {},
      didParseCell: d => { if (d.section === 'body' && s.color) { const c = s.color(d.column.index, d.cell.raw); if (c) { d.cell.styles.textColor = c; d.cell.styles.fontStyle = 'bold'; } } } });
    y = doc.lastAutoTable.finalY + 8;
  }
  // Tanda tangan
  if (o.signers !== false) {
    const sg = o.signers || [['Mengetahui,', 'Koordinator Umum PASKIBRA Kab. Kuningan', ''], ['Kuningan, ' + fdate(today()), 'Pembuat laporan', U?.name || '']];
    if (y > H - 48) { doc.addPage(); y = 22; }
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(30);
    const cx = [M + 35, W - M - 35];
    sg.forEach(([a, b, nm], i) => {
      doc.text(a, cx[i], y + 4, { align: 'center' }); doc.text(b, cx[i], y + 9, { align: 'center' });
      doc.setFont('helvetica', 'bold'); doc.text(nm ? nm : '(..................................................)', cx[i], y + 32, { align: 'center' }); doc.setFont('helvetica', 'normal');
      if (nm) doc.line(cx[i] - 28, y + 33, cx[i] + 28, y + 33);
    });
  }
  // Kaki halaman
  const n = doc.getNumberOfPages(), stamp = 'Dicetak ' + fdt(nowIso()) + (U ? ' oleh ' + U.name : '') + '  ·  SIM PASKIBRA Kuningan';
  for (let i = 1; i <= n; i++) {
    doc.setPage(i); doc.setDrawColor(214, 221, 230); doc.setLineWidth(0.2); doc.line(M, H - 11, W - M, H - 11);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(120);
    doc.text(stamp, M, H - 7); doc.text(`Halaman ${i} dari ${n}`, W - M, H - 7, { align: 'right' });
  }
  const data = doc.output('blob');
  await save(o.file + '_' + today() + '.pdf', data, 'application/pdf');
  audit('export', 'laporan', '', 'PDF ' + o.title);
}
const pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '-';
const ABS_COLOR = { Hadir: PDF_OK, Izin: PDF_WARN, Sakit: PDF_WARN, 'Tanpa Keterangan': PDF_RED, 'Belum tercatat': [130, 130, 130] };

// 1. Data anggota
function pdfMembers(list, filterText) {
  const c = (f, v) => list.filter(m => m[f] === v).length;
  const regs = {}; list.forEach(m => { const r = regs[m.regionId] || (regs[m.regionId] = { anggota: 0, alumni: 0, pelatih: 0, pembina: 0, L: 0, P: 0, n: 0 }); r[m.category] = (r[m.category] || 0) + 1; r[m.gender] = (r[m.gender] || 0) + 1; r.n++; });
  const regRows = Object.entries(regs).map(([k, r]) => [regName(k), r.L, r.P, r.anggota, r.alumni, r.pelatih, r.pembina, r.n]).sort((a, b) => a[0].localeCompare(b[0]));
  const sum = i => regRows.reduce((s, r) => s + r[i], 0);
  const sorted = [...list].sort((a, b) => regName(a.regionId).localeCompare(regName(b.regionId)) || schName(a.schoolId).localeCompare(schName(b.schoolId)) || sortName(a, b));
  return pdfReport({
    title: 'Laporan Data Anggota', subtitle: scopeLabel(), landscape: true, file: 'laporan_anggota',
    info: [['Cakupan', scopeLabel()], ['Filter', filterText || 'Semua data'], ['Tanggal laporan', fdate(today())]],
    summary: [['Total personel', list.length], ['Laki-laki', c('gender', 'L')], ['Perempuan', c('gender', 'P')], ...Object.entries(KAT).map(([k, v]) => [v, c('category', k)]), ['Status aktif', c('status', 'aktif')], ['Nonaktif', c('status', 'nonaktif')]],
    sections: [
      { heading: 'Rekapitulasi per kecamatan', head: ['No', 'Kecamatan', 'L', 'P', 'Anggota Aktif', 'Alumni', 'Pelatih', 'Pembina', 'Jumlah'], body: regRows.map((r, i) => [i + 1, ...r]), foot: ['', 'Jumlah', ...[1, 2, 3, 4, 5, 6, 7].map(sum)], cols: { 0: { halign: 'center', cellWidth: 10 }, 2: { halign: 'center' }, 3: { halign: 'center' }, 4: { halign: 'center' }, 5: { halign: 'center' }, 6: { halign: 'center' }, 7: { halign: 'center' }, 8: { halign: 'center', fontStyle: 'bold' } } },
      { heading: 'Daftar personel', head: ['No', 'NRA', 'Nama lengkap', 'L/P', 'Tempat, tanggal lahir', 'Angkatan', 'Kategori', 'Sekolah/unit', 'Kecamatan', 'No HP', 'Status'],
        body: sorted.map((m, i) => [i + 1, m.nia || '-', m.name, m.gender || '-', [m.pob, m.dob ? fdate(m.dob) : ''].filter(Boolean).join(', ') || '-', m.gen || '-', KAT[m.category] || '-', schName(m.schoolId), regName(m.regionId), m.phone || '-', STATUS[m.status] || '-']),
        cols: { 0: { halign: 'center', cellWidth: 9 }, 1: { cellWidth: 27 }, 2: { cellWidth: 42, fontStyle: 'bold' }, 3: { halign: 'center', cellWidth: 9 }, 5: { halign: 'center', cellWidth: 16 } },
        color: (i, v) => i === 10 ? (v === 'Aktif' ? PDF_OK : v === 'Nonaktif' ? PDF_RED : null) : null }
    ]
  });
}

// Rekap kehadiran per sekolah, dipisah laki-laki (L) dan perempuan (P). items: [{ m, s }] dengan s = H/I/S/A/''
/* Kelompok peserta: anggota per angkatan (tahun terbaru dulu), lalu kategori lain (alumni, pelatih, pembina, …) */
const grpKey = m => m.category === 'anggota' || !m.category ? 'a' + (9999 - (+m.gen || 0)) : 'k' + (['alumni', 'pelatih', 'pembina'].indexOf(m.category) + 10) + m.category;
const grpName = m => m.category === 'anggota' || !m.category ? (m.gen ? 'Angkatan ' + m.gen : 'Anggota (angkatan belum diisi)') : (KAT[m.category] || m.category);
function groupAtt(ps, sOf) {
  const g = {};
  ps.forEach(m => { const k = grpKey(m); const r = g[k] || (g[k] = { k, name: grpName(m), ms: [], n: 0, H: 0, hL: 0, hP: 0, I: 0, S: 0, A: 0, B: 0 }); r.ms.push(m); r.n++; const s = sOf(m); if (s === 'H') { r.H++; r[m.gender === 'P' ? 'hP' : 'hL']++; } else if (s) r[s]++; else r.B++; });
  return Object.values(g).sort((a, b) => a.k.localeCompare(b.k));
}
function schoolAtt(items) {
  const g = {};
  items.forEach(({ m, s }) => { const k = m.schoolId || ''; const r = g[k] || (g[k] = { k, reg: m.regionId, nL: 0, nP: 0, hL: 0, hP: 0, I: 0, S: 0, A: 0 }); const sx = m.gender === 'P' ? 'P' : 'L'; r['n' + sx]++; if (s === 'H') r['h' + sx]++; else if (s) r[s]++; });
  const rows = Object.values(g).sort((a, b) => (a.k ? schName(a.k) : 'zzz').localeCompare(b.k ? schName(b.k) : 'zzz'));
  const t = rows.reduce((a, r) => { ['nL', 'nP', 'hL', 'hP', 'I', 'S', 'A'].forEach(x => a[x] += r[x]); return a; }, { nL: 0, nP: 0, hL: 0, hP: 0, I: 0, S: 0, A: 0 });
  return {
    count: rows.filter(r => r.k).length, t,
    section: { heading: 'Rekap kehadiran per sekolah/unit', note: `Jumlah sekolah/unit: ${rows.filter(r => r.k).length}. L = laki-laki, P = perempuan.`,
      head: ['No', 'Sekolah/unit', 'Kecamatan', 'Peserta L', 'Peserta P', 'Jml peserta', 'Hadir L', 'Hadir P', 'Jml hadir', 'Izin', 'Sakit', 'Alpa', '% Hadir'],
      body: rows.map((r, i) => [i + 1, r.k ? schName(r.k) : 'Tanpa sekolah', regName(r.reg), r.nL, r.nP, r.nL + r.nP, r.hL, r.hP, r.hL + r.hP, r.I, r.S, r.A, pct(r.hL + r.hP, r.nL + r.nP)]),
      foot: ['', 'Jumlah', '', t.nL, t.nP, t.nL + t.nP, t.hL, t.hP, t.hL + t.hP, t.I, t.S, t.A, pct(t.hL + t.hP, t.nL + t.nP)],
      cols: Object.fromEntries([[0, { halign: 'center', cellWidth: 9 }], [1, { fontStyle: 'bold' }], ...[3, 4, 5, 6, 7, 9, 10, 11].map(i => [i, { halign: 'center' }]), [8, { halign: 'center', fontStyle: 'bold' }], [12, { halign: 'center', fontStyle: 'bold' }]]) }
  };
}

// 2. Absensi satu kegiatan
function gaSection(ga) {
  const t = ga.reduce((a, g) => { ['n', 'H', 'hL', 'hP', 'I', 'S', 'A', 'B'].forEach(x => a[x] += g[x]); return a; }, { n: 0, H: 0, hL: 0, hP: 0, I: 0, S: 0, A: 0, B: 0 });
  return { heading: 'Rekap kehadiran per angkatan / kategori', head: ['No', 'Angkatan / kategori', 'Peserta', 'Hadir L', 'Hadir P', 'Jml hadir', 'Izin', 'Sakit', 'Alpa', '% Hadir'],
    body: ga.map((g, i) => [i + 1, g.name, g.n, g.hL, g.hP, g.H, g.I, g.S, g.A, pct(g.H, g.n)]), foot: ['', 'Jumlah', t.n, t.hL, t.hP, t.H, t.I, t.S, t.A, pct(t.H, t.n)],
    cols: Object.fromEntries([[0, { halign: 'center', cellWidth: 9 }], [1, { fontStyle: 'bold' }], ...[2, 3, 4, 6, 7, 8].map(i => [i, { halign: 'center' }]), [5, { halign: 'center', fontStyle: 'bold' }], [9, { halign: 'center', fontStyle: 'bold' }]]) };
}
function pdfEvent(e) {
  const st = evState(e), recs = get('attendance', e.id)?.recs || {};
  const ps = participants(e).filter(m => U.role === 'personel' ? m.id === U.memberId : scopeMembers().some(x => x.id === m.id)).sort((a, b) => schName(a.schoolId).localeCompare(schName(b.schoolId)) || sortName(a, b));
  const sOf = m => recs[m.id]?.s || (st === 'selesai' ? 'A' : '');
  const cnt = k => ps.filter(m => sOf(m) === k).length;
  const belum = ps.filter(m => !sOf(m)).length;
  const sa = schoolAtt(ps.map(m => ({ m, s: sOf(m) }))), ga = groupAtt(ps, sOf);
  return pdfReport({
    title: 'Daftar Hadir Kegiatan', subtitle: e.title, file: 'absensi_' + norm(e.title).replace(/[^a-z0-9]+/g, '_').slice(0, 30),
    info: [['Nama kegiatan', e.title], ['Hari, tanggal', (pdate(e.date) ? ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'][pdate(e.date).getDay()] + ', ' : '') + fdate(e.date)], ['Waktu', `${e.start || '-'} – ${e.end || '-'} WIB`], ['Lokasi', e.location || '-'], ['Peserta sasaran', targetLabel(e.target) + (e.cats?.length ? ' (' + e.cats.map(k => KAT[k]).join(', ') + ')' : '')], ['Status kegiatan', EVS[st][0]], ...(e.desc ? [['Keterangan', e.desc]] : [])],
    summary: [['Jumlah sekolah/unit', sa.count], ['Total peserta', ps.length], ['Hadir', cnt('H')], ['Hadir laki-laki', sa.t.hL], ['Hadir perempuan', sa.t.hP], ['Izin', cnt('I')], ['Sakit', cnt('S')], ['Tanpa keterangan', cnt('A')], ...(belum ? [['Belum tercatat', belum]] : []), ['Persentase hadir', pct(cnt('H'), ps.length)]],
    landscape: true,
    sections: [gaSection(ga), sa.section, ...ga.map((g, gi) => ({ heading: `Daftar hadir — ${g.name} (${g.n} orang, hadir ${g.H})`, head: ['No', 'Nama', 'NRA', 'Sekolah/unit', 'Kecamatan', 'Kehadiran', 'Waktu dicatat', 'Cara'],
      body: g.ms.map((m, i) => { const r = recs[m.id], s = sOf(m); return [i + 1, m.name, m.nia || '-', schName(m.schoolId), regName(m.regionId), s ? ABS[s][0] : 'Belum tercatat', r ? fdt(r.t) : '-', r?.via || (s === 'A' && !r ? 'otomatis' : '-')]; }),
      cols: { 0: { halign: 'center', cellWidth: 9 }, 1: { fontStyle: 'bold' }, 5: { halign: 'center' } },
      color: (i, v) => i === 5 ? ABS_COLOR[v] : null,
      note: gi === 0 && st === 'selesai' ? 'Peserta yang tidak memiliki catatan saat kegiatan selesai dihitung "Tanpa Keterangan".' : '' }))],
    signers: [['Mengetahui,', 'Koordinator Umum PASKIBRA Kab. Kuningan', ''], ['Kuningan, ' + fdate(today()), 'Penanggung jawab kegiatan', U?.name || '']]
  });
}

// 3. Rekap absensi semua kegiatan (sesuai cakupan & filter laporan)
function pdfAttendance(ms, filterText) {
  const evs = scopeEvents().filter(e => evState(e) !== 'akan').sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const ids = new Set(ms.map(m => m.id)), per = {}, items = [];
  const rows = evs.map((e, i) => {
    const st = evState(e), r = get('attendance', e.id)?.recs || {}, p = participants(e).filter(m => ids.has(m.id));
    const k = { H: 0, I: 0, S: 0, A: 0 };
    p.forEach(m => { const s = r[m.id]?.s || (st === 'selesai' ? 'A' : ''); if (s) k[s]++; items.push({ m, s }); const x = per[m.id] || (per[m.id] = { m, n: 0, H: 0, I: 0, S: 0, A: 0 }); x.n++; if (s) x[s]++; });
    return [i + 1, fdate(e.date), e.title, e.location || '-', p.length, k.H, k.I, k.S, k.A, pct(k.H, p.length)];
  });
  const tot = i => rows.reduce((s, r) => s + r[i], 0);
  const people = Object.values(per).sort((a, b) => sortName(a.m, b.m));
  const sa = schoolAtt(items); sa.section.heading = 'Rekap kehadiran per sekolah/unit (akumulasi semua kegiatan)';
  return pdfReport({
    title: 'Rekapitulasi Absensi Kegiatan', subtitle: scopeLabel(), landscape: true, file: 'rekap_absensi',
    info: [['Cakupan', scopeLabel()], ['Filter personel', filterText || 'Semua data'], ['Jumlah kegiatan', rows.length + ' kegiatan (berlangsung & selesai)']],
    summary: [['Kegiatan', rows.length], ['Jumlah sekolah/unit', sa.count], ['Total undangan', tot(4)], ['Hadir', tot(5)], ['Hadir laki-laki', sa.t.hL], ['Hadir perempuan', sa.t.hP], ['Izin', tot(6)], ['Sakit', tot(7)], ['Tanpa keterangan', tot(8)], ['Rata-rata hadir', pct(tot(5), tot(4))]],
    sections: [
      { heading: 'Rekap per kegiatan', head: ['No', 'Tanggal', 'Kegiatan', 'Lokasi', 'Peserta', 'Hadir', 'Izin', 'Sakit', 'Alpa', '% Hadir'], body: rows, foot: ['', '', 'Jumlah', '', tot(4), tot(5), tot(6), tot(7), tot(8), pct(tot(5), tot(4))], cols: { 0: { halign: 'center', cellWidth: 9 }, 1: { cellWidth: 28 }, 2: { fontStyle: 'bold' }, 4: { halign: 'center' }, 5: { halign: 'center' }, 6: { halign: 'center' }, 7: { halign: 'center' }, 8: { halign: 'center' }, 9: { halign: 'center', fontStyle: 'bold' } } },
      sa.section,
      { heading: 'Rekap kehadiran per personel', head: ['No', 'Nama', 'NRA', 'Sekolah/unit', 'Kecamatan', 'Diundang', 'Hadir', 'Izin', 'Sakit', 'Alpa', '% Hadir'], body: people.map((x, i) => [i + 1, x.m.name, x.m.nia || '-', schName(x.m.schoolId), regName(x.m.regionId), x.n, x.H, x.I, x.S, x.A, pct(x.H, x.n)]),
        cols: { 0: { halign: 'center', cellWidth: 9 }, 1: { fontStyle: 'bold' }, 5: { halign: 'center' }, 6: { halign: 'center' }, 7: { halign: 'center' }, 8: { halign: 'center' }, 9: { halign: 'center' }, 10: { halign: 'center', fontStyle: 'bold' } },
        color: (i, v) => i === 10 && v !== '-' ? (parseInt(v) >= 75 ? PDF_OK : parseInt(v) < 50 ? PDF_RED : PDF_WARN) : null }
    ]
  });
}

// 4. Keuangan iuran
function pdfFinanceDialog(ms) {
  const y0 = new Date().getFullYear() + '-01-01';
  modal('Laporan keuangan (PDF)', `<form class="grid"><div class="fg"><label class="f">Dari tanggal<input type="date" name="a" value="${y0}" required></label><label class="f">Sampai tanggal<input type="date" name="b" value="${today()}" required></label></div>
   <label class="chk"><input type="checkbox" name="arr" checked> Sertakan daftar tunggakan per personel</label>
   <p class="small mute">Rincian pembayaran memakai tanggal bayar dalam rentang di atas. Rekap per iuran dan tunggakan menghitung seluruh pembayaran yang sudah diterima.</p>
   <button class="btn">${ic('down')} Unduh PDF</button></form>`, (b, close) => {
    $('form', b).onsubmit = e => { e.preventDefault(); const fd = new FormData(e.target); close(); pdfFinance(ms, fd.get('a'), fd.get('b'), !!fd.get('arr')); };
  });
}
function pdfFinance(ms, from, to, withArr) {
  const ids = new Set(ms.map(m => m.id));
  const dues = all('dues').sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate)));
  const pays = all('payments').filter(p => ids.has(p.memberId));
  const inRange = pays.filter(p => p.date >= from && p.date <= to).sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const ok = inRange.filter(p => p.status === 'diterima'), wait = inRange.filter(p => p.status === 'menunggu'), rej = inRange.filter(p => p.status === 'ditolak');
  const sumP = a => a.reduce((s, p) => s + +p.amount, 0);
  const arr = [];
  const dueRows = dues.map((d, i) => {
    const tg = ms.filter(m => matchTarget(m, d.target) && m.status !== 'nonaktif'); let l = 0, kurang = 0;
    const masuk = sumP(pays.filter(p => p.dueId === d.id && p.status === 'diterima'));
    tg.forEach(m => { const s = payStatus(d, m); if (s.lunas) l++; else { kurang += +d.amount - s.paid; if (d.dueDate <= to) arr.push([m, d, +d.amount - s.paid, s.pending]); } });
    return [i + 1, d.name, d.period || '-', rp(d.amount), fdate(d.dueDate), tg.length, l, tg.length - l, rp(masuk), rp(kurang), masuk, kurang];
  });
  const byMethod = ['tunai', 'transfer'].map(k => [k === 'tunai' ? 'Tunai' : 'Transfer', ok.filter(p => p.method === k).length, rp(sumP(ok.filter(p => p.method === k)))]);
  arr.sort((a, b) => regName(a[0].regionId).localeCompare(regName(b[0].regionId)) || sortName(a[0], b[0]));
  const sections = [
    { heading: 'Rekap per jenis iuran', head: ['No', 'Iuran', 'Periode', 'Nominal', 'Jatuh tempo', 'Sasaran', 'Lunas', 'Belum', 'Pemasukan', 'Kekurangan'], body: dueRows.map(r => r.slice(0, 10)), foot: ['', 'Jumlah', '', '', '', dueRows.reduce((s, r) => s + r[5], 0), dueRows.reduce((s, r) => s + r[6], 0), dueRows.reduce((s, r) => s + r[7], 0), rp(dueRows.reduce((s, r) => s + r[10], 0)), rp(dueRows.reduce((s, r) => s + r[11], 0))],
      cols: { 0: { halign: 'center', cellWidth: 9 }, 1: { fontStyle: 'bold' }, 3: { halign: 'right' }, 5: { halign: 'center' }, 6: { halign: 'center' }, 7: { halign: 'center' }, 8: { halign: 'right' }, 9: { halign: 'right' } } },
    { heading: `Rincian pembayaran ${fdate(from)} s.d. ${fdate(to)}`, head: ['No', 'Tanggal', 'No. kuitansi', 'Nama', 'NRA', 'Sekolah/unit', 'Iuran', 'Metode', 'Status', 'Jumlah'],
      body: inRange.map((p, i) => { const m = get('members', p.memberId) || {}, d = get('dues', p.dueId) || {}; return [i + 1, fdate(p.date), p.receiptNo || '-', m.name || '-', m.nia || '-', schName(m.schoolId), [d.name, d.period].filter(Boolean).join(' ') || '-', p.method === 'transfer' ? 'Transfer' : 'Tunai', p.status === 'diterima' ? 'Diterima' : p.status === 'menunggu' ? 'Menunggu' : 'Ditolak', rp(p.amount)]; }),
      foot: ['', '', '', 'Total diterima', '', '', '', '', '', rp(sumP(ok))],
      cols: { 0: { halign: 'center', cellWidth: 9 }, 1: { cellWidth: 30 }, 3: { fontStyle: 'bold' }, 9: { halign: 'right' } },
      color: (i, v) => i === 8 ? (v === 'Diterima' ? PDF_OK : v === 'Menunggu' ? PDF_WARN : PDF_RED) : null },
    { heading: 'Pemasukan menurut metode', head: ['Metode', 'Jumlah transaksi', 'Nilai'], body: byMethod, foot: ['Total', ok.length, rp(sumP(ok))], cols: { 1: { halign: 'center' }, 2: { halign: 'right' } } }
  ];
  if (withArr) sections.push({ heading: 'Daftar tunggakan', note: 'Personel yang belum lunas untuk iuran yang jatuh tempo sampai ' + fdate(to) + '.', head: ['No', 'Nama', 'NRA', 'Sekolah/unit', 'Kecamatan', 'Iuran', 'Jatuh tempo', 'Kekurangan', 'Keterangan'],
    body: arr.map(([m, d, k, pend], i) => [i + 1, m.name, m.nia || '-', schName(m.schoolId), regName(m.regionId), [d.name, d.period].filter(Boolean).join(' '), fdate(d.dueDate), rp(k), pend ? 'Menunggu verifikasi' : 'Belum bayar']),
    foot: ['', 'Jumlah', '', '', '', '', '', rp(arr.reduce((s, x) => s + x[2], 0)), ''],
    cols: { 0: { halign: 'center', cellWidth: 9 }, 1: { fontStyle: 'bold' }, 7: { halign: 'right' } },
    color: (i, v) => i === 8 ? (v === 'Belum bayar' ? PDF_RED : PDF_WARN) : null });
  return pdfReport({
    title: 'Laporan Keuangan Iuran', subtitle: `Periode ${fdate(from)} s.d. ${fdate(to)}`, landscape: true, file: 'laporan_keuangan',
    info: [['Cakupan', scopeLabel()], ['Periode', `${fdate(from)} s.d. ${fdate(to)}`], ['Personel tercakup', ms.length + ' orang']],
    summary: [['Pemasukan diterima', rp(sumP(ok))], ['Transaksi diterima', ok.length], ['Menunggu verifikasi', rp(sumP(wait)) + ' (' + wait.length + ')'], ['Ditolak', rej.length], ['Total tunggakan', rp(arr.reduce((s, x) => s + x[2], 0))]],
    sections,
    signers: [['Mengetahui,', 'Koordinator Umum PASKIBRA Kab. Kuningan', ''], ['Kuningan, ' + fdate(today()), 'Bendahara', U?.role === 'bendahara' ? U.name : '']]
  });
}

/* ----- Buku Kas ----- */
const KAS_IN = ['Saldo awal', 'Donasi / sumbangan', 'Sponsor', 'Dana hibah / bantuan', 'Hasil usaha', 'Lainnya'];
const KAS_OUT = ['Konsumsi', 'Transportasi', 'Perlengkapan / seragam', 'ATK & cetak', 'Kegiatan / latihan', 'Sewa tempat', 'Honor pelatih', 'Lainnya'];
const KAS_IURAN = 'Iuran anggota';
// Semua baris kas: catatan manual + penerimaan iuran (digabung per hari), urut tanggal, dengan saldo berjalan
function kasLedger() {
  const rows = all('cash').map(c => ({ ...c, amount: +c.amount || 0 }));
  const byDay = {};
  all('payments').filter(p => p.status === 'diterima').forEach(p => { const d = p.date || (p.verAt || '').slice(0, 10); (byDay[d] || (byDay[d] = [])).push(p); });
  Object.entries(byDay).forEach(([d, ps]) => rows.push({ id: 'iuran:' + d, auto: true, date: d, type: 'masuk', cat: KAS_IURAN, desc: `Penerimaan iuran anggota (${ps.length} transaksi)`, amount: ps.reduce((s, p) => s + +p.amount, 0), pays: ps }));
  rows.sort((a, b) => String(a.date).localeCompare(String(b.date)) || (a.cat === 'Saldo awal' ? -1 : b.cat === 'Saldo awal' ? 1 : 0) || (a.auto ? 1 : 0) - (b.auto ? 1 : 0) || String(a.createdAt || '').localeCompare(String(b.createdAt || '')));
  let bal = 0; rows.forEach(r => { bal += r.type === 'masuk' ? r.amount : -r.amount; r.bal = bal; });
  return rows;
}
function kasFiltered(f) {
  const all_ = kasLedger(), q = norm(f.q);
  const before = all_.filter(r => r.date < f.from), opening = before.length ? before[before.length - 1].bal : 0;
  const inRange = all_.filter(r => r.date >= f.from && r.date <= f.to);
  const shown = inRange.filter(r => (!f.type || r.type === f.type) && (!f.cat || r.cat === f.cat) && (!q || norm(r.desc).includes(q) || norm(r.ref).includes(q) || norm(r.cat).includes(q)));
  const sum = (a, t) => a.filter(r => r.type === t).reduce((s, r) => s + r.amount, 0);
  const masuk = sum(inRange, 'masuk'), keluar = sum(inRange, 'keluar');
  const cats = t => { const o = {}; inRange.filter(r => r.type === t).forEach(r => o[r.cat] = (o[r.cat] || 0) + r.amount); return Object.entries(o).sort((a, b) => b[1] - a[1]); };
  return { all: all_, opening, inRange, shown, masuk, keluar, closing: opening + masuk - keluar, iuran: inRange.filter(r => r.cat === KAS_IURAN).reduce((s, r) => s + r.amount, 0), catIn: cats('masuk'), catOut: cats('keluar'), saldo: all_.length ? all_[all_.length - 1].bal : 0 };
}
VIEWS.kas = el => {
  if (!isKab()) { el.innerHTML = '<div class="card empty">Tidak berwenang</div>'; return; }
  const f = tab.kas || (tab.kas = { from: new Date().getFullYear() + '-01-01', to: today(), type: '', cat: '', q: '' });
  const k = kasFiltered(f), w = can.cash();
  const o = (v, l, cur) => `<option value="${esc(v)}" ${cur === v ? 'selected' : ''}>${esc(l)}</option>`;
  el.innerHTML = `<div class="ph"><div><h1>Buku Kas</h1><p class="mute">Pemasukan dan pengeluaran kas organisasi${w ? '' : ' · hanya bendahara yang dapat mencatat'}</p></div>
   <div class="row"><button class="btn ghost" id="kx">${ic('down')} Excel</button><button class="btn ghost" id="kp">${ic('down')} PDF</button>${w ? `<button class="btn" id="kin">${ic('plus')} Pemasukan</button><button class="btn gold" id="kout">${ic('plus')} Pengeluaran</button>` : ''}</div></div>
  <div class="stats"><div class="stat hl"><span>Saldo kas saat ini</span><b>${rp(k.saldo)}</b><span>seluruh catatan</span></div><div class="stat"><span>Pemasukan periode ini</span><b style="color:var(--ok)">${rp(k.masuk)}</b><span>${rp(k.iuran)} dari iuran</span></div><div class="stat"><span>Pengeluaran periode ini</span><b style="color:var(--red)">${rp(k.keluar)}</b></div><div class="stat"><span>Saldo akhir periode</span><b>${rp(k.closing)}</b><span>saldo awal ${rp(k.opening)}</span></div></div>
  <div class="card filters"><label class="f" style="min-width:150px">Dari<input type="date" id="kf1" value="${esc(f.from)}"></label><label class="f" style="min-width:150px">Sampai<input type="date" id="kf2" value="${esc(f.to)}"></label>
   <label class="f">Jenis<select id="kft">${o('', 'Semua', f.type)}${o('masuk', 'Pemasukan', f.type)}${o('keluar', 'Pengeluaran', f.type)}</select></label>
   <label class="f">Kategori<select id="kfc">${o('', 'Semua kategori', f.cat)}${[KAS_IURAN, ...KAS_IN, ...KAS_OUT.filter(x => x !== 'Lainnya')].map(c => o(c, c, f.cat)).join('')}</select></label>
   <label class="f">Cari<input type="search" id="kfq" placeholder="Uraian atau no. bukti" value="${esc(f.q)}"></label></div>
  <div class="card" style="padding:6px 8px"><div class="scroll"><table class="stack"><thead><tr><th>Tanggal</th><th>Uraian</th><th class="num">Pemasukan</th><th class="num">Pengeluaran</th><th class="num">Saldo</th><th></th></tr></thead><tbody>
   <tr><td>${fdate(f.from)}</td><td><i class="mute">Saldo awal periode</i></td><td></td><td></td><td class="num"><b>${rp(k.opening)}</b></td><td></td></tr>
   ${k.shown.map(r => `<tr><td>${fdate(r.date)}</td><td><b>${esc(r.desc || r.cat)}</b><br><span class="small mute">${pill(r.cat, r.auto ? 'p-nav' : r.type === 'masuk' ? 'p-ok' : 'p-bad')}${r.ref ? ' · No. ' + esc(r.ref) : ''}${r.method ? ' · ' + esc(r.method) : ''}${r.proof ? ' · ' + fileLink(r.proof) : ''}</span></td><td class="num" style="color:var(--ok)">${r.type === 'masuk' ? rp(r.amount) : ''}</td><td class="num" style="color:var(--red)">${r.type === 'keluar' ? rp(r.amount) : ''}</td><td class="num">${rp(r.bal)}</td><td>${r.auto ? `<button class="btn ghost sm" data-kd="${esc(r.id)}">Rincian</button>` : w ? `<button class="btn ghost sm" data-ke="${esc(r.id)}">Ubah</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="6"><div class="empty">Belum ada catatan kas pada periode ini</div></td></tr>'}
   </tbody><tfoot><tr><th></th><th>Jumlah periode ini</th><th class="num">${rp(k.masuk)}</th><th class="num">${rp(k.keluar)}</th><th class="num">${rp(k.closing)}</th><th></th></tr></tfoot></table></div></div>
  <div class="grid g2"><section class="card"><h2>Pemasukan per kategori</h2><table style="margin-top:8px"><tbody>${k.catIn.map(([c, v]) => `<tr><td>${esc(c)}</td><td class="num">${rp(v)}</td></tr>`).join('') || '<tr><td><div class="empty">-</div></td></tr>'}</tbody></table></section>
   <section class="card"><h2>Pengeluaran per kategori</h2><table style="margin-top:8px"><tbody>${k.catOut.map(([c, v]) => `<tr><td>${esc(c)}</td><td class="num">${rp(v)}</td></tr>`).join('') || '<tr><td><div class="empty">-</div></td></tr>'}</tbody></table></section></div>`;
  const upd = (key, v) => { f[key] = v; render(); };
  $('#kf1').onchange = e => upd('from', e.target.value || f.from); $('#kf2').onchange = e => upd('to', e.target.value || f.to);
  $('#kft').onchange = e => upd('type', e.target.value); $('#kfc').onchange = e => upd('cat', e.target.value);
  let tm; $('#kfq').oninput = e => { clearTimeout(tm); tm = setTimeout(() => { f.q = e.target.value; render(); const x = $('#kfq'); x.focus(); x.setSelectionRange(x.value.length, x.value.length); }, 250); };
  $('#kin') && ($('#kin').onclick = () => kasForm({ type: 'masuk' }));
  $('#kout') && ($('#kout').onclick = () => kasForm({ type: 'keluar' }));
  $$('[data-ke]', el).forEach(b => b.onclick = () => kasForm(get('cash', b.dataset.ke)));
  $$('[data-kd]', el).forEach(b => b.onclick = () => { const r = k.all.find(x => x.id === b.dataset.kd); if (!r) return; modal('Penerimaan iuran ' + fdate(r.date), `<div class="scroll"><table><thead><tr><th>Nama</th><th>Iuran</th><th>Kuitansi</th><th class="num">Jumlah</th></tr></thead><tbody>${r.pays.map(p => `<tr><td>${esc(get('members', p.memberId)?.name || '-')}</td><td>${esc([get('dues', p.dueId)?.name, get('dues', p.dueId)?.period].filter(Boolean).join(' '))}</td><td>${esc(p.receiptNo || '-')}</td><td class="num">${rp(p.amount)}</td></tr>`).join('')}</tbody><tfoot><tr><th colspan="3">Jumlah</th><th class="num">${rp(r.amount)}</th></tr></tfoot></table></div><p class="small mute">Penerimaan iuran tercatat otomatis dari menu Iuran. Untuk mengubahnya, ubah data pembayaran di menu Iuran.</p>`); });
  const rowsX = () => [{ Tanggal: f.from, Uraian: 'Saldo awal periode', Kategori: '', Pemasukan: '', Pengeluaran: '', Saldo: k.opening }, ...k.shown.map(r => ({ Tanggal: r.date, Uraian: r.desc || r.cat, Kategori: r.cat, 'No. bukti': r.ref || '', Metode: r.method || '', Pemasukan: r.type === 'masuk' ? r.amount : '', Pengeluaran: r.type === 'keluar' ? r.amount : '', Saldo: r.bal }))];
  $('#kx').onclick = () => exportX('buku_kas', rowsX());
  $('#kp').onclick = () => pdfKas(f, k);
};
function kasForm(c) {
  const isNew = !c.id, t = c.type, cats = t === 'masuk' ? KAS_IN : KAS_OUT;
  modal((isNew ? 'Catat ' : 'Ubah ') + (t === 'masuk' ? 'pemasukan' : 'pengeluaran'), `<form class="grid">
   <div class="fg"><label class="f">Tanggal<input type="date" name="date" value="${esc(c.date || today())}" required></label>
   <label class="f">Kategori<select name="cat">${cats.map(x => `<option ${c.cat === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
   <label class="f">Jumlah (Rp)<input type="number" name="amount" min="1" step="1" value="${esc(c.amount || '')}" required></label>
   <label class="f">Metode<select name="method">${['Tunai', 'Transfer bank'].map(x => `<option ${c.method === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label></div>
   <label class="f">Uraian<input type="text" name="desc" value="${esc(c.desc || '')}" required maxlength="200" placeholder="${t === 'masuk' ? 'mis. Sumbangan alumni angkatan 2015' : 'mis. Konsumsi latihan gabungan'}"></label>
   <div class="fg"><label class="f">No. bukti / nota (opsional)<input type="text" name="ref" value="${esc(c.ref || '')}" maxlength="60"></label>
   <label class="f">Lampiran bukti (foto/PDF)<input type="file" name="proof" accept="image/*,.pdf"></label></div>
   ${c.proof ? `<p class="small mute" style="margin:0">Bukti saat ini: ${fileLink(c.proof)}</p>` : ''}
   <label class="f">Catatan<input type="text" name="note" value="${esc(c.note || '')}" maxlength="300"></label>
   <p class="small mute" style="margin:0">Penerimaan iuran anggota tidak perlu dicatat di sini karena sudah masuk otomatis dari menu Iuran.</p>
   <div class="row" style="justify-content:space-between">${!isNew ? '<button type="button" class="btn ghost" id="kdel" style="color:var(--red)">Hapus</button>' : '<span></span>'}<button class="btn">Simpan</button></div></form>`, (b, close) => {
    $('form', b).onsubmit = async e => {
      e.preventDefault(); const fd = new FormData(e.target); const bt = $('form button.btn:not(.ghost)', b); bt.disabled = true;
      const pr = await uploadFile(fd.get('proof'));
      const id = c.id || uid();
      const rec = { type: t, date: fd.get('date'), cat: fd.get('cat'), amount: +fd.get('amount'), method: fd.get('method'), desc: fd.get('desc').trim(), ref: fd.get('ref').trim(), note: fd.get('note').trim(), proof: pr || c.proof || null, by: c.by || U.id, createdAt: c.createdAt || nowIso(), ...(isNew ? {} : { editedBy: U.id, editedAt: nowIso() }) };
      St.set('cash', id, rec); audit(isNew ? 'create' : 'update', 'cash', id, `${t === 'masuk' ? 'pemasukan' : 'pengeluaran'} ${rp(rec.amount)} · ${rec.desc}`); close(); toast('Catatan kas disimpan');
    };
    $('#kdel', b) && ($('#kdel', b).onclick = async () => { close(); if (await confirmBox(`Hapus catatan "${c.desc}" sebesar ${rp(c.amount)}?`, 'Hapus')) { St.del('cash', c.id); audit('delete', 'cash', c.id, `${c.type} ${rp(c.amount)} · ${c.desc}`); toast('Catatan dihapus'); } });
  });
}
function pdfKas(f, k) {
  const flt = [f.type && (f.type === 'masuk' ? 'Pemasukan saja' : 'Pengeluaran saja'), f.cat && 'Kategori ' + f.cat, f.q && 'Pencarian "' + f.q + '"'].filter(Boolean).join(', ');
  return pdfReport({
    title: 'Laporan Buku Kas', subtitle: `Periode ${fdate(f.from)} s.d. ${fdate(f.to)}`, landscape: true, file: 'buku_kas',
    info: [['Periode', `${fdate(f.from)} s.d. ${fdate(f.to)}`], ['Filter', flt || 'Semua catatan'], ['Saldo kas saat ini', rp(k.saldo)]],
    summary: [['Saldo awal', rp(k.opening)], ['Pemasukan', rp(k.masuk)], ['Dari iuran', rp(k.iuran)], ['Pengeluaran', rp(k.keluar)], ['Saldo akhir', rp(k.closing)]],
    sections: [
      { heading: 'Buku kas', head: ['No', 'Tanggal', 'Uraian', 'Kategori', 'No. bukti', 'Pemasukan', 'Pengeluaran', 'Saldo'],
        body: [['', fdate(f.from), { content: 'Saldo awal periode', styles: { fontStyle: 'italic' } }, '', '', '', '', rp(k.opening)], ...k.shown.map((r, i) => [i + 1, fdate(r.date), r.desc || r.cat, r.cat, r.ref || '-', r.type === 'masuk' ? rp(r.amount) : '', r.type === 'keluar' ? rp(r.amount) : '', rp(r.bal)])],
        foot: ['', '', 'Jumlah periode ini', '', '', rp(k.masuk), rp(k.keluar), rp(k.closing)],
        cols: { 0: { halign: 'center', cellWidth: 9 }, 1: { cellWidth: 30 }, 2: { fontStyle: 'bold' }, 5: { halign: 'right' }, 6: { halign: 'right' }, 7: { halign: 'right', fontStyle: 'bold' } },
        color: (i, v) => i === 5 && v ? PDF_OK : i === 6 && v ? PDF_RED : null },
      { heading: 'Rekap pemasukan per kategori', head: ['Kategori', 'Jumlah'], body: k.catIn.map(([c, v]) => [c, rp(v)]), foot: ['Total pemasukan', rp(k.masuk)], cols: { 1: { halign: 'right' } } },
      { heading: 'Rekap pengeluaran per kategori', head: ['Kategori', 'Jumlah'], body: k.catOut.map(([c, v]) => [c, rp(v)]), foot: ['Total pengeluaran', rp(k.keluar)], cols: { 1: { halign: 'right' } } }
    ],
    signers: [['Mengetahui,', 'Koordinator Umum PASKIBRA Kab. Kuningan', ''], ['Kuningan, ' + fdate(today()), 'Bendahara', U?.role === 'bendahara' ? U.name : '']]
  });
}

/* ----- Surat & arsip ----- */
const canSeeLetter = l => isAdm() || U.role === 'sekretaris' || (l.access === 'kab' && isKab()) || l.access === 'admin';
VIEWS.surat = el => {
  const q = norm(tab.sq || ''), fk = tab.sk || '', ft = tab.st || '';
  const ls = all('letters').filter(canSeeLetter).filter(l => (!q || norm(l.no + l.subject + l.party).includes(q)) && (!fk || l.category === fk) && (!ft || l.type === ft)).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  el.innerHTML = `<div class="ph"><div><h1>Surat & Arsip</h1><p class="mute">${ls.length} dokumen</p></div>${can.letters() ? `<div class="row"><button class="btn ghost" id="rk">Rekap (PDF)</button><button class="btn ghost" id="tpl">Buat surat (PDF)</button><button class="btn gold" id="nl">${ic('plus')} Catat surat/dokumen</button></div>` : ''}</div>
  <div class="card filters"><input type="search" id="sq" placeholder="Cari nomor, perihal, pengirim/penerima" value="${esc(tab.sq || '')}" aria-label="Cari"><select id="sk" aria-label="Kategori"><option value="">Semua kategori</option>${SURAT_KAT.map(k => `<option ${fk === k ? 'selected' : ''}>${k}</option>`).join('')}</select><select id="st2" aria-label="Jenis"><option value="">Masuk & keluar</option><option value="masuk" ${ft === 'masuk' ? 'selected' : ''}>Surat masuk</option><option value="keluar" ${ft === 'keluar' ? 'selected' : ''}>Surat keluar</option><option value="arsip" ${ft === 'arsip' ? 'selected' : ''}>Arsip/dokumen</option></select></div>
  <div class="card" style="padding:6px 8px"><div class="scroll"><table class="stack"><thead><tr><th>Tanggal</th><th>Nomor</th><th>Perihal</th><th>Jenis</th><th>Kategori</th><th>Pengirim/penerima</th><th>Berkas</th><th>Akses</th><th></th></tr></thead><tbody>${ls.map(l => `<tr><td>${fdate(l.date)}</td><td>${esc(l.no || '-')}</td><td><b>${esc(l.subject)}</b></td><td>${pill(l.type === 'masuk' ? 'Masuk' : l.type === 'keluar' ? 'Keluar' : 'Arsip', l.type === 'masuk' ? 'p-nav' : l.type === 'keluar' ? 'p-gold' : '')}</td><td>${esc(l.category)}</td><td>${esc(l.party || '-')}</td><td>${fileLink(l.file)}</td><td class="small">${esc(AKSES[l.access] || '-')}</td><td>${can.letters() ? `<button class="btn ghost sm" data-el="${esc(l.id)}">Ubah</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="9"><div class="empty">Belum ada surat atau arsip</div></td></tr>'}</tbody></table></div></div>`;
  let tmr; $('#sq').oninput = e => { clearTimeout(tmr); tmr = setTimeout(() => { tab.sq = e.target.value; render(); const f = $('#sq'); f.focus(); f.setSelectionRange(f.value.length, f.value.length); }, 250); };
  $('#sk').onchange = e => { tab.sk = e.target.value; render(); }; $('#st2').onchange = e => { tab.st = e.target.value; render(); };
  $('#nl') && ($('#nl').onclick = () => letterForm());
  $$('[data-el]', el).forEach(x => x.onclick = () => letterForm(get('letters', x.dataset.el)));
  $('#tpl') && ($('#tpl').onclick = templates);
  $('#rk') && ($('#rk').onclick = rekapSurat);
};
function nextLetterNo(cat) { const d = new Date(), y = d.getFullYear(); const n = all('letters').filter(l => l.type === 'keluar' && String(l.date).startsWith(y)).length + 1; const code = { Undangan: 'UND', 'Surat Tugas': 'ST', SK: 'SK', Pemberitahuan: 'PEMB' }[cat] || 'SEK'; return `${pad(n, 3)}/PASKIBRA-KNG/${ROMAN[d.getMonth()]}/${y}`; }
function letterForm(l = { type: 'keluar', category: 'Undangan', date: today(), access: 'kab' }) {
  modal(l.id ? 'Ubah surat/dokumen' : 'Catat surat/dokumen', `<form class="grid"><div class="fg"><label class="f">Jenis<select name="type"><option value="keluar" ${l.type === 'keluar' ? 'selected' : ''}>Surat keluar</option><option value="masuk" ${l.type === 'masuk' ? 'selected' : ''}>Surat masuk</option><option value="arsip" ${l.type === 'arsip' ? 'selected' : ''}>Arsip/dokumen</option></select></label><label class="f">Kategori<select name="category">${SURAT_KAT.map(k => `<option ${l.category === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label><label class="f">Tanggal<input type="date" name="date" value="${esc(l.date)}" required></label>
  <label class="f">Nomor surat<span class="row" style="flex-wrap:nowrap"><input type="text" name="no" value="${esc(l.no || '')}"><button type="button" class="btn ghost sm" id="gen">Buat</button></span></label></div>
  <label class="f">Perihal / judul<input type="text" name="subject" value="${esc(l.subject || '')}" required></label><label class="f">Pengirim / penerima<input type="text" name="party" value="${esc(l.party || '')}"></label>
  <div class="fg"><label class="f">Tingkat akses<select name="access">${Object.entries(AKSES).map(([k, v]) => `<option value="${k}" ${l.access === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label><label class="f">Berkas${l.file ? ' (saat ini: ' + esc(l.file.name) + ')' : ''}<input type="file" name="file"></label></div>
  <label class="f">Kata kunci / ringkasan<textarea name="notes">${esc(l.notes || '')}</textarea></label>
  <div class="row" style="justify-content:space-between">${l.id ? '<button type="button" class="btn ghost" id="ldel" style="color:var(--red)">Hapus</button>' : '<span></span>'}<button class="btn">Simpan</button></div></form>`, (b, close) => {
    $('#gen', b).onclick = () => { $('[name=no]', b).value = nextLetterNo($('[name=category]', b).value); };
    $('form', b).onsubmit = async e => { e.preventDefault(); const fd = new FormData(e.target); const f = await uploadFile(fd.get('file')); const id = l.id || uid(); St.set('letters', id, { type: fd.get('type'), category: fd.get('category'), date: fd.get('date'), no: fd.get('no'), subject: fd.get('subject'), party: fd.get('party'), access: fd.get('access'), notes: fd.get('notes'), file: f || l.file || null, by: l.by || U.id }); audit(l.id ? 'update' : 'create', 'letters', id, fd.get('subject')); close(); };
    $('#ldel', b) && ($('#ldel', b).onclick = async () => { close(); if (await confirmBox('Hapus catatan surat ini?', 'Hapus')) { St.del('letters', l.id); audit('delete', 'letters', l.id, l.subject); } });
  });
}
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const KOP = { l1: 'PASUKAN PENGIBAR BENDERA', l2: 'KABUPATEN KUNINGAN', addr: 'Komplek Mashud Wisnusaputra, Kabupaten Kuningan, Jawa Barat 45511', email: 'admin@paskibrakuningan.org.id', web: 'http://paskibrakuningan.org.id' };
const SALAM1 = 'Assalamu’alaikum wr.wb.', SALAM2 = 'Wassalamu’alaikum wr.wb.';
const TEMPLATES = {
  'Permohonan Narasumber': { perihal: 'Permohonan Narasumber', kategori: 'Undangan', kepada: 'Yth. Ketua Purna PASKIBRAKA\nKabupaten Kuningan', pembuka: 'Dengan hormat diberitahukan, bahwa berdasarkan pada program kerja pengurus Pasukan Pengibar Bendera (PASKIBRA) Kabupaten Kuningan tahun {tahun}, kami akan mengadakan kegiatan **{kegiatan}**. Berkenaan dengan hal tersebut, kami mengajukan permohonan kepada {sapaan} untuk bertindak sebagai narasumber pada kegiatan yang akan dilaksanakan pada:', penutup: 'Demikian pemberitahuan dan undangan ini kami sampaikan, atas perhatian, kesediaan dan kehadirannya {sapaan}, kami ucapkan terima kasih.' },
  'Undangan': { perihal: 'Undangan', kategori: 'Undangan', kepada: 'Yth. ', pembuka: 'Dengan hormat, sehubungan dengan akan dilaksanakannya kegiatan **{kegiatan}** oleh Pasukan Pengibar Bendera (PASKIBRA) Kabupaten Kuningan, kami mengundang {sapaan} untuk hadir pada:', penutup: 'Demikian undangan ini kami sampaikan, atas perhatian dan kehadirannya kami ucapkan terima kasih.' },
  'Pemberitahuan': { perihal: 'Pemberitahuan', kategori: 'Pemberitahuan', kepada: 'Yth. ', pembuka: 'Dengan hormat, bersama ini kami beritahukan bahwa Pasukan Pengibar Bendera (PASKIBRA) Kabupaten Kuningan akan melaksanakan kegiatan **{kegiatan}** pada:', penutup: 'Demikian pemberitahuan ini kami sampaikan, atas perhatiannya kami ucapkan terima kasih.' },
  'Surat Tugas': { perihal: 'Surat Tugas', kategori: 'Surat Tugas', kepada: 'Yth. ', pembuka: 'Dengan hormat, Pengurus Pasukan Pengibar Bendera (PASKIBRA) Kabupaten Kuningan menugaskan {sapaan} untuk melaksanakan tugas dalam kegiatan **{kegiatan}** yang akan dilaksanakan pada:', penutup: 'Demikian surat tugas ini dibuat untuk dilaksanakan dengan penuh tanggung jawab. Atas perhatiannya kami ucapkan terima kasih.' }
};
const tglPanjang = s => { const d = pdate(s); return d && !isNaN(d) ? `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}` : ''; };
function sigImg(file) {
  return new Promise((res, rej) => { const r = typeof file === 'string' ? { readAsDataURL() { this.result = file; this.onload(); } } : new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const s = Math.min(1, 500 / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); const x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height); try { const d = x.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 0; i < p.length; i += 4) { const mn = Math.min(p[i], p[i + 1], p[i + 2]); if (mn >= 235) p[i + 3] = 0; else if (mn > 200) p[i + 3] = Math.min(p[i + 3], Math.round((235 - mn) / 35 * 255)); } x.putImageData(d, 0, 0); } catch (e) { } res({ src: c.toDataURL('image/png'), w: c.width, h: c.height }); }; im.onerror = rej; im.src = r.result; }; r.onerror = rej; r.readAsDataURL(file); });
}
// Teks rata kiri-kanan dengan **tebal**; mengembalikan y setelah paragraf
function pdfRich(doc, text, x, y, w, lh, indent = 0) {
  const words = []; String(text).split(/(\*\*[^*]+\*\*)/).forEach(seg => { const b = /^\*\*.*\*\*$/.test(seg); (b ? seg.slice(2, -2) : seg).split(/\s+/).filter(Boolean).forEach(t => words.push({ t, b })); });
  const wd = o => { doc.setFont('times', o.b ? 'bold' : 'normal'); return doc.getTextWidth(o.t); };
  doc.setFont('times', 'normal'); const sp = doc.getTextWidth(' ');
  let line = [], lw = 0, first = true; const lines = [];
  for (const o of words) { const ww = wd(o); const avail = w - (first ? indent : 0); if (line.length && lw + sp + ww > avail) { lines.push({ line, lw, ind: first ? indent : 0 }); first = false; line = []; lw = 0; } lw += (line.length ? sp : 0) + ww; line.push(o); }
  if (line.length) lines.push({ line, lw, ind: first ? indent : 0, last: true });
  for (const L of lines) {
    const gap = L.last || L.line.length < 2 ? sp : sp + (w - L.ind - L.lw) / (L.line.length - 1);
    let cx = x + L.ind; for (const o of L.line) { const ww = wd(o); doc.text(o.t, cx, y); cx += ww + gap; }
    y += lh;
  }
  doc.setFont('times', 'normal'); return y;
}
async function letterPdf(v) {
  if (!window.jspdf) { toast('Pustaka PDF belum termuat. Periksa koneksi internet lalu muat ulang halaman.', 1); return null; }
  const doc = new jspdf.jsPDF({ unit: 'mm', format: 'a4' });
  const W = doc.internal.pageSize.getWidth(), L = 22, R = W - 20, TW = R - L, lh = 5.6;
  drawKop(doc, await logoPng(), v.kop);
  // Nomor / Lampiran / Perihal
  doc.setFontSize(12); let y = 49;
  [['Nomor', v.nomor], ['Lampiran', v.lampiran || '-'], ['Perihal', v.perihal]].forEach(([k, t], i) => { doc.setFont('times', 'normal'); doc.text(k, L, y); doc.text(':', L + 30, y); doc.setFont('times', i === 2 ? 'bold' : 'normal'); const ls = doc.splitTextToSize(t || '-', 58); doc.text(ls, L + 32, y); y += lh * ls.length; });
  // Kotak tujuan
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5);
  const bx = 122, bw = R - bx + 2; const bl = [`Kuningan, ${tglPanjang(v.tanggal)}`, 'Kepada', ...doc.splitTextToSize(v.kepada || '', bw - 6), 'Di', v.di || 'Tempat'];
  bl.forEach((t, i) => doc.text(t, bx + 3, 48 + i * 5));
  y = Math.max(y, 42 + bl.length * 5 + 5) + 12;
  doc.setFontSize(12); doc.setFont('times', 'bold'); doc.text(v.salam1, L + 1, y); y += lh * 2;
  doc.setFont('times', 'normal');
  String(v.pembuka || '').split(/\n+/).filter(s => s.trim()).forEach(p => { y = pdfRich(doc, p, L, y, TW, lh, 2) + 1.5; });
  const det = [['Hari', v.hari], ['Tanggal', tglPanjang(v.tglKeg)], ['Waktu', v.waktu], ['Tempat', v.tempat]].filter(r => r[1]);
  if (det.length) { y += lh * 0.6; det.forEach(([k, t]) => { doc.text(k, L, y); const ls = doc.splitTextToSize(': ' + t, TW - 30); doc.text(ls, L + 30, y); y += lh * ls.length; }); y += lh * 0.8; }
  String(v.penutup || '').split(/\n+/).filter(s => s.trim()).forEach(p => { y = pdfRich(doc, p, L, y, TW, lh, 8) + 1.5; });
  y += lh * 0.6; doc.setFont('times', 'bold'); doc.text(v.salam2, L, y); y += lh * 2.6;
  const jh = s => s && s.nama ? (String(s.jabatan || '').split('\n').length - 1) * lh + 22 + lh * (s.nra ? 1 : 0) : 0;
  const need = Math.max(jh(v.ttd.a), jh(v.ttd.b)) + (v.ttd.c?.nama ? lh * 2 + jh(v.ttd.c) : 0); if (y + need > 287) { doc.addPage(); y = 25; }
  const sign = (s, x, y0) => {
    if (!s || !s.nama) return y0; doc.setFont('times', 'normal'); doc.setFontSize(12);
    const jl = String(s.jabatan || '').split('\n'); jl.forEach((t, i) => doc.text(t, x, y0 + i * lh, { align: 'center' }));
    const ys = y0 + (jl.length - 1) * lh;
    if (s.cap) { const cs = 29, cw = cs * Math.min(1.4, s.cap.w / s.cap.h); try { doc.setGState(new doc.GState({ opacity: 0.9 })); } catch (e) { } doc.addImage(s.cap.src, 'PNG', x - cw - 3, ys + 1, cw, cs); try { doc.setGState(new doc.GState({ opacity: 1 })); } catch (e) { } }
    if (s.img) { const h = 17, w = Math.min(50, h * s.img.w / s.img.h); doc.addImage(s.img.src, 'PNG', x - w / 2 + (s.cap ? 10 : 0), ys + 2, w, h); }
    const yn = ys + 22; doc.setFont('times', 'bold'); doc.text(s.nama, x, yn, { align: 'center' }); const nw = doc.getTextWidth(s.nama); doc.setLineWidth(0.3); doc.line(x - nw / 2, yn + 0.8, x + nw / 2, yn + 0.8);
    if (s.nra) doc.text(s.nra, x, yn + lh, { align: 'center' }); return yn + lh * (s.nra ? 2 : 1);
  };
  const two = v.ttd.a?.nama && v.ttd.b?.nama;
  const capOn = k => v.cap && v.capAt === k ? v.cap : null;
  const y1 = Math.max(sign(v.ttd.a?.nama ? { ...v.ttd.a, cap: capOn('a') } : null, two ? L + TW * 0.22 : W / 2, y), two ? sign({ ...v.ttd.b, cap: capOn('b') }, L + TW * 0.78, y) : (!v.ttd.a?.nama ? sign({ ...v.ttd.b, cap: capOn('b') }, W / 2, y) : 0));
  if (v.ttd.c?.nama) sign({ ...v.ttd.c, cap: capOn('c'), jabatan: 'Mengetahui,\n' + v.ttd.c.jabatan }, W / 2, y1 + lh);
  return doc;
}
function drawKop(doc, lg, kop) {
  const W = doc.internal.pageSize.getWidth(), L = 22, R = W - 20;
  if (lg) doc.addImage(lg, 'PNG', L - 4, 9, 27, 27);
  const cx = W / 2 + 10; doc.setTextColor(0);
  doc.setFont('times', 'bold'); doc.setFontSize(15); doc.text(kop.l1, cx, 16, { align: 'center' }); doc.text(kop.l2, cx, 22, { align: 'center' });
  doc.setFont('times', 'normal'); doc.setFontSize(11.5); doc.text(kop.addr, cx, 28, { align: 'center' });
  const p1 = 'Email: ', p2 = ', Website: '; const tw = doc.getTextWidth(p1 + kop.email + p2 + kop.web); let ex = cx - tw / 2;
  const seg = (t, link) => { doc.setTextColor(...(link ? [0, 0, 238] : [0, 0, 0])); doc.text(t, ex, 33.5); const w = doc.getTextWidth(t); if (link) { doc.setDrawColor(0, 0, 238); doc.setLineWidth(0.2); doc.line(ex, 34.1, ex + w, 34.1); } ex += w; };
  seg(p1); seg(kop.email, 1); seg(p2); seg(kop.web, 1); doc.setTextColor(0);
  doc.setDrawColor(0); doc.setLineWidth(1.1); doc.line(L - 6, 37.5, R + 2, 37.5); doc.setLineWidth(0.3); doc.line(L - 6, 39, R + 2, 39);
}
let pdfLibP = null;
const loadPdfLib = () => window.PDFLib ? Promise.resolve(window.PDFLib) : (pdfLibP = pdfLibP || new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js'; sc.onload = () => res(window.PDFLib); sc.onerror = () => { pdfLibP = null; rej(new Error('Pustaka penggabung PDF tidak termuat')); }; document.head.appendChild(sc); }));
async function fileBytes(f) {
  let url = f.url;
  if (f.path && SB) { const { data, error } = await St.sb.storage.from('berkas').createSignedUrl(f.path, 300); if (error) throw error; url = data.signedUrl; }
  if (!url) return null;
  const r = await fetch(url); if (!r.ok) throw new Error('HTTP ' + r.status);
  const ct = r.headers.get('content-type') || ''; const buf = new Uint8Array(await r.arrayBuffer());
  const kind = buf[0] === 0x25 && buf[1] === 0x50 ? 'pdf' : buf[0] === 0x89 && buf[1] === 0x50 ? 'png' : buf[0] === 0xFF && buf[1] === 0xD8 ? 'jpg' : /pdf/.test(ct) ? 'pdf' : '';
  return { buf, kind };
}
function rekapSurat() {
  const y = new Date().getFullYear();
  modal('Rekap surat masuk & keluar', `<form class="grid" id="rkf"><div class="fg"><label class="f">Dari tanggal<input type="date" name="d1" value="${y}-01-01" required></label><label class="f">Sampai tanggal<input type="date" name="d2" value="${today()}" required></label><label class="f">Jenis<select name="jt"><option value="">Masuk & keluar</option><option value="masuk">Surat masuk saja</option><option value="keluar">Surat keluar saja</option></select></label></div>
   <label class="chk"><input type="checkbox" name="lamp"> Sertakan lampiran berkas surat (berkas PDF/gambar tiap surat digabung di belakang rekap)</label>
   <p id="rke" class="small" style="margin:0;color:var(--red)"></p><div class="row" style="justify-content:flex-end"><button class="btn">Unduh rekap PDF</button></div></form>`, (b, close) => {
    $('#rkf', b).onsubmit = async e => {
      e.preventDefault(); const fd = new FormData(e.target), d1 = fd.get('d1'), d2 = fd.get('d2'), jt = fd.get('jt'), lamp = !!fd.get('lamp'), bt = $('#rkf button.btn', b);
      if (!window.jspdf || !jspdf.jsPDF.API.autoTable) { $('#rke', b).textContent = 'Pustaka PDF belum termuat. Periksa koneksi internet lalu muat ulang halaman.'; return; }
      const ls = all('letters').filter(canSeeLetter).filter(l => (l.type === 'masuk' || l.type === 'keluar') && (!jt || l.type === jt) && String(l.date) >= d1 && String(l.date) <= d2).sort((a, c) => String(a.date).localeCompare(String(c.date)) || String(a.no).localeCompare(String(c.no)));
      if (!ls.length) { $('#rke', b).textContent = 'Tidak ada surat pada rentang tanggal ini.'; return; }
      bt.disabled = true; bt.textContent = 'Menyiapkan…';
      try {
        const kop = { ...KOP, ...(JSON.parse(localStorage.getItem('sim-surat') || '{}').kop || {}) };
        const doc = new jspdf.jsPDF({ unit: 'mm', format: 'a4' }); const W = doc.internal.pageSize.getWidth();
        drawKop(doc, await logoPng(), kop);
        doc.setFont('times', 'bold'); doc.setFontSize(13); doc.text('REKAP SURAT ' + (jt === 'masuk' ? 'MASUK' : jt === 'keluar' ? 'KELUAR' : 'MASUK DAN KELUAR'), W / 2, 49, { align: 'center' });
        doc.setFont('times', 'normal'); doc.setFontSize(11); doc.text(`Periode ${tglPanjang(d1)} s.d. ${tglPanjang(d2)}`, W / 2, 55, { align: 'center' });
        let y = 62; const withFile = [];
        for (const [t, title, who] of [['masuk', 'A. Surat Masuk', 'Pengirim'], ['keluar', 'B. Surat Keluar', 'Penerima']]) {
          if (jt && jt !== t) continue; const rows = ls.filter(l => l.type === t);
          doc.setFont('times', 'bold'); doc.setFontSize(11.5); doc.text(`${jt ? '' : title + ' '}(${rows.length} surat)`.trim(), 16, y);
          doc.autoTable({ startY: y + 2, margin: { left: 16, right: 16 }, theme: 'grid', styles: { font: 'times', fontSize: 9.5, cellPadding: 1.6, textColor: 20, lineColor: 120, lineWidth: 0.15 }, headStyles: { fillColor: [200, 16, 46], textColor: 255, fontStyle: 'bold' },
            head: [['No', 'Tanggal', 'Nomor surat', 'Perihal', who, 'Kategori', 'Lampiran']],
            body: rows.length ? rows.map((l, i) => { const has = !!(l.file && (l.file.path || l.file.url)); if (has && lamp) withFile.push(l); return [i + 1, fdate(l.date), l.no || '-', l.subject || '-', l.party || '-', l.category || '-', has ? (lamp ? 'Lamp. ' + withFile.length : 'Ada') : '-']; }) : [[{ content: 'Tidak ada surat', colSpan: 7, styles: { halign: 'center' } }]],
            columnStyles: { 0: { cellWidth: 9, halign: 'center' }, 1: { cellWidth: 21 }, 2: { cellWidth: 42 }, 6: { cellWidth: 18, halign: 'center' } } });
          y = doc.lastAutoTable.finalY + 9;
        }
        if (y > 262) { doc.addPage(); y = 25; }
        doc.setFont('times', 'normal'); doc.setFontSize(11); doc.text(`Kuningan, ${tglPanjang(today())}`, W - 60, y + 4, { align: 'center' }); doc.text('Sekretaris', W - 60, y + 10, { align: 'center' });
        const sek = currentHolder('Sekretaris 1') || currentHolder('Sekretaris'); doc.setFont('times', 'bold'); doc.text(sek || '(………………………)', W - 60, y + 32, { align: 'center' });
        let out = doc.output('arraybuffer'); const fn = `rekap_surat_${d1}_${d2}.pdf`; let skipped = 0;
        if (lamp && withFile.length) {
          bt.textContent = 'Menggabungkan lampiran…';
          const { PDFDocument, StandardFonts, rgb } = await loadPdfLib();
          const pd = await PDFDocument.load(out); const font = await pd.embedFont(StandardFonts.TimesRomanBold);
          for (let i = 0; i < withFile.length; i++) {
            const l = withFile[i]; const label = `Lampiran ${i + 1}: ${l.no || '-'} - ${l.subject || ''}`.slice(0, 110).replace(/[^\x20-\x7E]/g, '-');
            try {
              const fb = await fileBytes(l.file); if (!fb || !fb.kind) { skipped++; continue; }
              if (fb.kind === 'pdf') { const src = await PDFDocument.load(fb.buf, { ignoreEncryption: true }); const pages = await pd.copyPages(src, src.getPageIndices()); pages.forEach((pg, j) => { pd.addPage(pg); if (j === 0) { const { height } = pg.getSize(); pg.drawText(label, { x: 20, y: height - 14, size: 8, font, color: rgb(.78, .06, .18) }); } }); }
              else { const img = fb.kind === 'png' ? await pd.embedPng(fb.buf) : await pd.embedJpg(fb.buf); const pg = pd.addPage([595.28, 841.89]); pg.drawText(label, { x: 40, y: 805, size: 10, font, color: rgb(.78, .06, .18) }); const sc = Math.min(515 / img.width, 740 / img.height, 1.5); pg.drawImage(img, { x: (595.28 - img.width * sc) / 2, y: 790 - img.height * sc, width: img.width * sc, height: img.height * sc }); }
            } catch (x) { skipped++; }
          }
          out = await pd.save();
        }
        await save(fn, new Blob([out], { type: 'application/pdf' }), 'application/pdf');
        close(); toast(skipped ? `Rekap dibuat. ${skipped} lampiran tidak dapat dibaca dan dilewati.` : 'Rekap surat dibuat', skipped ? 1 : 0);
      } catch (x) { $('#rke', b).textContent = 'Gagal membuat rekap: ' + (x.message || x); bt.disabled = false; bt.textContent = 'Unduh rekap PDF'; }
    };
  });
}
function templates() {
  const mem = JSON.parse(localStorage.getItem('sim-surat') || '{}');
  const offs = all('members').filter(official).sort(sortName);
  const ketua = currentHolder('Koordinator Umum') || currentHolder('Ketua');
  const S = { a: { jabatan: 'Koordinator Umum', nama: ketua, nra: '' }, b: { jabatan: 'Ketua Pelaksana', nama: '', nra: '' }, c: { jabatan: 'Pembina\nPASKIBRA Kabupaten Kuningan', nama: '', nra: '' }, ...(mem.ttd || {}) };
  const kop = { ...KOP, ...(mem.kop || {}) };
  const imgs = {};
  const sg = (k, t) => `<fieldset class="card" style="padding:10px;margin:0"><legend class="small" style="font-weight:700">${t}</legend><div class="grid" style="gap:8px"><label class="f">Jabatan<textarea name="${k}j" rows="2">${esc(S[k].jabatan)}</textarea></label><label class="f">Nama<input type="text" name="${k}n" list="sgl${k}" value="${esc(S[k].nama)}" placeholder="Ketik nama personel untuk memilih"></label>${k !== 'c' ? `<label class="f">NRA<input type="text" name="${k}r" value="${esc(S[k].nra)}" placeholder="NRA.001.26.001"></label>` : `<label class="f">NIP (opsional)<input type="text" name="cr" value="${esc(S.c.nra || '')}" placeholder="mis. 19850101 201001 1 001" inputmode="numeric"></label>`}<label class="f">Tanda tangan (PNG/JPG, opsional)<input type="file" name="${k}i" accept="image/png,image/jpeg"></label></div></fieldset>`;
  modal('Buat surat (PDF)', `<form class="grid" id="tf">
   <div class="fg"><label class="f">Jenis surat<select name="t">${Object.keys(TEMPLATES).map(k => `<option>${k}</option>`).join('')}</select></label><label class="f">Nomor surat<input type="text" name="nomor" required></label><label class="f">Tanggal surat<input type="date" name="tanggal" value="${today()}" required></label><label class="f">Lampiran<input type="text" name="lampiran" value="-"></label></div>
   <label class="f">Perihal<input type="text" name="perihal" required></label>
   <div class="fg"><label class="f">Kepada (boleh beberapa baris)<textarea name="kepada" rows="3"></textarea></label><label class="f">Di<input type="text" name="di" value="Tempat"></label></div>
   <div class="fg"><label class="f">Nama kegiatan<input type="text" name="kegiatan" placeholder="mis. BASIS (Bakal Calon Siswa) tingkat SMP/MTs dan SMA/SMK/MA sederajat se-Kabupaten Kuningan"></label><label class="f">Sapaan penerima di isi surat<input type="text" name="sapaan" placeholder="mis. Akang Ketua Purna PASKIBRAKA Kabupaten Kuningan"></label></div>
   <div class="fg"><label class="f">Tanggal kegiatan<input type="date" name="tglKeg"></label><label class="f">Hari<input type="text" name="hari" placeholder="otomatis dari tanggal"></label><label class="f">Waktu<input type="text" name="waktu" placeholder="09.00 s.d selesai"></label><label class="f">Tempat<input type="text" name="tempat"></label></div>
   <label class="f">Paragraf pembuka <span class="small mute" style="font-weight:400">(**teks** = huruf tebal; {kegiatan}, {sapaan}, {tahun} terisi otomatis)</span><textarea name="pembuka" rows="5"></textarea></label>
   <label class="f">Paragraf penutup<textarea name="penutup" rows="3"></textarea></label>
   <h3 style="margin:4px 0 0">Penandatangan</h3>
   <div class="fg">${sg('a', 'Kiri')}${sg('b', 'Kanan')}${sg('c', 'Mengetahui (bawah tengah)')}${['a', 'b', 'c'].map(k => `<datalist id="sgl${k}">${offs.map(m => `<option value="${esc(m.name)}">${esc([m.nia ? 'NRA ' + m.nia : '', schName(m.schoolId)].filter(Boolean).join(' · '))}</option>`).join('')}</datalist>`).join('')}</div>
   <div class="fg"><label class="f">Cap / stempel (PNG transparan, opsional)<span class="row" style="flex-wrap:nowrap;gap:8px"><span id="capv">${mem.cap ? `<img src="${esc(mem.cap.src)}" alt="" style="height:44px">` : ''}</span><input type="file" name="capf" accept="image/png,image/jpeg"></span><span class="small mute" style="font-weight:400">Cap tersimpan di perangkat ini untuk surat berikutnya.</span></label><div class="grid" style="gap:8px"><label class="chk"><input type="checkbox" name="capOn" ${mem.capOn !== false ? 'checked' : ''}> Pasang cap pada surat ini</label><label class="f">Letak cap<select name="capAt">${[['c', 'Mengetahui (bawah tengah)'], ['b', 'Kanan'], ['a', 'Kiri']].map(([k, l]) => `<option value="${k}" ${(mem.capAt || 'c') === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div></div>
   <details><summary class="small" style="cursor:pointer;font-weight:600">Kop surat</summary><div class="fg" style="margin-top:8px"><label class="f">Baris 1<input type="text" name="k1" value="${esc(kop.l1)}"></label><label class="f">Baris 2<input type="text" name="k2" value="${esc(kop.l2)}"></label><label class="f">Alamat<input type="text" name="ka" value="${esc(kop.addr)}"></label><label class="f">Email<input type="text" name="ke" value="${esc(kop.email)}"></label><label class="f">Website<input type="text" name="kw" value="${esc(kop.web)}"></label></div></details>
   <label class="chk"><input type="checkbox" name="rec" checked> Catat juga di daftar surat keluar</label>
   <p id="terr" class="small" style="color:var(--red);margin:0"></p>
   <div class="row" style="justify-content:flex-end"><button type="button" class="btn ghost" id="pv">Pratinjau PDF</button><button class="btn">Unduh PDF</button></div></form>`, (b, close) => {
    const f = $('#tf', b), q = n => $(`[name=${n}]`, f);
    let cap = mem.cap || null; if (cap) sigImg(cap.src).then(c => { cap = c; }).catch(() => { });
    q('capf').onchange = async e => { const fl = e.target.files[0]; if (!fl) return; try { cap = await sigImg(fl); $('#capv', b).innerHTML = `<img src="${esc(cap.src)}" alt="" style="height:44px">`; } catch (x) { toast('Gambar cap tidak dapat dibaca', 1); } };
    const applyTpl = () => { const t = TEMPLATES[q('t').value]; q('perihal').value = t.perihal; q('kepada').value = t.kepada; q('pembuka').value = t.pembuka; q('penutup').value = t.penutup; q('nomor').value = nextLetterNo(t.kategori); };
    q('t').onchange = applyTpl; applyTpl();
    q('tglKeg').onchange = () => { const d = pdate(q('tglKeg').value); if (d) q('hari').value = HARI[d.getDay()]; };
    ['a', 'b', 'c'].forEach(k => {
      q(k + 'n').onchange = () => { const m = offs.find(x => x.name === q(k + 'n').value); if (m && m.nia && k !== 'c') q(k + 'r').value = 'NRA.' + m.nia; };
      q(k + 'i').onchange = async e => { const fl = e.target.files[0]; imgs[k] = null; if (fl) try { imgs[k] = await sigImg(fl); } catch (x) { toast('Gambar tanda tangan tidak dapat dibaca', 1); } };
    });
    const vals = () => {
      const fd = new FormData(f), g = n => String(fd.get(n) || '').trim();
      const sub = s => s.replace(/\{(\w+)\}/g, (_, k) => ({ kegiatan: g('kegiatan') || '…', sapaan: g('sapaan') || 'Bapak/Ibu/Saudara/i', tahun: String(new Date().getFullYear()) })[k] ?? '');
      const ttd = {}; ['a', 'b', 'c'].forEach(k => ttd[k] = { jabatan: g(k + 'j'), nama: g(k + 'n'), nra: k !== 'c' ? g(k + 'r') : (g('cr') ? (/^nip/i.test(g('cr')) ? g('cr') : 'NIP. ' + g('cr')) : ''), img: imgs[k] });
      return { t: g('t'), nomor: g('nomor'), tanggal: g('tanggal'), lampiran: g('lampiran'), perihal: g('perihal'), kepada: g('kepada'), di: g('di'), salam1: SALAM1, salam2: SALAM2, cap: fd.get('capOn') ? cap : null, capAt: g('capAt'), capOn: !!fd.get('capOn'), pembuka: sub(g('pembuka')), penutup: sub(g('penutup')), hari: g('hari'), tglKeg: g('tglKeg'), waktu: g('waktu'), tempat: g('tempat'), ttd, kop: { l1: g('k1'), l2: g('k2'), addr: g('ka'), email: g('ke'), web: g('kw') } };
    };
    const g0 = n => String(new FormData(f).get(n) || '').trim();
    const remember = v => localStorage.setItem('sim-surat', JSON.stringify({ kop: v.kop, cap, capAt: v.capAt, capOn: v.capOn, ttd: Object.fromEntries(Object.entries(v.ttd).map(([k, s]) => [k, { jabatan: s.jabatan, nama: s.nama, nra: k === 'c' ? g0('cr') : s.nra }])) }));
    $('#pv', b).onclick = async () => { const v = vals(); const doc = await letterPdf(v); if (!doc) return; const u = doc.output('bloburl'); const w = window.open(u, '_blank'); if (!w) save(`surat_${today()}.pdf`, doc.output('blob'), 'application/pdf'); };
    f.onsubmit = async e => {
      e.preventDefault(); const v = vals(); if (!v.ttd.a.nama && !v.ttd.b.nama && !v.ttd.c.nama) { $('#terr', b).textContent = 'Isi minimal satu nama penandatangan.'; return; }
      const doc = await letterPdf(v); if (!doc) return; remember(v);
      const fn = `${v.nomor.split('/')[0] || 'surat'}_${v.perihal.replace(/[^\w]+/g, '_').slice(0, 40)}.pdf`;
      const blob = doc.output('blob'); await save(fn, blob, 'application/pdf');
      if (new FormData(f).get('rec')) { const id = uid(); const file = SB || St.assets ? await uploadFile(new File([blob], fn, { type: 'application/pdf' })) : null; St.set('letters', id, { file, type: 'keluar', category: TEMPLATES[v.t]?.kategori || 'Lainnya', date: v.tanggal, no: v.nomor, subject: v.perihal, party: v.kepada.replace(/\n/g, ' '), access: 'kab', notes: (v.perihal + ' — ' + (v.tempat || '')).slice(0, 500), by: U.id }); audit('create', 'letters', id, v.perihal); }
      close(); toast('Surat PDF dibuat');
    };
  });
}
function currentHolder(posName) { const p = all('positions').find(x => x.name === posName); const per = all('periods').find(x => x.active); if (!p || !per) return ''; const a = all('appointments').find(x => x.positionId === p.id && x.periodId === per.id && !x.end); return a ? get('members', a.memberId)?.name || '' : ''; }

/* ----- Pengumuman ----- */
VIEWS.pengumuman = el => {
  const anns = myAnnouncements();
  const pend = isKab() || U.role === 'admin_kec' ? pendingCount() : 0;
  const resets = isAdm() ? all('resets').filter(r => !r.done) : [];
  el.innerHTML = `<div class="ph"><div><h1>Pengumuman & Notifikasi</h1><p class="mute">${unreadAnn()} belum dibaca</p></div>${can.announce() ? `<button class="btn gold" id="na">${ic('plus')} Terbitkan pengumuman</button>` : ''}</div>
  ${pend ? `<div class="banner" role="button" tabindex="0" id="pv" style="cursor:pointer">${pend} data personel menunggu verifikasi Anda. Buka daftar →</div>` : ''}
  ${resets.length ? `<div class="banner">${resets.length} permintaan pemulihan akses: ${resets.map(r => esc(r.username) + ' (' + esc(r.contact) + ')').join(', ')}. Atur ulang sandi di Pengaturan › Pengguna.</div>` : ''}
  <div class="list">${anns.map(a => { const read = (a.reads || {})[U.id]; const tg = all('users').filter(u => u.active !== false); const nRead = Object.keys(a.reads || {}).length; return `<article class="card" style="margin-bottom:12px;${read ? '' : 'border-left:4px solid var(--gold)'}"><div class="row" style="justify-content:space-between"><h2>${esc(a.title)}</h2>${read ? pill('Dibaca', 'p-ok') : pill('Baru', 'p-gold')}</div><p class="small mute" style="margin:4px 0 10px">${fdt(a.date)} · ${esc(get('users', a.by)?.name || '-')} · Sasaran: ${esc(targetLabel(a.target))}</p><div style="white-space:pre-wrap">${esc(a.body)}</div>
  <div class="row" style="margin-top:12px;justify-content:space-between">${!read ? `<button class="btn sm" data-rd="${esc(a.id)}">Tandai sudah dibaca</button>` : '<span></span>'}${(a.by === U.id || isAdm()) ? `<span class="row"><span class="small mute">Dibaca ${nRead} akun</span><button class="btn ghost sm" data-who="${esc(a.id)}">Riwayat baca</button><button class="btn ghost sm" data-dl="${esc(a.id)}" style="color:var(--red)">Hapus</button></span>` : ''}</div></article>`; }).join('') || '<div class="card empty">Belum ada pengumuman</div>'}</div>`;
  $('#pv') && ($('#pv').onclick = () => { filt = { ...filt, vs: 'menunggu' }; go('personel'); });
  $$('[data-rd]', el).forEach(b => b.onclick = async () => { if (SB) { await St.sb.rpc('mark_read', { p_id: b.dataset.rd }); St.sbRefresh('announcements', b.dataset.rd); } else St.upd('announcements', b.dataset.rd, { reads: { [U.id]: nowIso() } }); });
  $$('[data-dl]', el).forEach(b => b.onclick = async () => { if (await confirmBox('Hapus pengumuman ini?', 'Hapus')) { St.del('announcements', b.dataset.dl); audit('delete', 'announcements', b.dataset.dl); } });
  $$('[data-who]', el).forEach(b => b.onclick = () => { const a = get('announcements', b.dataset.who); const r = Object.entries(a.reads || {}).sort((x, y) => y[1].localeCompare(x[1])); modal('Riwayat baca', `<p class="small mute">Diterbitkan ${fdt(a.date)} ke ${esc(targetLabel(a.target))}</p><table class="stack"><thead><tr><th>Akun</th><th>Peran</th><th>Dibaca</th></tr></thead><tbody>${r.map(([u, t]) => `<tr><td>${esc(get('users', u)?.name || u)}</td><td>${esc(ROLES[get('users', u)?.role] || '-')}</td><td>${fdt(t)}</td></tr>`).join('') || '<tr><td colspan="3"><div class="empty">Belum ada yang membaca</div></td></tr>'}</tbody></table>`); });
  $('#na') && ($('#na').onclick = () => modal('Terbitkan pengumuman', `<form class="grid"><label class="f">Judul<input type="text" name="title" required></label><label class="f">Isi pengumuman<textarea name="body" required style="min-height:140px"></textarea></label>${targetFields(U.role === 'admin_kec' ? { type: 'region', val: U.regionId } : { type: 'all' })}<button class="btn">Terbitkan</button></form>`, (b, close) => { bindTarget(b); $('form', b).onsubmit = e => { e.preventDefault(); const fd = new FormData(e.target); const id = uid(); St.set('announcements', id, { title: fd.get('title'), body: fd.get('body'), target: readTarget(fd), date: nowIso(), by: U.id, reads: { [U.id]: nowIso() } }); audit('publish', 'announcements', id, fd.get('title')); close(); toast('Pengumuman diterbitkan'); }; }));
};

/* ----- Profil ----- */
VIEWS.profil = el => {
  const m = U.memberId && get('members', U.memberId);
  el.innerHTML = `<div class="ph"><div><h1>Profil Akun</h1><p class="mute">${esc(ROLES[U.role])} · ${esc(scopeLabel())}</p></div><button class="btn red" id="lo">${ic('out')} Keluar</button></div>
  <div class="grid g2"><div class="card"><dl class="kv"><dt>Nama</dt><dd>${esc(U.name)}</dd><dt>Nama pengguna</dt><dd>${esc(U.username)}</dd><dt>Peran</dt><dd>${esc(ROLES[U.role])}</dd><dt>Cakupan</dt><dd>${esc(scopeLabel())}</dd><dt>Masuk terakhir</dt><dd>${U.lastLogin ? fdt(U.lastLogin) : '-'}</dd></dl></div>
  ${SB ? `<form class="card grid" id="em"><h2>Email pemulihan</h2><p class="small mute" style="margin:0">Dipakai untuk masuk dan untuk mengirim tautan bila Anda lupa kata sandi.</p><label class="f">Email<input type="email" name="e" value="${esc(realEmail(U.email) ? U.email : '')}" required autocomplete="email" autocapitalize="none" placeholder="nama@gmail.com"></label><p id="eme" class="small" style="margin:0"></p><button class="btn">Simpan email</button></form>` : ''}
  <form class="card grid" id="pw"><h2>Ganti kata sandi</h2><label class="f">Kata sandi lama<input type="password" name="o" required autocomplete="current-password"></label><label class="f">Kata sandi baru (min. 8)<input type="password" name="n" minlength="8" required autocomplete="new-password"></label><p id="pe" class="small" style="color:var(--red)"></p><button class="btn">Simpan</button></form>
  ${m ? `<div class="card"><h2 style="margin-bottom:10px">Data personel saya</h2><dl class="kv"><dt>NRA</dt><dd>${esc(m.nia || '-')}</dd><dt>Kategori</dt><dd>${esc(KAT[m.category])}</dd><dt>Sekolah/unit</dt><dd>${esc(schName(m.schoolId))}</dd><dt>Angkatan</dt><dd>${esc(m.gen)}</dd><dt>No HP</dt><dd>${esc(m.phone || '-')}</dd></dl><p class="small mute">Perubahan data diajukan melalui admin sekolah/kecamatan.</p></div>` : ''}</div>`;
  $('#lo').onclick = logout;
  $('#em') && ($('#em').onsubmit = async e => { e.preventDefault(); const v = new FormData(e.target).get('e').trim().toLowerCase(); const m = $('#eme'); const r = await St.sb.rpc('set_my_email', { p_email: v });
    if (r.error) { m.style.color = 'var(--red)'; m.textContent = /function|schema cache/i.test(r.error.message) ? 'Fitur email belum aktif di database. Hubungi admin.' : r.error.message; return; }
    U = { ...U, email: r.data }; audit('update', 'users', U.id, 'email pemulihan'); m.style.color = 'var(--ok)'; m.textContent = 'Email tersimpan.'; });
  $('#pw').onsubmit = async e => { e.preventDefault(); const fd = new FormData(e.target);
    if (SB) { const r1 = await St.sb.auth.signInWithPassword({ email: await loginEmail(U.username, fd.get('o')), password: fd.get('o') }); if (r1.error) { $('#pe').textContent = 'Kata sandi lama salah'; return; } const r2 = await St.sb.auth.updateUser({ password: fd.get('n') }); if (r2.error) { $('#pe').textContent = r2.error.message; return; } audit('update', 'users', U.id, 'ganti sandi'); e.target.reset(); toast('Kata sandi diperbarui'); return; }
    if (await hash(fd.get('o'), U.salt) !== U.pass) { $('#pe').textContent = 'Kata sandi lama salah'; return; } const salt = uid(8); const pass = await hash(fd.get('n'), salt); St.upd('users', U.id, { salt, pass, demo: false }); U = { ...U, salt, pass }; audit('update', 'users', U.id, 'ganti sandi'); e.target.reset(); toast('Kata sandi diperbarui'); };
};

/* ----- Pengaturan ----- */
function userForm(u = {}) {
  modal(u.id ? 'Ubah akun' : 'Buat akun pengguna', `<form class="grid"><div class="fg"><label class="f">Nama<input type="text" name="name" value="${esc(u.name || '')}" required></label><label class="f">Nama pengguna<input type="text" name="username" value="${esc(u.username || '')}" required pattern="[a-z0-9._]+" title="huruf kecil, angka, titik" ${SB && u.id ? 'readonly' : ''}></label>
  <label class="f">Peran<select name="role" id="ur">${Object.entries(ROLES).filter(([k]) => U.role === 'superadmin' || k !== 'superadmin').map(([k, v]) => `<option value="${k}" ${u.role === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
  <label class="f" id="ureg">Cakupan kecamatan<select name="regionId"><option value="">—</option>${regionsSorted().map(r => `<option value="${esc(r.id)}" ${u.regionId === r.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}</select></label>
  <label class="f" id="usch">Cakupan sekolah/unit<select name="schoolId"><option value="">—</option>${schoolsSorted().map(s => `<option value="${esc(s.id)}" ${u.schoolId === s.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>
  <label class="f" id="umem">Data personel<input type="text" name="mname" list="uml" value="${esc(get('members', u.memberId)?.name || '')}"><datalist id="uml">${all('members').filter(official).sort(sortName).map(m => `<option value="${esc(m.name)}">${esc(m.nia || '')}</option>`).join('')}</datalist></label>
  <label class="f">${u.id ? 'Kata sandi baru (kosongkan bila tetap)' : 'Kata sandi awal'}<input type="text" name="pw" ${u.id ? '' : 'required'} minlength="8" value="${u.id ? '' : 'Paskibra' + Math.floor(1000 + Math.random() * 9000)}"></label></div>
  ${SB ? `<label class="f">Email (untuk lupa kata sandi)<input type="email" name="email" value="${esc(realEmail(u.email) ? u.email : '')}" autocapitalize="none" placeholder="opsional"></label>` : ''}
  <label class="chk"><input type="checkbox" name="active" ${u.active !== false ? 'checked' : ''}> Akun aktif (hapus centang untuk mencabut akses admin yang sudah tidak bertugas)</label><p id="ue" class="small" style="color:var(--red)"></p><div class="row" style="justify-content:space-between">${u.id && u.id !== U.id && (u.role !== 'superadmin' || U.role === 'superadmin') ? '<button type="button" class="btn ghost" id="udel" style="color:var(--red)">Hapus akun</button>' : '<span></span>'}<button class="btn">Simpan</button></div></form>`, (b, close) => {
    $('#udel', b) && ($('#udel', b).onclick = async () => {
      close(); if (!(await confirmBox(`Hapus akun "${u.username}" (${u.name || '-'})? Akun tidak bisa dipakai masuk lagi. Data personel yang terhubung tetap tersimpan.`, 'Hapus akun'))) return;
      if (SB) { const r = await St.sb.rpc('admin_delete_user', { p_uid: u.id }); if (r.error) return toast('Gagal menghapus akun: ' + r.error.message, 1); St.sbRefresh('users', u.id); }
      else St.del('users', u.id);
      audit('delete', 'users', u.id, u.username); toast('Akun ' + u.username + ' dihapus');
    });
    const sync = () => { const r = $('#ur', b).value; $('#ureg', b).hidden = r !== 'admin_kec'; $('#usch', b).hidden = r !== 'admin_sekolah'; $('#umem', b).hidden = r !== 'personel'; }; sync(); $('#ur', b).onchange = sync;
    $('form', b).onsubmit = async e => { e.preventDefault(); const fd = new FormData(e.target); const un = fd.get('username').trim().toLowerCase(); const role = fd.get('role');
      if (all('users').some(x => x.username === un && x.id !== u.id)) { $('#ue', b).textContent = 'Nama pengguna sudah dipakai'; return; }
      if (role === 'admin_kec' && !fd.get('regionId')) { $('#ue', b).textContent = 'Pilih kecamatan'; return; }
      if (role === 'admin_sekolah' && !fd.get('schoolId')) { $('#ue', b).textContent = 'Pilih sekolah/unit'; return; }
      const mem = role === 'personel' ? all('members').find(m => m.name === fd.get('mname')) : null;
      if (role === 'personel' && !mem) { $('#ue', b).textContent = 'Pilih personel dari daftar'; return; }
      let id = u.id || uid();
      if (SB && !u.id) { try { id = await createAuthUser(un, fd.get('pw')); } catch (er) { $('#ue', b).textContent = 'Gagal membuat akun: ' + er.message; return; } }
      if (SB && u.id && fd.get('pw')) { const r = await St.sb.rpc('admin_set_password', { p_uid: u.id, p_password: fd.get('pw') }); if (r.error) { $('#ue', b).textContent = r.error.message; return; } }
      const em = String(fd.get('email') || '').trim().toLowerCase();
      if (SB && em && em !== (u.email || '')) { const r = await St.sb.rpc('admin_set_email', { p_uid: id, p_email: em }); if (r.error) { $('#ue', b).textContent = 'Email: ' + r.error.message; return; } }
      const rec = { ...u, id, ...(SB && em ? { email: em } : {}), name: fd.get('name'), username: un, role, regionId: role === 'admin_kec' ? fd.get('regionId') : '', schoolId: role === 'admin_sekolah' ? fd.get('schoolId') : '', memberId: mem?.id || '', active: !!fd.get('active'), createdAt: u.createdAt || nowIso() };
      if (fd.get('pw') && !SB) { rec.salt = uid(8); rec.pass = await hash(fd.get('pw'), rec.salt); }
      St.set('users', id, rec); audit(u.id ? 'update' : 'create', 'users', id, `${un} (${ROLES[role]})${fd.get('pw') && u.id ? ' · sandi diatur ulang' : ''}`);
      if (fd.get('pw') && u.id) all('resets').filter(r => r.username === un && !r.done).forEach(r => St.upd('resets', r.id, { done: true }));
      close(); if (fd.get('pw')) modal('Akun tersimpan', `<p>Berikan informasi masuk berikut kepada <b>${esc(rec.name)}</b> secara pribadi:</p><dl class="kv"><dt>Nama pengguna</dt><dd><b>${esc(un)}</b></dd><dt>Kata sandi</dt><dd><b>${esc(fd.get('pw'))}</b></dd></dl><p class="small mute">Minta pengguna mengganti kata sandi setelah masuk.</p>`); };
  });
}
VIEWS.pengaturan = el => {
  if (!can.settings()) { el.innerHTML = '<div class="card empty">Tidak berwenang</div>'; return; }
  const t = tab.set || 'pengguna', c = cfg();
  const users = all('users').sort((a, b) => a.username.localeCompare(b.username));
  el.innerHTML = `<div class="ph"><div><h1>Pengaturan</h1><p class="mute">Konfigurasi sistem, akun, dan data master</p></div></div>
  <div class="tabs">${[['pengguna', 'Pengguna & hak akses'], ['wilayah', 'Kecamatan'], ['sekolah', 'Sekolah/unit'], ['kebijakan', 'Kebijakan & modul'], ['data', 'Cadangan data']].map(([k, l]) => `<button data-t="${k}" class="${t === k ? 'on' : ''}">${l}</button>`).join('')}</div>
  ${t === 'pengguna' ? `${pendingCard()}<div class="card" style="padding:6px 8px"><div class="row" style="justify-content:space-between;padding:10px"><h2>${users.length} akun</h2><span class="row">${users.some(u => u.demo) ? '<button class="btn ghost sm" id="deldemo">Nonaktifkan akun contoh</button>' : ''}<button class="btn sm" id="nu">${ic('plus')} Buat akun</button></span></div><div class="scroll"><table class="stack"><thead><tr><th>Nama pengguna</th><th>Nama</th><th>Peran</th><th>Cakupan</th><th>Status</th><th>Masuk terakhir</th><th></th></tr></thead><tbody>${users.map(u => `<tr><td><b>${esc(u.username)}</b></td><td>${esc(u.name)}</td><td>${esc(ROLES[u.role])}</td><td>${esc(u.role === 'admin_kec' ? regName(u.regionId) : u.role === 'admin_sekolah' ? schName(u.schoolId) : u.role === 'personel' ? (get('members', u.memberId)?.name || '-') : 'Kabupaten')}</td><td>${u.active !== false ? pill('Aktif', 'p-ok') : u.pending ? pill('Menunggu persetujuan', 'p-warn') : u.rejected ? pill('Ditolak', 'p-bad') : pill('Nonaktif', 'p-bad')}${u.demo ? ' ' + pill('Contoh', 'p-gold') : ''}</td><td class="small">${u.lastLogin ? fdt(u.lastLogin) : '-'}</td><td>${u.id !== U.id ? `<button class="btn ghost sm" data-eu="${esc(u.id)}">Ubah</button>` : ''}</td></tr>`).join('')}</tbody></table></div></div>`
    : t === 'wilayah' ? masterTable('regions', 'Kecamatan', regionsSorted(), r => `${all('schools').filter(s => s.regionId === r.id).length} sekolah · ${all('members').filter(m => m.regionId === r.id).length} personel`)
    : t === 'sekolah' ? masterTable('schools', 'Sekolah/unit', schoolsSorted(), s => `Kec. ${regName(s.regionId)} · ${all('members').filter(m => m.schoolId === s.id).length} personel`)
    : t === 'kebijakan' ? `<form class="card grid" id="pol" style="max-width:720px"><h2>Kebijakan data</h2>
     <label class="chk"><input type="checkbox" name="kecVerify" ${c.kecVerify ? 'checked' : ''}> Admin kecamatan boleh memverifikasi pendaftaran akun dan data personel, hanya dari kecamatannya sendiri</label>
     <label class="chk"><input type="checkbox" name="duesEnabled" ${c.duesEnabled ? 'checked' : ''}> Gunakan modul iuran dan pembayaran</label>
     <label class="chk"><input type="checkbox" name="selfReg" ${c.selfReg !== false ? 'checked' : ''}> Izinkan anggota mendaftar akun sendiri dari halaman masuk (akun aktif setelah disetujui admin)</label>
     <div class="fg"><input type="hidden" name="niaPrefix" value="${esc(c.niaPrefix)}"><label class="f">Masa berlaku kartu (tahun, 0 = tanpa batas)<input type="number" name="cardYears" min="0" max="10" value="${esc(c.cardYears)}"></label></div>
     <p class="small mute">Format NRA: <b>SSS.TT.NNN</b>. SSS = nomor urut sekolah (lihat tab Sekolah, urut abjad), TT = dua angka terakhir tahun angkatan, NNN = nomor urut pendaftaran di sekolah dan angkatan itu. Contoh: 001.26.002. NRA diberikan saat data personel disetujui; setujui pendaftaran sesuai urutan waktu daftar agar nomornya urut.</p>
     <button class="btn">Simpan kebijakan</button></form>`
    : `<div class="card grid" style="max-width:720px"><h2>Cadangan & pemulihan</h2><p class="mute">Unduh seluruh data sebagai berkas JSON secara berkala. Berkas cadangan dapat dipulihkan ke sistem ini atau dimigrasikan ke PostgreSQL/Supabase saat produksi.</p><div class="row"><button class="btn" id="bk">${ic('down')} Unduh cadangan lengkap</button><label class="btn ghost">${ic('up')} Pulihkan dari cadangan<input type="file" id="rs" accept=".json" hidden></label></div><p id="rsp" class="small mute"></p>
     <h2 style="margin-top:10px">Data contoh</h2><p class="mute">Menambahkan 32 kecamatan Kuningan, sekolah, ±150 personel fiktif, kepengurusan, kegiatan, iuran, surat, pengumuman, dan akun contoh tiap peran (sandi paskibra123). Data yang sudah ada tidak dihapus.</p><div class="row"><button class="btn gold" id="sd" ${all('members').filter(m => m.sample).length >= 140 ? 'disabled' : ''}>Isi data contoh</button>${all('members').filter(m => m.sample).length >= 140 ? '<span class="small mute">Data contoh sudah terisi.</span>' : ''}</div><p id="sdp" class="small mute"></p>
     <p class="small mute">Penyimpanan: ${St.mode === 'db' ? 'database bersama artefak (tersinkron antar perangkat)' : 'lokal di peramban ini'}. Jumlah dokumen: ${COLS.reduce((s, k) => s + S[k].size, 0).toLocaleString('id-ID')}.</p></div>`}`;
  $$('[data-t]', el).forEach(b => b.onclick = () => { tab.set = b.dataset.t; render(); });
  $('#nu') && ($('#nu').onclick = () => userForm());
  bindPending(el);
  $$('[data-eu]', el).forEach(b => b.onclick = () => userForm(get('users', b.dataset.eu)));
  $('#deldemo') && ($('#deldemo').onclick = async () => { if (await confirmBox('Nonaktifkan semua akun contoh (kata sandi paskibra123)?')) { all('users').filter(u => u.demo && u.id !== U.id).forEach(u => St.upd('users', u.id, { active: false, demo: false })); audit('update', 'users', '', 'akun contoh dinonaktifkan'); } });
  $('#pol') && ($('#pol').onsubmit = e => { e.preventDefault(); const fd = new FormData(e.target); St.set('settings', 'main', { kecVerify: !!fd.get('kecVerify'), duesEnabled: !!fd.get('duesEnabled'), selfReg: !!fd.get('selfReg'), niaPrefix: (fd.get('niaPrefix') || '').trim(), cardYears: +fd.get('cardYears') }); audit('update', 'settings', 'main', 'kebijakan'); toast('Kebijakan disimpan'); });
  $$('[data-em]', el).forEach(b => b.onclick = () => masterForm(b.dataset.c, get(b.dataset.c, b.dataset.em)));
  $('[data-nm]', el) && ($('[data-nm]', el).onclick = e => masterForm(e.currentTarget.dataset.nm));
  $('#sd') && ($('#sd').onclick = async ev => { if (!(await confirmBox('Tambahkan data contoh ke database? Proses ini memakan waktu 1–3 menit; biarkan halaman tetap terbuka.', 'Isi data contoh'))) return; const b = $('#sd'); if (b) b.disabled = true; try { await seed(t => { const x = $('#sdp'); if (x) x.textContent = t; }); audit('import', 'system', '', 'data contoh'); toast('Data contoh berhasil ditambahkan'); } catch (e) { toast('Pengisian data contoh terhenti. Coba lagi untuk melanjutkan.', 1); } });
  $('#bk') && ($('#bk').onclick = () => { const dump = Object.fromEntries(COLS.map(k => [k, Object.fromEntries(S[k])])); save('cadangan_sim_paskibra_' + today() + '.json', new Blob([JSON.stringify(dump)], { type: 'application/json' })); audit('export', 'system', '', 'cadangan lengkap'); });
  $('#rs') && ($('#rs').onchange = async e => { const f = e.target.files[0]; if (!f) return; let d; try { d = JSON.parse(await f.text()); } catch (er) { return toast('Berkas tidak valid', 1); } if (!(await confirmBox('Pulihkan data dari cadangan? Dokumen dengan ID yang sama akan ditimpa.'))) return; for (const k of COLS) if (d[k] && typeof d[k] === 'object') await St.bulk(k, Object.entries(d[k]).map(([id, v]) => ({ ...v, id })), (x, n) => { $('#rsp').textContent = `${k}: ${x}/${n}`; }); audit('import', 'system', '', 'pemulihan cadangan'); toast('Pemulihan selesai'); });
};
function masterTable(c, label, rows, sub) { return `<div class="card" style="padding:6px 8px"><div class="row" style="justify-content:space-between;padding:10px"><h2>${rows.length} ${label.toLowerCase()}</h2><button class="btn sm" data-nm="${c}">${ic('plus')} Tambah</button></div><div class="list" style="padding:0 10px">${rows.map(r => `<div class="li" style="align-items:center">${c === 'schools' ? `<span class="pill p-nav" style="font-variant-numeric:tabular-nums">${pad(schoolNo(r.id), 3)}</span>` : ''}<div style="flex:1"><b>${esc(r.name)}</b><br><span class="small mute">${esc(sub(r))}</span></div><button class="btn ghost sm" data-c="${c}" data-em="${esc(r.id)}">Ubah</button></div>`).join('')}</div></div>`; }
function masterForm(c, r = {}) {
  modal((r.id ? 'Ubah ' : 'Tambah ') + (c === 'regions' ? 'kecamatan' : 'sekolah/unit'), `<form class="grid"><label class="f">Nama<input type="text" name="name" value="${esc(r.name || '')}" required></label>${c === 'schools' ? `<label class="f">Kecamatan<select name="regionId" required>${regionsSorted().map(x => `<option value="${esc(x.id)}" ${r.regionId === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label><label class="f">Nomor urut sekolah (untuk NRA)<input type="number" name="no" min="1" value="${esc(r.no || nextSchoolNo())}" required></label><label class="f">Jenis<select name="kind">${['SMA', 'SMK', 'MA', 'Pesantren', 'SMP', 'MTs', 'Unit/Purna'].map(k => `<option ${r.kind === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label>` : ''}
  <div class="row" style="justify-content:space-between">${r.id ? '<button type="button" class="btn ghost" id="mdel" style="color:var(--red)">Hapus</button>' : '<span></span>'}<button class="btn">Simpan</button></div></form>`, (b, close) => {
    $('form', b).onsubmit = e => { e.preventDefault(); const fd = new FormData(e.target); const id = r.id || uid(); const { id: _x, ...old } = r; const rec = { ...old, name: fd.get('name').trim() }; if (c === 'schools') { rec.regionId = fd.get('regionId'); rec.kind = fd.get('kind'); rec.no = +fd.get('no') || nextSchoolNo(); if (all('schools').some(x => x.id !== id && +x.no === rec.no)) return toast('Nomor urut sekolah ' + pad(rec.no, 3) + ' sudah dipakai sekolah lain', 1); } St.set(c, id, rec); audit(r.id ? 'update' : 'create', c, id, rec.name); close(); };
    $('#mdel', b) && ($('#mdel', b).onclick = async () => { const used = all('members').some(m => (c === 'regions' ? m.regionId : m.schoolId) === r.id); close(); if (used) return toast('Tidak dapat dihapus: masih dipakai data personel', 1); if (await confirmBox('Hapus ' + r.name + '?', 'Hapus')) { St.del(c, r.id); audit('delete', c, r.id, r.name); } });
  });
}

/* ----- Audit log ----- */
VIEWS.audit = el => {
  if (!can.audit()) { el.innerHTML = '<div class="card empty">Tidak berwenang</div>'; return; }
  const q = norm(tab.aq || '');
  const rows = all('audit').flatMap(d => (d.entries || []).map(e => ({ ...e, uname: d.uname }))).filter(e => !q || norm(e.uname + actText(e)).includes(q)).sort((a, b) => b.t.localeCompare(a.t));
  el.innerHTML = `<div class="ph"><div><h1>Audit Log</h1><p class="mute">Catatan perubahan dan aktivitas pengguna (90 hari terakhir)</p></div><button class="btn ghost" id="ax">${ic('down')} Export</button></div>
  <div class="card"><input type="search" id="aq" placeholder="Cari pengguna atau aktivitas" value="${esc(tab.aq || '')}" aria-label="Cari"></div>
  <div class="card" style="padding:6px 8px"><div class="scroll"><table class="stack"><thead><tr><th>Waktu</th><th>Pengguna</th><th>Aksi</th><th>Objek</th><th>Keterangan</th></tr></thead><tbody>${rows.slice(0, 500).map(e => `<tr><td class="small">${fdt(e.t)}</td><td>${esc(e.uname)}</td><td>${esc(ACT[e.a] || e.a)}</td><td>${esc(OBJ[e.o] || e.o)}</td><td class="small">${e.o === 'members' && e.i && get('members', e.i) ? `<a href="#" data-m="${esc(e.i)}">${esc(e.d)}</a>` : esc(e.d)}</td></tr>`).join('') || '<tr><td colspan="5"><div class="empty">Belum ada catatan</div></td></tr>'}</tbody></table></div></div>`;
  let tmr; $('#aq').oninput = e => { clearTimeout(tmr); tmr = setTimeout(() => { tab.aq = e.target.value; render(); const f = $('#aq'); f.focus(); f.setSelectionRange(f.value.length, f.value.length); }, 250); };
  $$('[data-m]', el).forEach(a => a.onclick = ev => { ev.preventDefault(); go('detail', a.dataset.m); });
  $('#ax').onclick = () => exportX('audit_log', rows.map(e => ({ Waktu: e.t, Pengguna: e.uname, Aksi: ACT[e.a] || e.a, Objek: OBJ[e.o] || e.o, Keterangan: e.d })));
};

/* ---------- Data contoh ---------- */
async function seed(prog) {
  const KEC = ['Kuningan', 'Cigugur', 'Kramatmulya', 'Jalaksana', 'Cilimus', 'Pancalang', 'Pasawahan', 'Mandirancan', 'Cigandamekar', 'Japara', 'Cidahu', 'Kalimanggis', 'Ciawigebang', 'Cipicung', 'Lebakwangi', 'Maleber', 'Garawangi', 'Kadugede', 'Nusaherang', 'Ciniru', 'Hantara', 'Selajambe', 'Subang', 'Cilebak', 'Ciwaru', 'Karangkancana', 'Cibingbin', 'Cibeureum', 'Luragung', 'Cimahi', 'Darma', 'Sindangagung'];
  const exReg = new Map(all('regions').map(r => [norm(r.name), r.id]));
  const rid = n => exReg.get(norm(n)) || 'r' + norm(n);
  const regs = KEC.filter(n => !exReg.has(norm(n))).map(n => ({ id: rid(n), name: n }));
  const allRegs = [...all('regions'), ...regs];
  const SCH = [['SMAN 1 Kuningan', 'Kuningan', 'SMA'], ['SMAN 2 Kuningan', 'Kuningan', 'SMA'], ['SMAN 3 Kuningan', 'Kuningan', 'SMA'], ['SMKN 1 Kuningan', 'Kuningan', 'SMK'], ['SMAN 1 Cigugur', 'Cigugur', 'SMA'], ['SMAN 1 Jalaksana', 'Jalaksana', 'SMA'], ['SMAN 1 Cilimus', 'Cilimus', 'SMA'], ['SMAN 1 Mandirancan', 'Mandirancan', 'SMA'], ['SMAN 1 Ciawigebang', 'Ciawigebang', 'SMA'], ['SMKN 1 Ciawigebang', 'Ciawigebang', 'SMK'], ['SMAN 1 Garawangi', 'Garawangi', 'SMA'], ['SMAN 1 Kadugede', 'Kadugede', 'SMA'], ['SMAN 1 Luragung', 'Luragung', 'SMA'], ['SMAN 1 Cibingbin', 'Cibingbin', 'SMA'], ['SMAN 1 Darma', 'Darma', 'SMA'], ['SMAN 1 Lebakwangi', 'Lebakwangi', 'SMA'], ['MAN 1 Kuningan', 'Kuningan', 'MA'], ['SMAN 1 Ciwaru', 'Ciwaru', 'SMA'], ['SMKN 1 Cilimus', 'Cilimus', 'SMK'], ['SMAN 1 Sindangagung', 'Sindangagung', 'SMA'], ['Purna Paskibraka Kabupaten', 'Kuningan', 'Unit/Purna']];
  const schs = SCH.map(([n, k, t]) => ({ id: 's' + norm(n), name: n, regionId: rid(k), kind: t }));
  const FN = ['Adit', 'Rizky', 'Fajar', 'Dimas', 'Bayu', 'Ilham', 'Rangga', 'Gilang', 'Yoga', 'Fikri', 'Arief', 'Raka', 'Hendra', 'Asep', 'Dede', 'Ujang', 'Galih', 'Reza', 'Taufik', 'Wahyu'];
  const FP = ['Siti', 'Nisa', 'Putri', 'Rina', 'Ayu', 'Dewi', 'Intan', 'Salsa', 'Nadia', 'Rahma', 'Tiara', 'Wulan', 'Lestari', 'Anisa', 'Fitri', 'Kania', 'Neng', 'Euis', 'Dinda', 'Zahra'];
  const LN = ['Pratama', 'Saputra', 'Hidayat', 'Nugraha', 'Permana', 'Kurniawan', 'Ramadhan', 'Firmansyah', 'Maulana', 'Sudrajat', 'Setiawan', 'Gunawan', 'Rahayu', 'Lestari', 'Rahmawati', 'Handayani', 'Suryani', 'Wulandari', 'Nurhayati', 'Kusumah'];
  let seedN = 7; const rnd = () => { seedN = (seedN * 16807) % 2147483647; return seedN / 2147483647; }; const pick = a => a[Math.floor(rnd() * a.length)];
  const Y = new Date().getFullYear(); const mem = []; const used = new Set();
  const mk = (cat, gen, school) => { const g = rnd() < .5 ? 'L' : 'P'; let name; do { name = pick(g === 'L' ? FN : FP) + ' ' + pick(LN); } while (used.has(name)); used.add(name); const sc = school || pick(schs.slice(0, 20)); const age = cat === 'anggota' ? 16 : cat === 'alumni' ? 16 + (Y - gen) : 25 + Math.floor(rnd() * 20); const by = Y - age; return { id: 'm' + uid(10), name, gender: g, pob: 'Kuningan', dob: `${by}-${pad(1 + Math.floor(rnd() * 12))}-${pad(1 + Math.floor(rnd() * 28))}`, address: 'Desa ' + pick(KEC) + ', Kab. Kuningan', phone: '08' + (1200000000 + Math.floor(rnd() * 8e8)), email: '', category: cat, status: cat === 'alumni' ? 'alumni' : 'aktif', joinDate: `${gen}-0${1 + Math.floor(rnd() * 8)}-1${Math.floor(rnd() * 9)}`, gen, regionId: sc.regionId, schoolId: sc.id, emergName: 'Orang tua ' + name.split(' ')[0], emergPhone: '08' + (1300000000 + Math.floor(rnd() * 8e8)), consent: true, consentBy: 'Orang tua/wali', createdAt: nowIso(), createdBy: U.id, vstatus: 'disetujui', sample: true }; };
  for (let i = 0; i < 95; i++) mem.push(mk('anggota', Y - Math.floor(rnd() * 2)));
  for (let i = 0; i < 38; i++) mem.push(mk('alumni', Y - 2 - Math.floor(rnd() * 5)));
  for (let i = 0; i < 10; i++) mem.push(mk('pelatih', Y - 6 - Math.floor(rnd() * 6), schs[20]));
  for (let i = 0; i < 6; i++) mem.push(mk('pembina', Y - 10 - Math.floor(rnd() * 5), schs[Math.floor(rnd() * 20)]));
  mem.slice(0, 7).forEach((m, i) => m.vstatus = i < 5 ? 'menunggu' : 'draft');
  const regsSorted = [...allRegs].sort(sortName); const seq = {}; const pfx = cfg().niaPrefix;
  all('members').filter(x => x.nia).forEach(x => { const k = x.nia.slice(0, x.nia.lastIndexOf('.') + 1); seq[k] = Math.max(seq[k] || 0, +x.nia.slice(k.length) || 0); });
  const sno = {}; all('schools').forEach(x => sno[x.id] = +x.no || 0); let nx = nextSchoolNo(); [...schs].sort(sortSchool).forEach(x => { if (!sno[x.id]) sno[x.id] = nx++; x.no = sno[x.id]; });
  mem.filter(official).forEach(m => { const pre = `${pad(sno[m.schoolId] || 0, 3)}.${String(m.gen).slice(-2)}.`; seq[pre] = (seq[pre] || 0) + 1; m.nia = pre + pad(seq[pre], 3); if (rnd() < .8) m.card = { token: uid(16), issued: today(), expires: `${Y + 3}-${today().slice(5)}`, status: 'aktif' }; });
  const POS = JABATAN_STD;
  const pos = POS.map(([n, f, o]) => ({ id: 'p' + norm(n), name: n, field: f, order: o, level: 'kab' }));
  const per = { id: 'per' + Y, name: `Periode ${Y - 1}–${Y + 2}`, start: `${Y - 1}-01-15`, end: `${Y + 2}-01-14`, active: true };
  const per0 = { id: 'per' + (Y - 3), name: `Periode ${Y - 4}–${Y - 1}`, start: `${Y - 4}-01-15`, end: `${Y - 1}-01-14`, active: false };
  const senior = mem.filter(m => ['alumni', 'pelatih', 'pembina'].includes(m.category) && official(m));
  const appts = pos.slice(0, 10).map((p, i) => ({ id: 'a' + uid(8), memberId: senior[i].id, positionId: p.id, periodId: per.id, start: per.start, end: '', regionId: '' }));
  appts.push({ id: 'a' + uid(8), memberId: senior[10].id, positionId: pos[10].id, periodId: per.id, start: per.start, end: '', regionId: rid('Kuningan') });
  appts.push({ id: 'a' + uid(8), memberId: senior[11].id, positionId: pos[0].id, periodId: per0.id, start: per0.start, end: per0.end, regionId: '' });
  const dues = [{ id: 'd1', name: 'Iuran Anggota', period: 'Semester 1 ' + Y, amount: 25000, dueDate: `${Y}-03-31`, target: { type: 'cat', val: 'anggota' }, active: true }, { id: 'd2', name: 'Iuran Anggota', period: 'Semester 2 ' + Y, amount: 25000, dueDate: `${Y}-09-30`, target: { type: 'cat', val: 'anggota' }, active: true }, { id: 'd3', name: 'Kas Alumni', period: 'Tahun ' + Y, amount: 50000, dueDate: `${Y + 1}-01-31`, target: { type: 'cat', val: 'alumni' }, active: true }];
  const pays = []; let kw = 0;
  mem.filter(m => m.category === 'anggota' && official(m)).forEach(m => { if (rnd() < .75) pays.push({ id: 'y' + uid(8), dueId: 'd1', memberId: m.id, amount: 25000, date: `${Y}-0${2 + Math.floor(rnd() * 2)}-1${Math.floor(rnd() * 9)}`, method: rnd() < .5 ? 'tunai' : 'transfer', status: 'diterima', receiptNo: `KW-${pad(++kw, 4)}/${Y}`, verBy: U.id, verAt: nowIso(), by: U.id }); if (rnd() < .5) pays.push({ id: 'y' + uid(8), dueId: 'd2', memberId: m.id, amount: 25000, date: `${Y}-0${7 + Math.floor(rnd() * 2)}-1${Math.floor(rnd() * 9)}`, method: 'transfer', status: rnd() < .8 ? 'diterima' : 'menunggu', by: U.id }); });
  pays.forEach(p => { if (p.status === 'diterima' && !p.receiptNo) { p.receiptNo = `KW-${pad(++kw, 4)}/${Y}`; p.verBy = U.id; p.verAt = nowIso(); } });
  const d0 = new Date(); const dd = n => { const x = new Date(d0); x.setDate(x.getDate() + n); return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`; };
  const evs = [{ id: 'e1', title: 'Latihan Gabungan Bulanan', date: dd(-40), start: '07:00', end: '12:00', location: 'Lapangan Pandapa Paramarta', target: { type: 'cat', val: 'anggota' }, cats: [], by: U.id }, { id: 'e2', title: 'Rapat Koordinasi Pengurus', date: dd(-15), start: '13:00', end: '16:00', location: 'Sekretariat PASKIBRA', target: { type: 'all' }, cats: ['pelatih', 'pembina', 'alumni'], by: U.id }, { id: 'e3', title: 'Latihan Dasar Kepemimpinan', date: dd(-5), start: '07:30', end: '15:00', location: 'GOR Ewangga', target: { type: 'cat', val: 'anggota' }, cats: [], by: U.id }, { id: 'e4', title: 'Latihan Rutin Kecamatan Kuningan', date: dd(0), start: '00:00', end: '23:59', location: 'SMAN 1 Kuningan', target: { type: 'region', val: rid('Kuningan') }, cats: [], by: U.id }, { id: 'e5', title: 'Seleksi Calon Paskibraka Kabupaten', date: dd(12), start: '07:00', end: '16:00', location: 'Stadion Mashud Wisnusaputra', target: { type: 'cat', val: 'anggota' }, cats: [], by: U.id }, { id: 'e6', title: 'Temu Alumni Purna Paskibraka', date: dd(30), start: '09:00', end: '13:00', location: 'Taman Kota Kuningan', target: { type: 'cat', val: 'alumni' }, cats: [], by: U.id }];
  evs.forEach(e => e.createdAt = nowIso());
  const att = evs.map(e => { const recs = {}; if (e.date < today()) mem.filter(m => official(m) && matchTarget(m, e.target) && (!e.cats.length || e.cats.includes(m.category))).forEach(m => { const r = rnd(); recs[m.id] = { s: r < .78 ? 'H' : r < .86 ? 'I' : r < .92 ? 'S' : 'A', t: e.date + 'T08:00:00.000Z', by: U.id, via: 'manual' }; }); return { id: e.id, recs }; });
  const lets = [{ id: 'l1', type: 'keluar', category: 'Undangan', date: dd(-20), no: `001/UND/PASKIBRA-KNG/${ROMAN[new Date().getMonth()]}/${Y}`, subject: 'Undangan Rapat Koordinasi Pengurus', party: 'Seluruh pengurus kabupaten', access: 'kab', by: U.id }, { id: 'l2', type: 'masuk', category: 'Pemberitahuan', date: dd(-25), no: '400/123/Disporapar', subject: 'Pemberitahuan Jadwal Seleksi Paskibraka', party: 'Dinas Pemuda dan Olahraga', access: 'admin', by: U.id }, { id: 'l3', type: 'arsip', category: 'SK', date: per.start, no: `SK-01/PASKIBRA-KNG/I/${Y - 1}`, subject: 'SK Susunan Pengurus ' + per.name, party: 'Internal', access: 'kab', by: U.id }, { id: 'l4', type: 'arsip', category: 'LPJ', date: dd(-30), no: '', subject: 'LPJ Latihan Gabungan', party: 'Internal', access: 'sek', by: U.id }];
  const anns = [{ id: 'n1', title: 'Jadwal seleksi calon Paskibraka', body: 'Seleksi calon Paskibraka tingkat kabupaten akan dilaksanakan bulan depan. Admin sekolah dimohon memastikan data anggota sudah diperbarui dan disetujui sebelum tanggal seleksi.', target: { type: 'all' }, date: nowIso(), by: U.id, reads: { [U.id]: nowIso() } }, { id: 'n2', title: 'Pembayaran iuran semester 2', body: 'Iuran anggota semester 2 dapat dibayarkan melalui admin sekolah atau transfer ke rekening bendahara. Unggah bukti transfer agar dapat diverifikasi.', target: { type: 'cat', val: 'anggota' }, date: nowIso(), by: U.id, reads: {} }];
  const salt = 'demo0001'; const pass = await hash('paskibra123', salt);
  const anggota = mem.find(m => m.category === 'anggota' && official(m) && m.schoolId === 'ssman1kuningan') || mem.find(m => m.category === 'anggota' && official(m));
  const us = [['kabupaten', 'Admin Kabupaten', 'admin_kab', {}], ['ketua', 'Ketua (contoh)', 'ketua', {}], ['sekretaris', 'Sekretaris (contoh)', 'sekretaris', {}], ['bendahara', 'Bendahara (contoh)', 'bendahara', {}], ['kec.kuningan', 'Admin Kec. Kuningan', 'admin_kec', { regionId: rid('Kuningan') }], ['sman1kng', 'Admin SMAN 1 Kuningan', 'admin_sekolah', { schoolId: 'ssman1kuningan' }], ['anggota', anggota.name, 'personel', { memberId: anggota.id }]].map(([un, n, r, x]) => ({ id: 'u' + norm(un), username: un, name: n, role: r, salt, pass, active: true, demo: true, createdAt: nowIso(), regionId: '', schoolId: '', memberId: '', ...x }));
  const exU = new Set(all('users').map(u => u.username));
  if (SB) for (const u of us) { if (exU.has(u.username)) continue; prog && prog('Membuat akun contoh ' + u.username + '…'); try { u.id = await createAuthUser(u.username, 'paskibra123'); delete u.salt; delete u.pass; } catch (e) { exU.add(u.username); } }
  const jobs = [['regions', regs], ['schools', schs], ['positions', pos], ['periods', [per, per0]], ['members', mem], ['appointments', appts], ['dues', dues], ['payments', pays], ['cash', [{ id: 'k1', type: 'masuk', date: `${Y}-01-02`, cat: 'Saldo awal', amount: 1500000, method: 'Tunai', desc: 'Saldo kas tahun lalu', createdAt: nowIso() }, { id: 'k2', type: 'masuk', date: `${Y}-02-15`, cat: 'Donasi / sumbangan', amount: 750000, method: 'Transfer bank', desc: 'Sumbangan alumni angkatan 2015', ref: 'TRF-0215', createdAt: nowIso() }, { id: 'k3', type: 'keluar', date: `${Y}-03-10`, cat: 'Konsumsi', amount: 420000, method: 'Tunai', desc: 'Konsumsi latihan gabungan bulanan', ref: 'NOTA-031', createdAt: nowIso() }, { id: 'k4', type: 'keluar', date: `${Y}-04-05`, cat: 'Perlengkapan / seragam', amount: 980000, method: 'Transfer bank', desc: 'Pembelian 20 set atribut latihan', ref: 'INV-0405', createdAt: nowIso() }, { id: 'k5', type: 'keluar', date: `${Y}-06-20`, cat: 'ATK & cetak', amount: 175000, method: 'Tunai', desc: 'Cetak sertifikat dan map', createdAt: nowIso() }, { id: 'k6', type: 'masuk', date: `${Y}-07-01`, cat: 'Sponsor', amount: 2000000, method: 'Transfer bank', desc: 'Sponsor kegiatan HUT RI', ref: 'MOU-07', createdAt: nowIso() }, { id: 'k7', type: 'keluar', date: `${Y}-08-10`, cat: 'Kegiatan / latihan', amount: 1350000, method: 'Tunai', desc: 'Operasional latihan pengibaran 17 Agustus', createdAt: nowIso() }]], ['events', evs], ['attendance', att], ['letters', lets], ['announcements', anns], ['users', us.filter(u => !exU.has(u.username))]];
  const total = jobs.reduce((s, j) => s + j[1].length, 0); let done = 0;
  for (const [c, items] of jobs) await St.bulk(c, items, () => { done++; prog && prog(`Menyimpan data contoh ${done}/${total}…`); });
}

/* ---------- Mulai ---------- */
window.addEventListener('hashchange', () => render());
document.addEventListener('click', async ev => { const a = ev.target.closest && ev.target.closest('[data-sbf]'); if (!a || !SB) return; ev.preventDefault(); const w = window.open('', '_blank'); const { data, error } = await St.sb.storage.from('berkas').createSignedUrl(a.dataset.sbf, 300); if (error) { w && w.close(); toast('Berkas tidak dapat dibuka', 1); return; } if (w) w.location = data.signedUrl; else location.href = data.signedUrl; });
if (SB && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
render();
St.init();
}
