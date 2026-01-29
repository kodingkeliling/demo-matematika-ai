
tolong buat beberapa plans dalam format .md file di folder plans. aku ingin membuat app matematika test ai, simple nya user request buatin soal dan lalu di test langsung hasil buatan dari ai nya. yang mana fitur nya sebagai berikut:
1. ada 3 page saja, yaitu main page, playground dan result
2. main page -> memberikan form input jumlah soal, Cabang Ilmu apa aja yang mau di test, dan tipe soal nya apa saja. lalu ada page playground dan yang terakhir page hasil.
3. playground page -> halaman mengerjakan soal nya.
4. result page -> halaman hasil ujian nya.
5. app ini tidak ada database, jadi hanya menyimpan di level localstorage saja. niat nya ini hanya membantu user ingin test matematika simple, jadi kalo urusan dia bisa liat jawaban di localstorage itu ga ada masalah.
6. generate soal nya akan menggunakan integrasi ke platform dify dengan memberi prompt melalui payload key “request”, dan menggunakan env sebagai berikut:
DIFY_HOST=https://api.dify.ai/v1
DIFY_EXAMS_QUESTIONS_GENERATOR_TOKEN==app-56mWELAsQWAyXFMJ4bE34nJO
7. frontend dan backend menggunakan next js v16
8. component menggunakan untitled ui dan sudah saya install semua component nya, jadi anda tinggal menggunakan nya.
9. gunakan konsep re-use components, hooks, dan stores.
10. untuk struktur folder dan file selalu menamakan folder menggunakan kebab-case lalu kasih index.tsx, jangan menamakan langsung di file.
11. pembuatan soal ini akan menggunakan konsep chunk per 1 soal, jadi ketika pengguna request ujian 
12. Untuk isian form nya itu ada inputan:
Jumlah Soal: limit sampai 50 soal (tipe number)
Cabang Ilmu (Matematika umumnya dibagi menjadi beberapa cabang utama, yang sering kali mencakup aljabar (studi simbol/struktur), geometri (bentuk/ruang), aritmatika (bilangan), kalkulus (perubahan), dan statistika/probabilitas (data)). (tipe checkbox).
Tipe Soal: Multiple Choice dan Essay (cuma essay coming soon dan disabled) (tipe checkbox).
13. soal maka yang akan di kasih ke dify nya seperti ini (contoh buat 3 soal):
- request 1: "1, Branch: ['Aljabar'], Type: ['Multiple Choice'], Difficulty: Sedang"
- request 2: "2, Branch: ['Geometri'], Type: ['Multiple Choice'], Difficulty: Mudah"
- request 3: "3, Branch: ['Aritmatika'], Type: ['Multiple Choice'], Difficulty: Sulit".
guna agar response ai tidak kehabisan token dan mikir keras.
