// Brew Haus Coffee – Booking backend (Google Apps Script)
// วิธีติดตั้ง อ่านไฟล์: วิธีเชื่อม-google-sheets.md
// *** ทั้งไฟล์นี้คือโค้ด คัดลอกทั้งหมดไปวางในหน้า Apps Script ได้เลย ***

var SHEET_NAME = 'Bookings';
var HEADERS = ['id','name','phone','email','date','time','guests','table','note','createdAt'];
// รหัสลับ ต้องตรงกับ SHEET_TOKEN ในไฟล์ reservation.html
var TOKEN = 'bh_M2CATayLiEbMLtDJ4L5UWpOL';
// ชื่อร้านที่จะแสดงในอีเมลยืนยัน
var SHOP_NAME = 'Brew Haus Coffee';

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADERS);
    return sh;
  }
  // อัปเดตหัวตารางให้ตรงกับ HEADERS (เพิ่มคอลัมน์ email ให้ชีตเดิมอัตโนมัติ)
  var lastCol = Math.max(sh.getLastColumn(), HEADERS.length);
  var head = sh.getRange(1, 1, 1, lastCol).getValues()[0];
  var needsFix = HEADERS.some(function (h, i) { return head[i] !== h; });
  if (needsFix) sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  return sh;
}

// รันฟังก์ชันนี้ 1 ครั้งจากปุ่ม Run เพื่ออนุญาตสิทธิ์ส่งอีเมล (จะมีเมลทดสอบส่งถึงตัวเอง)
function grantPermissions() {
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(),
    SHOP_NAME + ' – เปิดใช้งานการส่งอีเมลแล้ว',
    'ระบบจองพร้อมส่งอีเมลยืนยันให้ลูกค้าแล้ว');
}

function digits_(s){ return String(s == null ? '' : s).replace(/\D/g, ''); }

function sendConfirm_(b){
  if (!b.email) return;
  try {
    var subject = SHOP_NAME + ' – ยืนยันการจองโต๊ะ';
    var body =
      'สวัสดีคุณ ' + b.name + '\n\n' +
      'การจองของคุณได้รับการยืนยันแล้ว รายละเอียด:\n' +
      '• วันที่: ' + b.date + '\n' +
      '• เวลา: ' + b.time + ' น.\n' +
      '• จำนวนคน: ' + b.guests + ' คน\n' +
      '• โต๊ะ: ' + b.table + '\n' +
      (b.note ? '• หมายเหตุ: ' + b.note + '\n' : '') +
      '\nหากต้องการยกเลิก เข้าหน้าจอง เลือกแท็บ "การจองของฉัน" แล้วกรอกเบอร์ ' + b.phone + '\n\n' +
      'ขอบคุณที่ใช้บริการ\n' + SHOP_NAME;
    MailApp.sendEmail(b.email, subject, body);
  } catch (e) { /* ถ้าส่งเมลไม่ได้ ไม่ให้กระทบการบันทึกการจอง */ }
}

function pad_(n){ return ('0' + n).slice(-2); }
function asDate_(v){
  if (v instanceof Date) return v.getFullYear() + '-' + pad_(v.getMonth()+1) + '-' + pad_(v.getDate());
  return String(v);
}
function asTime_(v){
  if (v instanceof Date) return pad_(v.getHours()) + ':' + pad_(v.getMinutes());
  return String(v);
}

function readAll_() {
  var sh = sheet_();
  var values = sh.getDataRange().getValues();
  if (values.length < 2) return [];
  var head = values[0];
  var out = [];
  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    if (!row[0]) continue;
    var obj = {};
    for (var c = 0; c < head.length; c++) obj[head[c]] = row[c];
    obj.id = Number(obj.id);
    obj.guests = String(obj.guests);
    obj.phone = String(obj.phone);
    obj.date = asDate_(obj.date);
    obj.time = asTime_(obj.time);
    out.push(obj);
  }
  return out;
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

var VERSION = 6;

function doGet() {
  // health check เท่านั้น ไม่คืนข้อมูลการจอง (กันข้อมูลลูกค้ารั่วผ่าน URL)
  return json_({ ok: true, v: VERSION });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var body = JSON.parse(e.postData.contents);
    if (body.token !== TOKEN) return json_({ ok: false, error: 'unauthorized' });
    var sh = sheet_();

    if (body.action === 'list') {
      return json_({ ok: true, v: VERSION, data: readAll_() });
    }

    if (body.action === 'mine') {
      var ph = digits_(body.phone);
      var mine = readAll_().filter(function (x) { return digits_(x.phone) === ph; });
      return json_({ ok: true, data: mine });
    }

    if (body.action === 'add') {
      var b = body.booking;
      // กันจองซ้ำโต๊ะเดิม วัน-เวลาเดียวกัน
      var all = readAll_();
      var clash = all.some(function (x) {
        return x.date === b.date && x.time === b.time && x.table === b.table;
      });
      if (clash) return json_({ ok: false, error: 'table_taken' });

      var rowVals = HEADERS.map(function (k) { return String(b[k] == null ? '' : b[k]); });
      var newRow = sh.getLastRow() + 1;
      var range = sh.getRange(newRow, 1, 1, HEADERS.length);
      range.setNumberFormat('@'); // เก็บเป็นข้อความล้วน กัน Google Sheets แปลงเบอร์/วันที่/เวลา
      range.setValues([rowVals]);
      sendConfirm_(b); // ส่งอีเมลยืนยัน (ถ้ามีอีเมล)
      return json_({ ok: true, data: readAll_() });
    }

    if (body.action === 'delete') {
      var id = Number(body.id);
      var values = sh.getDataRange().getValues();
      for (var r = values.length - 1; r >= 1; r--) {
        if (Number(values[r][0]) === id) sh.deleteRow(r + 1);
      }
      return json_({ ok: true, data: readAll_() });
    }

    return json_({ ok: false, error: 'unknown_action' });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
