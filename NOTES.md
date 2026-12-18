# JsonFlattener r9fresh — build-saja, TIDAK submit

Slug: u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce, paid3,
tutup 19 Des 11:00 WIB. Board server 21:55 WIB (dari brief): leader
43.200us, cutoff3 59.600us, kita absent 200 teratas, r7fresh antre grading,
r8fresh tahan build-saja. Angka lokal di file ini bukan klaim rank/gap board.

Dibaca sebelum kode: make.fun/skill.md (fetch 2026-12-18), kit
~/workspace/makefun-kit-json-flattener/.../RULES.txt + competition.yaml
(requirements) dua kali. Source r7/r8 tidak dibaca; r8 hanya dijalankan
black-box untuk paired ratio. Semua file r9 ditulis dari nol di sesi ini.

## Scoring verbatim (RULES.txt, "How entries are scored: Fastest")

> make.fun wrote hidden tests from the brief and sealed them for this bounty alone. Each entry runs once per test case: it reads the case from /input/<id>.in and writes its answer to /output/<id>.out within the case's time cap. The dev phase runs the public examples; the final phase runs the hidden tests.
>
> An entry must pass every hidden test written from this brief; among those that do, the least CPU time over repeated timed runs, net of the null-entry control (a do-nothing entry timed beside them), wins, in one language, and a later entry passes an earlier entry only if faster at 95% confidence.
>
> Every entry is in one language with a repo of at most 1 MiB, to bound lookup tables.
>
> Each entrant's latest entry counts, or the one it picked before the deadline.

cpu_us (RULES.txt "How cpu_us is measured", inti verbatim): "cpu_us is CPU
time, user and system, in whole microseconds, never wall time" ... "The null
entry (a do-nothing program in the same runtime) is timed the same way: what
it costs, starting and ending the containers and the interpreter, is taken
off every run, so cpu_us is the entry's own work." Final: 1 warm-up + 5 timed
rounds, trimmed mean net of null median; paid+2 playoff 3 rounds lagi.
Dev: 3 timed runs net median null, provisional, tidak menentukan tempat.
Tiap run container fresh 1 CPU — JIT dingin tiap run, jadi kerja native
(JSON.parse) dan kode kecil menguntungkan; bench warm in-process bisa
menyesatkan, paired subprocess dingin lebih mirip grader.

## Tipe penilaian

Fastest / code-fastest: gate lolos SEMUA hidden test (byte-exact), lalu
least CPU net-of-null. Bukan skor parsial: satu byte salah = di bawah semua
yang lolos. Cap 1,5s per hidden test (practice 3s), repo <=1MiB, Node 22
`node main.ts`, stdlib saja, baca satu file di /input (env
MAKEFUN_INPUT_DIR/MAKEFUN_OUTPUT_DIR untuk grade-local driver process),
tulis /output/<id>.out.

## 3 penentu skor terbesar (urutan kerja)

1. Biaya parse + walk per leaf (~16.000 row, ~0,4-2,7MB x10 hidden):
   membangun string path penuh + hash Map per leaf adalah pajak terbesar
   pendekatan naif. Serang: JSON.parse native + trie path per segmen
   (hash key pendek sekali per field, nama kolom penuh dibangun sekali per
   path unik), sel disimpan flat [colIdx, teks] tanpa Map/array per row.
2. Biaya output CSV (practice 0,8MB in -> 1,46MB out; wide sparse ~300
   kolom kebanyakan kosong): jangan materialisasi array nCols per row.
   Serang: gap-fill — sel row diurutkan ke posisi kolom ter-sort, segmen
   koma kosong dari cache ','.repeat(gap), satu string rope per row,
   join akhir sekali.
3. Biaya quoting + konversi sel: string dicek spesial CSV (, " LF CR)
   seperlunya, array = JSON.stringify native lalu quote+double-quote,
   number/bool/null tanpa regex. Sort header default JS (UTF-16) sekali.

## Satu perubahan iterasi ini (vs konsep scanner r8)

Ganti scanner teks JS per-karakter dengan JSON.parse native + trie segmen
+ gap-fill. Alasan plausibel: RULES sendiri mencatat di mesin mirip grader
scanner teks 0,35s / scanner byte 0,34s vs pendekatan JSON.parse terbaik
0,20s per hidden test terberat (satu run, termasuk start) — scanner JS
membayar per karakter di interpreter dingin, JSON.parse membayar di C++.
Sumber skor yang dipertahankan: gap-fill output sparse (konsepnya, ditulis
ulang dari nol) dan ketepatan byte-exact semua aturan tepi RULES.

Target gerbang: paired ratio r9/r8 <= 0,85 stabil (net-of-null, interleaved)
DAN correctness penuh (grade-local + fuzz lawan referensi sendiri).
Tidak tercapai = veto/tahan tertulis.

## Hasil (diisi sesudah tes)

## Pivot terukur: parse-route kalah, scanner menang

Versi pertama r9 (JSON.parse + trie + gap-fill buffer) diadu black-box
lawan r8 di practice x4 (3,25MB, startup terdilusi): paired CPU ratio
~1,10-1,21, kalah. Komponen warm practice: parse ~20ms, read ~7ms,
leaf/array-stringify ~5ms, join+write ~11ms dari total ~45ms; pohon objek
+ GC + JIT dingin fungsi-fungsi kecil membayar lebih dari scanner.
Scanner teks yang ditulis dari nol (indexOf/regex jump, trie segmen,
sel flat kind-packed, buffer output pre-fill koma, string raw tanpa escape
cuma dicek koma karena quote/LF/CR mentah ilegal di JSON string) menang.
Varian yang diukur dan ditolak: byte-offset/latin1 penuh (0,94 gross,
bug mojibake escape+non-ASCII), parts-join output (1,12), array char-loop
(netral, regex dipertahankan untuk array angka panjang), latin1 read/write
(1,05 lawan scan2). Prefill koma netral-sendiri tapi dipertahankan
(menghapus fill per gap).

## Hasil lokal (CPU subprocess interleaved, net-of-null; bukan klaim board)

Mesin lokal berisik (null entry CPU ~210-223ms), jadi paired interleaved
CPU (process.cpuUsage di wrapper, fresh heap tiap run), bukan wall.
- Practice x4, 21 ronde: r8 median CPU 633,9ms, r9 569,3ms, null 222,7ms
  -> net ratio (569,3-222,7)/(633,9-222,7) = 0,843. Gross median paired
  0,881, sum ratio 0,915 (outlier kontensi).
- Sintetik mirip hidden (8 bentuk: log/wide/arrays/deep/numbers/text/
  mixed/long, 0,15-1,55MB, 7 ronde/bentuk): agregat net ratio 0,835.
  Per bentuk net: long 0,46, text 0,77, wide 0,77, deep 0,81, arrays 0,87,
  log 0,91, numbers 0,96, mixed 1,01. Output r9 byte-equal r8 di 8 bentuk.
- Grade-local kit (driver process): passed 5/5, score 100.
- Fuzz lawan referensi JSON.parse sendiri: 400 kasus acak (kunci
  __proto__/constructor/dotted/emoji/U+E000, escape, indentasi LF/CRLF/tab,
  array bersarang, null, objek kosong), 0 gagal.
Target paired <=0,85: tercapai di agregat sintetik (0,835) dan practice x4
net median (0,843), tipis. Correctness penuh di tes di atas.

## Codex read-only: gagal spawn, tidak ada saran dipakai

Dicoba sesudah tes lokal: (1) `codex exec --sandbox read-only` timeout
420s menunggu stdin/trusted-directory; (2) dengan --skip-git-repo-check
dan stdin ditutup, Codex jalan tapi tool eksekusinya gagal spawn
(code-mode host /opt/hatch-image/bin/codex-code-mode-host tidak ada),
jadi Codex tidak bisa membaca main.ts dan tidak memberi saran optimasi
maupun temuan correctness. Keputusan pakai/tolak: tidak ada saran Codex
yang dipakai; verdict di bawah murni dari paired CPU + fuzz + grade-local.

## Verdict: SIAP sebagai kandidat build-saja, TIDAK submit

Paired net <=0,85 tercapai tipis di dua pengukuran agregat (sintetik
0,835; practice x4 net median 0,843) dengan correctness penuh
(grade-local 5/5, fuzz 400/400, output byte-equal r8 di 8 bentuk sintetik).
Bukan klaim rank/gap board: leader 43.200us / cutoff3 59.600us hanya
bisa dibuktikan board server. Kelemahan sisa: bentuk numbers/mixed
~0,96-1,01 lawan r8. Menunggu keputusan submit dari manager/Genkko;
r7fresh masih antre grading dan Force_Last berarti submit menggantikan.

## Perbaikan 2026-12-19 ~00:40-01:00 WIB (perintah Genkko)

Sebab r7fresh scored absent 200: bukan gagal case dev yang terlihat —
black-box r7 (source tidak dibaca, hash clone = folder) byte-equal 5/5
contoh termasuk practice. Rasio lokal r7 0,537-0,659 adalah warm
in-process lawan baseline; tidak transfer ke grader cold subprocess per
case (scanner main.ts 10,5KB, JIT dingin, thread compiler dihitung CPU).
Cold dev total (5 case, subprocess dingin, net null, interleaved, taskset
1 CPU) lokal: r7 net median 546,3ms. Konsisten cpu server >240.000us
(rank200), bukan gagal case. RULES cpu_us: lokal hanya dibanding
baseline/starter mesin sama, tidak pernah board — klaim tembus leader
dari rasio warm adalah kesalahan metode itu.

Satu perubahan arsitektur dari scanner r9: JSON.parse native + trie
segmen + gap parts-join, ditulis dari nol sesi ini, di main.mjs di balik
main.ts satu baris `import './main.mjs';` (menghindari strip-types .ts;
tiny case net lokal parse-.ts 35-43ms vs wrap-mjs ~5ms). Ditambah
`--no-opt` via node:v8 try/catch, terukur terpisah: paired net dev total
0,853 lawan tanpa flag, practice 0,86, sintetik hidden-like net 255,8 vs
309,6ms. Sumber skor dipertahankan: gap-fill sparse, sort UTF-16 default,
quoting byte-exact, kolom dotted-key = nested path.

Angka lokal cold (bukan klaim board): dev total net median kandidat
118,5ms vs r7 546,3ms, paired ratio median 0,231 (7 ronde); vs r9 scanner
paired 0,299. Sintetik 9 bentuk mirip hidden net ratio vs r7 0,19-0,24.
Kalibrasi: bila r7 server tepat 240.000us (batas bawah absent200),
kandidat proyeksi ~55.400us, di bawah cutoff3 63.100us margin ~12%,
di atas leader 50.000us. Grade-local kit driver process 5/5 score 100.
Fuzz lawan referensi Python 298 kasus valid 0 gagal. Sintetik byte-equal
r9 di bentuk yang mematuhi jaminan RULES.

Codex read-only satu ronde via stdin: tidak ada bug correctness konkret;
saran hapus --no-opt DITOLAK terukur (angka di atas).
