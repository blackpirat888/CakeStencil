# CakeStencil Web Studio (2027) — Colibri Labs

Free offline-first browser studio (**EN-first** with automatic **RU** detection for CIS locales) for home bakers and cookie decorators by **Colibri Labs**:
- **Named Cookie Batches (1–60 names)** with Widest Name Guard (`4.5 mm` royal-icing piping threshold)
- **Cake & Bento Tops (`10–36 cm`)** with curved top/bottom arcs, Sobel logo-to-outline tracer, and `2×2` multi-sheet `10 mm` tiled overlap
- **Lambeth Side-Tier Wrap Strip (`L = π·D`)** with scallop depth, toothpick prick dots, and `15 mm` glue tab
- **Dual Multi-Pan Batch Scaler (`1–6` pans)** by batter volume (`K_vol = Σ N·A·H`) and outer frosting area (`K_surf = Σ N·(A + P·H)`)
- **True 1:1 Vector PDF 1.4 & Print Engine** (`A4` & `US Letter`) with `100.0 × 100.0 mm` calibration square + `1 €` / `25¢` / `100 ₸` coin circles
- **Serverless `#proof` Client Spelling Approval Link** (`deflate-raw` + `SHA-256` 8-hex revision code, works offline and via `file://`)

**Live URL:** https://blackpirat888.github.io/CakeStencil/
**Mobile Companion:** Cake & Cookie Stencil Pro (`app.colibrilabs.cakestencil`)
**Support:** blackpirat888@gmail.com

## Deploy to GitHub Pages (Flat Root)

1. Unpack `CakeStencil-Web-ready-2027.zip` directly into the root of your `blackpirat888/CakeStencil` repository (`.nojekyll` is already at the root).
2. In GitHub: `Settings → Pages → Build and deployment → Deploy from a branch → main / (root)`.
3. Verify locally anytime with Node 22+:
   ```bash
   node ops/test.cjs
   ```
4. Moving to a custom domain later takes one command:
   ```bash
   node ops/sync-meta.cjs https://cakestencil.com
   ```
