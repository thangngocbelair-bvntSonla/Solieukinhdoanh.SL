# Kế hoạch — Cổng Dự báo Thu nhập BVNT Sơn La

## Phạm vi prototype Lite đến Bước 5

Prototype có trang đăng nhập mẫu, trang chính theo vai trò, màn quản trị dữ liệu APM01/BC02/KPI04, cấu hình ánh xạ chỉ số, tài khoản xem và góp ý. Các hành động của Bước 1–4 vẫn là giao diện trình diễn, chưa gọi backend.

Bước 5 đưa ba công cụ HTML do người dùng cung cấp vào trang thống nhất. Nút công cụ được lọc theo vai trò mẫu hiện có. Mỗi calculator chạy trong iframe sandbox; các công thức gốc được giữ nguyên. Khi AD chọn APM01, BC02 hoặc KPI04 ở trang dữ liệu, prototype chuyển các đối tượng File trong bộ nhớ trình duyệt vào calculator đang mở. Một shim lưu trạng thái trong bộ nhớ của iframe thay cho localStorage để tương thích với sandbox. Không có file nào được upload lên server hoặc lưu dùng chung giữa tài khoản.

Ba HTML nguồn hiện có chứa logic dự báo nhưng không có workbook nghiệp vụ APM01, BC02, KPI04 để chạy đối chiếu số đầu ra. Vì vậy, Bước 5 hoàn thành tích hợp prototype và rà soát tĩnh công thức; kiểm chứng số học bằng dữ liệu thật và quyết định xử lý chênh lệch vẫn mở. Các công thức không bị chỉnh sửa hoặc làm cho giống nhau.

## Quyền và dữ liệu cần giữ khi triển khai thật

TB được xem dự báo TB, TN và TVV; TN xem TN và TVV; TVV chỉ xem TVV; AD dùng cả ba công cụ. TB/TN/TVV được nhận diện theo mã đại lý trong APM01; AD đăng nhập bằng mã nhân viên. AD quản lý APM01, BC02, KPI04 và có thể tạo tài khoản Ban Giám đốc/Khách xem để xem và góp ý. Quy tắc mật khẩu khởi tạo đã nêu cần được triển khai an toàn, có đổi mật khẩu lần đầu và không được coi là bảo mật hoàn chỉnh nếu dùng nguyên mẫu chung.

## Kiến trúc và trách nhiệm thư mục

- `client/src/pages/Home.tsx` giữ trang đăng nhập mẫu, dashboard theo vai trò và các khu vực quản trị hiện có.
- `client/src/components/ForecastModule.tsx` dựng vùng bao cho từng calculator, hiển thị trạng thái file và chuyển tệp vào iframe.
- `client/public/forecast/tb.html`, `tn.html`, `tvv.html` giữ ba HTML gốc; chỉ bổ sung cầu nối truyền file, ẩn tải file với vai trò không phải AD và shim lưu trữ bộ nhớ cho sandbox.
- `client/src/index.css` chứa bố cục responsive cho trang tích hợp.
- `docs/buoc-5-doi-chieu-cong-thuc.md` ghi nhận công thức tĩnh và khác biệt giữa các công cụ.
- `TODO.md` theo dõi các đầu việc prototype đã xong và phần backend/đối chiếu mẫu còn mở.

## Thiết kế

Giữ phong cách bảng điều hành nội bộ hiện tại: xanh Bảo Việt trên nền sáng với điểm nhấn vàng, phân cấp rõ trạng thái dữ liệu và thao tác gọn trên màn hình nhỏ. Trang dự báo đặt bộ trạng thái nguồn và ghi chú kiểm thử phía trên calculator gốc. Mã HTML người dùng được chạy trong khung cách ly để giảm quyền truy cập của calculator đối với ứng dụng bao ngoài.
