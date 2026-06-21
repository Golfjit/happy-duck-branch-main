# เป็ดร่าเริง · Happy Duck — Landing Page

เว็บไซต์ Landing Page หน้าเดียวสำหรับร้านนมสด **"เป็ดร่าเริง" (Happy Duck)**
รองรับ 2 ภาษา (ไทย/อังกฤษ) มีปุ่มสลับภาษา ดีไซน์โทนพาสเทล สดใส และรองรับมือถือ (Responsive)

## ✨ ฟีเจอร์
- 2 ภาษา ไทย–อังกฤษ พร้อมปุ่มสลับ (จำค่าไว้ใน localStorage)
- โทนพาสเทลน่ารัก ฟอนต์ Mali / Itim / Poppins
- Section ครบ: Hero · เกี่ยวกับร้าน · เมนูเด่น · แกลเลอรีบรรยากาศ (lightbox) · รีวิว · ที่ตั้ง/ติดต่อ
- ดึงรูปจริงของร้าน (โลโก้ เมนู บรรยากาศ)
- Responsive + scroll-reveal animation

## 🛠️ เทคโนโลยี
HTML · Tailwind CSS (CDN) · JavaScript (ไม่ต้อง build) · Chart.js (เฉพาะหน้า dashboard)

## 📂 ไฟล์ในโปรเจกต์
| ไฟล์ | รายละเอียด |
|---|---|
| `prem-milk.html` | Landing Page ร้านเป็ดร่าเริง (โปรเจกต์หลัก) |
| `dashboard.html` | Dashboard ข้อมูลการสมัครเรียน ม.อุบลฯ |
| `index.html` | Landing Page ร้านกาแฟ Brew Haus |
| `ร้านนม/` | รูปโลโก้ เมนู และบรรยากาศร้าน |
| `เป็ด.jpg` | โลโก้รูปเป็ด |

## 🚀 วิธีเปิดดู
เปิดไฟล์ `.html` ด้วยเบราว์เซอร์ได้เลย หรือรันผ่านเซิร์ฟเวอร์:
```bash
python -m http.server 8000
# เปิด http://localhost:8000/prem-milk.html
```
