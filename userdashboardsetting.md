http://localhost:3000/dashboard/setting

dibagian ini saya mau user bisa mengubah profilnya ya.

informasi akun
email : user ubah email harus verifikasi email lama dulu baru jika sudah terveriffikasi lewat kode OTP yang dikirim ke email lama, email baru bisa ganti

Nama lengkap : user bisa ubah nama lengkapnya
nomor whatsapp : user bisa ubah nomor whatsappnya
photo profil : foto profil langsung ngikut sesuai photo di akun discord nya, jika belum integrasi discord maka foto profilnya default, jika user mau rubah photo profil harus lewat discord nya atau dia harus integrasi dulu dengan discord nya.

jika user sudah integrasi discord nama user otomatis ngikut nama di akun discord nya, user tidak bisa mengubah nama user lagi kecuali dia merubahnya sendiri nama discord nya

ubah password :
user bisa mengubah passwordnya, tapi password sebelumnya harus dimasukan terlebih dahulu, baru password baru dan konfirmasi password baru. password baru harus minimal 8 karakter, password lama dan baru tidak boleh sama. sediakan tombol juga jika user lupa password dengan mengirimkan link reset password ke email (ini sudah ada seperti di halaman login)

integrasi discord : 
jika user belum integrasi discord maka akan ada tombol integrasi discord, ketika user mengklik tombol integrasi discord maka akan diarahkan ke halaman login discord, jika user berhasil login discord maka akan diarahkan kembali ke halaman setting dan akan muncul pesan integrasi berhasil. 
jika user sudah integrasi discord maka akan ada tombol disconnect discord, ketika user mengklik tombol disconnect discord maka akan muncul pesan disconnect berhasil.

yang bisa integrasi discord hanya user yang punya role "Member Premium" jika belum premium maka tidak bisa integrasi discord, beri pesan jika user belum premium.

user yang integrasi discord langsung dapat role premium student di discord nya, dan bisa akses channel khusus untuk member premium.

saya belum integrasi discord, jadi photo profilnya default dan nama usernya nama default

tolong buatkan file implementasi nya di file fix-userdashboardsetting.md, dan berikan pertanyaan jika ada yang perlu diklarifikasi jangan langsung memulai ngoding nya.
