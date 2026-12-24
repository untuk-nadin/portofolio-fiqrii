# Cara deploy ke Vercel
1. Ekstrak zip, unggah semua isinya ke repositori GitHub baru.
2. Di vercel.com: Add New > Project, pilih repositori itu, lalu Deploy.
3. Di proyek: Storage > Create > Blob (pilih akses **Public**), hubungkan ke proyek.
4. Settings > Environment Variables: tambah ADMIN_PASSWORD (kata sandi panjang).
5. Deployments > Redeploy.
6. Buka situs, klik "Ubah isi", masukkan kata sandi.

Catatan: semua isi (termasuk email, nomor HP, tanggal lahir) terlihat oleh publik. Isi seperlunya.
