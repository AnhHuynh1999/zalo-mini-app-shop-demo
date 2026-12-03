# Đưa đơn hàng về Google Sheet của shop

Đơn đi theo đường: Mini App → server (thư mục `server/`) → Apps Script → Google Sheet. Server tự tính lại tiền nên khách không sửa được giá.

1. Shop tạo một file Google Sheet bằng tài khoản Google của shop.
2. Trong Sheet: Tiện ích mở rộng > Apps Script. Xóa code mặc định, dán toàn bộ `Code.gs`.
3. Đổi `SHARED_SECRET` thành một chuỗi dài, khó đoán (ví dụ 32 ký tự ngẫu nhiên). Lưu.
4. Triển khai > Triển khai mới > chọn loại "Ứng dụng web".
   - Thực thi dưới dạng: Tôi (tài khoản của shop).
   - Người có quyền truy cập: Bất kỳ ai. Cần vậy để server gọi được; chuỗi bí mật ở bước 3 chặn người lạ ghi bừa.
5. Cấp quyền khi Google hỏi, rồi chép URL Web App.
6. Trong `server/.env`: `SHEET_WEBHOOK_URL` = URL vừa chép, `SHEET_SHARED_SECRET` = chuỗi ở bước 3.
7. Chạy thử một đơn. Sheet sẽ tự có trang "Đơn hàng" với các cột Thời gian, Mã đơn, Số điện thoại, Địa chỉ, Sản phẩm, Tổng tiền, Ghi chú, Trạng thái.

Mỗi lần sửa `Code.gs` phải vào Triển khai > Quản lý bản triển khai > sửa > chọn phiên bản mới, nếu không Web App vẫn chạy code cũ.

Sheet chứa số điện thoại và địa chỉ khách: chỉ chia sẻ cho người của shop cần xử lý đơn.
