/**
 * Nhận đơn từ server của Mini App và ghi vào Google Sheet của shop.
 * Dán vào Tiện ích mở rộng > Apps Script của file Sheet, đổi SHARED_SECRET,
 * rồi triển khai thành Web App (xem HUONG-DAN.md).
 */
const SHARED_SECRET = 'DOI-CHUOI-NAY-THANH-CHUOI-BI-MAT-CUA-BAN';
const SHEET_NAME = 'Đơn hàng';
const HEADERS = ['Thời gian', 'Mã đơn', 'Số điện thoại', 'Địa chỉ', 'Sản phẩm', 'Tổng tiền', 'Ghi chú', 'Trạng thái'];

function doPost(e) {
  let data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: 'bad_json' });
  }
  if (!data || data.secret !== SHARED_SECRET) {
    return json_({ ok: false, error: 'unauthorized' });
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getSheet_();
    const items = (data.items || [])
      .map(function (i) {
        const parts = [i.name, i.size && 'size ' + i.size, i.color, i.giftWrap && 'gói quà'].filter(Boolean);
        return parts.join(' · ') + ' x' + i.quantity;
      })
      .join('\n');
    sheet.appendRow([
      new Date(data.createdAt || Date.now()),
      data.orderId,
      "'" + data.phone, // dấu ' giữ số 0 ở đầu
      data.address,
      items,
      data.total,
      data.note || '',
      'Mới',
    ]);
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange('F:F').setNumberFormat('#,##0" đ"');
  }
  return sheet;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
