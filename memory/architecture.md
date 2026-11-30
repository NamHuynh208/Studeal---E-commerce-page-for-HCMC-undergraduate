> Cập nhật: 2026-11-30

## Stack
- Backend: Node >= 18, Express, sql.js (SQLite WASM, giữ trong RAM, ghi ra `backend/data/studeal.sqlite`), nodemailer, JWT, bcryptjs, multer
- Frontend: Hugo Extended (không theme), Tailwind, JS thuần
- Hạ tầng: VM Google Cloud e2-medium (asia-southeast1-c), Nginx :80 trả frontend/public và chuyển /api, /uploads vào Express :3001 (pm2 "studeal"), Cloudflare (DNS + cache), Resend (gửi mail), Cloudflare Email Routing (nhận mail)

## Cấu trúc
- `backend/server.js`: một file duy nhất, chia mục bằng banner (cấu hình, tiện ích, DB, email/OTP, auth, route)
- Express phục vụ luôn `/api/*`, `/uploads` và `frontend/public` => hai thư mục phải nằm cạnh nhau
- `frontend/static/js/studeal-market.js`: giao diện chợ chính; `frontend/static/demo/`: app demo riêng (sửa UI thường phải sửa cả hai)

## Quy ước
- Email luôn chuẩn hóa chữ thường (`normalizeEmail`); hằng số và dữ liệu mẫu phải viết thường
- Đổi dữ liệu mẫu trong code không đổi DB đã tồn tại; cần script migrate (dừng server trước)
- `backend/.env` không commit; `*.tar.gz` và `frontend/public/` bị gitignore
- Video hero lấy từ dự án Remotion riêng `D:\Project\Studeal_motion_graphic\studeal-video` (composition `StudealPromo`, 1920x1080, 30fps, 28s; bản dọc `StudealPortrait` 1080x1920 cho điện thoại); bản web nằm ở `frontend/static/video/`
- Đổi CSS/JS tĩnh thì tăng `?v=` trong `baseof.html` / `_default/cho.html` (market.js) (Cloudflare cache)
- Trang: `/` = giới thiệu (`layouts/index.html`, không nạp market.js); chợ = `/cho/` (`content/cho.md` + `layouts/_default/cho.html`); `/cach-hoat-dong/` gồm cả tuyến giao hàng (#routine, alias /tuyen-giao-hang/). Hash chợ `#sp-<id>`, `#dang-ban`, `#dang-nhap`, `#tai-khoan` thuộc /cho/; index.html chuyển link cũ `/#…` sang đó.

- Giao diện: màu trung tính/trắng/sky nhạt là biến CSS (`studeal.css` mục 1) nối vào `tailwind.config` trong `baseof.html`; chế độ tối = class `dark` trên `<html>`. Khối nền đậm thêm class `on-dark` để giữ bộ màu sáng bên trong. Mã cũ không có `rounded-*`: `studeal.css` mục 3 bo góc theo vai trò phần tử, phần tử có `rounded-*` tường minh thì giữ nguyên.
- Danh mục: Giáo trình, Sách tham khảo, Điện tử, Đồ trọ, Dụng cụ học tập, Thời trang, Xe & Thể thao (CATEGORIES ở server.js + chip `_default/cho.html` + categoryMeta/sell form ở studeal-market.js + /demo/). Dữ liệu chợ mẫu: backend/seed-market.js.
- Trợ lý AI: backend mục 11b `server.js` (/api/chat, /api/chat/history, bảng chat_history); frontend `static/js/studeal-chat.js` nạp ở mọi trang qua baseof, gọi `window.StudealMarket` khi ở /cho/, trang khác chuyển tới `/cho/#…`.
- Tin nhắn mua-bán: mục 9b `server.js` (conversations, messages, findContactInfo + aiModerateMessage); UI trong `studeal-market.js` (messageSeller, openThread, tab messages).
