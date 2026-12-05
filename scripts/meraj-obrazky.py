#!/usr/bin/env python3
"""Zmeria rozmery hlavného obrázka každého produktu z verejného Heureka exportu eshopu.
Výstup: CSV (kod, nazov, znacka, kategoria, url_produktu, img, sirka, vyska, chyba) a súhrn.
Použitie: python3 meraj-obrazky.py <vystupny_priecinok> [feed_url_alebo_cesta]"""
import sys, os, re, csv, struct, urllib.request, concurrent.futures as cf, xml.etree.ElementTree as ET, time
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
src = sys.argv[2] if len(sys.argv) > 2 else "https://www.premiumstore.sk/heureka/export/products.xml"
UA = {"User-Agent": "Mozilla/5.0 (img-size-check)"}
path = os.path.join(out, "feed.xml")
if src.startswith("http"):
    if not os.path.exists(path):
        urllib.request.urlretrieve(src, path) if False else open(path, "wb").write(urllib.request.urlopen(urllib.request.Request(src, headers=UA), timeout=300).read())
else:
    path = src
def dims(b):
    if b[:8] == b"\x89PNG\r\n\x1a\n": return struct.unpack(">II", b[16:24])
    if b[:6] in (b"GIF87a", b"GIF89a"): return struct.unpack("<HH", b[6:10])
    if b[:4] == b"RIFF" and b[8:12] == b"WEBP":
        t = b[12:16]
        if t == b"VP8 ": w, h = struct.unpack("<HH", b[26:30]); return w & 0x3fff, h & 0x3fff
        if t == b"VP8L": v = struct.unpack("<I", b[21:25])[0]; return (v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1
        if t == b"VP8X": return int.from_bytes(b[24:27], "little") + 1, int.from_bytes(b[27:30], "little") + 1
    if b[:2] == b"\xff\xd8":
        i = 2
        while i + 9 < len(b):
            if b[i] != 0xFF: i += 1; continue
            m = b[i+1]
            if m in (0xD8, 0x01) or 0xD0 <= m <= 0xD7: i += 2; continue
            ln = struct.unpack(">H", b[i+2:i+4])[0]
            if m in (0xC0,0xC1,0xC2,0xC3,0xC5,0xC6,0xC7,0xC9,0xCA,0xCB,0xCD,0xCE,0xCF):
                h, w = struct.unpack(">HH", b[i+5:i+9]); return w, h
            i += 2 + ln
    return None
def fetch(url, n):
    r = urllib.request.Request(url, headers={**UA, "Range": f"bytes=0-{n-1}"})
    with urllib.request.urlopen(r, timeout=30) as f: return f.read(n)
def measure(it):
    u = it["img"]
    if not u: return it | {"w": "", "h": "", "err": "bez obrazka"}
    for n in (65536, 1<<20, 8<<20):
        try:
            d = dims(fetch(u, n))
            if d: return it | {"w": d[0], "h": d[1], "err": ""}
        except Exception as e:
            err = str(e)[:60]
            if n == 65536 and "404" in err: return it | {"w": "", "h": "", "err": err}
            if n > 65536: return it | {"w": "", "h": "", "err": err}
    return it | {"w": "", "h": "", "err": "nerozpoznany format"}
items = []
for ev, el in ET.iterparse(path):
    if el.tag.endswith("SHOPITEM"):
        g = lambda t: (el.findtext(t) or "").strip()
        items.append({"kod": g("ITEM_ID"), "nazov": g("PRODUCTNAME") or g("PRODUCT"), "znacka": g("MANUFACTURER"), "kat": g("CATEGORYTEXT"), "url": g("URL"), "img": g("IMGURL")})
        el.clear()
print("poloziek:", len(items), flush=True)
res = []; t0 = time.time()
with cf.ThreadPoolExecutor(24) as ex:
    for k, r in enumerate(ex.map(measure, items), 1):
        res.append(r)
        if k % 1000 == 0: print(k, round(time.time()-t0), "s", flush=True)
with open(os.path.join(out, "rozmery.csv"), "w", newline="", encoding="utf8") as f:
    w = csv.writer(f); w.writerow(["kod","nazov","znacka","kategoria","url","img","sirka","vyska","chyba"])
    for r in res: w.writerow([r["kod"],r["nazov"],r["znacka"],r["kat"],r["url"],r["img"],r["w"],r["h"],r["err"]])
ok = [r for r in res if r["w"] != ""]
mal = [r for r in ok if min(r["w"], r["h"]) < 500]
print("zmerane", len(ok), "male(<500)", len(mal), "bez obrazka/chyba", len(res)-len(ok))
