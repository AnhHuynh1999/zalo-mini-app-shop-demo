# Hướng dẫn chi tiết (tiếng Việt)

Mini App bán quần áo chạy ngay trong Zalo. Khách xem mẫu, đọc bảng size, chọn size và màu, cho vào giỏ, nhập địa chỉ và số điện thoại rồi đặt đơn. Đơn đi qua server nhỏ của shop rồi vào Google Sheet; shop nhắn khách xác nhận, khách trả tiền khi nhận hàng.

Code tự viết trên `zmp-ui` (ISC) và `zmp-sdk` (MIT), không chép từ template ví dụ của Zalo.

Tên "Tiệm Áo Gió", sản phẩm, giá, ảnh là dữ liệu mẫu. Ảnh là hình minh họa SVG.

## Cấu trúc

```
src/                 Mini App (React + TypeScript)
  data/catalog.json  sản phẩm, danh mục, banner, bảng size (app và server cùng đọc)
  lib/               giỏ hàng, tính tiền, chuẩn hóa số điện thoại, gọi Zalo và server
  pages/             Cửa hàng, Giỏ hàng, Đặt xong
server/              server Node thuần, không cần cài thư viện
apps-script/         code dán vào Google Sheet của shop + hướng dẫn
scripts/             tạo lại dữ liệu mẫu
```

## Chạy thử trên máy (chế độ demo)

Cần Node.js 18 trở lên.

```bash
npm install
npm run dev
```

Mở địa chỉ Vite in ra, bật chế độ điện thoại trong DevTools. Chưa cấu hình server thì app chạy chế độ demo: đặt đơn chỉ hiện màn hình xác nhận, không gửi gì đi, và có dòng "Bản demo: đơn không được gửi đi". Nút "Điền số điện thoại Zalo của tôi" chỉ chạy được bên trong Zalo và khi có server; ngoài ra khách tự gõ số.

## Chạy kèm server (đơn về Google Sheet)

1. Làm theo `../apps-script/HUONG-DAN.md` để có URL Web App và chuỗi bí mật.
2. `cp server/.env.example server/.env` rồi điền `ZALO_APP_SECRET`, `SHEET_WEBHOOK_URL`, `SHEET_SHARED_SECRET`, `ALLOWED_ORIGINS`.
3. `npm run server` (mặc định cổng 8787). Kiểm tra: mở `http://localhost:8787/health`.
4. Tạo file `.env` ở thư mục gốc: `VITE_API_URL=http://localhost:8787` (hoặc địa chỉ server thật), rồi `npm run dev`.

Server làm ba việc:

- `POST /api/phone`: nhận token từ `getPhoneNumber` và `accessToken`, gọi `graph.zalo.me/v2.0/me/info` kèm secret key để lấy số thật. Token chỉ dùng một lần, hết hạn sau 2 phút.
- `POST /api/orders`: kiểm tra sản phẩm, size, màu, số lượng, số điện thoại, địa chỉ; tự tính lại tiền từ `catalog.json` (không tin giá app gửi lên); tạo mã đơn; ghi sang Google Sheet. Sheet không nhận thì báo khách thử lại, không báo "đã nhận đơn" khi chưa nhận.
- Giới hạn 30 yêu cầu mỗi phút mỗi IP, dữ liệu tối đa 20KB, chỉ nhận origin trong `ALLOWED_ORIGINS`. Log chỉ in số điện thoại đã che (`091****678`).

Secret key chỉ nằm trong `server/.env`. File này đã có trong `.gitignore`, không commit, không gửi qua chat.

Server cần chạy ở nơi có HTTPS khi lên thật (VPS, Render, Railway, Cloud Run…). Chưa kèm hướng dẫn deploy vì tùy chỗ shop chọn.

## Test

```bash
npm run typecheck     # kiểm kiểu TypeScript
npm run test:server   # test kiểm tra đơn và tính tiền (node:test)
npm run build         # build ra thư mục www/
```

Kiểm tra lại ngày 2026-12-02: typecheck sạch, 5/5 test server qua, build thành công. Đã chạy thử đầu cuối trên trình duyệt (2026-10-23): tìm kiếm không dấu, lọc danh mục, bắt chọn size trước khi thêm giỏ, gói quà, đổi số lượng, báo sai số điện thoại, đặt đơn qua server, đơn ghi đúng tổng tiền sang Sheet giả lập. Chưa chạy trong app Zalo thật.

## Đưa lên Zalo (bản test)

1. Tạo Zalo App ở Zalo for Developers, bật kích hoạt, tạo Mini App để lấy Mini App ID.
2. `npm install -g zmp-cli`, rồi `zmp login` (quét QR bằng Zalo) và `zmp deploy` từ thư mục này; chọn bản Testing.
3. Mở QR bản test bằng Zalo trên điện thoại.

Dự án thật thì Zalo App, Mini App, OA, Google Sheet đều đứng tên shop. Phát hành cần shop xác thực chủ sở hữu Mini App.

## Đổi sang shop khác

- Sửa `scripts/tao-du-lieu-mau.py` rồi chạy `python scripts/tao-du-lieu-mau.py`, hoặc sửa thẳng `src/data/catalog.json` và thay `image` bằng link ảnh của shop.
- Màu chủ đạo: biến `--brand` trong `src/styles.css`. Logo: `src/assets/logo.svg`. Tên trên thanh Zalo: `app-config.json`.

## Giấy phép thư viện

| Thư viện | Giấy phép |
| --- | --- |
| zmp-ui, zmp-vite-plugin | ISC, Copyright Zalo Mini App |
| zmp-sdk | MIT, Copyright Zalo Group |
| react, react-dom, react-router-dom, vite, @vitejs/plugin-react | MIT |
| typescript (chỉ dùng lúc phát triển) | Apache-2.0 |
