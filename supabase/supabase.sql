-- =====================================================================
-- SIM PASKIBRA Kabupaten Kuningan — Database Supabase
-- Jalankan SEKALI di Supabase: SQL Editor › New query › tempel › Run.
--
-- Data disimpan per dokumen JSON (tabel "docs") agar cocok dengan aplikasi,
-- dan dijaga Row Level Security (RLS):
--   * admin kecamatan hanya membaca/mengubah personel di kecamatannya,
--   * admin sekolah hanya sekolahnya, personel hanya dirinya sendiri,
--   * pengurus kabupaten melihat rekap lintas wilayah,
--   * persetujuan data, iuran, surat, dan akun dibatasi sesuai peran.
-- =====================================================================

create extension if not exists pgcrypto;

create table if not exists public.docs (
  col  text not null,
  id   text not null,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid(),
  primary key (col, id)
);
create index if not exists docs_member_region on public.docs ((data->>'regionId')) where col = 'members';
create index if not exists docs_member_school on public.docs ((data->>'schoolId')) where col = 'members';
create index if not exists docs_card_token on public.docs ((data->'card'->>'token')) where col = 'members';

alter table public.docs enable row level security;
alter table public.docs replica identity full;

-- ---------- Fungsi bantu hak akses ----------
create or replace function public.me() returns jsonb
language sql stable security definer set search_path = public as $$
  select data from docs
  where col = 'users' and id = auth.uid()::text and coalesce((data->>'active')::boolean, true)
$$;

-- Peran efektif: akun personel yang sedang menjabat Sekretaris/Bendahara (atau wakilnya)
-- pada periode kepengurusan aktif otomatis mendapat hak akses peran tersebut.
create or replace function public.jabatan_role(p_member text) returns text
language sql stable security definer set search_path = public as $$
  select case when bool_or(lower(trim(p.data->>'name')) ~ '^(wakil )?sekretaris( ?[0-9]+)?$') then 'sekretaris'
              when bool_or(lower(trim(p.data->>'name')) ~ '^(wakil )?bendahara( ?[0-9]+)?$') then 'bendahara' end
  from docs a
  join docs p on p.col = 'positions' and p.id = a.data->>'positionId'
  join docs pr on pr.col = 'periods' and pr.id = a.data->>'periodId' and coalesce((pr.data->>'active')::boolean, false)
  where a.col = 'appointments' and a.data->>'memberId' = p_member
    and (coalesce(a.data->>'end', '') = '' or a.data->>'end' >= to_char(now() at time zone 'Asia/Jakarta', 'YYYY-MM-DD'))
$$;
revoke all on function public.jabatan_role(text) from public, anon;
grant execute on function public.jabatan_role(text) to authenticated;

create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select case when me()->>'role' = 'personel' and coalesce(me()->>'memberId', '') <> ''
              then coalesce(jabatan_role(me()->>'memberId'), 'personel') else me()->>'role' end
$$;

create or replace function public.has_any_role(variadic roles text[]) returns boolean
language sql stable security definer set search_path = public as $$ select coalesce(my_role() = any(roles), false) $$;

create or replace function public.is_admin() returns boolean
language sql stable as $$ select has_any_role('superadmin','admin_kab') $$;

create or replace function public.is_kab() returns boolean
language sql stable as $$ select has_any_role('superadmin','admin_kab','ketua','sekretaris','bendahara') $$;

create or replace function public.can_manage(p_region text, p_school text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(
    has_any_role('superadmin','admin_kab','sekretaris')
    or (my_role() = 'admin_kec' and me()->>'regionId' = p_region)
    or (my_role() = 'admin_sekolah' and me()->>'schoolId' = p_school), false)
$$;

create or replace function public.member_scope_ok(p_member text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_kab() or can_manage(d.data->>'regionId', d.data->>'schoolId') or d.id = me()->>'memberId'
                   from docs d where d.col = 'members' and d.id = p_member), false)
$$;

create or replace function public.is_pengurus(p_member text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from docs where col = 'appointments' and data->>'memberId' = p_member)
$$;

create or replace function public.setting(k text) returns jsonb
language sql stable security definer set search_path = public as $$
  select data->k from docs where col = 'settings' and id = 'main'
$$;

-- Boleh memverifikasi (menyetujui/menolak) personel & akun dari kecamatan ini?
-- Admin kabupaten: semua kecamatan. Admin kecamatan: hanya kecamatannya, bila diaktifkan di Pengaturan (kecVerify).
create or replace function public.can_verify_region(p_region text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(is_admin()
    or (my_role() = 'admin_kec' and coalesce(setting('kecVerify')::text::boolean, false)
        and coalesce(p_region, '') <> '' and me()->>'regionId' = p_region), false)
$$;
create or replace function public.can_verify_member(p_member text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select can_verify_region(data->>'regionId') from docs where col = 'members' and id = p_member), false)
$$;

-- Ada akun? (dipakai layar awal, boleh dipanggil tanpa login)
create or replace function public.has_users() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from docs where col = 'users')
$$;

-- ---------- Aturan BACA ----------
drop policy if exists docs_read on public.docs;
create policy docs_read on public.docs for select to authenticated using (
  case col
    when 'members'  then is_kab() or can_manage(data->>'regionId', data->>'schoolId')
                         or id = me()->>'memberId' or (is_pengurus(id) and me() is not null)
    when 'payments' then member_scope_ok(data->>'memberId')
    when 'users'    then id = auth.uid()::text or is_kab()
                         -- admin kecamatan: hanya pendaftaran yang menunggu dari kecamatannya
                         or (data->>'pending' = 'true' and data->>'role' = 'personel' and can_verify_member(data->>'memberId'))
    when 'letters'  then is_admin() or my_role() = 'sekretaris'
                         or (data->>'access' = 'kab' and is_kab())
                         or (data->>'access' = 'admin' and my_role() <> 'personel')
    when 'audit'    then is_admin() or data->>'uid' = auth.uid()::text
    when 'resets'   then is_admin()
    when 'cash'     then is_kab()
    else me() is not null
  end
);

-- ---------- Aturan TULIS ----------
create or replace function public.can_write(p_col text, p_id text, p_data jsonb, p_op text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(case p_col
    when 'members'       then case when p_op = 'delete' then is_admin()
                              else can_manage(p_data->>'regionId', p_data->>'schoolId') end
    when 'users'         then is_admin()
                              or (p_op = 'insert' and p_id = auth.uid()::text and not has_users()
                                  and p_data->>'role' = 'superadmin')
    when 'regions'       then is_admin()
    when 'schools'       then is_admin()
    when 'settings'      then is_admin()
    when 'positions'     then has_any_role('superadmin','admin_kab','sekretaris')
    when 'periods'       then has_any_role('superadmin','admin_kab','sekretaris')
    when 'appointments'  then has_any_role('superadmin','admin_kab','sekretaris')
    when 'dues'          then has_any_role('superadmin','bendahara')
    when 'cash'          then has_any_role('bendahara')
    when 'payments'      then has_any_role('superadmin','bendahara')
                              or (p_op = 'insert' and p_data->>'status' = 'menunggu'
                                  and has_any_role('admin_kec','admin_sekolah')
                                  and member_scope_ok(p_data->>'memberId'))
    when 'events'        then has_any_role('superadmin','admin_kab','sekretaris','admin_kec','admin_sekolah')
    when 'attendance'    then has_any_role('superadmin','admin_kab','sekretaris','admin_kec','admin_sekolah')
    when 'letters'       then has_any_role('superadmin','admin_kab','sekretaris')
    when 'announcements' then case when p_op = 'insert'
                                then has_any_role('superadmin','admin_kab','ketua','sekretaris','admin_kec')
                                else is_admin() or p_data->>'by' = auth.uid()::text end
    when 'audit'         then p_data->>'uid' = auth.uid()::text
    when 'resets'        then is_admin()
    -- Utas: semua akun aktif boleh memposting, menyukai, berkomentar atas nama sendiri; admin boleh menghapus
    when 'posts'         then me() is not null and ((p_op = 'delete' and is_admin())
                              or (p_data->>'by' = auth.uid()::text and length(coalesce(p_data->>'text', '')) <= 2000))
    when 'comments'      then me() is not null and ((p_op = 'delete' and is_admin())
                              or (p_data->>'by' = auth.uid()::text and length(coalesce(p_data->>'text', '')) <= 500))
    when 'likes'         then me() is not null and ((p_op = 'delete' and is_admin())
                              or (p_data->>'uid' = auth.uid()::text and p_id = (p_data->>'pid') || '~' || auth.uid()::text))
    else false end, false)
$$;

drop policy if exists docs_insert on public.docs;
drop policy if exists docs_update on public.docs;
drop policy if exists docs_delete on public.docs;
create policy docs_insert on public.docs for insert to authenticated with check (can_write(col, id, data, 'insert'));
create policy docs_update on public.docs for update to authenticated
  using (can_write(col, id, data, 'update')) with check (can_write(col, id, data, 'update'));
create policy docs_delete on public.docs for delete to authenticated using (can_write(col, id, data, 'delete'));

-- Permintaan pemulihan akses boleh dikirim sebelum login
drop policy if exists docs_reset_anon on public.docs;
create policy docs_reset_anon on public.docs for insert to anon, authenticated
  with check (col = 'resets' and coalesce((data->>'done')::boolean, false) = false);

-- ---------- Penjaga persetujuan & stempel waktu ----------
create or replace function public.docs_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  -- Utas: nama penulis selalu diambil dari akun yang masuk, tidak bisa dipalsukan
  if new.col in ('posts', 'comments', 'likes') and auth.uid() is not null then
    new.data := new.data || jsonb_build_object('name', me()->>'name');
    if new.col = 'posts' then new.data := new.data || jsonb_build_object('mid', coalesce(me()->>'memberId', '')); end if;
  end if;
  if new.col = 'members' and auth.uid() is not null
     and new.data->>'vstatus' = 'disetujui'
     and (tg_op = 'INSERT' or coalesce(old.data->>'vstatus','') <> 'disetujui') then
    if not can_verify_region(new.data->>'regionId') then
      raise exception 'Tidak berwenang menyetujui data personel' using errcode = '42501';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists docs_guard on public.docs;
create trigger docs_guard before insert or update on public.docs for each row execute function public.docs_guard();

-- ---------- Penggabungan JSON (agar dua admin tidak saling menimpa) ----------
create or replace function public.jsonb_deep_merge(a jsonb, b jsonb) returns jsonb
language sql immutable as $$
  select case
    when jsonb_typeof(a) = 'object' and jsonb_typeof(b) = 'object' then
      (select coalesce(jsonb_object_agg(k,
          case when a ? k and b ? k then public.jsonb_deep_merge(a->k, b->k)
               when b ? k then b->k else a->k end), '{}'::jsonb)
       from (select jsonb_object_keys(a) k union select jsonb_object_keys(b)) ks)
    else b end
$$;

-- Dipanggil aplikasi untuk "update sebagian"; RLS tetap berlaku (security invoker)
create or replace function public.doc_merge(p_col text, p_id text, p_patch jsonb) returns jsonb
language plpgsql security invoker set search_path = public as $$
declare r jsonb;
begin
  update docs set data = jsonb_deep_merge(data, p_patch)
   where col = p_col and id = p_id returning data into r;
  if r is null then
    insert into docs(col, id, data) values (p_col, p_id, p_patch) returning data into r;
  end if;
  return r;
end $$;

-- ---------- Fungsi khusus ----------
-- Verifikasi kartu dari QR, tanpa login; hanya data yang diizinkan
create or replace function public.verify_card(p_token text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'name', m.data->>'name', 'nia', m.data->>'nia', 'category', m.data->>'category',
    'school', (select s.data->>'name' from docs s where s.col = 'schools' and s.id = m.data->>'schoolId'),
    'gen', m.data->>'gen', 'status', m.data->>'status', 'photo', m.data->>'photo',
    'expires', m.data->'card'->>'expires',
    'valid', (m.data->'card'->>'status' = 'aktif' and m.data->>'vstatus' = 'disetujui'
              and coalesce(nullif(m.data->'card'->>'expires',''), '9999-12-31') >= to_char(now() at time zone 'Asia/Jakarta','YYYY-MM-DD')))
  from docs m where m.col = 'members' and m.data->'card'->>'token' = p_token and length(p_token) >= 12
$$;

-- Tandai pengumuman sudah dibaca oleh akun yang login
create or replace function public.mark_read(p_id text) returns void
language sql security definer set search_path = public as $$
  update docs set data = jsonb_set(data, '{reads}', coalesce(data->'reads','{}'::jsonb)
         || jsonb_build_object(auth.uid()::text, to_char(now() at time zone 'utc','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')))
  where col = 'announcements' and id = p_id and me() is not null
$$;

-- Catat waktu masuk terakhir
create or replace function public.touch_login() returns void
language sql security definer set search_path = public as $$
  update docs set data = data || jsonb_build_object('lastLogin', to_char(now() at time zone 'utc','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))
  where col = 'users' and id = auth.uid()::text
$$;

-- Absensi mandiri lewat QR kegiatan: token, masa berlaku, waktu, dan peserta diperiksa di server
create or replace function public.self_checkin(p_token text) returns text
language plpgsql security definer set search_path = public as $$
declare e record; m record; mid text := me()->>'memberId'; nowj timestamp := now() at time zone 'Asia/Jakarta';
begin
  select * into e from docs where col = 'events' and data->'qr'->>'token' = p_token and length(p_token) >= 12;
  if e is null then return 'Kode QR kegiatan tidak dikenal.'; end if;
  if (e.data->'qr'->>'expires')::timestamptz < now() then return 'Kode QR kegiatan sudah kedaluwarsa.'; end if;
  if nowj < ((e.data->>'date') || ' ' || (e.data->>'start'))::timestamp
     or nowj > ((e.data->>'date') || ' ' || (e.data->>'end'))::timestamp then
    return 'Kegiatan belum dimulai atau sudah selesai.'; end if;
  if mid is null or mid = '' then return 'Akun ini tidak terhubung dengan data personel.'; end if;
  select * into m from docs where col = 'members' and id = mid;
  if m is null or m.data->>'vstatus' <> 'disetujui' then return 'Data personel belum disetujui.'; end if;
  if not (case coalesce(e.data->'target'->>'type','all')
            when 'all' then true
            when 'region' then m.data->>'regionId' = e.data->'target'->>'val'
            when 'school' then m.data->>'schoolId' = e.data->'target'->>'val'
            when 'cat' then m.data->>'category' = e.data->'target'->>'val'
            when 'gen' then m.data->>'gen' = e.data->'target'->>'val'
            else true end)
     or (jsonb_array_length(coalesce(e.data->'cats','[]')) > 0 and not (e.data->'cats') ? (m.data->>'category')) then
    return 'Anda tidak terdaftar sebagai peserta kegiatan ini.'; end if;
  insert into docs(col, id, data) values ('attendance', e.id, '{"recs":{}}')
    on conflict (col, id) do nothing;
  update docs set data = jsonb_set(data, array['recs', mid], jsonb_build_object(
      's','H','t', to_char(now() at time zone 'utc','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),'by', auth.uid()::text,'via','qr-kegiatan'))
   where col = 'attendance' and id = e.id;
  return 'OK';
end $$;

-- Admin mengatur ulang kata sandi akun lain (pemulihan akses)
create or replace function public.admin_set_password(p_uid uuid, p_password text) returns void
language plpgsql security definer set search_path = public, auth, extensions as $$
begin
  if not is_admin() then raise exception 'Tidak berwenang' using errcode = '42501'; end if;
  if length(p_password) < 8 then raise exception 'Kata sandi minimal 8 karakter'; end if;
  update auth.users set encrypted_password = crypt(p_password, gen_salt('bf')), updated_at = now() where id = p_uid;
end $$;

revoke all on function public.admin_set_password(uuid, text) from public, anon;
grant execute on function public.has_users(), public.verify_card(text) to anon, authenticated;
grant execute on function public.mark_read(text), public.touch_login(), public.self_checkin(text),
  public.doc_merge(text, text, jsonb), public.admin_set_password(uuid, text) to authenticated;
grant select, insert, update, delete on public.docs to authenticated;
grant insert on public.docs to anon;

-- ---------- Pengamanan tambahan (saran Supabase Security Advisor) ----------
alter function public.is_admin() set search_path = public;
alter function public.is_kab() set search_path = public;
alter function public.jsonb_deep_merge(jsonb, jsonb) set search_path = public;

-- Fungsi internal tidak boleh dipanggil oleh pengunjung yang belum login
revoke execute on all functions in schema public from public, anon;
grant execute on function public.has_users(), public.verify_card(text) to anon;

-- Pengguna yang login tetap butuh fungsi pembantu RLS & RPC aplikasi
grant execute on function
  public.me(), public.my_role(), public.has_any_role(text[]), public.is_admin(), public.is_kab(),
  public.can_manage(text, text), public.member_scope_ok(text), public.is_pengurus(text),
  public.setting(text), public.has_users(), public.can_write(text, text, jsonb, text),
  public.jsonb_deep_merge(jsonb, jsonb), public.doc_merge(text, text, jsonb),
  public.verify_card(text), public.mark_read(text), public.touch_login(),
  public.self_checkin(text), public.admin_set_password(uuid, text)
to authenticated;

-- Fungsi pemicu hanya dijalankan oleh trigger
revoke execute on function public.docs_guard() from authenticated;

-- ---------- Pendaftaran akun mandiri (anggota mendaftar sendiri, admin menyetujui) ----------
-- Daftar kecamatan & sekolah untuk formulir pendaftaran (boleh dipanggil sebelum login)
create or replace function public.reg_options() returns jsonb
language sql stable security definer set search_path = public as $$
  select case when coalesce(setting('selfReg')::text, 'true') = 'false' then null else jsonb_build_object(
    'regions', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'name', data->>'name') order by data->>'name')
                         from docs where col = 'regions'), '[]'::jsonb),
    'schools', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'name', data->>'name', 'regionId', data->>'regionId') order by data->>'name')
                         from docs where col = 'schools'), '[]'::jsonb)) end
$$;

-- Membuat data personel (status menunggu) + akun peran personel (nonaktif) untuk pengguna yang baru mendaftar.
-- Peran selalu 'personel' dan akun selalu nonaktif sampai disetujui admin.
create or replace function public.self_register(p jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare
  v_uid text := auth.uid()::text;
  v_un  text := lower(trim(coalesce(p->>'username', '')));
  v_mid text := replace(gen_random_uuid()::text, '-', '');
  v_reg text := p->>'regionId';
  v_sch text := nullif(p->>'schoolId', '');
  v_cat text := coalesce(nullif(p->>'category', ''), 'anggota');
  v_name text := left(trim(coalesce(p->>'name', '')), 120);
  v_email text;
  v_extra jsonb;
begin
  if v_uid is null then raise exception 'Sesi pendaftaran tidak valid'; end if;
  if coalesce(setting('selfReg')::text, 'true') = 'false' then raise exception 'Pendaftaran mandiri sedang ditutup oleh admin'; end if;
  if exists (select 1 from docs where col = 'users' and id = v_uid) then raise exception 'Akun ini sudah terdaftar'; end if;
  if v_un !~ '^[a-z0-9._-]{3,30}$' then raise exception 'Nama pengguna hanya boleh huruf kecil, angka, titik, garis bawah, atau tanda minus (3-30 karakter)'; end if;
  select email into v_email from auth.users where id = auth.uid();
  if split_part(coalesce(v_email, ''), '@', 1) <> v_un then raise exception 'Nama pengguna tidak sesuai dengan akun'; end if;
  if exists (select 1 from docs where col = 'users' and data->>'username' = v_un) then raise exception 'Nama pengguna sudah dipakai'; end if;
  if length(v_name) < 3 then raise exception 'Nama lengkap wajib diisi'; end if;
  if not exists (select 1 from docs where col = 'regions' and id = v_reg) then raise exception 'Kecamatan tidak valid'; end if;
  if v_sch is null then raise exception 'Sekolah/unit wajib dipilih'; end if;
  if not exists (select 1 from docs where col = 'schools' and id = v_sch) then raise exception 'Sekolah/unit tidak valid'; end if;
  if v_cat not in ('anggota', 'alumni', 'pelatih', 'pembina') then v_cat := 'anggota'; end if;
  select coalesce(jsonb_agg(distinct x), '[]'::jsonb) into v_extra from jsonb_array_elements_text(case when jsonb_typeof(p->'extraCats') = 'array' then p->'extraCats' else '[]'::jsonb end) x where x in ('anggota', 'alumni', 'pelatih', 'pembina');
  if jsonb_array_length(v_extra) = 0 then raise exception 'Peran tambahan wajib dipilih minimal satu'; end if;
  if coalesce(p->>'photo', '') !~ '^data:image/(jpeg|png|webp);base64,' or length(p->>'photo') > 400000 then raise exception 'Foto wajib diunggah (JPG/PNG, foto formal dan rapi)'; end if;

  insert into docs (col, id, data) values ('members', v_mid, jsonb_build_object(
    'name', v_name,
    'gender', case when p->>'gender' = 'P' then 'P' else 'L' end,
    'pob', left(coalesce(p->>'pob', ''), 80),
    'dob', case when coalesce(p->>'dob', '') ~ '^\d{4}-\d{2}-\d{2}$' then p->>'dob' else '' end,
    'phone', left(coalesce(p->>'phone', ''), 30),
    'email', left(coalesce(p->>'email', ''), 120),
    'address', left(coalesce(p->>'address', ''), 300),
    'gen', case when coalesce(p->>'gen', '') ~ '^\d{4}$' then to_jsonb((p->>'gen')::int) else to_jsonb(''::text) end,
    'regionId', v_reg, 'schoolId', v_sch, 'category', v_cat,
    'extraCats', v_extra, 'photo', p->>'photo',
    'status', case when v_cat = 'alumni' then 'alumni' else 'aktif' end,
    'joinDate', to_char(now() at time zone 'Asia/Jakarta', 'YYYY-MM-DD'),
    'vstatus', 'menunggu', 'selfReg', true, 'createdBy', v_uid, 'createdAt', to_jsonb(now())));

  insert into docs (col, id, data) values ('users', v_uid, jsonb_build_object(
    'username', v_un, 'name', v_name, 'role', 'personel', 'memberId', v_mid,
    'active', false, 'pending', true, 'selfReg', true, 'createdAt', to_jsonb(now())));
  return v_mid;
end $$;

revoke execute on function public.reg_options(), public.self_register(jsonb) from public, anon;
grant execute on function public.reg_options() to anon, authenticated;
grant execute on function public.self_register(jsonb) to authenticated;

-- ---------- Realtime: perubahan langsung tampil di semua perangkat ----------
do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin execute 'alter publication supabase_realtime add table public.docs';
    exception when duplicate_object then null; end;
  end if;
end $$;

-- ---------- Penyimpanan berkas (SK, surat, bukti bayar) — bucket PRIVAT ----------
do $$ begin
  if exists (select 1 from information_schema.schemata where schema_name = 'storage') then
    insert into storage.buckets (id, name, public) values ('berkas', 'berkas', false) on conflict (id) do nothing;
    execute 'drop policy if exists berkas_read on storage.objects';
    execute 'drop policy if exists berkas_write on storage.objects';
    execute 'drop policy if exists berkas_hapus_foto on storage.objects';
    execute $p$create policy berkas_read on storage.objects for select to authenticated
             using (bucket_id = 'berkas' and public.me() is not null)$p$;
    execute $p$create policy berkas_write on storage.objects for insert to authenticated
             with check (bucket_id = 'berkas' and public.me() is not null
                         and (public.my_role() <> 'personel' or name like 'post-%'))$p$;
    -- Foto utas dihapus pemilik/admin; foto dokumentasi kegiatan dihapus pengunggah/admin
    execute $p$create policy berkas_hapus_foto on storage.objects for delete to authenticated
             using (bucket_id = 'berkas' and public.me() is not null and (name like 'post-%' or name like 'dok-%')
                    and (public.is_admin() or owner_id = auth.uid()::text))$p$;
  end if;
end $$;

-- ---------- Lupa kata sandi lewat email (2026-12-14) ----------
-- Akun Supabase Auth memakai email asli bila pengguna sudah mengisinya (sebelumnya nama.pengguna@paskibra-kuningan.local).
-- Masuk tetap boleh dengan nama pengguna: fungsi ini mengembalikan email akun HANYA bila kata sandinya benar.
create or replace function public.login_email(p_username text, p_password text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare v_id text; v_email text; v_hash text;
begin
  select id into v_id from docs where col = 'users' and lower(data->>'username') = lower(trim(coalesce(p_username, ''))) limit 1;
  if v_id is null then return null; end if;
  select email, encrypted_password into v_email, v_hash from auth.users where id::text = v_id;
  if v_hash is null or extensions.crypt(coalesce(p_password, ''), v_hash) <> v_hash then return null; end if;
  return v_email;
end $$;

-- Mengganti email akun (untuk pemulihan kata sandi). Dipakai oleh pemilik akun sendiri atau admin.
create or replace function public._set_auth_email(p_uid uuid, p_email text) returns text
language plpgsql security definer set search_path = public as $$
declare v_e text := lower(trim(coalesce(p_email, '')));
begin
  if v_e !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then raise exception 'Format email tidak valid'; end if;
  if exists (select 1 from auth.users where lower(email) = v_e and id <> p_uid) then raise exception 'Email sudah dipakai akun lain'; end if;
  update auth.users set email = v_e, email_confirmed_at = coalesce(email_confirmed_at, now()), updated_at = now() where id = p_uid;
  update auth.identities set identity_data = identity_data || jsonb_build_object('email', v_e), updated_at = now()
   where user_id = p_uid and provider = 'email';
  update docs set data = data || jsonb_build_object('email', v_e) where col = 'users' and id = p_uid::text;
  return v_e;
end $$;
create or replace function public.set_my_email(p_email text) returns text
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Belum masuk' using errcode = '42501'; end if;
  return _set_auth_email(auth.uid(), p_email);
end $$;
create or replace function public.admin_set_email(p_uid uuid, p_email text) returns text
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Tidak berwenang' using errcode = '42501'; end if;
  return _set_auth_email(p_uid, p_email);
end $$;
revoke execute on function public.login_email(text, text), public._set_auth_email(uuid, text),
  public.set_my_email(text), public.admin_set_email(uuid, text) from public, anon, authenticated;
grant execute on function public.login_email(text, text) to anon, authenticated;
grant execute on function public.set_my_email(text), public.admin_set_email(uuid, text) to authenticated;

-- ---------- Hapus akun pengguna (oleh admin) ----------
-- Menghapus akun masuk (auth) dan profil akun. Data personel yang terhubung tidak ikut dihapus.
create or replace function public.admin_delete_user(p_uid uuid) returns void
language plpgsql security definer set search_path = public, auth as $$
declare v_role text;
begin
  if not is_admin() then raise exception 'Tidak berwenang' using errcode = '42501'; end if;
  if p_uid = auth.uid() then raise exception 'Tidak dapat menghapus akun sendiri'; end if;
  select data->>'role' into v_role from docs where col = 'users' and id = p_uid::text;
  if v_role = 'superadmin' and my_role() <> 'superadmin' then raise exception 'Hanya Super Admin yang dapat menghapus akun Super Admin' using errcode = '42501'; end if;
  delete from docs where col = 'users' and id = p_uid::text;
  delete from auth.users where id = p_uid;
end $$;
revoke all on function public.admin_delete_user(uuid) from public, anon;
grant execute on function public.admin_delete_user(uuid) to authenticated;

-- ---------- Verifikasi pendaftaran akun (admin kabupaten, atau admin kecamatan untuk kecamatannya saja) ----------
-- p_ok = true: mengaktifkan akun (data personelnya harus sudah disetujui). p_ok = false: menolak pendaftaran.
-- Akun yang sudah diproses admin lain dibiarkan apa adanya.
create or replace function public.verify_account(p_uid text, p_ok boolean) returns void
language plpgsql security definer set search_path = public as $$
declare v_user jsonb; v_mid text; v_status text;
begin
  select data into v_user from docs where col = 'users' and id = p_uid for update;
  v_mid := v_user->>'memberId';
  if v_user is null or v_user->>'role' is distinct from 'personel' or not can_verify_member(v_mid) then
    raise exception 'Tidak berwenang memverifikasi akun ini' using errcode = '42501';
  end if;
  if v_user->>'pending' is distinct from 'true' then return; end if;
  select data->>'vstatus' into v_status from docs where col = 'members' and id = v_mid;
  if p_ok then
    if v_status is distinct from 'disetujui' then
      raise exception 'Data personel belum disetujui, akun belum berwenang diaktifkan' using errcode = '42501';
    end if;
    update docs set data = data || jsonb_build_object('active', true, 'pending', false,
      'approvedBy', auth.uid()::text, 'approvedAt', now()) where col = 'users' and id = p_uid;
  else
    update docs set data = data || jsonb_build_object('active', false, 'pending', false, 'rejected', true,
      'rejectedBy', auth.uid()::text, 'rejectedAt', now()) where col = 'users' and id = p_uid;
    if v_status is distinct from 'disetujui' then delete from docs where col = 'members' and id = v_mid; end if;
  end if;
end $$;
revoke all on function public.verify_account(text, boolean), public.can_verify_region(text), public.can_verify_member(text) from public, anon;
grant execute on function public.verify_account(text, boolean), public.can_verify_region(text), public.can_verify_member(text) to authenticated;
