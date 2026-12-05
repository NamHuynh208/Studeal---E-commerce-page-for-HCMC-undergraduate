> Cập nhật: 2026-12-05

## Đã xong
- [x] Thống nhất lịch tuyến KHTN Thứ 3/5/7 trong chợ (trước đó chợ cho chọn Thứ 4/7, lệch trang Cách hoạt động); market JS v=3018; đã deploy VM (2026-12-05)
- [x] Xoá hẳn 3 tin rác trên DB VM (#9 Test1, #76, #77) cùng 2 ảnh upload; backup `data/studeal.sqlite.bak-20261205-junk`, `~/backup-uploads-20261205-junk.tar.gz` (2026-12-05)
- [x] Gộp Tuyến giao hàng vào trang Cách hoạt động (#routine), menu 4 mục; đã push GitHub, đã deploy VM (2026-11-30)
- [x] Tách chợ khỏi trang chủ: `/` chỉ là giới thiệu, chợ ở `/cho/`, menu có mục Chợ, link cũ `/#sp-…` tự chuyển (2026-11-30, đã deploy studeal-deploy-20261130-cho.tar.gz, chưa commit)
- [x] Tin nhắn người mua - người bán có chặn thông tin liên lạc/giao dịch ngoài sàn (2026-11-30, đã deploy, chưa commit)
- [x] Giao diện mặc định sáng (2026-11-30, đã deploy, chưa commit)
- [x] Trợ lý AI (GPT) trên trang chủ: tìm sản phẩm, hướng dẫn mua/bán, mở trang (2026-11-30, đã deploy)
- [x] Trợ lý AI: mọi trang, lưu lịch sử theo tài khoản/máy, dán ảnh, ngữ cảnh trang/tin đang xem, model dự phòng (2026-11-30, đã deploy, chưa commit)
- [x] Thiết kế lại kiểu Apple cho trang chủ, /about/, header, footer, toàn bộ chợ; chế độ sáng/tối
- [x] Trang chi tiết sản phẩm + link chia sẻ `#sp-<id>`, sắp xếp + lọc giá, lưu tin, dải Bạn vừa xem
- [x] Sửa: ảnh sản phẩm lỗi không đổi sang ảnh dự phòng, chữ quá nhỏ, nội dung bé trên màn rất rộng, bảng Demo đè nút lên đầu trang
- [x] Poster A1 `poster/poster.pdf` (còn chờ điền 5 thành viên)
- [x] Video motion ở hero: tự phát, chuyển cảnh mờ/phóng về hero, nút xem lại, nút bỏ qua, hỗ trợ reduced-motion và màn hẹp
- [x] Bản video dọc 9:16 riêng cho điện thoại (`StudealPortrait`)
- [x] Thay logo hiển thị (header/footer và demo), favicon trình duyệt và logo SEO bằng ảnh người dùng cung cấp.
- [x] Sửa link nút Maps CS2 tại `/about/#routine` theo địa chỉ cơ sở 2 được cung cấp.
- [x] Backend Express + sql.js: auth OTP, sản phẩm, trả giá, voucher, đơn hàng escrow (phí 2%)
- [x] Gửi OTP qua SMTP (nodemailer), cấu hình mặc định Resend
- [x] OTP cố định cho 3 tài khoản demo, tài khoản thật không lộ `debug_otp`
- [x] Đăng ký thật, tự xác thực sinh viên với email `.edu.vn`, giới hạn gửi lại OTP 60s
- [x] Đổi email demo sang email thật; bỏ giá gốc; sửa footer
- [x] Tài liệu: `backend/README.md`, `CLAUDE.md`

## Việc tiếp theo
- [ ] Deploy gói `studeal-deploy-20261110-apple.tar.gz` lên VM, purge cache Cloudflare, xem lại trên điện thoại thật
- [ ] Commit các thay đổi thiết kế lại (chưa commit)
- [ ] Render lại video hero + poster theo phong cách bo góc mới (hiện vẫn góc vuông)
- [ ] Trang /about/: còn vài chỗ thẻ lồng trong thẻ
- [ ] DB local dùng email demo cũ -> nút Demo đổi tài khoản không đăng nhập được ở local
- [ ] Thêm SMTP đúng vào `.env` trên VM, restart, kiểm tra `/api/health` có `email_configured: true`
- [ ] Chạy lệnh đổi email 3 tài khoản demo trong database trên VM
- [ ] Commit và push các thay đổi chưa commit
- [ ] (Tùy chọn) Giới hạn số lần nhập sai OTP
- [ ] Thẻ mẫu ở hero vẫn hiện giá gạch 135.000đ / -59% (chưa bỏ, hỏi lại người dùng)
- [ ] Sửa video thì render lại: `npx remotion render StudealPromo out/studeal-promo-hd.mp4 --codec=h264 --crf=16 --scale=1.5`, nén `-crf 23 -tune animation -movflags +faststart` vào `frontend/static/video/`, tăng `?v=`; bản dọc: `npx remotion render StudealPortrait out/portrait_raw.mp4 --crf=16` rồi nén giống vậy vào `studeal-promo-mobile.mp4`
- [x] (2026-11-30) Chợ mẫu 66 tin / 7 danh mục / tin đã bán, ảnh đồ vật CC0, "Xem thêm", "Vừa bán gần đây"
- [x] (2026-11-30) Đã deploy studeal-deploy-20261130-market.tar.gz qua `ssh gce` (user nnamh, sudo sang nnamhuynh2008), app ở /home/nnamhuynh2008/studeal, pm2 "studeal"; DB sao lưu backend/data/studeal.sqlite.bak-20261130

- [x] 2026-11-30: 4 mục menu thành 4 trang riêng (/, /cach-hoat-dong/, /tuyen-giao-hang/, /about/), đã deploy, chưa commit.
- [x] 2026-11-30: Quy chế hoạt động + Chính sách dữ liệu, checkbox đồng ý khi đăng ký và lần đầu đăng bán (đã deploy, chưa commit).
- [ ] Hỏi tài khoản cũ đồng ý lại khi `terms_accepted` = false (API đã trả cờ này).
- [x] (2026-11-30) Chữ tối thiểu 12px ở mọi trang/hộp thoại kể cả /demo/; tính năng xoá tin (API + trang chính + /demo/)
- [x] (2026-11-30) Đã deploy xoá tin + cỡ chữ lên VM qua ssh gce (studeal-deploy-20261130-delete2.tar.gz); cache market/css/js ?v=3017; DB sao lưu backend/data/studeal.sqlite.bak-20261130-delete
