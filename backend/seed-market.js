/**
 * Dữ liệu chợ mẫu cho Studeal: người bán/người mua giả lập, tin đăng, tin đã bán.
 * server.js (ensureSampleMarket) nạp một lần vào DB nếu chưa có; tắt bằng SAMPLE_MARKET=false.
 * Ảnh: ảnh CC0/Public Domain lấy qua Openverse, đã thu nhỏ và lưu ở frontend/static/images/sp/<slug>.jpg.
 */

// Email ẩn với người dùng (chỉ hiện bí danh); đuôi này là tên miền con không nhận thư.
const SAMPLE_EMAIL_DOMAIN = 'mau.studeal.namprojects.site';

const PLACES = {
  KHTN1: 'ĐH KHTN CS1 - 227 Nguyễn Văn Cừ, Quận 5',
  KHTN2: 'ĐH KHTN CS2 - Linh Trung, TP. Thủ Đức',
  UIT: 'Sảnh B, ĐH CNTT - Linh Trung, TP. Thủ Đức',
  BK: 'Cổng ĐH Bách Khoa - 268 Lý Thường Kiệt, Quận 10',
  UEH: 'ĐH Kinh tế CS A - 59C Nguyễn Đình Chiểu, Quận 3',
  YD: 'ĐH Y Dược - 217 Hồng Bàng, Quận 5',
  LUAT: 'ĐH Luật - 2 Nguyễn Tất Thành, Quận 4',
  SP: 'ĐH Sư phạm - 280 An Dương Vương, Quận 5',
  NV: 'ĐH KHXH&NV - 10-12 Đinh Tiên Hoàng, Quận 1',
  TDT: 'ĐH Tôn Đức Thắng - 19 Nguyễn Hữu Thọ, Quận 7',
  UFM: 'ĐH Tài chính - Marketing - 778 Nguyễn Kiệm, Phú Nhuận',
  SPKT: 'ĐH Sư phạm Kỹ thuật - 1 Võ Văn Ngân, TP. Thủ Đức',
  IU: 'ĐH Quốc tế - Khu phố 6, Linh Trung, TP. Thủ Đức',
  KTX: 'KTX ĐHQG Khu A - Đông Hòa, Dĩ An',
};

// key, tên, trường (khớp UNIVERSITY_DOMAINS), điểm hẹn
const SELLERS = [
  ['s01', 'Phạm Minh Khang', 'SV ĐH KHTN', 'KHTN1'],
  ['s02', 'Võ Thị Ngọc Hân', 'SV ĐH KHTN', 'KHTN2'],
  ['s03', 'Đặng Quốc Bảo', 'SV ĐH CNTT', 'UIT'],
  ['s04', 'Huỳnh Gia Hưng', 'SV ĐH CNTT', 'UIT'],
  ['s05', 'Nguyễn Thanh Tâm', 'SV ĐH Bách Khoa', 'BK'],
  ['s06', 'Lý Hoàng Phúc', 'SV ĐH Bách Khoa', 'BK'],
  ['s07', 'Trương Mỹ Linh', 'SV ĐH Kinh tế TP.HCM', 'UEH'],
  ['s08', 'Bùi Đức Anh', 'SV ĐH Kinh tế TP.HCM', 'UEH'],
  ['s09', 'Đỗ Khánh Vy', 'SV ĐH Y Dược TP.HCM', 'YD'],
  ['s10', 'Hồ Nhật Minh', 'SV ĐH Y Dược TP.HCM', 'YD'],
  ['s11', 'Lâm Bảo Trân', 'SV ĐH Luật TP.HCM', 'LUAT'],
  ['s12', 'Tạ Quang Huy', 'SV ĐH Sư phạm TP.HCM', 'SP'],
  ['s13', 'Châu Ngọc Ánh', 'SV ĐH KHXH&NV', 'NV'],
  ['s14', 'Mai Tuấn Kiệt', 'SV ĐH Tôn Đức Thắng', 'TDT'],
  ['s15', 'Phan Thảo Nguyên', 'SV ĐH Tài chính - Marketing', 'UFM'],
  ['s16', 'Tô Hải Đăng', 'SV ĐH Sư phạm Kỹ thuật TP.HCM', 'SPKT'],
  ['s17', 'Cao Thùy Dương', 'SV ĐH Quốc tế - VNU', 'IU'],
  ['s18', 'Kiều Văn Thịnh', 'SV ĐH KHTN', 'KTX'],
  ['s19', 'La Mỹ Duyên', 'SV ĐH CNTT', 'KTX'],
  ['s20', 'Vương Đình Khôi', 'SV ĐH Bách Khoa', 'KTX'],
  ['s21', 'Ninh Hà My', 'SV ĐH Kinh tế TP.HCM', 'UEH'],
  ['s22', 'Quách Trọng Nhân', 'SV ĐH Tôn Đức Thắng', 'TDT'],
  ['s23', 'Thái Bích Ngọc', 'SV ĐH KHXH&NV', 'NV'],
  ['s24', 'Lục Anh Tuấn', 'SV ĐH KHTN', 'KHTN1'],
];

// Người mua: một phần đã xác thực trường, một phần dùng email thường
const BUYERS = [
  ['b01', 'Nguyễn Hoài Nam', 'SV ĐH KHTN'],
  ['b02', 'Trần Bảo Ngọc', null],
  ['b03', 'Lê Minh Trí', 'SV ĐH CNTT'],
  ['b04', 'Phạm Thu Hà', null],
  ['b05', 'Hoàng Đức Duy', 'SV ĐH Bách Khoa'],
  ['b06', 'Vũ Khánh Linh', 'SV ĐH Kinh tế TP.HCM'],
  ['b07', 'Đinh Quốc Thái', null],
  ['b08', 'Dương Ngọc Mai', 'SV ĐH Y Dược TP.HCM'],
  ['b09', 'Trịnh Gia Bảo', null],
  ['b10', 'Lưu Phương Anh', 'SV ĐH Luật TP.HCM'],
  ['b11', 'Đoàn Tiến Đạt', 'SV ĐH Tôn Đức Thắng'],
  ['b12', 'Hà Minh Châu', null],
  ['b13', 'Kim Thanh Sơn', 'SV ĐH Sư phạm Kỹ thuật TP.HCM'],
  ['b14', 'Mạc Uyên Nhi', null],
];

/*
 * Mỗi tin: [slug ảnh, danh mục, tên, tình trạng, giá, người bán, cờ, mô tả]
 * cờ: M = gặp mặt, S = ship bên thứ 3, K = tuyến KHTN, V = tin quảng cáo, X = đã bán
 */
const PRODUCTS = [
  // ---------- Giáo trình ----------
  ['vatly', 'Giáo trình', 'Vật lý đại cương A1 (Bách Khoa)', 'Cũ dùng tốt', 40000, 's06', 'MX', 'Bìa hơi cong, ruột còn đẹp. Ai học Vật lý 1 HK này lấy dùng là vừa.'],
  ['vimo', 'Giáo trình', 'Giáo trình Kinh tế vĩ mô (UEH)', 'Mới 99%', 50000, 's07', 'MS', 'Mua về học đúng 1 kỳ, không ghi chú. Bản mới nhất khoa đang dùng.'],
  ['triethoc', 'Giáo trình', 'Giáo trình Triết học Mác - Lênin (bản 2021)', 'Khá 90%', 25000, 's13', 'MS', 'Bản dùng chung cho các trường từ 2021. Sạch, không rách.'],
  ['ktct', 'Giáo trình', 'Kinh tế chính trị Mác - Lênin', 'Cũ dùng tốt', 25000, 's13', 'MX', 'Sách cũ nhưng đủ trang. Bán lại cho bạn khóa sau.'],
  ['sinhhoc', 'Giáo trình', 'Sinh học tế bào - ĐH KHTN', 'Mới 99%', 60000, 's02', 'MK', 'Mua nhầm bản, chưa dùng tới. Nhận tại CS2 hoặc gửi tuyến KHTN.'],
  ['sinhly', 'Giáo trình', 'Sinh lý học - ĐH Y Dược', 'Cũ dùng tốt', 120000, 's10', 'MX', 'Sách dày, gáy hơi sờn nhưng không mất trang nào.'],
  ['luatdansu', 'Giáo trình', 'Giáo trình Luật Dân sự Việt Nam - tập 1', 'Khá 90%', 70000, 's11', 'MS', 'Bản ĐH Luật TP.HCM. Có gạch chân các điều luật quan trọng.'],
  ['hienphap', 'Giáo trình', 'Giáo trình Luật Hiến pháp Việt Nam', 'Mới 99%', 55000, 's11', 'MSX', 'Gần như mới, chỉ đọc vài chương đầu.'],
  ['daiso', 'Giáo trình', 'Đại số tuyến tính - ĐH KHTN', 'Cũ dùng tốt', 35000, 's18', 'MKX', 'Có ghi chú bút chì, xóa được. Nhận ở KTX khu A.'],
  ['oop', 'Giáo trình', 'Lập trình hướng đối tượng C++', 'Khá 90%', 65000, 's19', 'MS', 'Kèm đĩa ví dụ (chép sẵn vào USB nếu bạn cần).'],

  // ---------- Sách tham khảo ----------
  ['dacnhantam', 'Sách tham khảo', 'Đắc nhân tâm (bìa cứng)', 'Mới 99%', 45000, 's23', 'MS', 'Đọc 1 lần, giữ rất kỹ.'],
  ['nhagiakim', 'Sách tham khảo', 'Nhà giả kim - Paulo Coelho', 'Khá 90%', 40000, 's13', 'MSX', 'Bản Nhã Nam, có chữ ký tặng ở trang đầu (không ảnh hưởng nội dung).'],
  ['atomic', 'Sách tham khảo', 'Atomic Habits - Thói quen nguyên tử', 'Mới 99%', 70000, 's14', 'MS', 'Bản tiếng Việt, còn seal giấy bọc.'],
  ['sapiens', 'Sách tham khảo', 'Sapiens: Lược sử loài người', 'Khá 90%', 110000, 's22', 'MS', 'Sách dày, giấy đẹp. Đọc xong muốn chuyền cho người khác.'],
  ['cleancode', 'Sách tham khảo', 'Clean Code - Robert C. Martin (tiếng Anh)', 'Khá 90%', 220000, 's04', 'MSKX', 'Bản in gốc. Dân IT nên có một cuốn.'],
  ['oxford', 'Sách tham khảo', "Từ điển Oxford Advanced Learner's", 'Cũ dùng tốt', 150000, 's12', 'M', 'Từ điển giấy bản 9, bìa mềm hơi sờn.'],
  ['doraemon', 'Sách tham khảo', 'Bộ truyện Doraemon 20 tập', 'Cũ dùng tốt', 200000, 's16', 'MS', 'Gom bán cả bộ, không lẻ. Truyện cũ nhưng đủ trang.'],
  ['murakami', 'Sách tham khảo', 'Tuyển tập Haruki Murakami (3 cuốn)', 'Khá 90%', 150000, 's23', 'MSX', 'Rừng Na Uy, Kafka bên bờ biển, Biên niên ký chim vặn dây cót.'],
  ['tuduy', 'Sách tham khảo', 'Tư duy nhanh và chậm', 'Mới 99%', 90000, 's07', 'MS', 'Mua về để đó, mới đọc 30 trang.'],

  // ---------- Điện tử ----------
  ['macbookair', 'Điện tử', 'MacBook Air M1 2020 8GB/256GB', 'Mới 99%', 12500000, 's17', 'MS', 'Sức khỏe pin 92%, không trầy, còn hộp và sạc zin.'],
  ['ipad9', 'Điện tử', 'iPad Gen 9 64GB Wi-Fi', 'Khá 90%', 4200000, 's21', 'MS', 'Dán cường lực từ đầu, kèm ốp. Dùng ghi chú và xem bài giảng.'],
  ['dellmonitor', 'Điện tử', 'Màn hình Dell 24 inch P2419H', 'Khá 90%', 1900000, 's06', 'MX', 'Tấm nền IPS, chân xoay dọc được. Không điểm chết.'],
  ['akko', 'Điện tử', 'Bàn phím cơ Akko 3087 switch Orange', 'Khá 90%', 650000, 's03', 'MSK', 'Keycap PBT, phím gõ đều, không lỗi phím nào.'],
  ['mxmaster', 'Điện tử', 'Chuột Logitech MX Master 2S', 'Khá 90%', 750000, 's04', 'MSX', 'Kết nối 3 máy, pin sạc dùng cả tuần.'],
  ['jbltune', 'Điện tử', 'Tai nghe Bluetooth JBL Tune 510BT', 'Mới 99%', 450000, 's22', 'MSX', 'Được tặng nhưng ít dùng, còn hộp.'],
  ['jblgo', 'Điện tử', 'Loa Bluetooth JBL Go 3', 'Khá 90%', 450000, 's16', 'MS', 'Nhỏ gọn, chống nước, pin khoảng 5 tiếng.'],
  ['casio580', 'Điện tử', 'Máy tính Casio fx-580VN X', 'Khá 90%', 330000, 's01', 'MKX', 'Máy chính hãng Bitex, được mang vào phòng thi.'],
  ['casio570', 'Điện tử', 'Máy tính Casio fx-570VN Plus', 'Cũ dùng tốt', 200000, 's12', 'MS', 'Phím còn nhạy, màn hình rõ. Có tem chính hãng.'],
  ['ssd', 'Điện tử', 'Ổ cứng SSD Samsung 870 EVO 500GB', 'Mới 99%', 550000, 's19', 'MSX', 'Dùng 2 tháng, sức khỏe 100%.'],
  ['iphone11', 'Điện tử', 'iPhone 11 64GB màu trắng', 'Khá 90%', 5200000, 's10', 'MSX', 'Pin 85%, máy zin, chưa sửa chữa. Kèm ốp.'],
  ['webcam', 'Điện tử', 'Webcam Logitech C270 HD', 'Khá 90%', 250000, 's24', 'MK', 'Dùng học online, hình rõ, có mic.'],
  ['kindle', 'Điện tử', 'Máy đọc sách Kindle Paperwhite 4', 'Khá 90%', 1500000, 's23', 'MSX', 'Màn không xước, có đèn nền. Đã cài sẵn từ điển Anh - Việt.'],
  ['router', 'Điện tử', 'Router Wi-Fi TP-Link Archer C6', 'Khá 90%', 300000, 's18', 'MK', 'Chuyển phòng nên pass. Phát 2 băng tần, phủ cả dãy trọ.'],

  // ---------- Đồ trọ ----------
  ['quatdung', 'Đồ trọ', 'Quạt đứng Senko 3 cánh', 'Cũ dùng tốt', 220000, 's18', 'MX', 'Quạt êm, đủ 3 số gió. Tự đến lấy ở KTX khu A.'],
  ['noicom', 'Đồ trọ', 'Nồi cơm điện Sharp 1.8L', 'Khá 90%', 350000, 's14', 'M', 'Lòng nồi chống dính còn tốt, nấu đủ 4 người ăn.'],
  ['kesach', 'Đồ trọ', 'Kệ sách 5 tầng gỗ ép', 'Khá 90%', 300000, 's07', 'MX', 'Đã tháo rời sẵn, mang về lắp trong 10 phút.'],
  ['denban', 'Đồ trọ', 'Đèn bàn LED chống cận', 'Mới 99%', 150000, 's02', 'MSKX', '3 chế độ sáng, cổng sạc USB.'],
  ['tuvai', 'Đồ trọ', 'Tủ vải 3 buồng khung thép', 'Khá 90%', 180000, 's13', 'MX', 'Khung chắc, vải còn mới. Kèm đủ thanh nối.'],
  ['beptu', 'Đồ trọ', 'Bếp từ đơn Kangaroo', 'Khá 90%', 450000, 's09', 'M', 'Có kèm nồi lẩu inox. Mặt kính không nứt.'],
  ['lovisong', 'Đồ trọ', 'Lò vi sóng Electrolux 20L', 'Cũ dùng tốt', 900000, 's08', 'MX', 'Hâm nóng, rã đông tốt. Lý do bán: về quê.'],
  ['maysay', 'Đồ trọ', 'Máy sấy tóc Panasonic 1200W', 'Khá 90%', 150000, 's17', 'MS', 'Có 2 mức nhiệt, gập cán gọn.'],
  ['guong', 'Đồ trọ', 'Đồng hồ treo tường kim trôi', 'Khá 90%', 120000, 's15', 'MS', 'Chạy êm, không tiếng tích tắc. Đường kính 30cm, kèm pin.'],
  ['giaphoi', 'Đồ trọ', 'Giá phơi đồ inox gấp gọn', 'Cũ dùng tốt', 120000, 's20', 'MX', 'Phơi được nhiều đồ, gấp lại mỏng.'],

  // ---------- Dụng cụ học tập ----------
  ['thuockt', 'Dụng cụ học tập', 'Bộ thước kỹ thuật + compa vẽ', 'Khá 90%', 120000, 's06', 'MSX', 'Đủ bộ cho môn Vẽ kỹ thuật năm nhất.'],
  ['blouse', 'Dụng cụ học tập', 'Bộ ống nghiệm thủy tinh kèm giá đỡ', 'Khá 90%', 80000, 's01', 'MKX', '12 ống nghiệm và giá gỗ, đã rửa sạch. Dùng cho thực hành Hóa, Sinh.'],
  ['bangve', 'Dụng cụ học tập', 'Bảng vẽ kỹ thuật A3 kèm thước T', 'Cũ dùng tốt', 250000, 's16', 'M', 'Mặt bảng phẳng, thước trượt êm.'],
  ['mauvesach', 'Dụng cụ học tập', 'Hộp màu nước Winsor & Newton 24 màu', 'Khá 90%', 280000, 's12', 'MS', 'Mới dùng khoảng 1/3. Kèm 3 cọ.'],
  ['ongnghe', 'Dụng cụ học tập', 'Ống nghe Littmann Classic III', 'Khá 90%', 1200000, 's09', 'MSV', 'Hàng chính hãng, nghe rõ. Kèm hộp và màng thay.'],
  ['mayin', 'Dụng cụ học tập', 'USB SanDisk 64GB + thẻ nhớ 32GB', 'Mới 99%', 150000, 's15', 'MS', 'Mua dư khi làm đồ án, dùng chưa tới 1 tháng.'],
  ['bangtrang', 'Dụng cụ học tập', 'Bảng trắng mini + bút lông + lau', 'Khá 90%', 100000, 's22', 'M', 'Treo tường hoặc để bàn, viết xóa dễ.'],
  ['butdachu', 'Dụng cụ học tập', 'Bộ bút highlight Stabilo 12 màu', 'Mới 99%', 90000, 's14', 'MS', 'Mua dư, còn nguyên hộp.'],
  ['moinhinh', 'Dụng cụ học tập', 'Mô hình bộ xương người cao 45cm', 'Khá 90%', 350000, 's10', 'M', 'Học Giải phẫu rất tiện, các khớp còn chắc.'],

  // ---------- Thời trang ----------
  ['converse', 'Thời trang', 'Giày Converse Chuck 70 size 41', 'Khá 90%', 550000, 's20', 'MSX', 'Chính hãng, đế còn dày. Đã vệ sinh sạch.'],
  ['af1', 'Thời trang', 'Giày Nike Air Force 1 trắng size 42', 'Khá 90%', 900000, 's03', 'MSV', 'Mua ở store, có bill. Mang khoảng 10 lần.'],
  ['tote', 'Thời trang', 'Túi tote canvas in hình', 'Mới 99%', 60000, 's23', 'MS', 'Đựng vừa laptop 14 inch và sách.'],
  ['dongphuc', 'Thời trang', 'Áo đồng phục khoa (mới, size M)', 'Mới 99%', 50000, 's02', 'MKX', 'Nhận dư 1 áo, chưa mặc.'],
  ['casiowatch', 'Thời trang', 'Đồng hồ Casio MTP-1374 dây da', 'Khá 90%', 400000, 's06', 'MS', 'Chạy đúng giờ, mới thay pin.'],
  ['rayban', 'Thời trang', 'Kính mát Ray-Ban Wayfarer (có hộp)', 'Khá 90%', 1200000, 's14', 'MSX', 'Chính hãng, tròng không xước.'],
  ['vest', 'Thời trang', 'Áo vest nam size M (mặc 1 lần)', 'Mới 99%', 450000, 's15', 'MS', 'May để bảo vệ khóa luận, mặc đúng 1 buổi.'],

  // ---------- Xe & Thể thao ----------
  ['xedapmini', 'Xe & Thể thao', 'Xe đạp đua khung nhôm, ghi đông cong', 'Khá 90%', 2500000, 's18', 'MV', 'Bộ đề 16 tốc độ, quấn ghi đông mới. Đi trong làng ĐH và đạp đường dài đều ổn.'],
  ['votcaulong', 'Xe & Thể thao', 'Vợt cầu lông Yonex Astrox 77', 'Khá 90%', 1300000, 's22', 'MSX', 'Hàng chính hãng, căng sẵn dây 11kg. Kèm bao.'],
  ['bongda', 'Xe & Thể thao', 'Bóng đá Động Lực số 5', 'Khá 90%', 150000, 's05', 'MX', 'Đá sân cỏ nhân tạo vài trận, còn tròn đều.'],
  ['tatay', 'Xe & Thể thao', 'Tạ tay 5kg (một cặp)', 'Cũ dùng tốt', 250000, 's24', 'M', 'Tập ở phòng trọ, giờ ra phòng gym nên bán.'],
  ['bongro', 'Xe & Thể thao', 'Bóng rổ Molten size 7', 'Khá 90%', 400000, 's04', 'MSX', 'Da PU bám tay, chơi sân ngoài trời vẫn bền.'],
  ['bongban', 'Xe & Thể thao', 'Vợt bóng bàn Butterfly kèm 3 bóng', 'Khá 90%', 350000, 's12', 'MS', 'Mặt vợt còn độ xoáy tốt.'],
  ['scooter', 'Xe & Thể thao', 'Xe máy điện mini màu trắng', 'Cũ dùng tốt', 6500000, 's10', 'M', 'Đi khoảng 50km mỗi lần sạc, không cần bằng lái. Ra trường nên bán lại, xem xe tại ĐH Y Dược.'],
];

module.exports = { SAMPLE_EMAIL_DOMAIN, PLACES, SELLERS, BUYERS, PRODUCTS };
