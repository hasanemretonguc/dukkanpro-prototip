#!/usr/bin/env python3
"""boards.json (ad, w, h, başlık) -> boardmap.js: her tuval tahtasını bir akış adımına atar.
Kural sırası önemli: ilk eşleşen kazanır. Çalıştır: python3 build_map.py"""
import json, re, pathlib
here = pathlib.Path(__file__).parent
boards = json.loads((here / "boards.json").read_text(encoding="utf-8"))
RULES = [
 ("obd", r"Obd"), ("hub", r"^Hub"),
 ("lisans", r"License|Version|DeviceInstall|ShopStatus"),
 ("yonetim", r"Settings|Backup|Audit|Conflict|Unsent|PinChange|UserMenu|UserForm|MoreMenu|Reports|ReportPrint|Activity"),
 ("kurulum", r"Login|Pin|Connect|Fingerprint|Setup|NewShop|Shops|NewUser|Users"),
 ("hata", r"Offline|Loading|Error|Empty|NotFound|Forbidden|Fail"),
 ("gel", r"Scan|Ruhsat|Vin(?!Conflict)|Camera|PlateScan"),
 ("musteri", r"Cust|Customer|Duplicate|Similar|Erase|Merge|Import|Debt|Statement"),
 ("bul", r"Veh|Vehicle|Plate|Owner|Km|History|Due|ServiceReminder|VinConflict|Fitment$"),
 ("sikayet", r"NewOrder|WoNew|Complaint|Dictate"),
 ("teklif", r"Quote"),
 ("tyaz", r"Receipt|Export"),
 ("kalem", r"AddItem|AddLabor|AddPart|AddExpense|ItemEdit|CatalogPart|Details|Location|^Note"),
 ("tamir", r"Photo|Gallery|WorkOrder|WoDetail"),
 ("haber", r"Notify"),
 ("uyum", r"Fit"),
 ("para", r"Pay"),
 ("teslim", r"Deliver|Done"),
 ("iptal", r"Cancel"),
 ("iade", r"Return"),
 ("siparis", r"Supplier"),
 ("stok", r"Stock|Parts|Catalog|NewPart"),
 ("emri", r"Orders|Jobs|Home|Main|Search|Board|Filters|Activity"),
]
out, un = {}, []
for b in boards:
    n = b["name"]; core = re.sub(r"^(PhoneM(?=[A-Z])|PhoneN(?=[A-Z])|Phone|Tab|DskM|Dsk|Dlg|Fb|N(?=[A-Z]))", "", n)
    for k, rx in RULES:
        if re.search(rx, core):
            out.setdefault(k, []).append([n, b.get("title") or n]); break
    else:
        un.append(n); out.setdefault("yonetim", []).append([n, b.get("title") or n])
(here / "boardmap.js").write_text("window.BOARDS=" + json.dumps(out, ensure_ascii=False) + ";\n", encoding="utf-8")
print({k: len(v) for k, v in out.items()}, "diger->yonetim:", un)
