# Bàn giao source và triển khai Vercel

## Phạm vi gói

Gói này giữ nguyên ba calculator HTML gốc (`tb.html`, `tn.html`, `tvv.html`) cùng frontend React, API Express/tRPC, schema/migration và script bootstrap tài khoản quản trị. Ba calculator tiếp tục chạy trong iframe và nhận file dạng `File` qua `postMessage`; mã parser nghiệp vụ nằm trong các file HTML gốc, không được viết lại ở portal.

## Trạng thái cần hiểu trước khi deploy

Đây là source bundle để tiếp tục cấu hình và kiểm thử, chưa phải hệ thống production hoàn tất. Trên giao diện calculator, file hiện được chuyển từ trình duyệt của phiên đang dùng; chưa có luồng lấy bộ dữ liệu active từ backend để mọi người dùng cùng tính toán. Các trang tạo tài khoản khách/Ban Giám đốc và góp ý vẫn là prototype theo ghi nhận trước khi đóng gói.

Lưu file qua backend hiện phụ thuộc Manus private storage (`MANUS_API_URL`, `MANUS_API_KEY`). Các credentials đó không được giả định tồn tại hoặc có thể dùng trên Vercel. Vì vậy upload/activate bộ nguồn chưa được đảm bảo chạy sau khi đưa nguyên trạng lên Vercel. Cần triển khai một adapter object-storage tương thích (ví dụ S3-compatible private bucket với signed URL) và luồng tải active dataset xuống browser trước khi mở calculators. Không tải workbook thật vào Git hay source bundle.

Backend cần MySQL tương thích qua `DATABASE_URL`; không có DB dùng chung được kèm trong ZIP. Chưa chạy migration lên bất kỳ DB người dùng nào. Vercel Functions giới hạn body request mặc định 4.5 MB; upload file trực tiếp qua signed URL đến object storage nên được ưu tiên, không gửi workbook lớn qua function.

## Kiểm tra mã nguồn

Dùng Node tương thích với Vite 7 và pnpm theo `packageManager` trong `package.json`:

```bash
pnpm install --frozen-lockfile
pnpm check
pnpm test
pnpm build
```

Chạy local bằng `pnpm dev`. `pnpm start` chạy bản build server hiện tại. Kiểm tra cả đăng nhập, cookie HTTPS, quyền từng vai trò, migration, tải file, kích hoạt bộ mới và phục hồi bộ cũ bằng dữ liệu test không nhạy cảm trước khi dùng thật.

## Biến môi trường

Tham khảo `.env.example`. Cần tạo MySQL riêng và cài đặt `DATABASE_URL` trong môi trường host. Không commit `.env`, mật khẩu, token, signed URL hoặc dữ liệu APM01/BC02/KPI04.

`MANUS_API_URL` và `MANUS_API_KEY` chỉ thuộc adapter Manus hiện tại; không thay bằng secret bất kỳ nào trên Vercel. Trước khi bật upload, thay adapter bằng storage riêng có quyền private và kiểm thử quyền truy cập. Cấu hình CORS bucket chỉ cho phép origin của ứng dụng và URL đã ký ngắn hạn.

## Migration và bootstrap AD

Đọc toàn bộ SQL trước khi tự chạy migration trên database mới. Migration dataset là `drizzle/0002_dataset_sources.sql`; migration đăng nhập là `drizzle/0001_portal_auth.sql`. Lịch sử Drizzle nằm trong `drizzle/meta/` và cần đối chiếu trước khi chạy `pnpm db:migrate`; tuyệt đối không chạy `db:push` trên dữ liệu đang sử dụng mà chưa có backup và kế hoạch rollback.

Tạo AD chỉ sau khi DB được cấu hình và migration đã chạy trên DB mới/được phê duyệt. `scripts/bootstrap-portal-admin.ts` lấy mã, tên và mật khẩu khởi tạo từ biến môi trường, bỏ qua nếu tài khoản đã tồn tại và buộc đổi mật khẩu lần đầu. Không đưa thông tin đăng nhập thật vào file hoặc Git.

## Deploy Vercel

Vercel hỗ trợ Express như một Function và static files phải được phục vụ từ `public/**`; tuy nhiên repository hiện khởi động Express bằng listener trong `server/_core/index.ts`, build asset ra `dist/public` và sử dụng private storage API của Manus. Chưa có Vercel entrypoint/configuration hoàn tất cho source tree này. Vì vậy không nên nhấn Deploy với kỳ vọng login, API và upload hoạt động nguyên trạng. Trước production cần thêm/kiểm thử entrypoint serverless Express, mapping cho static assets và adapter lưu trữ độc lập; sau đó cấu hình MySQL và secrets trong Vercel Preview trước, kiểm thử end-to-end, rồi mới Production.

Nguồn đã kiểm tra ngày 2026-12-11:
- https://vercel.com/docs/frameworks/backend/express
- https://vercel.com/docs/functions/limitations
