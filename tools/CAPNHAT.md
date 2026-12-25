# Quy trình cập nhật (Claude chạy khi chủ app nhắn "cập nhật bản vẽ")
1. Stage 2 thư mục Drive: `G:\My Drive\FSO-QLTK\01. BPTC\DUYET` -> /mnt/user-data/uploads/DUYET ; `G:\My Drive\FSO-QLTK\07. QR tìm thép` -> /mnt/user-data/uploads/07. QR tìm thép
2. Shop: ext_shop.py -> build_shop.py -> idx_shop.py (ra shop_pages.json + site/data/shop.json)
3. BPTC: build_data.py (bỏ file PDF hỏng, OCR trang không có chữ) -> site/data/bptc.json
4. pack.py: render ảnh (shop 3600px q72, BPTC 1800px q60) thành gói data/c/*.txt + version.json (có giờ cập nhật + hash từng gói)
5. Chép site/ vào repo, commit, git push -> GitHub Pages tự cập nhật; app trên điện thoại tự đồng bộ hoặc bấm nút ⟳.
Chỉ gói có hash đổi mới được tải lại.

## Tab "Tra thép QR"
Là bản sao của repo riêng `VietVupham/thep-qr-b1` (index.html + thư mục d/) đặt trong `qr/`. Khi app QR được cập nhật (đẩy vào thep-qr-b1), chép lại index.html và d/ sang `qr/` rồi push repo này. App nhúng bằng iframe (cho phép camera).

## Quy tắc bổ sung (từ 11/2026): file thực hiện vs file duyệt
- Thư mục stage thêm: `07. QR tìm thép/4-2-1--FILE-THUC-HIEN` (shop thực hiện), `4-2-2--DUYET/SDW.STR` (shop scan duyệt), `01. BPTC/CHUA DUYET` (BPTC thực hiện), `01. BPTC/DUYET`, `07…/03. Đặt hàng thép/ĐH-xxx`.
- File duyệt là chuẩn. So sánh file thực hiện với bản scan duyệt (khớp nội dung/số trang): KHỚP -> dùng PDF thực hiện (nét hơn); KHÔNG KHỚP -> dùng bản scan duyệt. File thực hiện không có trong thư mục duyệt = "Đang trình" (cờ `st`), vẫn đưa lên.
- Shop: trang có nhãn "CẬP NHẬT THIẾT KẾ" được xoá nhãn khỏi ảnh và gắn cờ `up` (app hiện ghi chú nhỏ "check lại thiết kế cập nhật").
- Đặt hàng thép: mỗi đợt `ĐH-xxx` có mặt bằng theo dõi (pdf), tổng hợp khối lượng, bảng theo Ø, danh sách cấu kiện (từ xlsx) -> `data/order.json` + chunk `o<id>_0`. Tab "Đặt hàng thép".
- Tăng `V` trong sw.js mỗi lần triển khai.
- Shop có 2 phiên bản hiển thị: `ver:'t'` (file thực hiện, chunk `s<doc>_n`, doc `008`) và `ver:'d'` (bản scan duyệt, chunk `s<doc>d_n`, doc `008d`). QR luôn trỏ `#s-<doc>-<trang>` = bản thực hiện. BPTC: tab thực hiện = tài liệu có `st` (đang trình), tab duyệt = còn lại.
- Tải PDF được dựng ngay trên máy từ ảnh các trang (không lưu PDF gốc trên repo).

## Thông báo đẩy (CHỈ khi cần – quy định từ 5/12/2026)
- Cập nhật dữ liệu thông thường (shop, BPTC, đặt hàng, QR, QA/QC, QS, thiết bị, kế hoạch): KHÔNG gửi thông báo. Chỉ đổi giờ `updated` + hash `h` trong `version.json` để app tự tải dữ liệu mới (workflow không còn chạy khi version.json đổi), tăng `V` trong sw.js, commit + push.
- Thông báo chỉ dùng cho 2 việc: (1) có cập nhật BẢN VẼ THIẾT KẾ mới; (2) nhắc việc do chủ app yêu cầu.
- Cách gửi: ghi 1 dòng nội dung vào `tools/notify.txt` rồi commit (workflow chạy khi file này đổi), hoặc gửi tay: Actions > Thong bao cap nhat > Run workflow, nhập nội dung (nhắc việc).
- Workflow `.github/workflows/push.yml` gửi tới mọi máy đã bật (bảng `push_subs` Supabase, secret VAPID_PRIVATE + PUSH_TOKEN). Xem kết quả ở tab Actions.
- Khi dùng notify.txt chỉ để lưu nhật ký thay đổi thì KHÔNG sửa file này (sửa là gửi thông báo).

## Cập nhật QR đợt mới (tự đặt vị trí lên mặt bằng thiết kế)
- Stage `07. QR tìm thép/<thư mục đợt>` và bản vẽ thiết kế tầng mới nhất (`02. Bản vẽ thiết kế`).
- Chạy: `python3 tools/qr_batch.py "<thư mục đợt>" /home/claude/thep-qr-b1/index.html /home/claude/ban-ve-fso/qr/index.html --design <pdf thiết kế tầng 1>`
  (đọc mã QR, thêm tem, dựng mặt bằng tầng 1 từ bản thiết kế 02-106, đặt pin theo nhãn dầm; in ra cấu kiện không thấy nhãn để xử lý tay). Chép lại index.html cho cả 2 repo, commit, push.
- Khi có bản vẽ shop dầm tầng 1: rà soát, ghép chi tiết thép (details) vào từng cấu kiện để quét QR ra chi tiết thép; việc này chưa làm vì shop tầng 1 chưa có trên Drive.

## Zone tầng 1 (tự động)
Nguồn ranh Zone: BPTC cốp pha dầm sàn T1 (MOS.029) trang "Mặt bằng chia Zone, lỗ mở và mạch ngừng". Ranh được căn lên mặt bằng thiết kế bằng các nhãn dầm trùng nhau (scale ≈2.177); mỗi ghim có `z`, tem có "ZONE x.y" trong tên đơn hàng chỉ hiện đoạn thuộc Zone đó. Khi BPTC đổi ranh, cập nhật hàm zone() rồi chạy lại.

## QUY TẮC AN TOÀN: tầng 1 ≠ hầm B1
Tem có "1F" / "TẦNG 1" trong tên đơn hàng hoặc cấu kiện bắt đầu "L1." thì `findDetail()` (qr/index.html) chỉ được lấy chi tiết có `floor:'L1'`. Khi nhập bản vẽ shop tầng 1 phải gắn `floor:'L1'` cho từng trang chi tiết; tuyệt đối không dùng chi tiết hầm B1 cho tem tầng 1.

## Cập nhật theo lịch (từ 4/12/2026)
- Script từng đợt đã dùng nằm ở `tools/pipeline/` (add_z3, build_bptc_dec, build_order, fix_t1, fix_col/colpin, qtest…). Chúng sửa tay theo từng đợt; dùng làm mẫu, đổi tên file/mã tài liệu rồi chạy.
- Tác vụ theo lịch 7h & 13h (Asia/Saigon): so danh sách file trong Drive (`FSO-QLTK`) với `tools/manifest.json`; có file mới/đổi thì chạy quy trình ở trên, tăng `V` sw.js, push (không gửi thông báo trừ khi là bản vẽ thiết kế), báo kết quả. Không có thay đổi thì chỉ báo "không có file mới".
- Sổ theo dõi thiết kế: DỮ LIỆU đồng bộ bởi 2 tác vụ email 7h/13h (RPC sync_docs). MÃ (RELEASES…) phải build lại vào repo `so-thiet-ke` và tăng `stk-vN` khi artifact đổi mã (hiện stk-v7).

## QA/QC – báo cáo ngày/tuần/tháng
- Nguồn: Drive `1. VPM - QL dự án/06_QAQC/{01. Báo cáo ngày, 02. Báo cáo tuần, 03. Báo cáo tháng}` (đánh số lại: 06_QAQC, 07_QS, 08_THIET_BI; thư mục 06_BAO_CAO_NGAY cũ đã bỏ).
- Quy trình: tải PDF báo cáo ngày về, OCR tesseract (vie+eng, trang 0–4) -> `tools/pipeline/extract_reports.py` sinh `data/qaqc.json` (ngày: nhân lực, công việc, kế hoạch hôm sau, nghiệm thu, thí nghiệm; tuần/tháng: chỉ danh sách + link Drive). Nội dung do OCR bản scan nên có thể sai chữ.
- UI: `qaqc.js` (tab QA/QC > Báo cáo). Cập nhật xong thì tăng `V` trong sw.js, commit + push, KHÔNG gửi thông báo.
- Sản lượng thi công (QA/QC, tab đầu): `data/workdone.json` = ranh zone B1/T1 (toạ độ chuẩn hoá trên zb1/zt1.jpg, vẽ gần đúng) + danh sách sự kiện đổ BT (cột/dầm-sàn, đủ/đợt) lấy từ báo cáo ngày. Mỗi lần có báo cáo mới: thêm sự kiện đổ BT vào `ev`, đồng thời thêm bản ghi tương ứng vào `sl_seed` trong `data/kehoach.json` để Kế hoạch & tiến độ nhận ngày đổ thực tế. Không còn ô nhập tay.
- QA/QC có 4 tab: Dashboard, Sản lượng thi công (bản gốc tiendo.js chế độ sl), Mặt bằng workdone (qaqc.js, % theo zone, xuất PDF qua lib/jspdf.min.js), Báo cáo (ngày/tuần/tháng đều là ghi chú văn bản, không xem PDF trong app). Báo cáo tuần/tháng: OCR rồi chạy `tools/pipeline/extract_weekly_monthly.py` (ghi thêm sm/w/p vào qaqc.json). % zone đang đổ theo đợt nằm ở trường `p` trong workdone.json (ước tính, cập nhật khi có báo cáo mới).

## 07/12/2026 (bv-v59)
- Thiết kế: 02-106 (Layout T1) thay trang 4 bằng bản cập nhật 07/12 (rev giữ 03).
- Shop: thêm STR.013 (chi tiết thép dầm Zone 1.2 + 2.1 tầng 1, 44 trang, đang trình) → chunk s013_0..5.
- BPTC: thêm MOS.038, MOS.039 (Cốp pha - Bê tông, đang trình), MB Logistic T1 (Tổ chức công trường).
- Thiết bị: tab mới (khoá mật khẩu) – data/thietbi.json + chunk e<key>_<n>; 99 PDF (chi phí, kiểm tra, bàn giao, tần số, hồ sơ khác), OCR tìm kiếm; thietbi.js. File .xlsb chưa đọc.

## 07/12/2026 (bv-v60)
- BPTC: chuyển 030.B, 031.A, 032.A, 034, 035 sang Bản duyệt bằng file scan trong 01_DUYET; thêm 036.B (duyệt) và 037 (đang trình). 011 "hầm tổng thể" (260909) trong 01_DUYET bị lỗi/cụt file, chưa đọc được.
- Thiết bị: bỏ nút Tải PDF (danh sách + trình xem).

## 07/12/2026 (bv-v61)
- Thiết bị: 2 mục con – "Sổ kho" (data/sokho.json, dựng từ 08_THIET_BI/9-7 FSO_Sổ kho_30-11-2026.xlsb: tồn = nhập − xuất, bấm dòng xem lịch sử nhập/xuất) và "Hồ sơ thiết bị" (sắp theo hạng mục → loại hồ sơ → nhà cung cấp → ngày).
- Cập nhật sổ kho: chuyển .xlsb → .ods bằng soffice, chạy work13/kho/build_kho.py (đọc sheet BÁO CÁO TỒN KHO + NHẬP DỮ LIỆU).

## bv-v62 — Khóa theo tên BCH + nhật ký truy cập
- Mọi màn khóa (kh, qa, qs, eq) có ô Họ tên + mật khẩu; tên phải có trong danh sách BCH (file 101126-FSO-SOL-Danh_sach_BCH, sheet DSNS) — trong index.html chỉ lưu mã băm (BCHL), khớp không phân biệt hoa/thường/dấu, chấp nhận cả phần trước @ của email.
- Menu có 🔒/🔓; chân menu hiện tên đang đăng nhập + nút Đăng xuất.
- Nhật ký gửi vào bv_visits (không đổi schema): doc = "Tên|chi tiết"; ev = login/denied/enter/leave/return/logout/open.
- Cập nhật danh sách BCH: tính lại băm 'fso-bch|'+chuẩn hóa tên (sha256, 20 ký tự đầu) rồi sửa BCHL.
- bv-v63: bỏ 🔒 thừa trong dòng phụ của menu (chỉ giữ biểu tượng bên phải).

## 08/12/2026 (bv-v64)
- Thiết kế: khôi phục bộ 261117 về bản gốc (trang 4 = 02-106 rev 03 ngày 17/11); thêm bộ mới 261207 (1 trang: 02-106 Layout T1 cập nhật 07/12) → chunk d261207_0.
- bv-v65: sửa vỡ giao diện trên máy tính: bỏ document.write, dùng desk.html (khung điện thoại 430px chứa index.html?frame=1).
- bv-v66: giao diện máy tính (≥1000px): menu cố định bên trái, nội dung rộng, bỏ khung điện thoại; desk.html chỉ còn chuyển hướng về index.html.
- bv-v67: sửa tô sáng mục menu đang chọn (Kế hoạch/QA không còn giữ highlight của mục trước).
- bv-v68: tab Thiết kế có nút '🔄 Cập nhật sổ' → mở claude.ai/new với lệnh điền sẵn (khung từ mốc 7h/13h gần nhất đến nay) để chạy tác vụ Email brief + đồng bộ app; ghi sự kiện req_update.
- bv-v69: nút Cập nhật sổ → lệnh rà soát TOÀN BỘ email từ 03/10/2026 (mọi folder + từ khóa), đối chiếu flows chống trùng, đồng bộ 5 collection.
- bv-v70 (12/12): Shop: thêm STR.014 "Thép sàn Zone 1.2 + 2.1 tầng 1" (file 10/12, 32 trang, đang trình; bìa ghi STR.009 do copy danh mục cũ) và scan duyệt 013d (STR.013.A, 56 trang) → 013 thành "Đã có bản duyệt". BPTC: MOS.038 & 039 bản B đã duyệt (chuyển từ đang trình), dựng lại 031.A và 025.A. QR: đợt 10 (485 tem, 10/14 file – thiếu 0111–0114 cột vì tên file có dấu ~ không stage được).
- bv-v71 (12/12): tab Thiết kế thêm bộ 261208 'Cầu thang, Ramp dốc phần ngầm' (23 trang, nguồn D:\VIET VU\01. DOCUMENT\01. FSO\01. BP02\261208...). Các trang cùng số hiệu ở bộ cũ được gắn 'đã có bản mới hơn'. Có gửi thông báo (bản vẽ thiết kế mới). Chưa nạp file Comment sheet của TVTK.
- bv-v72 (12/12): nút Cập nhật sổ: lệnh mới gọi fire_trigger tác vụ 'Email brief chiều 13:00' (kèm text quét toàn bộ từ 03/10) vì chat thường không có ArtifactData nên không đồng bộ được 391+32 doc qua hội thoại.
- bv-v74-75 (12/12): bỏ nút 'Cập nhật sổ' ở tab Thiết kế (Sổ tự cập nhật sau mỗi lần quét email 7h & 13h: Bước 3 của 2 tác vụ đã đồng bộ sang app).

## QUY TRÌNH KHI CHỦ APP BÁO "CẬP NHẬT" (từ 12/12/2026) – quét tất cả nguồn, không chờ chỉ định
1. Ổ D (bản vẽ thiết kế): `D:\VIET VU\01. DOCUMENT\01. FSO\01. BP02` – liệt kê thư mục con; thư mục có mã ngày (YYMMDD) mới hơn bộ mới nhất trong data/design.json (hiện 261208) = bộ phát hành mới → stage PDF trong `Drawing\PDF` (và comment sheet) → dựng chunk d<key>_n + design.json (mẫu tools/pipeline: work13/add_d261208.py) → gửi thông báo qua notify.txt.
2. Drive `G:\My Drive\1. VPM - QL dự án`: liệt kê đệ quy, lấy file có mtime > mốc `checked` trong tools/manifest.json: 02_SHOP (thực hiện/duyệt/CMT), 03_BPTC, 04_DAT_HANG_THEP, 05_QR (đợt mới), 06_QAQC, 07_QS, 08_THIET_BI. Bỏ qua Thumbs.db.
3. Làm theo từng mục ở trên; tên file có dấu '~' không stage được (đổi tên trên Drive).
4. Xong: cập nhật `checked` trong tools/manifest.json = giờ quét, tăng V sw.js, đổi updated version.json, commit + push, báo cáo những gì đổi và những gì chưa làm được.
- bv-v76 (12/12): mục Thiết kế (Sổ theo dõi thiết kế) bị KHOÁ (thêm 'td' vào LOCKED, cần tên BCH + mật khẩu). Chủ app xem Sổ ở link claude.ai hằng ngày; app không còn nhận dữ liệu email. Hai tác vụ 7h/13h chỉ còn quét email + ghi Sổ trên link (đã bỏ Bước 3 đồng bộ sang app). Tab 'Bản vẽ thiết kế' vẫn cập nhật từ ổ D khi chủ app báo.
- bv-v77 (12/12): tab Dashboard mới (dashboard.js, khoá BCH) gom số liệu chính; chuyển Dashboard khỏi QA/QC và biểu đồ nhân lực khỏi Kế hoạch & Tiến độ. Tab Hồ sơ khác (hosokhac.js): Vật liệu, RFI, RFA/RFC từ Drive `09_HO_SO_KHAC` -> `python3 tools/pipeline/add_hosokhac.py <thư mục đã stage>` (chunk eh<key>_n). QUY TẮC MỚI (thay quy tắc 'khoá Sổ' bv-v76): bản vẽ thiết kế cập nhật ở CẢ HAI nơi (app + Sổ theo dõi thiết kế); chỉ mục Thiết kế (Sổ) trong app bị khoá.
- bv-v78 (12/12): Dashboard viết lại, để ở cuối menu: ô số, sơ đồ quy trình, biểu đồ tròn, bảng zone, bản đồ mặt bằng B1/T1, thanh ngang, đường (quân số), cột (nghiệm thu), cột+đường (thép đặt); chạm vào để xem chi tiết. Tab Shop/BPTC > RFI/RFC (sau Tra thép QR; RFI|RFC, mỗi loại có File trình|File duyệt): `python3 -I tools/pipeline/add_hosokhac.py <root>` với root/<RFI|RFC>/<File trinh|File duyet>/*.pdf (Drive 09_HO_SO_KHAC: RFI/4-5-1 gửi đi -> File trình, 4-5-2 phản hồi -> File duyệt; RFC phẳng -> File trình). Bỏ Hồ sơ khác/vật liệu/RFA. Kế hoạch & Tiến độ > Tổng quan rút gọn. QR đợt 10 nhập lại đủ 14 file (531 tem, 46 mới).
- bv-v79 (12/12): Kế hoạch & TĐ: bỏ tab Chuẩn bị, mặc định Tầng 1; T1 lập lại theo KH mục 10 (Z1.2, Z2.1, Z2.2, Z3.1, Z3.2, P6-P5, Z1.1+bể); dòng 'Quân cần để kịp' 3 trường hợp (thực tế / KH / tính lại theo định mức, ngày chậm cộng thêm, cửa sổ 2-7 ngày); dòng 'Nguyên nhân chậm'; tab mới 'KH T1–B4' (data/kh10.json + 6 ảnh) và 'Tính định mức'. Dashboard có bộ lọc tầng T1/B1/B2/B3/B4/Tất cả. Hướng dẫn xuống cuối menu. Báo cáo ngày 136-143 (04-11/12) vào qaqc.json, sự kiện đổ cột vào workdone.json. Thư mục Drive 10_KH_THI_CONG là nguồn quét mới (build: tools/pipeline/build_kh10.py).

## 2026-12-16 20:20 · bv-v80
- Bản vẽ thiết kế: layout kết cấu tầng 1 cập nhật 14/12 (261216: 02-106 r04, 04-117 r04, 04-118/119/120 r03, 06-109 r03, 06-110 r01, 06-111 r02); bỏ layout 07/12.
- Shop: 014.A (thép sàn Zone 1.2 + 2.1 tầng 1) đã duyệt, 39 trang.
- BPTC: 029.A, 033.A đã duyệt; thêm 040 (thử tải cốp pha sàn T1); bỏ bản "đang trình" cũ.
- Báo cáo ngày 147 (15/12); Sổ kho 15/12/2026.
- QR: thêm đợt 11 (815 tem); dựng lại vị trí + zone tầng 1 theo layout rev 04, ưu tiên vị trí/tên dầm.

## 2026-12-16 20:30 · bv-v81
- BPTC: thêm MOS.029.A bản không có thẩm tra (47 trang) bên cạnh bản có thẩm tra (181 trang).

## 18/12/2026 (bv-v82)
- BPTC: thay MB Logistic T1 bằng bản REV02 (261218. MB LOGISTIC T1.pdf, nguồn OneDrive 45. ODC/02. BPTC/37. MB logistic T1/02. REV02), key 359fe06af1, bỏ bản 261205 (8918405b06). Script: tools/pipeline/upd_logistic.py.

## 23/12/2026 (bv-v83)
- Thiết kế: thêm bộ 261412 'MEP Early Work hầm B1–B4' (12 trang: lỗ mở sàn 20-210.1/.2, 20-211, 20-212, 20-213; lỗ mở vách 21-210…213; nối đất 22-211; chi tiết điển hình 30-310/311; bản vẽ 11–14/12, email 16/12, lưu 19/12; chưa có số rev). Script: tools/pipeline/add_d261412.py. Không gửi thông báo (chờ chủ app).
- Shop: thêm STR.016 (thép dầm Zone 2.2 + 3.1 tầng 1) bản scan TVGS duyệt 19/12, 48 trang (chunk s016d_0..5, OCR vie+eng). Script: tools/pipeline/add_s016d.py. Có ghi chú tay của TVGS trên trang 3 (danh mục) và trang 48.
- BPTC: thêm 2 mặt bằng chia Zone (mạch ngừng): hầm B2 (261208) và tầng 1 cập nhật (261210), cat Cốp pha - Bê tông, 'Đang trình'. Script: tools/pipeline/add_zone.py. MOS.032.A (Đợt 2 REV01, lưu lại 19/12) trùng bản đã có, bỏ qua.
- Sổ theo dõi thiết kế (claude.ai) đã có gói r1208 và r1216; không cần đổi mã.

## 24/12/2026 (bv-v84)
- Thiết kế: thay bộ 261216 bằng bản đã phát hành 261218 (cùng Rev 14/12, 8 trang) – tools/pipeline/rep_d261218.py. Sổ: RELEASES r1216 đổi tên thư mục 261218 (Đã phát hành), thêm r1214ew Early Work MEP (stk-v14). Gửi thông báo đẩy.
- 24/12 (bv-v85): Thiết kế thêm KT tầng 1 Podium (FSO_Kien truc_L1_261218, key 261218kt) – add_d261218kt.py; sổ thêm r1218kt (stk-v15). Không gửi thông báo.

## 2026-12-24 11:23 · bv-v86
- Trợ lý chat trong app: bỏ AI miễn phí trên Supabase; vẫn tìm trang liên quan + số liệu tiến độ trong app, câu cần AI thì nút "Hỏi trợ lý trên Zalo" chép sẵn câu hỏi và mở Zalo bot.

## 2026-12-24 11:31 · bv-v87
- Trợ lý chat trong app trả lời qua máy trợ lý (Claude Code) bằng hộp thư Supabase (chat_ask/chat_get); không trả lời kịp thì hiện kết quả tìm kiếm + nút Zalo.

## 2026-12-24 13:37 · bv-v88
- Bỏ bong bóng chat trợ lý khỏi app (không nạp chat.js nữa).

- 2026-12-24 21:xx: thêm bộ 261224 Kết cấu hầm B2 cập nhật (8 tờ), bv-v89, có thông báo.

- 2026-12-25: thêm mục Mô hình 3D (bv-v90 thử nhúng iframe; bv-v91 chuyển thành mục riêng trong menu, dạng thẻ mở Autodesk Viewer vì viewer.autodesk.com chặn nhúng: X-Frame-Options DENY).
