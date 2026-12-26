# Remotion Studio Template

Template proyek video & animasi berbasis **Remotion + Node.js + FFmpeg** untuk membuat animasi terprogram, *motion graphics*, intro sinematik (`16:9`), dan video pendek vertikal (`9:16`), lalu menggabungkan beberapa adegan menjadi video panjang dengan FFmpeg.

## Struktur Proyek

```text
remotion-studio/
├── src/
│   ├── index.ts                      # Entry point Remotion
│   ├── Root.tsx                      # Registrasi komposisi video
│   ├── styles.css                    # Style dasar
│   ├── components/
│   │   ├── AnimatedTitle.tsx         # Judul & subjudul animasi spring
│   │   └── CinematicBackdrop.tsx     # Latar gradien bergerak + vignette
│   └── compositions/
│       ├── CinemaIntro.tsx           # 1920x1080 (16:9), 30fps, 5 detik
│       └── VerticalShort.tsx         # 1080x1920 (9:16), 30fps, 5 detik
├── scripts/
│   ├── setup.sh                      # Cek/pasang Node.js, FFmpeg, dan npm deps
│   ├── render.sh                     # Render komposisi + cek metadata ffprobe
│   └── concat.sh                     # Gabung banyak klip MP4 via FFmpeg
├── remotion.config.ts                # Konfigurasi codec H.264 (yuv420p)
└── package.json
```

## Persyaratan

- **Node.js** 20+ & **npm**
- **FFmpeg** & **ffprobe**
- Browser Chromium / Google Chrome (otomatis dideteksi oleh `scripts/render.sh`, atau diunduh otomatis oleh Remotion)

## Cara Pakai

### 1. Setup otomatis

```bash
npm run setup
```

### 2. Preview interaktif (Remotion Studio)

```bash
npm run dev
```

### 3. Render ke MP4

```bash
# Render 16:9 CinemaIntro -> out/cinema-intro.mp4
npm run render

# Render 9:16 VerticalShort -> out/vertical-short.mp4
npm run render:short

# Render komposisi kustom dengan props JSON
bash scripts/render.sh CinemaIntro out/custom.mp4 --props='{"title":"Judul Baru","subtitle":"Deskripsi adegan"}'
```

### 4. Gabungkan beberapa adegan menjadi video panjang (FFmpeg)

```bash
bash scripts/concat.sh out/film-gabungan.mp4 out/scene1.mp4 out/scene2.mp4 out/scene3.mp4
```

### 5. Typecheck

```bash
npm run typecheck
```
