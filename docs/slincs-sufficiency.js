(function () {
  "use strict";

  // Strict apples-to-apples attack bar (Dec 23, 2026 audit):
  //   - Red   (CR): real-IV full collisions only; generic birthday ceiling crMax = min(128, outBits/2).
  //   - Blue  (FIPS 205 SLH-DSA on SHA-2/SHAKE; illustrative SPHINCS+ elsewhere): full EUF-CMA forgery or full SK.seed recovery ONLY.
  //   - Green (BLINCS / SLINCS): full EUF-CMA forgery or full SK.seed recovery ONLY.
  //   - Statistical distinguishers and SK.prf-only PRF_msg breaks are excluded from plotted forgery curves and noted transparently.
  // Metric: Physical 2D Planar Area x Time (Wiener 2004 / Bernstein 2009): rho=2^-8 cores/entry, beta=1, c_sort=4.

  const DATA = {
    blake3: {
      full: 7, unit: "rounds", xTicks: [1, 2, 3, 4, 5, 6, 7], crMax: 128,
      blueLabel: "SPHINCS+", greenLabel: "BLINCS",
      naive: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)",    status: "naive", name: "SPHINCS+ on BLAKE3 (illustrative SHAKE-style PK||ADRS||SK puts 32 B ADRS in m[8..11], R0_Diag): 1r O(1) key recovery", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/full_break_b3_r2_beam.cpp" },
        { r: 2, y: 32,  t: 32,  ram: "<1 MiB",  status: "naive", name: "SPHINCS+ on BLAKE3 (illustrative): 2/7 live full SK.seed key recovery via beam search (2^32 2D A×T)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/full_break_b3_r2_beam.cpp" },
        { r: 3, y: 128, t: 128, ram: "N/A",     status: "naive-stop", name: "SPHINCS+ on BLAKE3 (illustrative) reaches 2^128 single-user 2D A×T at 3/7 (note: 64 B XOF mode also admits 2.5–3r PNB key recovery)", href: "slincs-blake3-stop.html" }
      ],
      slincs: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)",    status: "broken", name: "BLINCS (unmodified stock keyed BLAKE3, 32 B folded output, QuadFold64): 1.0r exact bijection & 1.5r blind SK.seed recovery (0.31 ms)", href: "slincs-blake3-attack.html" },
        { r: 2, y: 128, t: 128, ram: "N/A",     status: "stopped", name: "No full forgery or SK.seed recovery known from 2/7: 32 B folded output blocks 64 B XOF backward PNB peeling (raw QuadFold64 has a 9.9σ distinguisher at 2.0r clearing by 2.5r, not forgery/key recovery); 3r multi-block CR does not transfer to fixed-key single-block SM-TCR", href: "slincs-blake3-stop.html" }
      ],
      cr: [
        { r: 1, y: 0,   t: 0,   ram: "<1 MiB",  status: "cr", name: "1-round BLAKE3 real-IV collision (closed-form O(1))", href: "https://github.com/devonjonte/bench-hashes/issues/6" },
        { r: 2, y: 40,  t: 40,  ram: "Unpub.",  status: "cr", name: "2-round BLAKE3 real-IV collision (practical, <= 3r cost)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/POSTMORTEM_BLAKE3_R3.md" },
        { r: 3, y: 40,  t: 40,  ram: "Unpub.",  status: "cr", name: "3-round BLAKE3 real-IV full 256-bit collision exhibited (Omer Goldzweig, Dec 17, 2026: 129 B / 3-block pair)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/POSTMORTEM_BLAKE3_R3.md" },
        { r: 4, y: 128, t: 128, ram: "Unbroken",status: "cr-wall", name: "4-round BLAKE3 real-IV collision unbroken (no full collision < 2^128 known)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/BLAKE3_R4_WEAKNESS_AUDIT.md" }
      ]
    },
    sha256: {
      full: 64, unit: "steps", xTicks: [1, 16, 22, 32, 39, 48, 64], crMax: 128,
      blueLabel: "SLH-DSA", greenLabel: "SLINCS",
      naive: [
        { r: 1,  y: 0,     t: 0,     ram: "O(1)",   status: "naive", name: "FIPS 205 SLH-DSA-SHA2-128s: S1..16 O(1) target-collision forgery", href: "slincs-sha256-attacks.html#s1-16" },
        { r: 16, y: 0,     t: 0,     ram: "O(1)",   status: "naive", name: "FIPS 205 SLH-DSA-SHA2-128s: S9..16 exact 8-step bridge forgery (O(1))", href: "slincs-sha256-attacks.html#s1-16" },
        { r: 17, y: 10,    t: 10,    ram: "O(1)",   status: "naive", name: "FIPS 205 SLH-DSA-SHA2-128s: S17 target-collision forgery (13.5 ms live)", href: "slincs-sha256-attacks.html#s17" },
        { r: 18, y: 32,    t: 32,    ram: "O(1)",   status: "naive", name: "FIPS 205 SLH-DSA-SHA2-128s: S18 target-collision forgery (2^32)", href: "slincs-sha256-attacks.html#s18" },
        { r: 19, y: 64,    t: 64,    ram: "O(1)",   status: "naive", name: "FIPS 205 SLH-DSA-SHA2-128s: S19 target-collision forgery (2^64)", href: "slincs-sha256-attacks.html#s18" },
        { r: 20, y: 81.5,  t: 64,    ram: "2D vOW", status: "naive", name: "FIPS 205 SLH-DSA-SHA2-128s: S20 2D parallel vOW forgery (2^81.5 2D A×T)", href: "slincs-sha256-attacks.html#s20-23" },
        { r: 21, y: 101.5, t: 80,    ram: "2D vOW", status: "naive", name: "FIPS 205 SLH-DSA-SHA2-128s: S21 2D parallel vOW forgery (2^101.5 2D A×T)", href: "slincs-sha256-attacks.html#s20-23" },
        { r: 22, y: 121.5, t: 96,    ram: "2D vOW", status: "naive", name: "FIPS 205 SLH-DSA-SHA2-128s: S22 2D parallel vOW forgery (b=192, 2^121.5 2D A×T)", href: "slincs-sha256-attacks.html#s20-23" },
        { r: 23, y: 128,   t: 128,   ram: "N/A",    status: "naive-stop", name: "FIPS 205 SLH-DSA-SHA2-128s reaches 2^128 2D A×T at 23/64", href: "slincs-sha256-stop.html" }
      ],
      slincs: [
        { r: 1,  y: 0,     t: 0,     ram: "O(1)",   status: "broken", name: "SLINCS SHA-256 (raw single-pipe baseline): S1..8 unread W[15] forgery (O(1))", href: "slincs-sha256-attacks.html#s1-16" },
        { r: 16, y: 0,     t: 0,     ram: "O(1)",   status: "broken", name: "SLINCS SHA-256 (baseline): S9..16 exact 8-step bridge forgery (O(1))", href: "slincs-sha256-attacks.html#s1-16" },
        { r: 17, y: 10,    t: 10,    ram: "O(1)",   status: "broken", name: "SLINCS SHA-256 (baseline): S17 forgery (13.5 ms live)", href: "slincs-sha256-attacks.html#s17" },
        { r: 18, y: 32,    t: 32,    ram: "O(1)",   status: "broken", name: "SLINCS SHA-256 (baseline): S18 forgery (2^32)", href: "slincs-sha256-attacks.html#s18" },
        { r: 19, y: 64,    t: 64,    ram: "O(1)",   status: "broken", name: "SLINCS SHA-256 (baseline): S19 forgery (2^64)", href: "slincs-sha256-attacks.html#s18" },
        { r: 20, y: 81.5,  t: 64,    ram: "2D vOW", status: "broken", name: "SLINCS SHA-256 (baseline): S20 2D parallel vOW forgery (2^81.5 2D A×T)", href: "slincs-sha256-attacks.html#s20-23" },
        { r: 21, y: 101.5, t: 80,    ram: "2D vOW", status: "broken", name: "SLINCS SHA-256 (baseline): S21 2D parallel vOW forgery (2^101.5 2D A×T)", href: "slincs-sha256-attacks.html#s20-23" },
        { r: 22, y: 121.5, t: 96,    ram: "2D vOW", status: "broken", name: "SLINCS SHA-256 (baseline): S22 2D parallel vOW forgery (b=192, 2^121.5 2D A×T)", href: "slincs-sha256-attacks.html#s20-23" },
        { r: 23, y: 128,   t: 128,   ram: "N/A",    status: "stopped", name: "Safe from 23/64 (ties SLH-DSA; raw SHA-256 has 0 hidden state bits—see SHA-512/256)", href: "slincs-sha256-stop.html" }
      ],
      cr: [
        { r: 24, y: 12,    t: 12,    ram: "<1 MiB",  status: "cr", name: "24-step SHA-256 real-IV collision (practical)", href: "https://www.yukon.org/hashsmash" },
        { r: 31, y: 46.51, t: 31.61, ram: "32 GiB",  status: "cr", name: "31-step SHA-256 real-IV collision (2^46.51 2D A×T)", href: "https://www.yukon.org/hashsmash" },
        { r: 37, y: 56.29, t: 56.29, ram: "1 MiB",   status: "cr", name: "37-step SHA-256 real-IV collision (2^56.29 2D A×T)", href: "https://www.yukon.org/hashsmash" },
        { r: 38, y: 61.97, t: 54.80, ram: "1 MiB",   status: "cr", name: "38-step SHA-256 real-IV collision (2^61.97 2D A×T)", href: "https://github.com/devonjonte/bench-hashes/issues/5" },
        { r: 39, y: 82.49, t: 82.49, ram: "1 MiB",   status: "cr", name: "39-step SHA-256 real-IV collision (2^82.49 2D A×T)", href: "https://github.com/devonjonte/bench-hashes/issues/4" },
        { r: 40, y: 128,   t: 128,   ram: "Unbroken",status: "cr-wall", name: "40-step SHA-256 real-IV collision unbroken", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/docs/R39_SUB80_OPEN_PROBLEM.md" }
      ]
    },
    sha512_256: {
      full: 80, unit: "steps", xTicks: [1, 12, 15, 22, 32, 40, 60, 80], crMax: 128,
      blueLabel: "SLH-DSA", greenLabel: "SLINCS",
      naive: [
        { r: 1,  y: 0,     t: 0,     ram: "O(1)",   status: "naive", name: "FIPS 205 SLH-DSA-SHA2-512 style (late child in W[15]): S1..16 O(1) target-collision forgery", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" },
        { r: 16, y: 0,     t: 0,     ram: "O(1)",   status: "naive", name: "FIPS 205 SLH-DSA-SHA2-512 style: S1..16 O(1) target-collision forgery", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" },
        { r: 20, y: 81.5,  t: 64,    ram: "2D vOW", status: "naive", name: "FIPS 205 SLH-DSA-SHA2-512 style: S20 2D parallel vOW forgery (2^81.5 2D A×T)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" },
        { r: 21, y: 101.5, t: 80,    ram: "2D vOW", status: "naive", name: "FIPS 205 SLH-DSA-SHA2-512 style: S21 2D parallel vOW forgery (2^101.5 2D A×T)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" },
        { r: 22, y: 121.5, t: 96,    ram: "2D vOW", status: "naive", name: "FIPS 205 SLH-DSA-SHA2-512 style: S22 2D parallel vOW forgery (b=192, 2^121.5 2D A×T)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" },
        { r: 23, y: 128,   t: 128,   ram: "N/A",    status: "naive-stop", name: "FIPS 205 SLH-DSA-SHA2-512 style reaches 2^128 2D A×T at 23/80", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" }
      ],
      slincs: [
        { r: 1,  y: 0,     t: 0,     ram: "O(1)",   status: "broken", name: "SLINCS SHA-512/256 (Keyed-IV + early W[1..8] placement, 256 b hidden): S1..8 O(1) forgery", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" },
        { r: 8,  y: 0,     t: 0,     ram: "O(1)",   status: "broken", name: "SLINCS SHA-512/256: fixed W[9..15] forces message words into Steps 1..8", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" },
        { r: 12, y: 64,    t: 64,    ram: "O(1)",   status: "broken", name: "SLINCS SHA-512/256: S12 target-collision forgery (2^64)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" },
        { r: 13, y: 81.5,  t: 64,    ram: "2D vOW", status: "broken", name: "SLINCS SHA-512/256: S13 2D parallel vOW forgery (2^81.5 2D A×T)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" },
        { r: 14, y: 101.5, t: 80,    ram: "2D vOW", status: "broken", name: "SLINCS SHA-512/256: S14 2D parallel vOW forgery (2^101.5 2D A×T)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" },
        { r: 15, y: 121.5, t: 96,    ram: "2D vOW", status: "broken", name: "SLINCS SHA-512/256: S15 2D parallel vOW forgery (b=192, 2^121.5 2D A×T)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" },
        { r: 16, y: 128,   t: 128,   ram: "N/A",    status: "stopped", name: "Safe from 16/80 under 2D A×T (+7 steps ahead of SLH-DSA)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" }
      ],
      cr: [
        { r: 21, y: 0,     t: 0,     ram: "<1 MiB", status: "cr", name: "21-step SHA-512 real-IV collision (O(1))", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/GUIDE.md" },
        { r: 31, y: 64,    t: 64,    ram: "<1 MiB", status: "cr", name: "31-step SHA-512 real-IV collision frontier", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/GUIDE.md" },
        { r: 39, y: 108,   t: 108,   ram: "1 MiB",  status: "cr", name: "39-step SHA-512 real-IV collision frontier (2^108)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/GUIDE.md" },
        { r: 40, y: 128,   t: 128,   ram: "Unbroken",status: "cr-wall", name: "40-step SHA-512 real-IV collision unbroken", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/GUIDE.md" }
      ]
    },
    sha3: {
      full: 24, unit: "rounds", xTicks: [1, 4, 5, 6, 7, 12, 18, 24], crMax: 128,
      blueLabel: "SLH-DSA", greenLabel: "SLINCS",
      naive: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)",   status: "naive", name: "FIPS 205 SLH-DSA-SHAKE-128s: 1–3r direct / low-D cube full SK.seed recovery", href: "#methodology" },
        { r: 4, y: 24,  t: 24,  ram: "<1 MiB", status: "naive", name: "FIPS 205 SLH-DSA-SHAKE-128s: 4/24 cube full SK.seed recovery (note: 5r PRF zero-cube is a distinguisher & 6–7r det. PRF_msg recovers SK.prf only, not EUF-CMA forgery)", href: "#methodology" },
        { r: 5, y: 128, t: 128, ram: "N/A",    status: "naive-stop", name: "No verified full SK.seed recovery or EUF-CMA forgery known from 5/24 (see note on 5r PRF distinguisher & 6–7r SK.prf-only PRF_msg breaks)", href: "#methodology" }
      ],
      slincs: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)",   status: "broken", name: "SLINCS SHA3-256: 1r exact GF(2) linear D_msg forgery (0.12 ms)", href: "slincs-sha3-attacks.html#k1" },
        { r: 2, y: 13,  t: 13,  ram: "<1 MiB", status: "broken", name: "SLINCS SHA3-256: 2r cube full SK.seed recovery (0.02 s)", href: "slincs-sha3-attacks.html#k2-4" },
        { r: 3, y: 18,  t: 18,  ram: "<1 MiB", status: "broken", name: "SLINCS SHA3-256: 3r cube full SK.seed recovery (0.02 s)", href: "slincs-sha3-attacks.html#k2-4" },
        { r: 4, y: 36,  t: 29,  ram: "16 MiB", status: "broken", name: "SLINCS SHA3-256: 4/24 live 12-D cube full SK.seed recovery (2^36.0 2D A×T)", href: "slincs-sha3-attacks.html#k2-4" },
        { r: 5, y: 128, t: 128, ram: "N/A",    status: "stopped", name: "Safe from 5/24 under rotated Row-0 tweak + binary k<=2 (also blocks 5r PRF distinguisher & 6–7r PRF_msg SK.prf breaks)", href: "slincs-sha3-stop.html" }
      ],
      cr: [
        { r: 4, y: 12,     t: 12,     ram: "<1 MiB",  status: "cr", name: "4-round SHA3-256 real-IV collision (practical)", href: "https://www.yukon.org/hashsmash" },
        { r: 5, y: 46,     t: 46,     ram: "<1 MiB",  status: "cr", name: "5-round SHA3-256 real-IV collision (QSLG EUROCRYPT 2017)", href: "https://www.yukon.org/hashsmash" },
        { r: 6, y: 111.87, t: 111.87, ram: "1 MiB",   status: "cr", name: "6-round SHA3-256 real-IV collision (2^111.87 2D A×T)", href: "https://github.com/servil-software-factory/blincs-paper/issues/123" },
        { r: 7, y: 128,    t: 128,    ram: "Unbroken",status: "cr-wall", name: "7-round SHA3-256 real-IV collision unbroken", href: "https://github.com/servil-software-factory/blincs-paper/issues/123" }
      ]
    },
    turboshake: {
      full: 12, unit: "rounds", xTicks: [1, 4, 5, 6, 8, 12], crMax: 128,
      blueLabel: "SPHINCS+", greenLabel: "SLINCS",
      naive: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)",   status: "naive", name: "SPHINCS+ on TurboSHAKE128 (illustrative SHAKE template): 1–3r full SK.seed recovery", href: "#methodology" },
        { r: 4, y: 24,  t: 24,  ram: "<1 MiB", status: "naive", name: "SPHINCS+ on TurboSHAKE128: 4/12 cube full SK.seed recovery (5r PRF zero-cube is a distinguisher & 6–7r det. PRF_msg recovers SK.prf only, not EUF-CMA forgery)", href: "#methodology" },
        { r: 5, y: 128, t: 128, ram: "N/A",    status: "naive-stop", name: "No verified full SK.seed recovery or EUF-CMA forgery known from 5/12 (see note on 5r distinguisher & 6–7r SK.prf-only breaks)", href: "#methodology" }
      ],
      slincs: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)",   status: "broken", name: "SLINCS TurboSHAKE128: 1r GF(2) linear D_msg forgery", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp" },
        { r: 2, y: 13,  t: 13,  ram: "<1 MiB", status: "broken", name: "SLINCS TurboSHAKE128: 2r cube full SK.seed recovery", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp" },
        { r: 3, y: 18,  t: 18,  ram: "<1 MiB", status: "broken", name: "SLINCS TurboSHAKE128: 3r cube full SK.seed recovery", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp" },
        { r: 4, y: 36,  t: 29,  ram: "16 MiB", status: "broken", name: "SLINCS TurboSHAKE128: 4/12 live full SK.seed recovery (4.18 s, 2^36.0 2D A×T)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp" },
        { r: 5, y: 128, t: 128, ram: "N/A",    status: "stopped", name: "Safe from 5/12 under rotated Row-0 tweak + binary k<=2 (also eliminates 5r PRF distinguisher & 6–7r PRF_msg SK.prf breaks)", href: "#methodology" }
      ],
      cr: [
        { r: 3, y: 1,     t: 1,     ram: "<1 MiB",  status: "cr", name: "Live 3r TurboSHAKE128 real-IV collision (0.0002 s)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/solve_turbo_r3_r4_live.py" },
        { r: 4, y: 17.01, t: 17.01, ram: "<1 MiB",  status: "cr", name: "Live 4r TurboSHAKE128 real-IV collision (0.009 s, 2^17.01)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/collide_turbo_r4_live.cpp" },
        { r: 5, y: 46,    t: 46,    ram: "<1 MiB",  status: "cr", name: "5-round Keccak[1344,256] real-IV collision (2^46)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" },
        { r: 6, y: 128,   t: 128,   ram: "Unbroken",status: "cr-wall", name: "6-round TurboSHAKE128 real-IV collision unbroken", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" }
      ]
    },
    blake2b: {
      full: 12, unit: "rounds", xTicks: [1, 2, 3, 4, 6, 9, 12], crMax: 128,
      blueLabel: "SPHINCS+", greenLabel: "SLINCS",
      naive: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)",    status: "naive", name: "SPHINCS+ on BLAKE2b (illustrative): 1r direct bijection full key recovery", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/GUIDE.md" },
        { r: 2, y: 128, t: 128, ram: "N/A",     status: "naive-stop", name: "No full forgery or SK.seed recovery known from 2/12 (earlier 2–3r points were statistical MAC distinguishers only, excluded under strict bar)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/GUIDE.md" }
      ],
      slincs: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)",    status: "broken", name: "SLINCS BLAKE2b (64 B folded output, 512 b hidden): 1r direct bijection forgery", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" },
        { r: 2, y: 128, t: 128, ram: "N/A",     status: "stopped", name: "No full forgery or SK.seed recovery known from 2/12 (earlier 1.5r 26.5σ point was a distinguisher only, excluded under strict bar)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md" }
      ],
      cr: [
        { r: 1, y: 0,   t: 0,   ram: "<1 MiB",  status: "cr", name: "1.5-round BLAKE2b real-IV full collision (O(1))", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/GUIDE.md" },
        { r: 3, y: 56,  t: 56,  ram: "<1 MiB",  status: "cr", name: "2.5–3r BLAKE2b real-IV collision frontier (note: 4r literature break is semi-free-start only, excluded from real-IV CR)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/GUIDE.md" },
        { r: 4, y: 128, t: 128, ram: "Unbroken",status: "cr-wall", name: "4-round BLAKE2b real-IV collision unbroken (only semi-free-start known at 4r)", href: "https://github.com/devonjonte/hash-collision-frontier/blob/main/GUIDE.md" }
      ]
    },
    sha1: {
      full: 80, unit: "steps", xTicks: [1, 18, 32, 48, 64, 80], crMax: 80,
      blueLabel: "SPHINCS+", greenLabel: "SLINCS",
      naive: [
        { r: 1,  y: 0,     t: 0,     ram: "O(1)",      status: "naive", name: "SPHINCS+ on SHA-1 (illustrative single-pipe): H1..17 O(1) target-collision forgery", href: "slincs-sha1-attacks.html#h1-17" },
        { r: 17, y: 0,     t: 0,     ram: "O(1)",      status: "naive", name: "SPHINCS+ on SHA-1: H17 O(1) forgery", href: "slincs-sha1-attacks.html#h1-17" },
        { r: 18, y: 32,    t: 32,    ram: "O(1)",      status: "naive", name: "SPHINCS+ on SHA-1: H18 forgery (2^32)", href: "slincs-sha1-attacks.html#h18-20" },
        { r: 19, y: 64,    t: 64,    ram: "O(1)",      status: "naive", name: "SPHINCS+ on SHA-1: H19 forgery (2^64)", href: "slincs-sha1-attacks.html#h18-20" },
        { r: 20, y: 81.5,  t: 64,    ram: "2D vOW",    status: "naive", name: "SPHINCS+ on SHA-1: H20 2D parallel vOW forgery (2^81.5)", href: "slincs-sha1-attacks.html#h18-20" },
        { r: 29, y: 117.0, t: 80,    ram: "2^80 ent.", status: "naive", name: "SPHINCS+ on SHA-1: H21..29 2D mesh-sorted MITM forgery (2^117.0)", href: "slincs-sha1-attacks.html#h21-33" },
        { r: 30, y: 120.0, t: 86,    ram: "2^74 ent.", status: "naive", name: "SPHINCS+ on SHA-1: H30 2D mesh-sorted MITM forgery (2^120.0)", href: "slincs-sha1-attacks.html#h21-33" },
        { r: 31, y: 125.0, t: 96,    ram: "2^64 ent.", status: "naive", name: "SPHINCS+ on SHA-1: H31 2D mesh-sorted MITM forgery (2^125.0)", href: "slincs-sha1-attacks.html#h21-33" },
        { r: 32, y: 128,   t: 128,   ram: "N/A",       status: "naive-stop", name: "SPHINCS+ on SHA-1 reaches 2^128 2D A×T at 32/80", href: "slincs-sha1-stop.html" }
      ],
      slincs: [
        { r: 1,  y: 0,     t: 0,     ram: "O(1)",   status: "broken", name: "SLINCS Dual-Pipe SHA-1: N=1..15 O(1) forgery", href: "#summary-table" },
        { r: 15, y: 0,     t: 0,     ram: "O(1)",   status: "broken", name: "SLINCS Dual-Pipe SHA-1: N=15 O(1) forgery", href: "#summary-table" },
        { r: 16, y: 101.5, t: 80,    ram: "2D vOW", status: "broken", name: "SLINCS Dual-Pipe SHA-1: N=16 2D parallel vOW forgery (b=160, 2^101.5)", href: "https://github.com/devonjonte/bench-hashes/blob/a644fffeb/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_dualpipe_sha1_n16_17_18.py" },
        { r: 17, y: 121.5, t: 96,    ram: "2D vOW", status: "broken", name: "SLINCS Dual-Pipe SHA-1: N=17 2D parallel vOW forgery (b=192, 2^121.5)", href: "https://github.com/devonjonte/bench-hashes/blob/a644fffeb/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_dualpipe_sha1_n16_17_18.py" },
        { r: 18, y: 128,   t: 128,   ram: "N/A",    status: "stopped", name: "Safe from 18/80 under 2D A×T (+14 steps ahead of single-pipe SPHINCS+)", href: "#summary-table" }
      ],
      cr: [
        { r: 58, y: 33,   t: 33,   ram: "<1 MiB", status: "cr", name: "58-step SHA-1 real-IV collision", href: "slincs-sha1-stop.html" },
        { r: 75, y: 57,   t: 57,   ram: "<1 MiB", status: "cr", name: "75-step SHA-1 real-IV collision", href: "slincs-sha1-stop.html" },
        { r: 80, y: 63.1, t: 63.1, ram: "<1 MiB", status: "cr", name: "FULL 80-step SHA-1 real-IV collision (SHAttered: 2^63.1; 160-bit birthday ceiling = 2^80)", href: "slincs-sha1-stop.html" }
      ]
    },
    md5: {
      full: 64, unit: "steps", xTicks: [1, 15, 23, 32, 47, 64], crMax: 64,
      blueLabel: "SPHINCS+", greenLabel: "SLINCS",
      naive: [
        { r: 1,  y: 0,     t: 0,  ram: "O(1)",   status: "naive", name: "SPHINCS+ on MD5 (illustrative single-pipe): M1..22 O(1) forgery", href: "slincs-md5-attacks.html#m1-22" },
        { r: 22, y: 0,     t: 0,  ram: "O(1)",   status: "naive", name: "SPHINCS+ on MD5: M22 O(1) forgery", href: "slincs-md5-attacks.html#m1-22" },
        { r: 25, y: 32,    t: 32, ram: "O(1)",   status: "naive", name: "SPHINCS+ on MD5: M23..25 forgery (2^32)", href: "slincs-md5-attacks.html#m23-30" },
        { r: 28, y: 64,    t: 64, ram: "O(1)",   status: "naive", name: "SPHINCS+ on MD5: M26..28 forgery (2^64)", href: "slincs-md5-attacks.html#m23-30" },
        { r: 31, y: 96,    t: 96, ram: "O(1)",   status: "naive", name: "SPHINCS+ on MD5: M29..31 forgery (2^96)", href: "slincs-md5-attacks.html#m23-30" },
        { r: 46, y: 108.5, t: 96, ram: "32 GiB", status: "naive", name: "SPHINCS+ on MD5: M32..46 2D mesh-sorted MITM forgery (2^108.5)", href: "slincs-md5-attacks.html#m44-46" },
        { r: 47, y: 128,   t: 128,ram: "N/A",    status: "naive-stop", name: "SPHINCS+ on MD5 reaches 2^128 2D A×T at 47/64", href: "slincs-md5-stop.html" }
      ],
      slincs: [
        { r: 1,  y: 0,     t: 0,  ram: "O(1)",   status: "broken", name: "SLINCS Dual-Pipe MD5: N=1..15 O(1) forgery", href: "#summary-table" },
        { r: 15, y: 0,     t: 0,  ram: "O(1)",   status: "broken", name: "SLINCS Dual-Pipe MD5: N=15 O(1) forgery", href: "#summary-table" },
        { r: 22, y: 108.5, t: 96, ram: "32 GiB", status: "broken", name: "SLINCS Dual-Pipe MD5: N=16..22 2D mesh-sorted MITM forgery (2^108.5)", href: "#summary-table" },
        { r: 23, y: 128,   t: 128,ram: "N/A",    status: "stopped", name: "Safe from 23/64 under 2D A×T (+24 steps ahead of single-pipe SPHINCS+)", href: "#summary-table" }
      ],
      cr: [
        { r: 48, y: 10, t: 10, ram: "<1 MiB", status: "cr", name: "48-step MD5 real-IV collision", href: "slincs-md5-stop.html" },
        { r: 64, y: 18, t: 18, ram: "<1 MiB", status: "cr", name: "FULL 64-step MD5 real-IV collision (2^18; 128-bit birthday ceiling = 2^64)", href: "slincs-md5-stop.html" }
      ]
    },
    md4: {
      full: 48, unit: "steps", xTicks: [1, 15, 20, 31, 48], crMax: 64,
      blueLabel: "SPHINCS+", greenLabel: "SLINCS",
      naive: [
        { r: 1,  y: 0,   t: 0,   ram: "O(1)", status: "naive", name: "SPHINCS+ on MD4 (illustrative single-pipe): D1..19 O(1) forgery", href: "slincs-md4-attacks.html" },
        { r: 19, y: 0,   t: 0,   ram: "O(1)", status: "naive", name: "SPHINCS+ on MD4: D19 O(1) forgery", href: "slincs-md4-attacks.html" },
        { r: 23, y: 32,  t: 32,  ram: "O(1)", status: "naive", name: "SPHINCS+ on MD4: D20..23 forgery (2^32)", href: "slincs-md4-attacks.html" },
        { r: 27, y: 64,  t: 64,  ram: "O(1)", status: "naive", name: "SPHINCS+ on MD4: D24..27 forgery (2^64)", href: "slincs-md4-attacks.html" },
        { r: 31, y: 96,  t: 96,  ram: "O(1)", status: "naive", name: "SPHINCS+ on MD4: D28..31 forgery (2^96)", href: "slincs-md4-attacks.html" },
        { r: 48, y: 102, t: 102, ram: "O(1)", status: "naive", name: "SPHINCS+ FULL 48/48 MD4 preimage/forgery broken (Leurent 2008: 2^102)", href: "slincs-md4-attacks.html" }
      ],
      slincs: [
        { r: 1,  y: 0,     t: 0,  ram: "O(1)",   status: "broken", name: "SLINCS Dual-Pipe MD4: N=1..15 O(1) forgery", href: "#summary-table" },
        { r: 15, y: 0,     t: 0,  ram: "O(1)",   status: "broken", name: "SLINCS Dual-Pipe MD4: N=15 O(1) forgery", href: "#summary-table" },
        { r: 19, y: 108.5, t: 96, ram: "32 GiB", status: "broken", name: "SLINCS Dual-Pipe MD4: N=16..19 2D mesh-sorted MITM forgery (2^108.5)", href: "#summary-table" },
        { r: 20, y: 128,   t: 128,ram: "N/A",    status: "stopped", name: "Safe from 20/48 under 2D A×T (avoids single-pipe 48/48 break)", href: "#summary-table" }
      ],
      cr: [
        { r: 32, y: 0, t: 0, ram: "<1 MiB", status: "cr", name: "32-step MD4 real-IV collision", href: "slincs-md4-attacks.html" },
        { r: 48, y: 2, t: 2, ram: "<1 MiB", status: "cr", name: "FULL 48-step MD4 real-IV collision (~2^2; 128-bit birthday ceiling = 2^64)", href: "slincs-md4-attacks.html" }
      ]
    },
    ascon: {
      full: 12, unit: "rounds", xTicks: [1, 2, 3, 4, 5, 6, 8, 12], crMax: 128,
      blueLabel: "SPHINCS+", greenLabel: "SLINCS",
      naive: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)",   status: "naive", name: "SPHINCS+ on Ascon (illustrative 128-bit SK.seed): 1–2r O(1) key recovery", href: "slincs-ascon-attacks.html" },
        { r: 3, y: 14,  t: 14,  ram: "<1 MiB", status: "naive", name: "SPHINCS+ on Ascon (128-bit seed): 3r live full SK.seed recovery (0.08 s)", href: "slincs-ascon-attacks.html" },
        { r: 4, y: 22,  t: 22,  ram: "<1 MiB", status: "naive", name: "SPHINCS+ on Ascon (128-bit seed): 4r live full SK.seed recovery (4.6 s)", href: "slincs-ascon-attacks.html" },
        { r: 5, y: 109, t: 109, ram: "<1 MiB", status: "naive", name: "SPHINCS+ on Ascon (128-bit seed): 5r sparse cube full 128-bit SK.seed recovery (2^109; driven by 128-bit seed width vs. 256-bit in SLINCS)", href: "slincs-ascon-attacks.html" },
        { r: 6, y: 128, t: 128, ram: "N/A",    status: "naive-stop", name: "SPHINCS+ on Ascon reaches 2^128 2D A×T at 6/12", href: "slincs-ascon-stop.html" }
      ],
      slincs: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)", status: "broken", name: "SLINCS Ascon-Hash256 (256-bit key, 256 b cap): 1r direct inversion forgery", href: "slincs-ascon-attacks.html" },
        { r: 2, y: 103, t: 103, ram: "O(1)", status: "broken", name: "SLINCS Ascon-Hash256: 2r 256-bit D_msg preimage forgery (~2^103)", href: "slincs-ascon-attacks.html" },
        { r: 3, y: 128, t: 128, ram: "N/A",  status: "stopped", name: "Safe from 3/12 (256-bit sk_seed blocks 128-bit cube attacks)", href: "slincs-ascon-stop.html" }
      ],
      cr: [
        { r: 2, y: 12,  t: 12,  ram: "<1 MiB",  status: "cr", name: "2-round Ascon-Hash real-IV collision", href: "slincs-ascon-stop.html" },
        { r: 3, y: 52,  t: 52,  ram: "<1 MiB",  status: "cr", name: "3-round Ascon-Hash real-IV collision (~2^52)", href: "slincs-ascon-stop.html" },
        { r: 4, y: 103, t: 103, ram: "<1 MiB",  status: "cr", name: "4-round Ascon-Hash real-IV collision (~2^103)", href: "slincs-ascon-stop.html" },
        { r: 5, y: 128, t: 128, ram: "Unbroken",status: "cr-wall", name: "5-round Ascon-Hash real-IV collision unbroken", href: "slincs-ascon-stop.html" }
      ]
    },
    chacha: {
      full: 20, unit: "rounds", xTicks: [1, 2, 3, 4, 6, 7, 10, 15, 20], crMax: 128,
      blueLabel: "SPHINCS+", greenLabel: "SLINCS",
      naive: [
        { r: 1, y: 0,    t: 0,    ram: "O(1)",   status: "naive", name: "SPHINCS+ on ChaCha (illustrative 64 B unfolded RFC 8439 block, 0 hidden bits): 1..3r O(1) full SK.seed recovery", href: "slincs-chacha-attacks.html" },
        { r: 3, y: 0,    t: 0,    ram: "O(1)",   status: "naive", name: "SPHINCS+ on ChaCha: 3r O(1) full key recovery", href: "slincs-chacha-attacks.html" },
        { r: 4, y: 16,   t: 16,   ram: "<1 MiB", status: "naive", name: "SPHINCS+ on ChaCha: 4r full key recovery (~2^16)", href: "slincs-chacha-attacks.html" },
        { r: 5, y: 48,   t: 48,   ram: "<1 MiB", status: "naive", name: "SPHINCS+ on ChaCha: 5r live blind all-8-word full key recovery (5.57 s)", href: "https://github.com/devonjonte/bench-hashes/issues/7" },
        { r: 6, y: 77.4, t: 77.4, ram: "<1 MiB", status: "naive", name: "SPHINCS+ on ChaCha: 6r midpoint-PNB full key recovery (2^77.4)", href: "slincs-chacha-attacks.html" },
        { r: 7, y: 128,  t: 128,  ram: "N/A",    status: "naive-stop", name: "SPHINCS+ on ChaCha reaches 2^128 2D A×T at 7/20", href: "slincs-chacha-stop.html" }
      ],
      slincs: [
        { r: 1, y: 0,    t: 0,    ram: "O(1)",  status: "broken", name: "SLINCS Fold32-ChaCha (256 b hidden): 1r O(1) full key recovery", href: "slincs-chacha-attacks.html" },
        { r: 3, y: 32.9, t: 26.9, ram: "4 MiB", status: "broken", name: "SLINCS Fold32-ChaCha: 2–3/20 live blind full 256-bit key recovery (4.7 s, 2^32.9)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/wave16_chacha3_full256_exact_v3.cpp" },
        { r: 4, y: 128,  t: 128,  ram: "N/A",   status: "stopped", name: "Safe from 4/20 single rounds (Diagonal-Fold Barrier)", href: "slincs-chacha-stop.html" }
      ],
      cr: [
        { r: 2, y: 0,   t: 0,   ram: "<1 MiB",  status: "cr", name: "2-round ChaCha-MMO rebound collision (O(1))", href: "slincs-chacha-stop.html" },
        { r: 4, y: 32,  t: 32,  ram: "<1 MiB",  status: "cr", name: "4-round ChaCha-MMO rebound collision (~2^32)", href: "slincs-chacha-stop.html" },
        { r: 6, y: 104, t: 104, ram: "<1 MiB",  status: "cr", name: "6-round ChaCha-MMO rebound collision (~2^104)", href: "slincs-chacha-stop.html" },
        { r: 7, y: 128, t: 128, ram: "Unbroken",status: "cr-wall", name: "7-round ChaCha-MMO collision unbroken", href: "slincs-chacha-stop.html" }
      ]
    },
    aes256: {
      full: 14, unit: "rounds", xTicks: [1, 3, 4, 6, 7, 10, 14], crMax: 64,
      blueLabel: "SPHINCS+", greenLabel: "SLINCS",
      naive: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)",   status: "naive", name: "SPHINCS+ on MMO-AES-256 (illustrative Haraka-style single-perm MMO, 0 hidden bits): 1..3r O(1) key recovery", href: "slincs-aes256-attacks.html" },
        { r: 4, y: 13,  t: 13,  ram: "O(1)",   status: "naive", name: "SPHINCS+ on MMO-AES-256: 4r Square full key recovery (live 233 ms)", href: "slincs-aes256-attacks.html" },
        { r: 5, y: 42,  t: 42,  ram: "O(1)",   status: "naive", name: "SPHINCS+ on MMO-AES-256: 5r Square full key recovery (2^42)", href: "slincs-aes256-attacks.html" },
        { r: 6, y: 120, t: 120, ram: "<1 KiB", status: "naive", name: "SPHINCS+ on MMO-AES-256: 6r ShiftRows^2 MITM preimage forgery (2^120)", href: "slincs-aes256-attacks.html" },
        { r: 7, y: 128, t: 128, ram: "N/A",    status: "naive-stop", name: "SPHINCS+ on MMO-AES-256 reaches 2^128 2D A×T at 7/14", href: "slincs-aes256-stop.html" }
      ],
      slincs: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)", status: "broken", name: "SLINCS Sum-of-PRPs AES-256 (128 b hidden): 1r O(1) forgery", href: "#summary-table" },
        { r: 2, y: 8,   t: 8,   ram: "O(1)", status: "broken", name: "SLINCS Sum-of-PRPs AES-256: 2r 255-XOR universal leaf forgery (2^8)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_aes_r3_256query_o1_forgery.cpp" },
        { r: 3, y: 8,   t: 8,   ram: "O(1)", status: "broken", name: "SLINCS Sum-of-PRPs AES-256: 3r 255-XOR universal leaf forgery (2^8, 1000/1000 live)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_aes_r3_256query_o1_forgery.cpp" },
        { r: 4, y: 128, t: 128, ram: "N/A",  status: "stopped", name: "Safe from 4/14 (stateless SLINCS blocks 4r integral)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_aes_r4_2p32_prf_vs_slincs.cpp" }
      ],
      cr: [
        { r: 4, y: 8,    t: 8,  ram: "<1 MiB",  status: "cr", name: "4-round MMO-AES-256 rebound collision (128-bit digest -> generic birthday = 2^64)", href: "slincs-aes256-stop.html" },
        { r: 5, y: 32,   t: 32, ram: "<1 MiB",  status: "cr", name: "5-round MMO-AES-256 rebound collision (2^32)", href: "slincs-aes256-stop.html" },
        { r: 6, y: 63.5, t: 56, ram: "32 MiB",  status: "cr", name: "6-round MMO-AES-256 rebound collision (Gilbert-Peyrin: 2^63.5 vs. 2^64 birthday ceiling)", href: "slincs-aes256-stop.html" },
        { r: 7, y: 64,   t: 64, ram: "Birthday",status: "cr-wall", name: "7-round MMO-AES-256 hits 128-bit generic birthday collision ceiling (2^64)", href: "slincs-aes256-stop.html" }
      ]
    },
    aes: {
      full: 10, unit: "rounds", xTicks: [1, 3, 4, 6, 7, 8, 10], crMax: 64,
      blueLabel: "SPHINCS+", greenLabel: "SLINCS",
      naive: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)",   status: "naive", name: "SPHINCS+ on MMO-AES-128 (illustrative single-perm MMO): 1..3r O(1) key recovery", href: "slincs-aes-attacks.html" },
        { r: 4, y: 12,  t: 12,  ram: "O(1)",   status: "naive", name: "SPHINCS+ on MMO-AES-128: 4r Square full key recovery (live 67 ms)", href: "slincs-aes-attacks.html" },
        { r: 5, y: 40,  t: 40,  ram: "O(1)",   status: "naive", name: "SPHINCS+ on MMO-AES-128: 5r Square full key recovery (2^40)", href: "slincs-aes-attacks.html" },
        { r: 6, y: 120, t: 120, ram: "<1 KiB", status: "naive", name: "SPHINCS+ on MMO-AES-128: 6r ShiftRows^2 MITM preimage forgery (2^120)", href: "slincs-aes-attacks.html" },
        { r: 7, y: 128, t: 128, ram: "N/A",    status: "naive-stop", name: "SPHINCS+ on MMO-AES-128 reaches 2^128 2D A×T at 7/10", href: "slincs-aes-stop.html" }
      ],
      slincs: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)", status: "broken", name: "SLINCS DualKey-XOR AES-128 (128 b hidden, 256 b key): 1r O(1) forgery", href: "#summary-table" },
        { r: 2, y: 8,   t: 8,   ram: "O(1)", status: "broken", name: "SLINCS DualKey-XOR AES-128: 2r 255-XOR universal leaf forgery (2^8)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_aes_r3_256query_o1_forgery.cpp" },
        { r: 3, y: 8,   t: 8,   ram: "O(1)", status: "broken", name: "SLINCS DualKey-XOR AES-128: 3r 255-XOR universal leaf forgery (2^8)", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_aes_r3_256query_o1_forgery.cpp" },
        { r: 4, y: 128, t: 128, ram: "N/A",  status: "stopped", name: "Safe from 4/10", href: "https://github.com/devonjonte/bench-hashes/blob/data/2026-12-12-overnight-cryptanalysis-breakthroughs/verify_aes_r4_2p32_prf_vs_slincs.cpp" }
      ],
      cr: [
        { r: 4, y: 8,    t: 8,  ram: "<1 MiB",  status: "cr", name: "4-round MMO-AES-128 rebound collision (128-bit digest -> generic birthday = 2^64)", href: "slincs-aes-stop.html" },
        { r: 5, y: 32,   t: 32, ram: "<1 MiB",  status: "cr", name: "5-round MMO-AES-128 rebound collision (2^32)", href: "slincs-aes-stop.html" },
        { r: 6, y: 63.5, t: 56, ram: "32 MiB",  status: "cr", name: "6-round MMO-AES-128 rebound collision (2^63.5 vs. 2^64 birthday ceiling)", href: "slincs-aes-stop.html" },
        { r: 7, y: 64,   t: 64, ram: "Birthday",status: "cr-wall", name: "7-round MMO-AES-128 hits 128-bit generic birthday collision ceiling (2^64)", href: "slincs-aes-stop.html" }
      ]
    },
    minishake: {
      full: 12, unit: "rounds", xTicks: [1, 2, 3, 4, 5, 6, 7, 12], crMax: 128,
      blueLabel: "SPHINCS+", greenLabel: "SLINCS",
      naive: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)",   status: "naive", name: "SPHINCS+ on MiniSHAKE128 (illustrative SHAKE template): 1–3r full SK.seed recovery", href: "#methodology" },
        { r: 4, y: 24,  t: 24,  ram: "<1 MiB", status: "naive", name: "SPHINCS+ on MiniSHAKE128: 4/12 full SK.seed recovery (5r zero-cube is a distinguisher & 6r det. PRF_msg recovers SK.prf only, not EUF-CMA forgery)", href: "#methodology" },
        { r: 5, y: 128, t: 128, ram: "N/A",    status: "naive-stop", name: "No verified full SK.seed recovery or EUF-CMA forgery known from 5/12", href: "#methodology" }
      ],
      slincs: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)",   status: "broken", name: "SLINCS MiniSHAKE128: 1r direct inversion forgery", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp" },
        { r: 2, y: 13,  t: 13,  ram: "<1 MiB", status: "broken", name: "SLINCS MiniSHAKE128: 2r cube full SK.seed recovery", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp" },
        { r: 3, y: 18,  t: 18,  ram: "<1 MiB", status: "broken", name: "SLINCS MiniSHAKE128: 3r cube full SK.seed recovery", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp" },
        { r: 4, y: 36,  t: 29,  ram: "16 MiB", status: "broken", name: "SLINCS MiniSHAKE128: 4/12 live full SK.seed recovery (3.52 s, 2^36.0)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp" },
        { r: 5, y: 128, t: 128, ram: "N/A",    status: "stopped", name: "Safe from 5/12 under rotated Row-0 tweak + <=5 lanes/block", href: "#methodology" }
      ],
      cr: [
        { r: 2, y: 0,     t: 0,     ram: "<1 MiB",  status: "cr", name: "Live 2r MiniSHAKE128 real-IV collision (0.057 s)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md" },
        { r: 3, y: 5.4,   t: 5.4,   ram: "<1 MiB",  status: "cr", name: "Live 3r MiniSHAKE128 real-IV collision (0.003 s)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/minishake_r3_exact_sat.py" },
        { r: 4, y: 19.81, t: 19.81, ram: "<1 MiB",  status: "cr", name: "Live 4r MiniSHAKE128 real-IV collision (0.007 s)", href: "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/collide_minishake_r4_live.cpp" },
        { r: 5, y: 34.01, t: 34.01, ram: "128 KiB", status: "cr", name: "Live 5r Keccak[800] real-IV 256-bit collision (415 s, 2^34.01)", href: "https://github.com/devonjonte/bench-hashes/issues/6" },
        { r: 6, y: 128,   t: 128,   ram: "Unbroken",status: "cr-wall", name: "6-round Keccak[800] / MiniSHAKE128 real-IV collision unbroken", href: "https://github.com/devonjonte/bench-hashes/issues/6" }
      ]
    },
    md2: {
      full: 18, unit: "rounds", xTicks: [1, 2, 4, 6, 8, 9, 12, 16, 18], crMax: 64,
      blueLabel: "SPHINCS+", greenLabel: "SLINCS",
      naive: [
        { r: 1,  y: 0,   t: 0,   ram: "O(1)", status: "naive", name: "SPHINCS+ on MD2 (illustrative single-pipe): R=1 O(1) full key recovery", href: "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4" },
        { r: 4,  y: 24,  t: 24,  ram: "O(1)", status: "naive", name: "SPHINCS+ on MD2: R=4 live full 128-bit key recovery (0.072 s)", href: "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4" },
        { r: 8,  y: 56,  t: 56,  ram: "O(1)", status: "naive", name: "SPHINCS+ on MD2: R=8 full key recovery (2^56)", href: "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4" },
        { r: 12, y: 88,  t: 88,  ram: "O(1)", status: "naive", name: "SPHINCS+ on MD2: R=12 full key recovery (2^88)", href: "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4" },
        { r: 18, y: 104, t: 104, ram: "O(1)", status: "naive", name: "SPHINCS+ FULL 18/18 MD2 preimage/forgery broken (Muller 2004: 2^104)", href: "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4" }
      ],
      slincs: [
        { r: 1, y: 0,   t: 0,   ram: "O(1)", status: "broken", name: "SLINCS Dual-Pipe MD2 (256-bit key, 512 b hidden): R=1 O(1) universal forgery", href: "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4" },
        { r: 2, y: 16,  t: 16,  ram: "O(1)", status: "broken", name: "SLINCS Dual-Pipe MD2: R=2 live SM-TCR target-collision forgery (0.006 s, 2^16)", href: "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4" },
        { r: 3, y: 32,  t: 32,  ram: "O(1)", status: "broken", name: "SLINCS Dual-Pipe MD2: R=3 live SM-TCR target-collision forgery (5.54 s, 2^32)", href: "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4" },
        { r: 5, y: 64,  t: 64,  ram: "O(1)", status: "broken", name: "SLINCS Dual-Pipe MD2: R=5 SM-TCR target-collision forgery (2^64)", href: "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4" },
        { r: 8, y: 112, t: 112, ram: "O(1)", status: "broken", name: "SLINCS Dual-Pipe MD2: R=8 SM-TCR target-collision forgery (2^112)", href: "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4" },
        { r: 9, y: 128, t: 128, ram: "N/A",  status: "stopped", name: "Safe from 9/18 for EUF-CMA forgery (avoids single-pipe 18/18 break)", href: "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4" }
      ],
      cr: [
        { r: 10, y: 0,    t: 0,    ram: "<1 MiB", status: "cr", name: "Reduced-round MD2 real-IV collision", href: "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4" },
        { r: 18, y: 63.3, t: 63.3, ram: "<1 MiB", status: "cr", name: "FULL 18/18 MD2 real-IV collision broken (Muller 2004: 2^63.3; 128-bit birthday ceiling = 2^64)", href: "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4" }
      ]
    }
  };
  const NS = "http://www.w3.org/2000/svg";
  const tip = document.getElementById("tooltip");

  function el(tag, attrs, text) {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, String(v));
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function makeBoom(cx, cy, scale = 1.05) {
    const g = el("g", { transform: `translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) scale(${scale})`, class: "pt-click" });
    const outer = [], inner = [];
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8 - Math.PI / 2;
      const rO = i % 2 === 0 ? 10.5 : 4.8;
      const rI = i % 2 === 0 ? 6.0 : 2.7;
      outer.push(`${(Math.cos(a) * rO).toFixed(1)},${(Math.sin(a) * rO).toFixed(1)}`);
      inner.push(`${(Math.cos(a) * rI).toFixed(1)},${(Math.sin(a) * rI).toFixed(1)}`);
    }
    g.appendChild(el("polygon", { points: outer.join(" "), fill: "#ef4444", stroke: "#991b1b", "stroke-width": 1.0 }));
    g.appendChild(el("polygon", { points: inner.join(" "), fill: "#fde047" }));
    return g;
  }

  function makeCheckBurst(cx, cy, scale = 1.05) {
    const g = el("g", { transform: `translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) scale(${scale})`, class: "pt-click" });
    const outer = [], inner = [];
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8 - Math.PI / 2;
      const rO = i % 2 === 0 ? 10.6 : 7.5;
      const rI = i % 2 === 0 ? 7.4 : 5.4;
      outer.push(`${(Math.cos(a) * rO).toFixed(1)},${(Math.sin(a) * rO).toFixed(1)}`);
      inner.push(`${(Math.cos(a) * rI).toFixed(1)},${(Math.sin(a) * rI).toFixed(1)}`);
    }
    g.appendChild(el("polygon", { points: outer.join(" "), fill: "#22c55e", stroke: "#14532d", "stroke-width": 1.1, "stroke-linejoin": "round" }));
    g.appendChild(el("polygon", { points: inner.join(" "), fill: "#86efac" }));
    g.appendChild(el("path", { d: "M -4.4,0.5 L -1.2,3.8 L 4.8,-3.5", fill: "none", stroke: "#14532d", "stroke-width": 4.1, "stroke-linecap": "round", "stroke-linejoin": "round" }));
    g.appendChild(el("path", { d: "M -4.4,0.5 L -1.2,3.8 L 4.8,-3.5", fill: "none", stroke: "#ffffff", "stroke-width": 2.3, "stroke-linecap": "round", "stroke-linejoin": "round" }));
    return g;
  }

  function showTip(evt, pt, cfg) {
    const pct = ((pt.r / cfg.full) * 100).toFixed(1);
    const fmt = (v) => v >= 128 ? "≥ 128 (target ceiling)" : v.toFixed(v % 1 === 0 ? 0 : 2);
    tip.innerHTML =
      `<strong>${pt.r} / ${cfg.full} ${cfg.unit} (${pct}%)</strong><br>` +
      `log₂(A × T): <strong>${fmt(pt.y)}</strong> · Time: ${fmt(pt.t)} · RAM: ${pt.ram}<br>` +
      `${pt.name}<br><span style="color:#93c5fd">Click to open details</span>`;
    tip.style.display = "block";
    moveTip(evt);
  }
  function moveTip(evt) {
    tip.style.left = Math.min(window.innerWidth - 320, evt.clientX + 14) + "px";
    tip.style.top = Math.max(10, evt.clientY - 12) + "px";
  }
  function hideTip() { tip.style.display = "none"; }

  function renderChart(svgId, key) {
    const svg = document.getElementById(svgId);
    if (!svg) return;
    svg.innerHTML = "";
    const cfg = DATA[key];
    const W = 560, H = 350;
    const pad = { l: 54, r: 22, t: 24, b: 48 };
    const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b, yMax = 144;
    const xOf = (r) => pad.l + ((r - 0.5) / cfg.full) * pw;
    const yOf = (v) => pad.t + ph * (1 - v / yMax);

    for (const [y0, y1, col, op] of [[0,64,"#ff6565",0.055],[64,96,"#f38d7d",0.055],[96,120,"#efb46e",0.06],[120,144,"#8dd3ac",0.08]]) {
      svg.appendChild(el("rect", { x: pad.l, y: yOf(y1), width: pw, height: yOf(y0) - yOf(y1), fill: col, opacity: op }));
    }

    const slPts = cfg.slincs, crPts = cfg.cr, nvPts = cfg.naive || null;
    const stopR = slPts[slPts.length - 1].r;
    const crBroken = crPts.filter((p) => p.status === "cr");
    const lastCrR = crBroken[crBroken.length - 1].r;
    if (lastCrR >= stopR) {
      const gx1 = xOf(stopR), gx2 = xOf(lastCrR);
      svg.appendChild(el("rect", { x: gx1, y: yOf(128), width: Math.max(8, gx2 - gx1), height: yOf(0) - yOf(128), fill: "#0f766e", opacity: 0.07 }));
      if (key === "sha256") {
        const midX = (gx1 + gx2) / 2 - 2;
        svg.appendChild(el("text", { x: midX, y: yOf(88), "text-anchor": "middle", class: "chart-ann", fill: "#0f766e" }, "Signatures safe"));
        svg.appendChild(el("text", { x: midX, y: yOf(88) + 13, "text-anchor": "middle", class: "chart-ann", fill: "#0f766e" }, "while CR falls"));
        svg.appendChild(el("text", { x: midX, y: yOf(88) + 26, "text-anchor": "middle", class: "chart-ann", fill: "#0f766e" }, `(+${lastCrR - stopR + 1} steps)`));
      }
    }

    for (const yv of [0, 32, 64, 96, 128]) {
      const yy = yOf(yv);
      svg.appendChild(el("line", { x1: pad.l, x2: W - pad.r, y1: yy, y2: yy, stroke: yv === 128 ? "#111827" : "#9ca3af", "stroke-opacity": yv === 128 ? 0.55 : 0.28, "stroke-dasharray": yv === 128 ? "5 4" : "none" }));
      svg.appendChild(el("text", { x: pad.l - 8, y: yy + 4, "text-anchor": "end", class: "chart-tick" }, yv));
    }
    svg.appendChild(el("text", { x: W - pad.r - 4, y: yOf(128) + 14, "text-anchor": "end", class: "chart-ann", fill: "#374151" }, "2¹²⁸ signature target"));

    if (cfg.crMax && cfg.crMax < 128) {
      const cyB = yOf(cfg.crMax);
      svg.appendChild(el("line", { x1: pad.l, x2: W - pad.r, y1: cyB, y2: cyB, stroke: "#dc2626", "stroke-opacity": 0.45, "stroke-dasharray": "4 4" }));
      svg.appendChild(el("text", { x: W - pad.r - 4, y: cyB - 5, "text-anchor": "end", class: "chart-ann", fill: "#b91c1c" }, `Generic CR birthday = 2^${cfg.crMax}`));
    }

    for (const rv of cfg.xTicks) {
      const xx = xOf(rv);
      svg.appendChild(el("line", { x1: xx, x2: xx, y1: yOf(0), y2: yOf(0) + 5, stroke: "#6b7280" }));
      svg.appendChild(el("text", { x: xx, y: yOf(0) + 19, "text-anchor": "middle", class: "chart-tick" }, rv));
    }
    const xFull = xOf(cfg.full);
    svg.appendChild(el("line", { x1: xFull, x2: xFull, y1: pad.t, y2: yOf(0), stroke: "#6b7280", "stroke-dasharray": "3 4", "stroke-opacity": 0.45 }));
    svg.appendChild(el("line", { x1: pad.l, x2: pad.l, y1: pad.t, y2: yOf(0), stroke: "#4b5563" }));
    svg.appendChild(el("line", { x1: pad.l, x2: W - pad.r, y1: yOf(0), y2: yOf(0), stroke: "#4b5563" }));
    svg.appendChild(el("text", { transform: `translate(15 ${pad.t + ph / 2}) rotate(-90)`, "text-anchor": "middle", class: "chart-label" }, "log₂(A × T)  [2D planar silicon, ρ=2⁻⁸]"));
    svg.appendChild(el("text", { x: pad.l + pw / 2, y: H - 8, "text-anchor": "middle", class: "chart-label" }, `${cfg.unit} attacked → (full = ${cfg.full})`));

    const nvStopR = nvPts && nvPts[nvPts.length - 1].status === "naive-stop" ? nvPts[nvPts.length - 1].r : null;
    const slStopR = slPts[slPts.length - 1].status === "stopped" ? slPts[slPts.length - 1].r : null;
    const crWallPt = crPts.find((p) => p.status === "cr-wall") || null;
    const sameStopCrNv = nvStopR !== null && crWallPt !== null && nvStopR === crWallPt.r && crWallPt.y === 128;
    const sameStopSlNv = nvStopR !== null && slStopR !== null && nvStopR === slStopR;

    const crPath = crPts.map((p, i) => `${i ? "L" : "M"} ${(xOf(p.r) - (sameStopCrNv && p.status === "cr-wall" ? 9 : 0)).toFixed(1)} ${yOf(p.y).toFixed(1)}`).join(" ");
    svg.appendChild(el("path", { d: crPath, fill: "none", stroke: "#dc2626", "stroke-width": 2.2, "stroke-dasharray": "6 4" }));
    if (nvPts) {
      const nvPath = nvPts.map((p, i) => `${i ? "L" : "M"} ${(xOf(p.r) + (sameStopCrNv && p.status === "naive-stop" ? 9 : (sameStopSlNv ? 4 : 0))).toFixed(1)} ${yOf(p.y).toFixed(1)}`).join(" ");
      svg.appendChild(el("path", { d: nvPath, fill: "none", stroke: "#2563eb", "stroke-width": 2.2, "stroke-dasharray": "3 3" }));
    }
    const slPath = slPts.map((p, i) => `${i ? "L" : "M"} ${(xOf(p.r) - (sameStopSlNv ? 4 : 0)).toFixed(1)} ${yOf(p.y).toFixed(1)}`).join(" ");
    svg.appendChild(el("path", { d: slPath, fill: "none", stroke: "#047857", "stroke-width": 2.8 }));

    function bindNode(node, p) {
      node.addEventListener("mouseenter", (e) => showTip(e, p, cfg));
      node.addEventListener("mousemove", moveTip);
      node.addEventListener("mouseleave", hideTip);
      node.addEventListener("click", () => { window.location.href = p.href; });
      svg.appendChild(node);
    }
    for (const p of crPts) {
      const cx = xOf(p.r), cy = yOf(p.y);
      const isFull = p.r === cfg.full && p.y < (cfg.crMax || 128);
      bindNode(isFull ? makeBoom(cx, cy, 1.08) : (p.status === "cr-wall" ? makeCheckBurst(sameStopCrNv ? cx - 9 : cx, cy, 0.94) : el("circle", { cx, cy, r: 5, fill: "#fff", stroke: "#dc2626", "stroke-width": 2.2, class: "pt-click" })), p);
    }
    if (nvPts) {
      for (const p of nvPts) {
        const cx = xOf(p.r) + (sameStopSlNv ? 4 : 0), cy = yOf(p.y);
        const isFull = p.r === cfg.full && p.y < 128;
        bindNode(isFull ? makeBoom(cx, cy, 1.12) : (p.status === "naive-stop" ? makeCheckBurst(sameStopCrNv ? cx + 9 : (sameStopSlNv ? cx + 5 : cx), cy, 0.94) : el("polygon", { points: `${cx},${cy - 6} ${cx + 6},${cy} ${cx},${cy + 6} ${cx - 6},${cy}`, fill: "#2563eb", stroke: "#fff", "stroke-width": 1.2, class: "pt-click" })), p);
      }
      const nvStop = nvPts[nvPts.length - 1];
      if (nvStop.status === "naive-stop") {
        const dx = sameStopCrNv ? 26 : (sameStopSlNv ? 34 : (key === "ascon" ? 16 : (key === "sha1" ? 18 : (key === "sha512_256" ? 16 : 0))));
        svg.appendChild(el("text", { x: xOf(nvStop.r) + dx, y: yOf(128) - 15, "text-anchor": "middle", class: "chart-ann", fill: "#2563eb" }, `${cfg.blueLabel} ${nvStop.r}`));
      }
    }
    for (const p of slPts) {
      const cx = xOf(p.r) - (sameStopSlNv ? 4 : 0), cy = yOf(p.y);
      const isFull = p.r === cfg.full && p.y < 128;
      bindNode(isFull ? makeBoom(cx, cy, 1.15) : (p.status === "stopped" ? makeCheckBurst(sameStopSlNv ? cx - 5 : cx, cy, 1.12) : el("circle", { cx, cy, r: 5.5, fill: "#047857", stroke: "#fff", "stroke-width": 1.5, class: "pt-click" })), p);
    }

    const stopPt = slPts[slPts.length - 1];
    if (stopPt.status === "stopped") {
      const sdx = key === "sha1" ? -18 : (sameStopSlNv ? -34 : (key === "sha512_256" ? -14 : 0));
      svg.appendChild(el("text", { x: xOf(stopPt.r) + sdx, y: yOf(128) - 15, "text-anchor": "middle", class: "chart-ann", fill: "#047857" }, `${cfg.greenLabel} ${stopPt.r}`));
    }
    if (crWallPt) {
      const crX = xOf(crWallPt.r) - (sameStopCrNv ? 20 : 0);
      const crY = yOf(crWallPt.y) - (sameStopCrNv ? 28 : 15);
      const crTxt = crWallPt.y < 128 ? `CR ceiling ${crWallPt.r}` : `CR safe ${crWallPt.r}`;
      svg.appendChild(el("text", { x: crX, y: crY, "text-anchor": "middle", class: "chart-ann", fill: "#dc2626" }, crTxt));
    }
    if (key === "blake3") {
      svg.appendChild(el("text", { x: xOf(3) + 10, y: yOf(40) + 4, class: "chart-ann", fill: "#dc2626" }, "CR r=3 (Goldzweig)"));
      svg.appendChild(el("text", { x: xOf(2) + 9, y: yOf(32) + 14, class: "chart-ann", fill: "#2563eb" }, "SPHINCS+ r=2 (32)"));
    } else if (key === "blake2b") {
      svg.appendChild(el("text", { x: xOf(3) + 9, y: yOf(56) + 4, class: "chart-ann", fill: "#dc2626" }, "CR r=3 (real-IV)"));
    } else if (key === "sha512_256") {
      svg.appendChild(el("text", { x: xOf(39) + 8, y: yOf(108) + 4, class: "chart-ann", fill: "#dc2626" }, "CR s=39 (108)"));
      svg.appendChild(el("text", { x: xOf(22) + 8, y: yOf(121.5) + 14, class: "chart-ann", fill: "#2563eb" }, "SLH-DSA s=22"));
    } else if (key === "sha3") {
      svg.appendChild(el("text", { x: xOf(6) + 9, y: yOf(111.87) + 4, class: "chart-ann", fill: "#dc2626" }, "CR r=6 (111.9)"));
    } else if (key === "chacha") {
      svg.appendChild(el("text", { x: xOf(6) + 9, y: yOf(104) + 4, class: "chart-ann", fill: "#dc2626" }, "CR r=6 (~104)"));
      svg.appendChild(el("text", { x: xOf(6) + 9, y: yOf(77.4) + 4, class: "chart-ann", fill: "#2563eb" }, "SPHINCS+ r=6 (77.4)"));
    } else if (key === "aes256" || key === "aes") {
      svg.appendChild(el("text", { x: xOf(6) + 9, y: yOf(63.5) + 12, class: "chart-ann", fill: "#dc2626" }, "CR r=6 (63.5)"));
      svg.appendChild(el("text", { x: xOf(6) - 9, y: yOf(120) + 4, "text-anchor": "end", class: "chart-ann", fill: "#2563eb" }, "SPHINCS+ r=6 (120)"));
    } else if (key === "ascon") {
      svg.appendChild(el("text", { x: xOf(4) - 9, y: yOf(103) + 4, "text-anchor": "end", class: "chart-ann", fill: "#dc2626" }, "CR r=4 (103)"));
      svg.appendChild(el("text", { x: xOf(5) + 9, y: yOf(109) + 4, class: "chart-ann", fill: "#2563eb" }, "SPHINCS+ r=5 (109)"));
    } else if (key === "sha256") {
      svg.appendChild(el("text", { x: xOf(39) + 8, y: yOf(82.49) + 4, class: "chart-ann", fill: "#dc2626" }, "CR r=39 (82.5)"));
    } else if (key === "sha1") {
      svg.appendChild(el("text", { x: xOf(80) - 14, y: yOf(63.1) - 10, "text-anchor": "end", class: "chart-ann", fill: "#dc2626" }, "FULL 80/80 CR (63.1)"));
    } else if (key === "md5") {
      svg.appendChild(el("text", { x: xOf(64) - 14, y: yOf(18) - 10, "text-anchor": "end", class: "chart-ann", fill: "#dc2626" }, "FULL 64/64 CR (18)"));
    } else if (key === "turboshake") {
      svg.appendChild(el("text", { x: xOf(5) + 9, y: yOf(46) + 4, class: "chart-ann", fill: "#dc2626" }, "CR r=5 (46)"));
    } else if (key === "minishake") {
      svg.appendChild(el("text", { x: xOf(5) + 9, y: yOf(34.01) + 4, class: "chart-ann", fill: "#dc2626" }, "CR r=5 (34.0)"));
    } else if (key === "md4") {
      svg.appendChild(el("text", { x: xOf(48) - 14, y: yOf(102) - 10, "text-anchor": "end", class: "chart-ann", fill: "#2563eb" }, "SPHINCS+ FULL 48/48 (102)"));
      svg.appendChild(el("text", { x: xOf(48) - 14, y: yOf(2) - 10, "text-anchor": "end", class: "chart-ann", fill: "#dc2626" }, "FULL 48/48 CR (2)"));
    } else if (key === "md2") {
      svg.appendChild(el("text", { x: xOf(18) - 14, y: yOf(104) - 10, "text-anchor": "end", class: "chart-ann", fill: "#2563eb" }, "SPHINCS+ FULL 18/18 (104)"));
      svg.appendChild(el("text", { x: xOf(18) - 14, y: yOf(63.3) - 10, "text-anchor": "end", class: "chart-ann", fill: "#dc2626" }, "FULL 18/18 CR (63.3)"));
    }
  }
  function renderOverview() {
    const svg = document.getElementById("svg-overview");
    if (!svg) return;
    svg.innerHTML = "";
    const items = [
      // Section 1: Standard Hash Functions (10)
      { key: "blake3",     label: "BLAKE3 (7 r)",          full: 7,  cr: 3,  naive: 2,  hard: 1,  bTag: "SPHINCS+", gTag: "BLINCS" },
      { key: "sha256",     label: "SHA-256 (64 s)",        full: 64, cr: 39, naive: 22, hard: 22, bTag: "SLH-DSA",  gTag: "SLINCS" },
      { key: "sha512_256", label: "SHA-512/256 (80 s)",    full: 80, cr: 39, naive: 22, hard: 15, bTag: "SLH-DSA",  gTag: "SLINCS" },
      { key: "sha3",       label: "SHA-3 (24 r)",          full: 24, cr: 6,  naive: 4,  hard: 4,  bTag: "SLH-DSA",  gTag: "SLINCS" },
      { key: "turboshake", label: "TurboSHAKE128 (12 r)",  full: 12, cr: 5,  naive: 4,  hard: 4,  bTag: "SPHINCS+", gTag: "SLINCS" },
      { key: "minishake",  label: "MiniSHAKE128 (12 r)",   full: 12, cr: 5,  naive: 4,  hard: 4,  bTag: "SPHINCS+", gTag: "SLINCS" },
      { key: "blake2b",    label: "BLAKE2b (12 r)",        full: 12, cr: 3,  naive: 1,  hard: 1,  bTag: "SPHINCS+", gTag: "SLINCS" },
      { key: "sha1",       label: "SHA-1 (80 s)",          full: 80, cr: 80, naive: 31, hard: 17, bTag: "SPHINCS+", gTag: "SLINCS" },
      { key: "md5",        label: "MD5 (64 s)",            full: 64, cr: 64, naive: 46, hard: 22, bTag: "SPHINCS+", gTag: "SLINCS" },
      { key: "md4",        label: "MD4 (48 s)",            full: 48, cr: 48, naive: 48, hard: 19, bTag: "SPHINCS+", gTag: "SLINCS" },
      // Section 2: Experimental & Cipher Stress Tests (5)
      { key: "ascon",      label: "Ascon (12 r)",          full: 12, cr: 4,  naive: 5,  hard: 2,  bTag: "SPHINCS+", gTag: "SLINCS", sep: true },
      { key: "chacha",     label: "ChaCha (20 r)",         full: 20, cr: 6,  naive: 6,  hard: 3,  bTag: "SPHINCS+", gTag: "SLINCS" },
      { key: "aes256",     label: "AES-256 (14 r)",        full: 14, cr: 6,  naive: 6,  hard: 3,  bTag: "SPHINCS+", gTag: "SLINCS" },
      { key: "aes",        label: "AES-128 (10 r)",        full: 10, cr: 6,  naive: 6,  hard: 3,  bTag: "SPHINCS+", gTag: "SLINCS" },
      { key: "md2",        label: "MD2 (18 r, RFC 1319)",  full: 18, cr: 18, naive: 18, hard: 8,  bTag: "SPHINCS+", gTag: "SLINCS" }
    ];
    const W = 1120, H = 980, pad = { l: 170, r: 160, t: 48, b: 40 };
    const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b, rowH = ph / items.length;
    const xOf = (pct) => pad.l + (pct / 100) * pw;

    const leg = [["#dc2626", "Real-IV Collision (CR)"], ["#2563eb", "SPHINCS+ / FIPS 205 SLH-DSA (Forgery / SK.seed)"], ["#047857", "BLINCS / SLINCS (Forgery / SK.seed)"]];
    let lx = 24;
    for (const [col, txt] of leg) {
      svg.appendChild(el("rect", { x: lx, y: 12, width: 14, height: 11, rx: 2, fill: col }));
      svg.appendChild(el("text", { x: lx + 20, y: 22, class: "chart-ann", fill: "#1f2937" }, txt));
      lx += txt.length * 6.5 + 32;
    }
    svg.appendChild(makeCheckBurst(lx + 7, 17, 0.72));
    svg.appendChild(el("text", { x: lx + 20, y: 22, class: "chart-ann", fill: "#047857" }, "Safe ≥ target"));
    lx += 116;
    svg.appendChild(makeBoom(lx + 7, 17, 0.72));
    svg.appendChild(el("text", { x: lx + 20, y: 22, class: "chart-ann", fill: "#b91c1c" }, "Full-round break"));

    for (const pct of [0, 20, 40, 60, 80, 100]) {
      const xx = xOf(pct);
      svg.appendChild(el("line", { x1: xx, x2: xx, y1: pad.t, y2: H - pad.b, stroke: pct === 100 ? "#dc2626" : "#d1d5db", "stroke-dasharray": pct === 100 ? "4 3" : "none", "stroke-opacity": pct === 100 ? 0.5 : 0.75 }));
      svg.appendChild(el("text", { x: xx, y: H - pad.b + 18, "text-anchor": "middle", class: "chart-tick" }, `${pct}%`));
    }
    svg.appendChild(el("text", { x: pad.l + pw / 2, y: H - 6, "text-anchor": "middle", class: "chart-label" }, "Highest round broken under strict bar (full real-IV CR vs. full EUF-CMA forgery / SK.seed recovery), % of full rounds"));
    svg.appendChild(el("rect", { x: pad.l, y: pad.t, width: xOf(45) - pad.l, height: ph, fill: "#047857", opacity: 0.045 }));

    items.forEach((it, idx) => {
      const cy = pad.t + idx * rowH;
      if (idx % 2 === 1) svg.appendChild(el("rect", { x: pad.l, y: cy, width: pw, height: rowH, fill: "#f8fafc" }));
      if (it.sep) {
        svg.appendChild(el("line", { x1: 12, x2: W - 12, y1: cy, y2: cy, stroke: "#374151", "stroke-width": 1.6, "stroke-dasharray": "6 4" }));
      } else if (idx > 0) {
        svg.appendChild(el("line", { x1: 12, x2: W - 12, y1: cy, y2: cy, stroke: "#e5e7eb", "stroke-width": 1 }));
      }
      svg.appendChild(el("text", { x: pad.l - 12, y: cy + rowH / 2 + 4, "text-anchor": "end", class: "chart-label", fill: "#111827" }, it.label));
      const bars = [
        { val: it.cr,    col: "#dc2626", tag: "CR" },
        { val: it.naive, col: "#2563eb", tag: it.bTag },
        { val: it.hard,  col: "#047857", tag: it.gTag }
      ];
      const bh = 11, gap = 4.5, totH = 3 * bh + 2 * gap;
      let by = cy + (rowH - totH) / 2;
      for (const b of bars) {
        const pct = (b.val / it.full) * 100, bw = Math.max(3, xOf(pct) - pad.l), endX = pad.l + bw;
        svg.appendChild(el("rect", { x: pad.l, y: by, width: bw, height: bh, rx: 2.5, fill: b.col, opacity: 0.90 }));
        if (b.val === it.full) {
          svg.appendChild(makeBoom(endX, by + bh / 2, 0.72));
          svg.appendChild(el("text", { x: endX + 12, y: by + bh - 1.5, class: "chart-ann", fill: b.col, "font-size": 10.5 }, `${b.tag} ${b.val}/${it.full} (100%)`));
        } else {
          svg.appendChild(makeCheckBurst(endX, by + bh / 2, 0.56));
          svg.appendChild(el("text", { x: endX + 10, y: by + bh - 1.5, class: "chart-ann", fill: b.col, "font-size": 10.5 }, `${b.tag} ${b.val}/${it.full} (${pct.toFixed(1)}%)`));
        }
        by += bh + gap;
      }
    });
  }

  function renderTable() {
    const rows = [
      ["BLAKE3", "BLINCS (Option 3 + Design X: stock keyed BLAKE3, <=32 B folded, Fold11 + QuadFold64)", "1 / 7", "14.3%", "0", "O(1)", "0", "broken", "1.0r exact bijection & 1.5r blind SK.seed recovery (0.31 ms)", "slincs-blake3-attack.html"],
      ["BLAKE3", "BLINCS (Option 3 + Design X)", "2 / 7", "28.6%", "≥ 128", "—", "≥ 128", "stopped", "No full forgery or SK.seed recovery known from 2/7 (counter-register tweak v[12..13] enters Round 0 columns & <=32 B folded blocks 64 B XOF PNB peeling; raw QuadFold64 has a 9.9σ distinguisher at 2.0r clearing by 2.5r, not forgery)", "slincs-blake3-stop.html"],
      ["BLAKE3", "SPHINCS+ (illustrative SHAKE-style PK||ADRS||SK)", "2 / 7", "28.6%", "32", "< 1 MiB", "32", "broken", "Live 2/7 full SK.seed recovery via beam search (2^32); safe from 3/7", "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/full_break_b3_r2_beam.cpp"],
      ["BLAKE3", "Real-IV Collision (CR)", "3 / 7", "42.9%", "Prac.", "Unpub.", "Prac.", "cr", "Omer Goldzweig (Dec 2026) 129 B / 3-block real-IV full collision; 4r unbroken", "https://github.com/devonjonte/hash-collision-frontier/blob/main/POSTMORTEM_BLAKE3_R3.md"],
      ["SHA-256", "FIPS 205 SLH-DSA & SLINCS (raw single-pipe baseline)", "22 / 64", "34.4%", "96", "2D vOW", "121.5", "broken", "2D parallel vOW Double-Bridge target-collision forgery through 22/64; safe from 23/64", "slincs-sha256-stop.html"],
      ["SHA-256", "Real-IV Collision (CR)", "39 / 64", "60.9%", "82.49", "1 MiB", "82.49", "cr", "39-step real-IV collision frontier; 40-step unbroken", "https://github.com/devonjonte/hash-collision-frontier/blob/main/docs/R39_SUB80_OPEN_PROBLEM.md"],
      ["SHA-512/256", "SLINCS (Keyed-IV, early W[1..8])", "15 / 80", "18.8%", "96", "2D vOW", "121.5", "broken", "2D parallel vOW forgery through 15/80; safe from 16/80 (+7 steps ahead of SLH-DSA)", "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md"],
      ["SHA-512/256", "FIPS 205 SLH-DSA-SHA2-512 style", "22 / 80", "27.5%", "96", "2D vOW", "121.5", "broken", "2D parallel vOW forgery through 22/80; safe from 23/80", "https://github.com/devonjonte/hash-collision-frontier/blob/main/SLINCS_VNEXT_REDTEAM_REPORT.md"],
      ["SHA-512/256", "Real-IV Collision (CR)", "39 / 80", "48.8%", "108", "1 MiB", "108", "cr", "39-step SHA-512 real-IV collision frontier; 40-step unbroken", "https://github.com/devonjonte/hash-collision-frontier/blob/main/GUIDE.md"],
      ["SHA-3 (SHA3-256)", "FIPS 205 SLH-DSA & SLINCS (strict EUF-CMA / SK.seed bar)", "4 / 24", "16.7%", "24–29", "16 MiB", "24–36.0", "broken", "Live 4/24 cube full SK.seed recovery; safe from 5/24 (note: FIPS 205 det. PRF_msg 6–7r breaks recover SK.prf only, not EUF-CMA forgery)", "slincs-sha3-stop.html"],
      ["SHA-3 (SHA3-256)", "Real-IV Collision (CR)", "6 / 24", "25.0%", "111.87", "1 MiB", "111.87", "cr", "6-round SHA3-256 real-IV collision; 7r unbroken", "https://github.com/servil-software-factory/blincs-paper/issues/123"],
      ["TurboSHAKE128", "SPHINCS+ & SLINCS (strict EUF-CMA / SK.seed bar)", "4 / 12", "33.3%", "24–29", "16 MiB", "24–36.0", "broken", "Live 4/12 cube full SK.seed recovery (4.18 s); safe from 5/12 (5r distinguisher & 6–7r SK.prf-only PRF_msg excluded)", "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/forge_turbo_mini_exact.cpp"],
      ["TurboSHAKE128", "Real-IV Collision (CR)", "5 / 12", "41.7%", "46", "< 1 MiB", "46", "cr", "5-round Keccak[1344,256] real-IV collision (QSLG); 6r unbroken", "https://github.com/devonjonte/bench-hashes/blob/b2821df34/2026-12-12-overnight-cryptanalysis-breakthroughs/README.md"],
      ["MiniSHAKE128", "SPHINCS+ & SLINCS (strict EUF-CMA / SK.seed bar)", "4 / 12", "33.3%", "24–29", "16 MiB", "24–36.0", "broken", "Live 4/12 full SK.seed recovery (3.52 s); safe from 5/12 (5r zero-cube distinguisher & 6r SK.prf-only PRF_msg excluded)", "https://github.com/devonjonte/bench-hashes/issues/6"],
      ["MiniSHAKE128", "Real-IV Collision (CR)", "5 / 12", "41.7%", "34.01", "128 KiB", "34.01", "cr", "Live 5-round Keccak-f[800] real-IV 256-bit collision (415 s, 2^34.01); 6r unbroken", "https://github.com/devonjonte/bench-hashes/issues/6"],
      ["BLAKE2b", "SPHINCS+ & SLINCS (strict bar)", "1 / 12", "8.3%", "0", "O(1)", "0", "broken", "1r direct inversion full key recovery; safe from 2/12 (2–3r MAC biases are distinguishers only)", "https://github.com/devonjonte/hash-collision-frontier/blob/main/GUIDE.md"],
      ["BLAKE2b", "Real-IV Collision (CR)", "3 / 12", "25.0%", "56", "< 1 MiB", "56", "cr", "2.5–3r real-IV collision frontier (4r literature attack is semi-free-start only)", "https://github.com/devonjonte/hash-collision-frontier/blob/main/GUIDE.md"],
      ["SHA-1", "SLINCS Dual-Pipe vs. SPHINCS+ single-pipe", "17 vs 31 / 80", "21.3%", "96", "2D vOW / MITM", "121.5 / 125.0", "broken", "Dual-Pipe safe from 18/80 vs. single-pipe safe from 32/80 (+14 steps); full 80/80 CR broken (SHAttered, 2^63.1 vs 2^80 birthday)", "slincs-sha1-stop.html"],
      ["MD5", "SLINCS Dual-Pipe vs. SPHINCS+ single-pipe", "22 vs 46 / 64", "34.4%", "96", "32 GiB", "108.5", "broken", "Dual-Pipe safe from 23/64 vs. single-pipe safe from 47/64 (+24 steps); full 64/64 CR broken (2^18 vs 2^64 birthday)", "slincs-md5-stop.html"],
      ["MD4", "SLINCS Dual-Pipe vs. SPHINCS+ single-pipe", "19 vs 48 / 48", "39.6%", "96 / 102", "32 GiB / O(1)", "108.5 / 102", "broken", "Dual-Pipe safe from 20/48 vs. single-pipe full 48/48 Leurent preimage forgery; full 48/48 CR broken (2^2 vs 2^64 birthday)", "slincs-md4-attacks.html"],
      ["Ascon (stress test)", "SLINCS (256-bit seed) vs. SPHINCS+ (128-bit seed)", "2 vs 5 / 12", "16.7%", "103 / 109", "O(1)", "103 / 109", "broken", "256-bit seed stops at 2/12 vs. 128-bit seed sparse-cube full key recovery at 5/12; CR broken 4/12", "slincs-ascon-stop.html"],
      ["ChaCha (stress test)", "SLINCS (32 B folded) vs. SPHINCS+ (64 B unfolded)", "3 vs 6 / 20", "15.0%", "26.9 / 77.4", "4 MiB", "32.9 / 77.4", "broken", "32 B folded stops at 3/20 vs. 64 B unfolded PNB full key recovery at 6/20; MMO CR 6/20", "slincs-chacha-stop.html"],
      ["AES-256 / AES-128 (stress test)", "SLINCS Sum-of-PRPs vs. SPHINCS+ MMO", "3 vs 6 / 14 (10)", "21.4%", "8 / 120", "O(1)", "8 / 120", "broken", "3r live universal leaf forgery vs. 6r MMO preimage forgery; MMO 128-bit CR hits 2^64 birthday ceiling at 7r", "slincs-aes256-stop.html"],
      ["MD2 (stress test)", "SLINCS Dual-Pipe vs. SPHINCS+ single-pipe", "8 vs 18 / 18", "44.4%", "112 / 104", "O(1)", "112 / 104", "broken", "Dual-Pipe SM-TCR forgery stops at 8/18 (safe 9/18) vs. single-pipe full 18/18 Muller preimage; full 18/18 CR broken (2^63.3 vs 2^64 birthday)", "https://github.com/devonjonte/bench-hashes/tree/1ed24df5e6907334f9bbdaa2338242aff0ac5fe0/frontier-cryptanalysis-2026-12-13/wave60-md2-rfc1319-t-carry-bottleneck-live-breaks-lean4"]
    ];
    const tb = document.querySelector("#ledger-table tbody");
    if (!tb) return;
    tb.innerHTML = "";
    for (const r of rows) {
      const tr = document.createElement("tr");
      const badgeCls = r[7] === "broken" ? "badge-broken" : r[7] === "stopped" ? "badge-stopped" : "badge-cr";
      const badgeTxt = r[7] === "broken" ? "Broken" : r[7] === "stopped" ? "Safe ≥2¹²⁸" : "CR Broken";
      tr.innerHTML =
        `<td><strong>${r[0]}</strong></td><td>${r[1]}</td><td class="num">${r[2]}</td><td class="num">${r[3]}</td>` +
        `<td class="num">${r[4]}</td><td class="num">${r[5]}</td><td class="num">${r[6]}</td>` +
        `<td><span class="badge ${badgeCls}">${badgeTxt}</span> <a href="${r[9]}">${r[8]}</a></td>`;
      tb.appendChild(tr);
    }
  }

  renderTable();
  renderOverview();
  for (const key of Object.keys(DATA)) renderChart("svg-" + key, key);
})();
