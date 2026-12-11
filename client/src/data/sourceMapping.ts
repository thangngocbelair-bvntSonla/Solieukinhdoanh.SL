type FileKind = "APM01" | "BC02" | "KPI04";

export type SuggestedMapping = {
  field: string;
  sourceHeader: string;
  sourceLocation?: string;
  note?: string;
};

/**
 * Gợi ý ánh xạ được đọc từ hàng tiêu đề của các workbook người dùng gửi.
 * Đây chưa phải cấu hình đã lưu hoặc xác nhận nghiệp vụ.
 */
export const suggestedMappings: Record<FileKind, SuggestedMapping[]> = {
  APM01: [
    { field: "Mã đại lý / mã TVV", sourceHeader: "Mã TVV" },
    { field: "Tên đại lý / TVV", sourceHeader: "Tên TVV" },
    { field: "Ban", sourceHeader: "Ban" },
    { field: "Mã Ban", sourceHeader: "Mã ban" },
    { field: "Nhóm", sourceHeader: "Nhóm" },
    { field: "Mã Nhóm", sourceHeader: "Mã nhóm" },
    { field: "Chức vụ", sourceHeader: "Chức vụ TVV" },
    { field: "Trạng thái", sourceHeader: "Trạng thái TVV" },
    { field: "Ngày bắt đầu làm việc", sourceHeader: "Ngày bắt đầu làm việc" },
    { field: "Ngày hiệu lực chức vụ", sourceHeader: "Ngày hiệu lực chức vụ" },
  ],
  BC02: [
    { field: "Mã đại lý", sourceHeader: "MÃ ĐẠI LÝ" },
    { field: "Tên đại lý", sourceHeader: "TÊN ĐẠI LÝ" },
    { field: "Mã Ban", sourceHeader: "MÃ BAN" },
    { field: "Tên Ban", sourceHeader: "TÊN BAN" },
    { field: "Mã Nhóm", sourceHeader: "MÃ NHÓM" },
    { field: "Tên Nhóm", sourceHeader: "TÊN NHÓM" },
    { field: "Số hợp đồng", sourceHeader: "SỐ HỢP ĐỒNG" },
    { field: "Tình trạng hồ sơ", sourceHeader: "TÌNH TRẠNG HỒ SƠ" },
    { field: "Ngày thu", sourceHeader: "NGÀY THU" },
    { field: "Ngày phát hành", sourceHeader: "NGÀY PHÁT HÀNH" },
    { field: "IP", sourceHeader: "IP", sourceLocation: "Measures · hàng 1" },
    { field: "AFYP", sourceHeader: "AFYP", sourceLocation: "Measures · hàng 1" },
  ],
  KPI04: [
    { field: "Mã TVV hoạt động", sourceHeader: "Mã TVV hoạt động" },
    { field: "Tên TVV hoạt động", sourceHeader: "Tên TVV hoạt động" },
    { field: "Mã Ban", sourceHeader: "Mã ban" },
    { field: "Tên Ban", sourceHeader: "Tên ban" },
    { field: "Mã Nhóm", sourceHeader: "Mã nhóm" },
    { field: "Tên Nhóm", sourceHeader: "Tên nhóm" },
    { field: "Hợp đồng", sourceHeader: "Hợp đồng" },
    { field: "Ngày phát hành", sourceHeader: "Ngày phát hành" },
    { field: "Số tiền bảo hiểm", sourceHeader: "Số tiền bảo hiểm" },
    { field: "Phí định kỳ", sourceHeader: "Phí định kỳ" },
    { field: "IP", sourceHeader: "IP", sourceLocation: "Measures · hàng 1" },
    { field: "FYP", sourceHeader: "FYP", sourceLocation: "Measures · hàng 1" },
    { field: "FYC", sourceHeader: "FYC", sourceLocation: "Measures · hàng 1" },
    { field: "AFYP", sourceHeader: "AFYP", sourceLocation: "Measures · hàng 1" },
  ],
};
