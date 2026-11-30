// Tự kiểm tra bộ lọc tin nhắn findContactInfo (mục 9b server.js): node check-message-filter.js
const fs = require('fs');
const src = fs.readFileSync(process.argv[2] || require('path').join(__dirname, 'server.js'), 'utf8');
const fold = src.match(/const foldText = [\s\S]*?;\n/)[0];
const block = src.slice(src.indexOf('const NUMBER_WORDS'), src.indexOf('/** Lớp AI'));
const findContactInfo = new Function(`${fold}${block}; return findContactInfo;`)();
const shouldBlock = [
  'sdt mình 0901234567', 'gọi mình 0901 234 567 nhé', '+84 90 123 4567', 'không chín không một hai ba bốn năm sáu bảy',
  'mail mình là abc@gmail.com', 'abc (at) gmail chấm com', 'g m a i l của mình: nguyenvana', 'add zalo mình nha', 'Z.a.l.o mình tên Nam',
  'qua fb nói chuyện cho tiện', 'ib riêng mình nhé', 'ck trước 50k nhé', 'bạn chuyển khoản vietcombank cho mình', 'stk 1903 1234 5678 90',
  'mình trả tiền mặt lúc gặp được không', 'đặt cọc giúp mình 100k', 'giao dịch ngoài sàn cho rẻ', 'mssv mình 21120001', 'xem link shopee.vn/abc',
  'momo mình nha', 'số cccd của mình', 'tele mình @namnguyen',
];
const shouldAllow = [
  'Sách còn không bạn?', 'Giá 150.000 được không, hay 120k?', 'Mình lấy với giá 1.500.000 nhé', 'Laptop 12.000.000 còn bảo hành không?',
  'Hẹn ở cổng trường KHTN lúc 5 giờ chiều mai được không?', 'Sách có ghi chú bên trong không, trang 120 đến 150 có bị rách không?',
  'Mình ở ký túc xá khu A, gặp ở căng tin nhé', 'Bạn ship qua Grab được không?', 'Còn năm cuốn, mình lấy hai cuốn', 'Năm sau mình học môn này',
  'Cảm ơn bạn nhiều!', 'Size 42 nha bạn', 'Có bảo hành 3 tháng',
];
let bad = 0;
for (const t of shouldBlock) { const r = findContactInfo(t); if (!r) { bad++; console.log('MISSED  :', t); } }
for (const t of shouldAllow) { const r = findContactInfo(t); if (r) { bad++; console.log('FALSE+  :', t, '->', r); } }
console.log('split number across messages:', findContactInfo('567 nhé', ['số mình 0901', '234']));
console.log(bad ? `${bad} lỗi` : 'tất cả đúng'); process.exitCode = bad ? 1 : 0;
