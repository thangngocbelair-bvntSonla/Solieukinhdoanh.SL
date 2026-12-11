# Tiến độ

- [x] **Prototype Bước 1 — đăng nhập và trang chính:** giao diện tiếng Việt có trường mã nhân viên/mã đại lý và mật khẩu; đây là thiết kế mẫu, chưa xác thực tài khoản.
- [x] **Trang chính theo vai trò mẫu:** AD/TB/TN/TVV/Khách xem chỉ thấy các công cụ dự kiến theo quyền; bộ chọn vai trò chỉ phục vụ duyệt prototype.
- [x] **Prototype Bước 2 — quản trị dữ liệu nguồn:** AD có thể chọn APM01, BC02, KPI04; giao diện thể hiện tên file, kích thước, trạng thái đủ/thiếu, bộ dữ liệu hiện hành và lịch sử mẫu. Chưa upload hoặc lưu tập trung.
- [x] **Prototype Bước 3 — cấu hình chỉ số:** có tab APM01, BC02, KPI04 và bảng ánh xạ trường hệ thống sang tiêu đề Excel; chưa đọc workbook, kiểm tra cấu hình hoặc lưu.
- [x] **Prototype Bước 4 — tài khoản xem và góp ý:** có danh sách mẫu, form tạo tài khoản, tab góp ý và form gửi góp ý; các thao tác chưa ghi dữ liệu.
- [x] **Prototype Bước 5 — tích hợp ba công cụ gốc:** TB, TN và TVV mở theo quyền mẫu trong trang thống nhất; HTML nguồn được chạy trong iframe sandbox; công thức gốc được giữ nguyên. File AD chọn ở trang dữ liệu được chuyển tới calculator đang mở trong cùng phiên trình duyệt. Cầu nối chỉ truyền file trong trình duyệt; không upload, lưu dùng chung hoặc xác thực thật.
- [ ] **Đối chiếu số liệu công thức:** cần workbook mẫu APM01, BC02, KPI04 và kết quả chuẩn để kiểm tra dữ liệu đầu vào, các trường hợp biên và tổng thu nhập giữa ba công cụ; không tự hợp nhất các công thức đang khác nhau.
- [ ] **Đăng nhập thật và phân quyền backend:** AD dùng mã nhân viên; TB/TN/TVV dùng mã đại lý; TB được xem TB/TN/TVV, TN xem TN/TVV, TVV chỉ xem TVV, AD sử dụng cả ba. Không dùng bộ chọn vai trò mẫu ở production.
- [ ] **Lưu bộ dữ liệu dùng chung:** AD tải APM01, BC02, KPI04; kiểm tra đủ bộ trước khi thay bản có hiệu lực; lưu riêng tư, lịch sử và phiên bản để các tài khoản cùng dùng.
- [ ] **Đồng bộ tài khoản từ APM01:** liên kết mã đại lý, Ban, Nhóm và chức danh; áp dụng quyền phía máy chủ.
- [ ] **Cấu hình ánh xạ theo file thật:** đọc tiêu đề workbook; cho phép đối chiếu, kiểm tra và lưu cấu hình hiệu lực.
- [ ] **Quản trị tài khoản xem và góp ý:** AD tạo Ban Giám đốc/Khách xem, cấp phạm vi, nhận và phản hồi góp ý bằng backend.
- [ ] **Bảo mật vận hành:** mật khẩu khởi tạo theo quy tắc đã nêu, buộc đổi lần đầu; quản lý phiên, giới hạn đăng nhập thất bại và ghi nhật ký quản trị.
