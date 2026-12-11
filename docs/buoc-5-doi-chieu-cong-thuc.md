# Bước 5 — đối chiếu công thức dự báo TB, TN và TVV

## Kết luận hiện tại

Ba công cụ HTML đã được tích hợp vào cùng một giao diện theo quyền mẫu, nhưng công thức trong từng tệp vẫn được giữ riêng. Rà soát mã cho thấy cách ghép BC02/KPI04 và cách cộng thưởng quý/năm không đồng nhất giữa các vai trò. Chưa có workbook APM01, BC02, KPI04 hoặc kết quả chuẩn để chạy cùng một bộ số liệu và xác nhận tổng thu nhập.

Các tệp đầu vào dùng để rà mã là ba tệp HTML người dùng gửi: công cụ Trưởng Ban, công cụ Trưởng Nhóm và công cụ TVV. Mỗi file đính kèm có cùng tên `index.html`; bản trong project được đổi tên theo vai trò. Trong khung tích hợp, phần thay đổi chỉ gồm cầu nối nhận file, giới hạn tải file theo vai trò mẫu và vùng lưu trạng thái tạm trong bộ nhớ. Hàm tính toán gốc không được sửa.

## Công thức thể hiện trong từng công cụ

| Công cụ | Công thức và thành phần chính | Cách đưa khoản thưởng vào tổng |
|---|---|---|
| **TVV** | FYC theo IP hợp đồng có hiệu lực bằng IP × 30%. Thưởng năng suất chỉ mở khi IP chính thức tháng trước đạt 3 triệu; tỷ lệ dựa trên IP tháng hiện tại, với các mốc 12/24/50 triệu tương ứng 10%/15%/18%. Thưởng TVV mới xét thâm niên 1–12 tháng và IP tháng từ 12 triệu; thưởng chặng xét IP lũy kế trong chặng 3 tháng, mốc 50 triệu và mốc tăng tốc 100 triệu ở chặng đầu. Thưởng quý xét vào tháng cuối quý, yêu cầu PR15 từ 85%; tỷ lệ FYC quý lấy theo các bậc IP năm-to-date. | Thu nhập dự kiến cộng FYC, thưởng năng suất, thưởng TVV mới, thưởng chặng và khoản quý ở tháng cuối quý. Có logic thưởng cuối năm tháng 12. Cần xác nhận đầu ra cụ thể bằng workbook mẫu, nhất là cách phân loại hiệu lực/chờ phát hành và trạng thái đào tạo TVV mới. |
| **TN** | PTKD tháng dùng FYC × tỷ lệ theo IP và số HĐC của nhóm, với bậc IP 50/100/200/400 triệu. Mã còn có thưởng quản lý mới, thưởng TVV mới, thưởng tuyển luyện, thưởng quý/năm và khoản nhập tay cho thưởng hệ thống/ngoài chính sách. Thưởng tuyển luyện phụ thuộc số TVV trực tiếp đạt IP tháng từ 12 triệu. | Hàm `calculate()` cộng thu nhập cá nhân, tuyển dụng, quản lý, hệ thống, kinh doanh và chính sách bổ sung. Thưởng quý và thưởng năm được tính, hiển thị riêng nhưng không cộng vào biến `total` của forecast. Cần xác nhận đây có phải chủ đích nghiệp vụ hay không. |
| **TB** | FYC bằng IP × 30%. Tỷ lệ PTKD nhóm theo các bậc IP/HĐC. Phần PTKD TB tính theo tỷ lệ trên thưởng nhóm gián tiếp: 60%, 75%, 90% hoặc 100%, tùy số nhóm đạt điều kiện HĐC. Thưởng quý có điều kiện FYP Ban từ 750 triệu và PR15 từ 85%, với mức theo tỷ lệ thưởng nhóm và hệ số điều chỉnh. Thưởng năm 2026 theo bậc FYP, chỉ được cộng vào thu nhập tháng 12. | `calculate()` cộng thu nhập cá nhân, PTKD, quý, năm tháng 12, quản lý mới và hệ thống. Nhánh forecast dùng cách tính riêng; mã có điểm cần kiểm tra ở việc cập nhật bậc thưởng theo số liệu dự kiến và khoản PT hệ thống một lần. |

Các mức trên được đọc từ mã nguồn, không thay cho văn bản chính sách đã phê duyệt. Chưa có quyết định nào được áp dụng để làm tròn hoặc đồng nhất công thức giữa ba vai trò.

## Khác biệt ở cách đọc dữ liệu

- **TN** đọc APM01 và BC02 theo vị trí cột. KPI04 dò một số tên cột; nếu không nhận diện được cột IP thì có fallback theo vị trí cột 40 ở một layout cụ thể. Khi ghép dữ liệu, KPI04 thay bản BC02 có khóa hợp đồng trùng.
- **TB** đọc APM01, BC02 và KPI04 theo vị trí cột cố định. Nếu KPI04 có dữ liệu thì công cụ dùng KPI04 thay cho toàn bộ BC02; không ghép hai nguồn.
- **TVV** có hàm dò tiêu đề APM/KPI và hàm đọc riêng cho BC02. Trong tính toán, nếu có bản ghi KPI04 thì nguồn KPI04 được ưu tiên, nếu không mới dùng BC02.

Các cách ưu tiên nguồn này tạo ra kết quả khác nhau khi KPI04 chỉ có một phần dữ liệu, khi mã hợp đồng thiếu hoặc khi tiêu đề/cấu trúc cột thay đổi. Bộ ánh xạ APM/BC/KPI ở màn cấu hình prototype chưa nối vào các parser gốc.

## Các điểm cần xác nhận trước khi chuẩn hóa

1. Thưởng quý và thưởng năm của TN có cần cộng vào tổng forecast hay tiếp tục hiển thị riêng?
2. KPI04 là nguồn thay thế toàn bộ BC02, hay chỉ thay bản ghi trùng và giữ lại phần BC02 chưa có trong KPI04?
3. Các mốc HĐC, tỷ lệ FYC và điều kiện PR15 trong từng công cụ có cùng phiên bản chính sách không?
4. Dữ liệu forecast nhập tay được cộng vào IP hiện có hay dùng giá trị lớn hơn giữa IP thực tế và IP mục tiêu ở từng khoản thưởng?
5. Trạng thái hợp đồng, ngày phát hành và ngày thu nào là mốc chính thức cho từng phép tính?

## Điều kiện để kiểm thử số đầu ra

Cần một bộ workbook mẫu gồm APM01, BC02 và KPI04 đã được ẩn thông tin cá nhân không cần thiết, cùng kỳ tháng/quý/năm cần đối chiếu. Với cùng dữ liệu, cần xác định mã đại lý/TB/TN, tổng IP, số HĐC, trạng thái hợp đồng và các khoản thưởng kỳ vọng. Khi chưa có bộ này, kiểm tra hiện tại chỉ xác nhận được luồng mã và công thức được gọi, không thể xác nhận số tiền đầu ra với nghiệp vụ thực tế.


## Dấu mốc mã nguồn đã rà

- TVV: `parseApm`, `parseBc`, `parseKpi`, `calculateCore`, `rate`, `qRate`.
- TN: `parseApm`, `parseBc`, `parseKpi`, `mergePolicies`, `monthlyRate`, `managerReward`, `tvvNewReward`, `calculate`.
- TB: `parseApm`, `parseBc`, `parseKpi`, `groupRate`, `qRate`, `yReward`, `calculate`, `renderForecast`.
