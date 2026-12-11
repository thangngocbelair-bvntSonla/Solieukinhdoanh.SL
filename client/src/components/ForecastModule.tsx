import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Database,
  FileSpreadsheet,
  ShieldCheck,
} from "lucide-react";

export type ForecastModuleName = "Trưởng Ban" | "Trưởng Nhóm" | "TVV";
type SharedFileKind = "APM01" | "BC02" | "KPI04";
type SharedFiles = Partial<Record<SharedFileKind, File>>;
type PortalRole = "AD" | "TB" | "TN" | "TVV" | "Khách xem";

type ForecastModuleProps = {
  module: ForecastModuleName;
  role: PortalRole;
  files: SharedFiles;
  onBack: () => void;
  onOpenData: () => void;
};

const moduleSources: Record<ForecastModuleName, { file: string; label: string }> = {
  "Trưởng Ban": { file: "tb.html", label: "BVNT Income Planner — Trưởng Ban" },
  "Trưởng Nhóm": { file: "tn.html", label: "DỰ BÁO THU NHẬP TN" },
  TVV: { file: "tvv.html", label: "TVV Income Planner 2026" },
};

const fileKinds: SharedFileKind[] = ["APM01", "BC02", "KPI04"];

export default function ForecastModule({
  module,
  role,
  files,
  onBack,
  onOpenData,
}: ForecastModuleProps) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [frameReady, setFrameReady] = useState(false);
  const source = moduleSources[module];
  const selectedCount = fileKinds.filter((kind) => files[kind]).length;

  useEffect(() => {
    const target = frameRef.current?.contentWindow;
    if (!frameReady || !target) return;

    // The sandboxed iframe has an opaque origin, so postMessage must use "*".
    // The receiving page accepts messages only from its parent window.
    target.postMessage({ type: "BVNT_PORTAL_ROLE", role }, "*");
    for (const kind of fileKinds) {
      const file = files[kind];
      if (file) {
        target.postMessage({ type: "BVNT_SHARED_FILE", kind, file }, "*");
      }
    }
  }, [files, frameReady, role]);

  return (
    <main className="dashboard-page forecast-page">
      <div className="forecast-topline">
        <button className="back-link" onClick={onBack}>
          <ArrowLeft size={16} /> Trở về công cụ
        </button>
        <span className="admin-chip">
          <ShieldCheck size={15} /> BƯỚC 5 · CÔNG CỤ GỐC
        </span>
      </div>

      <section className="welcome-row data-welcome forecast-welcome">
        <div>
          <span className="eyebrow dark">DỰ BÁO THU NHẬP</span>
          <h1>{module}</h1>
          <p>{source.label}</p>
        </div>
        {role === "AD" && (
          <button className="config-shortcut" onClick={onOpenData}>
            <Database size={15} /> Dữ liệu nguồn <ArrowRight size={15} />
          </button>
        )}
      </section>

      <section className="forecast-source-note">
        <div className="forecast-source-icon">
          <FileSpreadsheet size={19} />
        </div>
        <div className="forecast-source-copy">
          <b>Đang dùng công cụ HTML gốc do bạn cung cấp</b>
          <span>
            Công thức của từng vai trò được giữ nguyên. File đã chọn trong phiên này được chuyển
            vào khung tính toán cách ly, không tải lên máy chủ.
          </span>
        </div>
        <span className="forecast-isolation">KHUNG CÁCH LY</span>
      </section>

      <section className="forecast-data-strip" aria-label="Trạng thái file nguồn">
        <div className="forecast-data-label">
          <Database size={16} />
          <span>File nguồn trong phiên duyệt</span>
        </div>
        <div className="forecast-file-chips">
          {fileKinds.map((kind) => (
            <span className={files[kind] ? "present" : "missing"} key={kind}>
              <i /> {kind} {files[kind] ? "ĐÃ CHỌN" : "CHƯA CÓ"}
            </span>
          ))}
        </div>
        <small>{selectedCount}/3 file được chuyển vào calculator</small>
      </section>

      <div className="forecast-validation-note" role="note">
        <span className="forecast-validation-mark">i</span>
        <p>
          {selectedCount < 3
            ? "Chưa có đủ workbook APM01, BC02 và KPI04 để đối chiếu số đầu ra. Công thức nguồn được giữ nguyên."
            : "Đã chọn đủ ba file và chuyển vào calculator. Kết quả vẫn cần được đối chiếu với workbook mẫu và số chuẩn nghiệp vụ."}{" "}
          Dữ liệu dùng chung giữa tài khoản sẽ cần backend ở bước sau.
        </p>
        {role === "AD" && <button onClick={onOpenData}>Mở dữ liệu nguồn</button>}
      </div>

      <section className="forecast-frame-card">
        <div className="forecast-frame-heading">
          <div>
            <b>{source.label}</b>
            <span>File gốc được chạy trong vùng cách ly của trình duyệt</span>
          </div>
          <span>KỲ DỰ BÁO · THEO NGUỒN</span>
        </div>
        <iframe
          key={source.file}
          ref={frameRef}
          title={`Công cụ dự báo ${module}`}
          src={`/forecast/${source.file}`}
          sandbox="allow-scripts allow-forms allow-downloads"
          referrerPolicy="no-referrer"
          onLoad={() => setFrameReady(true)}
        />
      </section>
      <footer className="page-footer">
        BẢO VIỆT NHÂN THỌ SƠN LA <span>·</span> Prototype Bước 5 · Chưa có xác thực hoặc lưu dữ liệu thật
      </footer>
    </main>
  );
}
