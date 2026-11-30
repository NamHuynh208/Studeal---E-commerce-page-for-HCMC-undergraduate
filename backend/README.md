# Studeal Backend

Nền tảng mua bán giáo trình cũ & đồ dùng sinh viên cho các trường ĐH tại TP.HCM.
Backend dùng **Node.js + Express + sql.js** (SQLite chạy trên WASM, không cần biên dịch C++), kèm escrow (giữ tiền) và phí sàn **2%**.

---

## 1. Chạy nhanh

```bash
cd backend
npm install
npm start
```

Mở: **http://localhost:3001**

`npm start` chạy `node server.js`. Chế độ tự reload: `npm run dev`.

Yêu cầu: **Node.js >= 18** (đã test trên Node v24, Windows 11).

Lần chạy đầu tiên, hệ thống tự tạo CSDL `backend/data/studeal.sqlite` và nạp dữ liệu mẫu.

---

## 2. Tài khoản demo

Mật khẩu chung: **`123456`**

| Email | Vai trò |
|---|---|
| `xxxxxxxxxx@student.hcmus.edu.vn` | Người bán – SV ĐH KHTN (đã xác thực) |
| `xxxxxxxx@gm.uit.edu.vn` | Người bán – SV ĐH CNTT (đã xác thực) |
| `nguyenvana@gmail.com` | Người mua |

> **Đăng nhập:** nhập email → nhận OTP 6 số → nhập OTP.
> Tài khoản demo dùng OTP cố định `246810` (hiện sẵn trên màn hình). Tài khoản đăng ký mới luôn nhận OTP thật qua email; đăng ký bằng email `*.edu.vn` sẽ tự xác thực sinh viên sau khi nhập OTP.

---

## 3. Cấu hình `.env`

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `PORT` | `3001` | Cổng chạy API + frontend |
| `DEMO_MODE` | `true` | `true`: bật API reset dữ liệu mẫu. Không còn ảnh hưởng tới OTP |
| `SAMPLE_MARKET` | `true` | Nạp chợ mẫu (`backend/seed-market.js`: 38 người dùng giả lập, 66 tin, 29 tin đã bán kèm đơn và ví) một lần khi DB chưa có; `false` để tắt. Tài khoản mẫu có mật khẩu ngẫu nhiên, không đăng nhập được |
| `DEMO_ACCOUNT_OTP` | `246810` | OTP cố định chỉ dành cho 3 tài khoản demo (không gửi mail). Mọi tài khoản khác nhận OTP thật qua email |
| `JWT_SECRET` | (chuỗi mẫu) | **Đổi trước khi deploy** |
| `EMAIL_USER` | `resend` | User SMTP (Resend: luôn là `resend`) |
| `EMAIL_APP_PASSWORD` | (trống) | Resend API key (`re_...`) |
| `OTP_EXPIRES_MINUTES` | `5` | Hạn OTP |
| `PLATFORM_FEE_PERCENT` | `2` | Phí sàn (%) |
| `VIP_FEE` | `15000` | Phí đẩy tin VIP (đ) |
| `OPENAI_API_KEY` | (trống) | Key cho trợ lý AI `/api/chat`; trống thì trợ lý trả 503 |
| `OPENAI_BASE_URL` | `https://api.openai.com/v1` | API tương thích OpenAI (chat completions + tool calling) |
| `OPENAI_MODEL` | `gpt-6.2-sol` | Model của trợ lý |
| `OPENAI_MODERATION_MODEL` | `gpt-6-luna` | Kiểm duyệt tin nhắn mua-bán (lớp AI); trống thì chỉ dùng bộ lọc quy tắc |
| `OPENAI_FALLBACK_MODEL` | `gpt-6-luna` | Dùng 30 phút khi model chính báo hết token/hạn mức; trống để tắt |
| `AI_RATE_LIMIT` | `20` | Số câu hỏi tối đa mỗi IP trong 10 phút |
| `DB_FILE` | `./data/studeal.sqlite` | File CSDL |
| `UPLOAD_DIR` | `./uploads` | Thư mục ảnh upload |
| `FRONTEND_DIR` | `../frontend/public` | Thư mục frontend tĩnh |

### Gửi mail thật từ `@studeal.namprojects.site` (Resend SMTP)

1. Tạo tài khoản tại https://resend.com → **Domains → Add Domain** → `studeal.namprojects.site`.
2. Resend hiện các bản ghi DNS (MX + TXT SPF trên `send.studeal`, TXT DKIM `resend._domainkey.studeal`).
   Thêm đúng các bản ghi đó vào **Cloudflare DNS** của `namprojects.site` (để **DNS only**, không bật proxy) → bấm **Verify**.
3. Nên thêm DMARC: TXT `_dmarc.studeal` = `v=DMARC1; p=none;`
4. **API Keys → Create** (quyền *Sending access*), điền vào `.env`:
   ```env
   EMAIL_HOST=smtp.resend.com
   EMAIL_PORT=465
   EMAIL_SECURE=true
   EMAIL_USER=resend
   EMAIL_APP_PASSWORD=re_xxxxxxxxxxxxxxxx
   EMAIL_FROM=Studeal <no-reply@studeal.namprojects.site>
   DEMO_MODE=false
   ```
5. Khởi động lại server, log phải có `[email] SMTP sẵn sàng`.
   (Nếu để trống `EMAIL_USER`/`EMAIL_APP_PASSWORD`, hệ thống tự chuyển sang DEMO MODE.)

### Nhận mail về `@studeal.namprojects.site` (Cloudflare Email Routing)

1. Cloudflare → `namprojects.site` → **Email → Email Routing** → bật cho subdomain `studeal.namprojects.site`
   (Cloudflare tự thêm MX/SPF cho subdomain).
2. **Destination addresses** → thêm Gmail cá nhân và bấm link xác minh trong mail.
3. **Routing rules** → tạo `hello@studeal.namprojects.site` (và `support@`…) → *Send to* Gmail trên.
   Có thể bật **Catch-all** để nhận mọi địa chỉ.
4. Muốn trả lời bằng chính địa chỉ domain từ Gmail: **Gmail → Settings → Accounts → Send mail as** →
   SMTP `smtp.resend.com`, cổng 465, user `resend`, mật khẩu = Resend API key.

> Lưu ý: Email Routing và Resend đều thêm MX — Resend đặt MX ở `send.studeal`, Email Routing ở `studeal`, nên không xung đột.

---

## 4. Nghiệp vụ chính

- **Xác thực sinh viên:** chỉ chấp nhận email `*.edu.vn`; tự nhận diện trường từ tên miền (`hcmus.edu.vn` → `SV ĐH KHTN`, `uit.edu.vn` → `SV ĐH CNTT`, ...). Chỉ sinh viên đã xác thực mới được đăng tin.
- **Đăng tin:** tiêu đề, mô tả, giá, tình trạng, danh mục, ảnh (upload hoặc URL), hình thức giao (meetup / ship / routine KHTN). Tùy chọn **VIP +15.000đ** để đẩy tin lên đầu.
- **Danh sách sản phẩm:** chỉ trả về tin `AVAILABLE`; tin VIP đứng trước. Ẩn email/số điện thoại người bán, chỉ hiện **bí danh ẩn danh** + huy hiệu trường.
- **Trả giá:** chỉ `ACCEPT` / `REJECT`, không có chat. Giá được chấp nhận dùng làm giá thanh toán.
- **Voucher:**
  - `STUDEAL50` — giảm 20%, tối đa 50.000đ
  - `KHTNFREE` — giảm cố định 15.000đ
  - `TANSV2026` — giảm 10%
- **Thanh toán (escrow):** đặt hàng → sản phẩm chuyển `SOLD` ngay, tiền ở trạng thái `HOLDING`.
- **Xác nhận đã nhận hàng:** đơn `COMPLETED`, trừ **2%** phí sàn, cộng **98%** vào ví người bán.

---

## 5. API

Tất cả endpoint dưới `/api`. Endpoint cần đăng nhập dùng header:

```
Authorization: Bearer <token>
```

### Hệ thống
| Method | Endpoint | Mô tả |
|---|---|---|
| GET | `/api/health` | Trạng thái + số lượng bản ghi |

### Xác thực
| Method | Endpoint | Body chính |
|---|---|---|
| POST | `/api/auth/register` | `{ name, email, password, accept_terms: true }`. Thiếu `accept_terms` → 400. Lưu `terms_version` (= `TERMS_VERSION` trong server.js) và `terms_accepted_at` |
| POST | `/api/auth/login` | `{ email, password }` → gửi OTP |
| POST | `/api/auth/verify-otp` | `{ email, otp }` → trả `token` |
| POST | `/api/auth/resend-otp` | `{ email }` |
| POST | `/api/auth/verify-student` | `{ student_email }` (cần đăng nhập) |
| GET | `/api/auth/me` | Hồ sơ + ví (cần đăng nhập) |

### Sản phẩm
| Method | Endpoint | Mô tả |
|---|---|---|
| GET | `/api/products` | Danh sách `AVAILABLE`; hỗ trợ `?q=&category=&school=&sort=` |
| GET | `/api/products/:id` | Chi tiết |
| GET | `/api/products/my` | Tin của tôi (cần đăng nhập) |
| `DELETE` | `/api/products/:id` | Người bán xoá tin của mình (xoá mềm `status = DELETED`). Chỉ xoá tin `AVAILABLE`; tin đã bán trả 409, tin người khác 403. Lời trả giá PENDING/ACCEPTED của tin chuyển REJECTED |
| POST | `/api/products` | Đăng tin (cần đăng nhập + đã xác thực SV), `multipart/form-data` với field `image` hoặc `image_url`. Lần đăng đầu cần `accept_seller_terms=1` (thiếu → 400 `SELLER_TERMS_REQUIRED`), sau đó lưu `seller_terms_accepted_at`. `/api/auth/me` trả `terms_accepted`, `seller_terms_accepted` |

### Trả giá
| Method | Endpoint | Body chính |
|---|---|---|
| POST | `/api/offers` | `{ product_id, offer_price }` |
| GET | `/api/offers/my` | Trả giá đã gửi + nhận được |
| POST | `/api/offers/:id/respond` | `{ status: "ACCEPT" \| "REJECT" }` |

### Voucher
| Method | Endpoint | Body chính |
|---|---|---|
| GET | `/api/vouchers` | Danh sách voucher |
| POST | `/api/vouchers/apply` | `{ code, amount }` → số tiền giảm |

### Đơn hàng & escrow
| Method | Endpoint | Body chính |
|---|---|---|
| POST | `/api/orders/checkout` | `{ product_id, offer_id?, delivery_method, delivery_detail?, voucher_code? }` |
| GET | `/api/orders/my` | Đơn mua + đơn bán |
| GET | `/api/orders/:id` | Chi tiết đơn |
| POST | `/api/orders/:id/confirm-received` | Xác nhận đã nhận → tất toán ví người bán |

### Tin nhắn người mua - người bán (cần token)
| Method | Endpoint | Body chính |
|---|---|---|
| POST | `/api/conversations` | `{ product_id }` → mở/lấy lại hội thoại với người bán của tin (không tự nhắn tin của mình; tin đã bán chỉ mở được nếu bạn là người mua) |
| GET | `/api/conversations` | Danh sách hội thoại + `unread` |
| GET | `/api/conversations/:id/messages?after=` | Tin nhắn (chỉ 2 bên), đánh dấu đã đọc |
| POST | `/api/conversations/:id/messages` | `{ body }`. Tin có SĐT, email, mạng xã hội, thông tin cá nhân hoặc rủ chuyển khoản/cọc/tiền mặt ngoài sàn bị chặn: 422 `{ error, details: { blocked, reason } }`. Lớp quy tắc `findContactInfo` rồi lớp AI `aiModerateMessage` (lỗi AI thì cho qua). Tối đa 20 tin/phút |

### Trợ lý AI
| Method | Endpoint | Body chính |
|---|---|---|
| POST | `/api/chat` | `{ messages: [{ role, content }], image?: dataURL, context?: { path, title, product_id, view } }` → `{ reply, products, action, saved }`. Có token thì dùng và lưu lịch sử theo tài khoản (40 tin, không lưu ảnh); không token thì dùng `messages` do trình duyệt gửi. Bot tự gọi công cụ tìm tin đang bán, hiện thẻ gợi ý và trả `action` (`open_product`, `open_sell`, `open_login`, `open_orders`) để giao diện mở trang |
| GET | `/api/chat/history` | Lịch sử trò chuyện của tài khoản (cần token) |
| DELETE | `/api/chat/history` | Xóa lịch sử trò chuyện (cần token) |

### Lỗi
Lỗi trả JSON dạng `{ "error": "..." }` với HTTP status phù hợp (400/401/403/404/409/500).

---

## 6. Frontend

Server phục vụ luôn thư mục tĩnh `../frontend/public` tại `/`:

- `GET /` → `frontend/public/index.html`
- `GET /assets/*` → CSS/JS
- `GET /uploads/*` → ảnh đã upload

Đây là giao diện demo bằng HTML/CSS/JS thuần. Nếu build **Hugo**, chỉ cần trỏ output vào `frontend/public` (hoặc đổi `FRONTEND_DIR`) là dùng được cùng cổng 3001.

---

## 7. Cấu trúc thư mục

```
backend/
├── server.js            # Toàn bộ API, schema, seed, escrow, static
├── package.json
├── .env                 # Cấu hình (không commit)
├── .gitignore
├── data/
│   └── studeal.sqlite   # Tự tạo khi chạy lần đầu
├── uploads/             # Ảnh sản phẩm upload
└── README.md

frontend/public/
├── index.html
└── assets/
    ├── styles.css
    └── app.js
```

---

## 8. Reset dữ liệu về bản mẫu

Dừng server, xóa CSDL rồi chạy lại:

```powershell
Stop-Process -Name node -Force        # hoặc Ctrl+C tại terminal đang chạy
Remove-Item backend/data/studeal.sqlite -Force
Remove-Item backend/uploads/* -Force   # tùy chọn: xóa ảnh test
cd backend
npm start
```

Server sẽ tự tạo lại CSDL và nạp **3 tài khoản – 8 sản phẩm (2 tin VIP) – 3 voucher**.

---

## 9. Ghi chú triển khai

- Đổi `JWT_SECRET` sang chuỗi ngẫu nhiên mạnh.
- Đặt `DEMO_MODE=false` và cấu hình Resend SMTP (mục 3).
- Phí VIP 15.000đ hiện được **hiển thị và ghi nhận** trong đơn đăng tin nhưng **chưa trừ tiền thật** ở bản demo.
- `sql.js` giữ CSDL trong bộ nhớ và ghi ra file sau mỗi thay đổi — phù hợp demo/đồ án, không dành cho tải cao.
