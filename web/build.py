import base64,json,pathlib,zipfile,io
from PIL import Image,ImageDraw
R=pathlib.Path(__file__).parent; D=R/'dist'; (D/'pwa').mkdir(parents=True,exist_ok=True)
names={'bebas-neue':'Bebas Neue','anton':'Anton','montserrat':'Montserrat','poppins':'Poppins','oswald':'Oswald','playfair-display':'Playfair Display','abril-fatface':'Abril Fatface','cinzel':'Cinzel','alfa-slab-one':'Alfa Slab One','bungee':'Bungee','righteous':'Righteous','fredoka':'Fredoka','lobster':'Lobster','pacifico':'Pacifico','dancing-script':'Dancing Script','great-vibes':'Great Vibes','sacramento':'Sacramento','satisfy':'Satisfy','caveat':'Caveat','permanent-marker':'Permanent Marker','shrikhand':'Shrikhand','monoton':'Monoton','creepster':'Creepster','press-start-2p':'Press Start 2P','unifrakturmaguntia':'UnifrakturMaguntia'}
fonts={v:'data:font/woff2;base64,'+base64.b64encode((R/'fonts'/f'{k}.woff2').read_bytes()).decode() for k,v in names.items()}
css=(R/'src/app.css').read_text(); body=(R/'src/body.html').read_text(); js=(R/'src/app.js').read_text()
def page(head=''):
    return f'''<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<title>Lengkung, editor teks melengkung</title>
<meta name="claude:search" content="Editor teks melengkung untuk iPad, mirip Phonto. Pengguna menaruh teks berbentuk lingkaran, setengah lingkaran, busur, gelombang, spiral dan jalur gambar sendiri di atas foto atau latar, lalu menyimpannya sebagai gambar. Curved text, text on path, circle type.">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
{head}<style>
{css}</style>
</head>
<body>
{body}<script>const FONTS={json.dumps(fonts)};</script>
<script>
{js}</script>
</body>
</html>
'''
(D/'index.html').write_text(page())
def mkicon(n):
    s=1024; im=Image.new('RGB',(s,s),'#ffb224'); d=ImageDraw.Draw(im)
    import math
    d.arc([212,292,812,892],180,360,fill='#241a00',width=44)
    from PIL import ImageFont
    for i,ch in enumerate('ABC'):
        a=(-42+42*i); t=Image.new('RGBA',(300,300),(0,0,0,0)); td=ImageDraw.Draw(t)
        f=ImageFont.load_default(size=230); td.text((150,150),ch,font=f,fill='#241a00',anchor='mm',stroke_width=6,stroke_fill='#241a00')
        t=t.rotate(-a,resample=Image.BICUBIC); r=405; cx=512+r*math.sin(math.radians(a)); cy=592-r*math.cos(math.radians(a))
        im.paste(t,(int(cx-150),int(cy-150)),t)
    im.resize((n,n),Image.LANCZOS).save(D/'pwa'/f'icon-{n}.png')
for n in (180,192,512): mkicon(n)
(D/'pwa/index.html').write_text(page('''<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Lengkung">
<meta name="apple-mobile-web-app-status-bar-style" content="black">
<meta name="theme-color" content="#2e3035">
'''))
(D/'pwa/manifest.webmanifest').write_text(json.dumps({"name":"Lengkung","short_name":"Lengkung","start_url":"./","display":"standalone","background_color":"#242529","theme_color":"#2e3035","icons":[{"src":f"icon-{n}.png","sizes":f"{n}x{n}","type":"image/png"} for n in (192,512)]}))
(D/'pwa/sw.js').write_text("""const C='lengkung-v1',F=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request))));
""")
(D/'pwa/CARA-PASANG.txt').write_text("""LENGKUNG - pasang sebagai aplikasi di iPad (bisa offline)

1. Ekstrak ZIP ini.
2. Upload isi folder ke hosting HTTPS gratis, contoh: buka app.netlify.com/drop lalu seret foldernya
   (atau GitHub Pages / Cloudflare Pages).
3. Buka alamatnya di Safari iPad.
4. Tombol Bagikan > Tambahkan ke Layar Utama.
5. Buka sekali dari ikon saat masih online. Setelah itu bisa dipakai offline.

Catatan: desain dan font yang kamu pasang disimpan di iPad itu sendiri.
Cadangkan lewat tombol Proyek > Simpan file proyek.
""")
with zipfile.ZipFile(D/'Lengkung-iPad.zip','w',zipfile.ZIP_DEFLATED) as z:
    for f in sorted((D/'pwa').iterdir()): z.write(f,f.name)
print((D/'index.html').stat().st_size)
