// Koneksi ke proyek Supabase "SIM PASKIBRA".
// Anon key memang aman berada di sini; keamanan data dijaga aturan RLS di database.
window.SIM_CONFIG = {
  supabaseUrl: 'https://acigwnpjhtilhqrxzxfs.supabase.co',
  supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFjaWd3bnBqaHRpbGhxcnh6eGZzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4NjMwNjcsImV4cCI6MjExMjQzOTA2N30.9y1XsZgVdpuc7B6MY-3BIGyo779t8D_PRbjsw-LOdWo',
  // Nama pengguna diubah menjadi alamat email internal: namapengguna@<emailDomain>
  emailDomain: 'paskibra-kuningan.local'
};
