// Isi dengan data proyek Supabase Anda: Project Settings › API (atau Data API).
// "anon public key" memang aman ditaruh di sini; keamanan data dijaga oleh aturan RLS di database.
window.SIM_CONFIG = {
  supabaseUrl: 'https://XXXXXXXX.supabase.co',
  supabaseAnonKey: 'TEMPEL_ANON_KEY_DI_SINI',
  // Nama pengguna diubah menjadi alamat email internal: namapengguna@<emailDomain>
  emailDomain: 'paskibra-kuningan.local'
};
if (window.SIM_CONFIG.supabaseUrl.includes('XXXXXXXX')) window.SIM_CONFIG.supabaseUrl = '';
