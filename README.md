# Lengkung

Editor teks melengkung untuk iPad. IPA dibangun otomatis oleh GitHub Actions (tab Releases).

- `web/` sumber aplikasi. Setelah mengubahnya, jalankan `python3 web/build.py` (butuh Pillow) lalu salin `web/dist/index.html` ke `Lengkung/Web/`.
- `Lengkung/` pembungkus iOS (WKWebView).

IPA tidak ditandatangani: pasang dengan Sideloadly, AltStore, atau TrollStore.
