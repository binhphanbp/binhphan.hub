/* ==========================================================================
   BAF736 · Final Exam Review Studio — 240 Official Lecturer Questions
   100% Additive & Isolated Module — Zero Side-Effects on Core Course Data
   4 High-Impact Study Modes:
     1. Focus Drill (Luyện từng câu): Chapter/Status/Tag filters, 1-240 matrix,
        EN/Song ngữ/VI quick switcher, option striker, shuffle A-D, shortcuts
     2. Speed Cheat-Sheet (Ôn cấp tốc): Rapid list review with global reveal/hide
        and in-place self-testing
     3. Official Mock Exam (Thi thử 40 câu): HUB Blueprint (4-6-10-4-10-6),
        Even 36, All 40 Calculations, Wrong & Starred Review + /10 Score Report
     4. High-Yield Reference (Công thức & Luật hay bẫy): 2025-2026 VN law rules
        & core IB formulas with 1-tap jump to exact question numbers
   ========================================================================== */
(function () {
  "use strict";

  const STORAGE_KEY = "ibc_final240_state";
  const HUB_BLUEPRINT = { 1: 4, 2: 6, 3: 10, 4: 4, 5: 10, 6: 6 };
  const CH_META = [
    { id: 1, shortVi: "Tổng quan IB", shortEn: "Overview of IB", fullVi: "Chương 1 · Tổng quan về Ngân hàng Đầu tư", fullEn: "Chapter 1 · Overview of Investment Banking" },
    { id: 2, shortVi: "Huy động vốn", shortEn: "Capital Raising", fullVi: "Chương 2 · Nghiệp vụ hỗ trợ huy động vốn", fullEn: "Chapter 2 · Capital-Raising Services" },
    { id: 3, shortVi: "Tư vấn M&A", shortEn: "M&A Advisory", fullVi: "Chương 3 · Nghiệp vụ tư vấn M&A", fullEn: "Chapter 3 · M&A Advisory Services" },
    { id: 4, shortVi: "Quản lý tài sản", shortEn: "Asset Mgmt", fullVi: "Chương 4 · Nghiệp vụ quản lý tài sản", fullEn: "Chapter 4 · Asset Management Services" },
    { id: 5, shortVi: "Tư vấn DN", shortEn: "Corp. Advisory", fullVi: "Chương 5 · Nghiệp vụ tư vấn doanh nghiệp", fullEn: "Chapter 5 · Corporate Advisory Services" },
    { id: 6, shortVi: "Hỗ trợ GD", shortEn: "Trading Support", fullVi: "Chương 6 · Nghiệp vụ hỗ trợ giao dịch", fullEn: "Chapter 6 · Trading Support Services" }
  ];
  const LETTERS = ["A", "B", "C", "D"];

  /* ---------------- Icons (1.5px stroke, zero emoji) ---------------- */
  const svgIco = (body, cls) =>
    `<svg class="ico ${cls || ""}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
  const ICO = {
    award: svgIco(`<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>`),
    target: svgIco(`<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>`, "ico-sm"),
    list: svgIco(`<line x1="9" y1="6" x2="20" y2="6"/><line x1="9" y1="12" x2="20" y2="12"/><line x1="9" y1="18" x2="20" y2="18"/><polyline points="4 6 5 7 7 5"/><polyline points="4 12 5 13 7 11"/><polyline points="4 18 5 19 7 17"/>`, "ico-sm"),
    clock: svgIco(`<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/>`, "ico-sm"),
    book: svgIco(`<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>`, "ico-sm"),
    star: svgIco(`<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>`, "ico-sm"),
    starFill: svgIco(`<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="currentColor"/>`, "ico-sm"),
    flag: svgIco(`<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>`, "ico-sm"),
    flagFill: svgIco(`<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" fill="currentColor"/><line x1="4" y1="22" x2="4" y2="15"/>`, "ico-sm"),
    check: svgIco(`<polyline points="20 6 9 17 4 12"/>`, "ico-sm"),
    x: svgIco(`<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>`, "ico-sm"),
    arrowL: svgIco(`<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>`, "ico-sm"),
    arrowR: svgIco(`<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>`, "ico-sm"),
    shuffle: svgIco(`<polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/>`, "ico-sm"),
    grid: svgIco(`<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>`, "ico-sm"),
    eye: svgIco(`<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>`, "ico-sm"),
    eyeOff: svgIco(`<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/>`, "ico-sm"),
    rotate: svgIco(`<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>`, "ico-sm"),
    search: svgIco(`<circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/>`, "ico-sm"),
    calc: svgIco(`<rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="8.01" y2="10"/><line x1="12" y1="10" x2="12.01" y2="10"/><line x1="16" y1="10" x2="16.01" y2="10"/><line x1="8" y1="14" x2="8.01" y2="14"/><line x1="12" y1="14" x2="12.01" y2="14"/><line x1="16" y1="14" x2="16.01" y2="14"/><line x1="8" y1="18" x2="12" y2="18"/><line x1="16" y1="18" x2="16.01" y2="18"/>`, "ico-sm"),
    scale: svgIco(`<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>`, "ico-sm"),
    strike: svgIco(`<line x1="4" y1="12" x2="20" y2="12"/><path d="M16 7.5c0-1.9-1.8-3.5-4-3.5s-4 1.4-4 3.2c0 1.4 1 2.3 2.7 2.8"/><path d="M8 16.5c0 1.9 1.8 3.5 4 3.5s4-1.4 4-3.2c0-.9-.4-1.6-1.1-2.2"/>`, "ico-xs"),
    spark: svgIco(`<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>`, "ico-sm"),
    alert: svgIco(`<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>`, "ico-sm")
  };

  /* ---------------- High-Yield Reference Data (Linked to Q#) ---------------- */
  const LAW_CHEATSHEET = [
    {
      cat: "Phát hành & Cổ phần hóa (2025–2026)",
      catEn: "Issuance & Equitisation (2025–2026)",
      title: "Nghị định 57/2026/NĐ-CP (hiệu lực 13/02/2026) — Phương thức bán cổ phần lần đầu",
      titleEn: "Decree 57/2026/ND-CP (eff. 13 Feb 2026) — Initial Equitisation Sales",
      rule: "Điều 9 chỉ giữ lại 2 phương thức: Đấu giá công khai và Thỏa thuận trực tiếp (đã bãi bỏ Bảo lãnh phát hành và Dựng sổ trong cổ phần hóa). Doanh nghiệp cấp II không thuộc đối tượng cổ phần hóa trực tiếp. Giá trị doanh nghiệp nhỏ hơn tổng nợ phải trả thì không cổ phần hóa nguyên trạng mà phải tái cơ cấu nợ với DATC/chủ nợ. Nhà đầu tư chiến lược phải có lãi 2 năm liên tiếp, không lỗ lũy kế, cùng ngành nghề kinh doanh chính tối thiểu 3 năm và hạn chế chuyển nhượng 3 năm.",
      ruleEn: "Art. 9 retains ONLY public auction and direct negotiation (abolishing underwriting and book-building). Tier-II subsidiaries are excluded from direct equitisation. Value < total liabilities requires debt restructuring (DATC/creditors). Strategic investors need 2 consecutive profitable years, no accumulated losses, 3 years in core sector, and a 3-year lock-up.",
      qs: [173, 183, 184, 191]
    },
    {
      cat: "Trái phiếu riêng lẻ (2026)",
      catEn: "Private Corporate Bonds (2026)",
      title: "Luật 56/2024/QH15 (hiệu lực 01/01/2026) — Điều kiện NĐT cá nhân mua trái phiếu riêng lẻ",
      titleEn: "Law 56/2024/QH15 (eff. 1 Jan 2026) — Retail Professional Bond Buyers",
      rule: "Nhà đầu tư chứng khoán chuyên nghiệp là cá nhân chỉ được mua trái phiếu doanh nghiệp phát hành riêng lẻ khi trái phiếu đồng thời có xếp hạng tín nhiệm VÀ (có tài sản bảo đảm HOẶC có bảo lãnh thanh toán của tổ chức tín dụng). Trái phiếu chỉ có xếp hạng tín nhiệm mà không có tài sản bảo đảm/bảo lãnh ngân hàng thì chỉ NĐT chuyên nghiệp là tổ chức được mua.",
      ruleEn: "Individual professional securities investors may buy privately placed corporate bonds ONLY if the bonds carry a credit rating AND (collateral OR a bank payment guarantee). Otherwise, only institutional professional investors may buy.",
      qs: [80]
    },
    {
      cat: "Niêm yết & Chào bán ra công chúng",
      catEn: "Listing & Public Offerings",
      title: "Nghị định 155/2020 (sửa đổi bởi NĐ 245/2025) & Luật Chứng khoán 2019",
      titleEn: "Decree 155/2020 (amended by Decree 245/2025) & Law on Securities 2019",
      rule: "Điều 109 (niêm yết cổ phiếu): Vốn điều lệ đã góp ≥ 30 tỷ đồng; ROE năm liền trước ≥ 5%; tối thiểu 15% cổ phiếu có quyền biểu quyết do ≥ 100 cổ đông không phải cổ đông lớn nắm giữ (nếu vốn < 1.000 tỷ; ≥ 10% nếu vốn ≥ 1.000 tỷ). Điều 15 (IPO): 2 năm liền trước có lãi, không lỗ lũy kế; cổ đông lớn cam kết nắm giữ ≥ 20% vốn ít nhất 1 năm. Thời hạn phân phối công khai tối đa 90 ngày (gia hạn tối đa 30 ngày); thời gian đăng ký mua tối thiểu 20 ngày.",
      ruleEn: "Art. 109 listing: Paid-in capital >= 30B VND, prior-year ROE >= 5%, >= 15% voting shares held by >= 100 non-major shareholders (< 1,000B capital). Art. 15 IPO: 2 profitable years, no accumulated loss, major shareholders lock up >= 20% for 1 year. Distribution window: 90 days (+30 max); subscription >= 20 days.",
      qs: [46, 51, 55, 164, 180]
    },
    {
      cat: "Bảo lãnh phát hành & An toàn vốn",
      catEn: "Underwriting Limits & Conflicts",
      title: "Thông tư 121/2020/TT-BTC Điều 23 — Hạn mức cam kết chắc chắn & Xung đột lợi ích",
      titleEn: "Circular 121/2020 Art. 23 — Firm-Commitment Cap & Independence",
      rule: "Tổng giá trị bảo lãnh cam kết chắc chắn không vượt quá MIN(Vốn chủ sở hữu; 15 × (Tài sản ngắn hạn − Nợ ngắn hạn)). Công ty chứng khoán sở hữu ≥ 10% vốn điều lệ của tổ chức phát hành bị cấm làm tổ chức bảo lãnh cam kết chắc chắn hoặc tổ chức bảo lãnh chính.",
      ruleEn: "Max firm-commitment underwriting = min(Owners' Equity, 15 * (Current Assets - Current Liabilities)). A securities firm holding >= 10% of the issuer cannot act as firm-commitment or lead underwriter.",
      qs: [64, 65]
    },
    {
      cat: "Cạnh tranh & M&A Việt Nam",
      catEn: "Competition & M&A Thresholds",
      title: "Luật Cạnh tranh 2018 & Nghị định 35/2020/NĐ-CP Điều 13 — Ngưỡng thông báo tập trung kinh tế",
      titleEn: "Competition Law 2018 & Decree 35/2020 Art. 13 — Merger Notification",
      rule: "Phải thông báo trước cho Ủy ban Cạnh tranh Quốc gia (NCC) nếu vượt bất kỳ ngưỡng nào (doanh nghiệp thông thường): Tổng tài sản hoặc tổng doanh thu tại VN ≥ 3.000 tỷ; Giá trị giao dịch ≥ 1.000 tỷ; Thị phần kết hợp ≥ 20%. Công ty đại chúng bị mua gom đạt ≥ 25% quyền biểu quyết phải chào mua công khai (Luật CK Điều 35).",
      ruleEn: "Pre-merger filing with NCC is mandatory if any threshold is met (non-financial): VN assets or revenue >= 3,000B VND, transaction value >= 1,000B VND, or combined market share >= 20%. Public tender offer triggers at >= 25% voting shares (Securities Law Art. 35).",
      qs: [97, 108, 118, 119]
    },
    {
      cat: "Quản lý danh mục & Quỹ đầu tư",
      catEn: "Portfolio & Fund Regulations",
      title: "Luật Chứng khoán 2019 Điều 102 & Quy định ủy thác quản lý danh mục",
      titleEn: "Securities Law 2019 Art. 102 & Portfolio Management Prohibitions",
      rule: "Công ty quản lý quỹ tuyệt đối không được cam kết mức sinh lời cố định hoặc bảo toàn vốn cho khách hàng (trừ trường hợp pháp luật cho phép); phải tách biệt hoàn toàn tài sản khách hàng tại ngân hàng giám sát; được phép và có nghĩa vụ tìm hiểu thông tin ngoài phạm vi danh mục để đánh giá khẩu vị rủi ro phù hợp.",
      ruleEn: "Fund managers are strictly prohibited from guaranteeing fixed returns or principal protection; client assets must be segregated at a supervisory bank; inquiring about outside financial matters for suitability is valid and required.",
      qs: [130, 146, 158]
    },
    {
      cat: "Giao dịch HOSE / HNX & Ký quỹ",
      catEn: "HOSE / HNX Trading & Margin Rules",
      title: "Biên độ, Bước giá HOSE/HNX & Quy định lệnh thị trường",
      titleEn: "Price Limits, Tick Sizes & Market Orders on HOSE / HNX",
      rule: "HOSE: Biên độ ±7%; Bước giá < 10.000đ là 10đ, từ 10.000 đến 49.950đ là 50đ, từ 50.000đ trở lên là 100đ. Giá trần làm tròn XUỐNG theo bước giá tại vùng giá trần; giá sàn làm tròn LÊN theo bước giá tại vùng giá sàn (chú ý ranh giới 50.000đ ở Câu 231!). HNX: Biên độ ±10%, bước giá 100đ, lệnh MAK khớp ngay phần có thể và hủy phần dư. Thanh toán cổ phiếu chu kỳ T+2 (tiền/chứng khoán về trước 12h ngày T+2).",
      ruleEn: "HOSE: +/-7%; tick <10k = 10, 10k-49,950 = 50, >=50k = 100. Ceiling rounds DOWN using ceiling-band tick; floor rounds UP using floor-band tick (watch the 50,000 boundary in Q231!). HNX: +/-10%, tick 100, MAK fills immediately and cancels remainder.",
      qs: [208, 211, 214, 231, 236, 238]
    }
  ];

  const FORMULA_CHEATSHEET = [
    {
      group: "Chương 2 · Huy động vốn & Đấu giá",
      groupEn: "Ch.2 · Capital Raising & Auctions",
      name: "Hạn mức bảo lãnh cam kết chắc chắn",
      nameEn: "Firm-Commitment Underwriting Cap",
      formula: "Hạn mức tối đa = min(Vốn CSH, 15 × (TS ngắn hạn − Nợ ngắn hạn))",
      note: "Câu 64: min(900 tỷ, 15 × 50 tỷ) = 750 tỷ đồng.",
      qs: [64, 67, 70]
    },
    {
      group: "Chương 2 · Huy động vốn & Đấu giá",
      groupEn: "Ch.2 · Capital Raising & Auctions",
      name: "Giá đấu thành công bình quân gia quyền & Bẫy bước giá",
      nameEn: "Weighted-Avg Auction Price & Off-Tick Trap",
      formula: "P_bq = Σ(P_i × Q_trúng,i) / ΣQ_trúng (LOẠI bỏ mọi lệnh vi phạm bước giá / dưới giá khởi điểm trước khi xếp sổ)",
      note: "Câu 71: Lệnh R đặt 25.250đ sai bước giá 100đ → bị loại! Bình quân lệnh hợp lệ = 25.400đ.",
      qs: [71, 74]
    },
    {
      group: "Chương 3 · Định giá & M&A",
      groupEn: "Ch.3 · Valuation & M&A",
      name: "Tỷ lệ hoán đổi cổ phiếu & Hủy cổ phần sở hữu chéo khi sáp nhập",
      nameEn: "Exchange Ratio & Cancelling Pre-Owned Target Shares",
      formula: "Cổ phiếu mới phát hành = (Số CP bên bị sáp nhập của cổ đông ngoài) / Tỷ lệ quy đổi",
      note: "Câu 113: A đã nắm 25% của B → chỉ hoán đổi 75% còn lại (60 triệu CP ÷ 1,6 = 37,5 triệu CP mới → +375 tỷ → 2.875 tỷ).",
      qs: [110, 111, 112, 113, 114, 115, 117]
    },
    {
      group: "Chương 4 · Quản lý Danh mục",
      groupEn: "Ch.4 · Portfolio Management",
      name: "Sharpe, Treynor, Jensen's Alpha & Tỷ suất sinh lời HPR",
      nameEn: "Sharpe, Treynor, Jensen's Alpha & HPR",
      formula: "Sharpe = (Rp − Rf)/σp | Treynor = (Rp − Rf)/βp | α = Rp − [Rf + βp(Rm − Rf)] | HPR = (P1 − P0 + D_nhận)/P0",
      note: "Câu 153: Cổ tức chốt quyền sau ngày bán KHÔNG được tính vào HPR! (46.000 − 40.000 + 1.500)/40.000 = 18,75%.",
      qs: [149, 150, 151, 152, 153, 154, 155]
    },
    {
      group: "Chương 5 · Tư vấn Doanh nghiệp & Cổ phần hóa",
      groupEn: "Ch.5 · Corporate Advisory & Equitisation",
      name: "Giá trị tiềm năng phát triển khi cổ phần hóa (Định giá tài sản)",
      nameEn: "Development Potential Value in Equitisation",
      formula: "Giá trị tiềm năng phát triển = Vốn nhà nước × (ROE_bq 3 năm − Lãi suất TPCP 5 năm)",
      note: "Câu 197: 1.000 tỷ × (12% − 4%) = 80 tỷ đồng.",
      qs: [193, 194, 195, 196, 197, 198, 199]
    },
    {
      group: "Chương 6 · Giao dịch, Ký quỹ & Khớp lệnh định kỳ",
      groupEn: "Ch.6 · Trading, Margin & Call Auction",
      name: "Giá bị gọi bổ sung ký quỹ (Margin Call) & Giá khớp lệnh định kỳ",
      nameEn: "Margin Call Price Drop & Call Auction Equilibrium",
      formula: "(V − Nợ vay) / V = Tỷ lệ duy trì (MMR) → V_call = Nợ vay / (1 − MMR)",
      note: "Câu 235: Nợ 80 triệu, MMR 30% → V_call = 114,29 triệu (giảm 42,9% từ 200 triệu). Câu 236: Khớp lệnh định kỳ chọn mức giá có khối lượng khớp lớn nhất (6.000 CP tại 30.300đ).",
      qs: [231, 232, 233, 234, 235, 236, 237]
    }
  ];

  /* ---------------- Utilities ---------------- */
  function appLang() {
    return (window.I18N && window.I18N.lang) || "vi";
  }
  function isAppEn() {
    return appLang() === "en";
  }
  function t(vi, en) {
    return isAppEn() ? en : vi;
  }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function normVi(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  }
  function fmtTimer(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return mm + ":" + ss;
  }
  function fmtDateShort(ts) {
    try {
      const d = new Date(ts);
      const dd = String(d.getDate()).padStart(2, "0");
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const hh = String(d.getHours()).padStart(2, "0");
      const mi = String(d.getMinutes()).padStart(2, "0");
      return `${dd}/${mm} ${hh}:${mi}`;
    } catch (e) {
      return "";
    }
  }
  function shuffleArr(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }
  function getData() {
    return Array.isArray(window.FINAL_240) ? window.FINAL_240 : [];
  }

  /* ---------------- Safe Persistence ---------------- */
  function defaultPersisted() {
    return {
      answers: {},
      wrongSet: {},
      stars: {},
      mockHistory: [],
      prefs: {
        displayLang: "bi",
        shuffleOpts: false
      }
    };
  }
  function loadPersisted() {
    const def = defaultPersisted();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return def;
      return {
        answers: parsed.answers && typeof parsed.answers === "object" ? parsed.answers : {},
        wrongSet: parsed.wrongSet && typeof parsed.wrongSet === "object" ? parsed.wrongSet : {},
        stars: parsed.stars && typeof parsed.stars === "object" ? parsed.stars : {},
        mockHistory: Array.isArray(parsed.mockHistory) ? parsed.mockHistory : [],
        prefs: Object.assign({ displayLang: "bi", shuffleOpts: false }, parsed.prefs || {})
      };
    } catch (e) {
      return def;
    }
  }
  function savePersisted() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch (e) {}
  }

  let persisted = loadPersisted();

  /* ---------------- In-Memory UI State ---------------- */
  let rootEl = null;
  let hostCtx = {};
  let mockTimerId = null;
  let keyListener = null;

  const ui = {
    mode: "drill", // "drill" | "sheet" | "mock" | "cheatsheet"
    chFilter: 0, // 0 = all, 1..6
    statusFilter: "all", // "all" | "unseen" | "wrong" | "starred" | "calc" | "law"
    searchQuery: "",
    currentNum: 1,
    pinnedNum: 0,
    showMatrix: false,
    drillReveal: {}, // { [num]: true } for "Xem đáp án" without picking
    drillElim: {}, // { [num]: { [origIdx]: true } }
    optOrderMap: {}, // { [num]: [0,1,2,3] shuffled }
    sheetRevealAll: false,
    sheetRevealed: {},
    sheetPage: 1,
    sheetPerPage: 40,
    mockPreset: "hub40", // "hub40" | "even36" | "calc40" | "wrong"
    mockEnOnly: true,
    mockShuffleOpts: true,
    mockSession: null, // { id, label, items: [{ num, order }], picked: {}, flags: {}, elim: {}, idx, totalSec, remainSec, startedAt, done, reviewFilter, showSubmitConfirm }
    mockNavOpenMob: false
  };

  function getDisplayLang() {
    const dl = persisted.prefs && persisted.prefs.displayLang;
    if (dl === "en" || dl === "bi" || dl === "vi") return dl;
    return isAppEn() ? "en" : "bi";
  }

  function getOptOrder(num, shuffled) {
    if (!shuffled) return [0, 1, 2, 3];
    if (!ui.optOrderMap[num]) ui.optOrderMap[num] = shuffleArr([0, 1, 2, 3]);
    return ui.optOrderMap[num];
  }

  function getFilteredQuestions() {
    const all = getData();
    const qNorm = normVi(ui.searchQuery);
    const numOnly = qNorm.match(/^(?:cau\s*|q\s*|f-?)?(\d{1,3})$/);
    const exactNum = numOnly ? Number(numOnly[1]) : 0;

    return all.filter((item) => {
      if (ui.chFilter && item.ch !== ui.chFilter) return false;
      if (ui.mode === "drill" && ui.pinnedNum && item.num === ui.pinnedNum) return true;
      const ansRec = persisted.answers[item.num];
      if (ui.statusFilter === "unseen" && ansRec) return false;
      if (ui.statusFilter === "wrong" && !persisted.wrongSet[item.num]) return false;
      if (ui.statusFilter === "starred" && !persisted.stars[item.num]) return false;
      if (ui.statusFilter === "calc" && !(item.tags || []).includes("calc")) return false;
      if (ui.statusFilter === "law" && !(item.tags || []).includes("law")) return false;
      if (qNorm) {
        if (exactNum && item.num === exactNum) return true;
        const hay = normVi(
          `cau ${item.num} ${item.id} ${item.q} ${item.qVi} ${(item.opts || []).join(" ")} ${(item.optsVi || []).join(" ")} ${item.explVi} ${item.ref}`
        );
        const tokens = qNorm.split(" ").filter(Boolean);
        for (let i = 0; i < tokens.length; i++) {
          if (!hay.includes(tokens[i])) return false;
        }
      }
      return true;
    });
  }

  function computeSummary() {
    const all = getData();
    const total = all.length || 240;
    let answered = 0;
    let correct = 0;
    const byCh = {};
    for (let c = 1; c <= 6; c++) byCh[c] = { done: 0, correct: 0, total: 0 };
    all.forEach((item) => {
      if (byCh[item.ch]) byCh[item.ch].total++;
      const rec = persisted.answers[item.num];
      if (rec && typeof rec.picked === "number") {
        answered++;
        if (byCh[item.ch]) byCh[item.ch].done++;
        if (rec.correct) {
          correct++;
          if (byCh[item.ch]) byCh[item.ch].correct++;
        }
      }
    });
    const wrongCount = Object.keys(persisted.wrongSet).length;
    const starCount = Object.keys(persisted.stars).length;
    const accPct = answered ? Math.round((correct / answered) * 100) : null;
    const donePct = total ? Math.round((answered / total) * 100) : 0;
    return { total, answered, correct, wrongCount, starCount, accPct, donePct, byCh };
  }

  function recordAnswer(item, origIdx) {
    const isCorrect = origIdx === item.ans;
    const prev = persisted.answers[item.num];
    persisted.answers[item.num] = {
      picked: origIdx,
      correct: isCorrect,
      attempts: (prev ? prev.attempts : 0) + 1,
      ts: Date.now()
    };
    if (isCorrect) {
      delete persisted.wrongSet[item.num];
    } else {
      persisted.wrongSet[item.num] = true;
    }
    savePersisted();
    if (hostCtx.SFX) {
      if (isCorrect && hostCtx.SFX.correct) hostCtx.SFX.correct();
      else if (!isCorrect && hostCtx.SFX.wrong) hostCtx.SFX.wrong();
    }
    return isCorrect;
  }

  function toggleStar(num) {
    if (persisted.stars[num]) {
      delete persisted.stars[num];
    } else {
      persisted.stars[num] = true;
    }
    savePersisted();
    if (hostCtx.SFX && hostCtx.SFX.tap) hostCtx.SFX.tap();
  }

  function tagLabel(tag) {
    const map = {
      calc: t("Tính toán", "Calculation"),
      law: t("Luật VN", "VN Law"),
      case: t("Tình huống", "Scenario"),
      core: t("Lý thuyết", "Concept")
    };
    return map[tag] || tag;
  }

  function renderTagPills(tags) {
    return (tags || [])
      .map((tg) => {
        const cls = tg === "calc" ? "f240-tag-calc" : tg === "law" ? "f240-tag-law" : tg === "case" ? "f240-tag-case" : "f240-tag-core";
        return `<span class="f240-tag ${cls}">${esc(tagLabel(tg))}</span>`;
      })
      .join("");
  }

  function renderStemHtml(item, dLang) {
    if (dLang === "en") {
      return `<div class="f240-q-stem">${esc(item.q)}</div>`;
    }
    if (dLang === "vi") {
      return `
        <div class="f240-q-stem">${esc(item.qVi || item.q)}</div>
        <div class="f240-q-sub">${esc(item.q)}</div>
      `;
    }
    return `
      <div class="f240-q-stem">${esc(item.q)}</div>
      <div class="f240-q-sub">${esc(item.qVi || "")}</div>
    `;
  }

  function renderOptTextHtml(item, origIdx, dLang) {
    const enTxt = (item.opts && item.opts[origIdx]) || "";
    const viTxt = (item.optsVi && item.optsVi[origIdx]) || "";
    if (dLang === "en") return `<span class="f240-opt-main">${esc(enTxt)}</span>`;
    if (dLang === "vi") {
      return `<span class="f240-opt-main">${esc(viTxt || enTxt)}</span>` +
        (viTxt && viTxt !== enTxt ? `<span class="f240-opt-sub">${esc(enTxt)}</span>` : "");
    }
    return `<span class="f240-opt-main">${esc(enTxt)}</span>` +
      (viTxt && viTxt !== enTxt ? `<span class="f240-opt-sub">${esc(viTxt)}</span>` : "");
  }

  /* ---------------- Mock Exam Engine ---------------- */
  function stopMockTimer() {
    if (mockTimerId) {
      clearInterval(mockTimerId);
      mockTimerId = null;
    }
  }

  function buildMockPool(preset) {
    const all = getData();
    if (preset === "hub40") {
      const picked = [];
      for (let c = 1; c <= 6; c++) {
        const chItems = shuffleArr(all.filter((x) => x.ch === c));
        picked.push(...chItems.slice(0, HUB_BLUEPRINT[c]));
      }
      return {
        label: t("Đề chuẩn Ma trận HUB (40 câu)", "Official HUB Blueprint (40 Qs)"),
        items: picked,
        minutes: 45
      };
    }
    if (preset === "even36") {
      const picked = [];
      for (let c = 1; c <= 6; c++) {
        const chItems = shuffleArr(all.filter((x) => x.ch === c));
        picked.push(...chItems.slice(0, 6));
      }
      return {
        label: t("Tổng hợp đều 6 chương (36 câu)", "Balanced 6 Chapters (36 Qs)"),
        items: picked,
        minutes: 40
      };
    }
    if (preset === "calc40") {
      const calcItems = shuffleArr(all.filter((x) => (x.tags || []).includes("calc")));
      return {
        label: t("Chuyên sâu Tính toán định lượng", "All Quantitative Calculations"),
        items: calcItems,
        minutes: 50
      };
    }
    const poolSet = new Set([
      ...Object.keys(persisted.wrongSet).map(Number),
      ...Object.keys(persisted.stars).map(Number)
    ]);
    const reviewItems = shuffleArr(all.filter((x) => poolSet.has(x.num))).slice(0, 40);
    return {
      label: t("Tổng ôn Câu sai & Đánh dấu", "Missed & Starred Review"),
      items: reviewItems,
      minutes: Math.max(10, Math.ceil(reviewItems.length * 1.25))
    };
  }

  function startMockSession(preset, customNums, customLabel) {
    stopMockTimer();
    const all = getData();
    let label = "";
    let chosenItems = [];
    let minutes = 45;

    if (Array.isArray(customNums) && customNums.length) {
      const numSet = new Set(customNums);
      chosenItems = shuffleArr(all.filter((x) => numSet.has(x.num)));
      label = customLabel || t(`Thi lại ${chosenItems.length} câu cần ôn`, `Retest ${chosenItems.length} Questions`);
      minutes = Math.max(10, Math.ceil(chosenItems.length * 1.25));
    } else {
      const built = buildMockPool(preset);
      label = built.label;
      chosenItems = built.items;
      minutes = built.minutes;
    }

    if (!chosenItems.length) {
      if (hostCtx.showToast) {
        hostCtx.showToast(t("Chưa có câu sai hoặc câu đánh dấu nào để tạo đề ôn lại.", "No missed or starred questions yet."));
      }
      return;
    }

    ui.mockSession = {
      id: "m_" + Date.now(),
      label,
      items: chosenItems.map((it) => ({
        num: it.num,
        ch: it.ch,
        order: ui.mockShuffleOpts ? shuffleArr([0, 1, 2, 3]) : [0, 1, 2, 3]
      })),
      picked: {},
      flags: {},
      elim: {},
      idx: 0,
      totalSec: minutes * 60,
      remainSec: minutes * 60,
      startedAt: Date.now(),
      done: false,
      result: null,
      reviewFilter: "wrong",
      showSubmitConfirm: false
    };
    ui.mode = "mock";
    ui.mockNavOpenMob = false;
    startMockTimer();
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startMockTimer() {
    stopMockTimer();
    mockTimerId = setInterval(() => {
      if (!ui.mockSession || ui.mockSession.done) {
        stopMockTimer();
        return;
      }
      ui.mockSession.remainSec = Math.max(0, ui.mockSession.remainSec - 1);
      const tEl = document.getElementById("f240MockTimer");
      if (tEl) {
        tEl.textContent = fmtTimer(ui.mockSession.remainSec);
        tEl.classList.toggle("warn", ui.mockSession.remainSec <= 300 && ui.mockSession.remainSec > 60);
        tEl.classList.toggle("danger", ui.mockSession.remainSec <= 60);
      }
      if (ui.mockSession.remainSec <= 0) {
        finishMockSession(true);
      }
    }, 1000);
  }

  function finishMockSession(autoExpired) {
    stopMockTimer();
    const sess = ui.mockSession;
    if (!sess || sess.done) return;
    const byNum = {};
    getData().forEach((x) => { byNum[x.num] = x; });

    let correct = 0;
    const chBreakdown = {};
    for (let c = 1; c <= 6; c++) chBreakdown[c] = { ok: 0, total: 0 };
    const wrongNums = [];

    sess.items.forEach((entry) => {
      const item = byNum[entry.num];
      if (!item) return;
      const picked = sess.picked[entry.num];
      chBreakdown[item.ch].total++;
      const isOk = typeof picked === "number" && picked === item.ans;
      if (isOk) {
        correct++;
        chBreakdown[item.ch].ok++;
      } else {
        wrongNums.push(item.num);
      }
      // Sync into unified mastery progress
      if (typeof picked === "number") {
        const prev = persisted.answers[item.num];
        persisted.answers[item.num] = {
          picked,
          correct: isOk,
          attempts: (prev ? prev.attempts : 0) + 1,
          ts: Date.now()
        };
        if (isOk) delete persisted.wrongSet[item.num];
        else persisted.wrongSet[item.num] = true;
      } else {
        persisted.wrongSet[item.num] = true;
      }
    });

    const total = sess.items.length;
    const pct = total ? Math.round((correct / total) * 100) : 0;
    const score10 = total ? Math.round((correct / total) * 1000) / 100 : 0;
    const timeSec = Math.max(1, sess.totalSec - sess.remainSec);

    const record = {
      id: sess.id,
      ts: Date.now(),
      label: sess.label,
      correct,
      total,
      pct,
      score10,
      timeSec,
      chBreakdown,
      wrongNums
    };

    persisted.mockHistory.unshift(record);
    if (persisted.mockHistory.length > 15) persisted.mockHistory.length = 15;
    savePersisted();

    sess.done = true;
    sess.showSubmitConfirm = false;
    sess.result = record;
    sess.reviewFilter = wrongNums.length ? "wrong" : "all";

    if (hostCtx.SFX) {
      if (score10 >= 8 && hostCtx.SFX.correct) hostCtx.SFX.correct();
      else if (hostCtx.SFX.tap) hostCtx.SFX.tap();
    }
    if (autoExpired && hostCtx.showToast) {
      hostCtx.showToast(t("Hết giờ làm bài. Hệ thống đã tự động chấm điểm.", "Time expired. Your mock exam was submitted automatically."));
    }
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------------- Renderers ---------------- */
  function renderHeader(sum) {
    const dLang = getDisplayLang();
    return `
      <section class="f240-hero">
        <div class="f240-hero-top">
          <div class="f240-hero-copy">
            <div class="f240-kicker-row">
              <span class="tag tag-brand">${ICO.award} ${t("Bộ đề ôn tập cuối kỳ · 240 câu chính thức", "Official Final Review · 240 Questions")}</span>
              <span class="tag">${t("6 chương × 40 câu · Luật 2025–2026", "6 Chapters × 40 Qs · 2025–2026 Laws")}</span>
            </div>
            <h1 class="f240-title">${t("Ôn thi Cuối kỳ · 240 Câu Trắc nghiệm IB", "Final Exam Studio · 240 Official IB MCQs")}</h1>
            <p class="f240-sub">${t("Đầy đủ 240 câu trắc nghiệm tiếng Anh thầy giao ôn tập, kèm dịch học thuật chuẩn, giải thích từng bước và phòng thi thử chuẩn ma trận HUB.", "Complete 240 lecturer-provided English MCQs with accurate translations, step-by-step explanations, and a HUB-blueprint exam simulator.")}</p>
          </div>
          <div class="f240-hero-controls">
            <div class="f240-lang-pill" role="group" aria-label="${t("Chế độ ngôn ngữ đề bài", "Question language mode")}">
              <button type="button" class="f240-lp-btn ${dLang === "en" ? "active" : ""}" data-f240-lang="en">${t("EN (Đề thi)", "EN Only")}</button>
              <button type="button" class="f240-lp-btn ${dLang === "bi" ? "active" : ""}" data-f240-lang="bi">${t("Song ngữ", "Bilingual")}</button>
              <button type="button" class="f240-lp-btn ${dLang === "vi" ? "active" : ""}" data-f240-lang="vi">VI</button>
            </div>
            ${ui.mode !== "mock" ? `<button type="button" class="btn btn-primary btn-sm" id="f240QuickMockBtn">${ICO.clock} ${t("Thi thử 40 câu", "40-Q Mock Exam")}</button>` : ""}
          </div>
        </div>

        <div class="f240-kpi-row">
          <div class="f240-kpi">
            <span class="f240-kpi-lbl">${t("Tiến độ 240 câu", "Mastery Progress")}</span>
            <strong class="f240-kpi-val mono">${sum.answered}<span class="f240-kpi-dim"> / ${sum.total}</span></strong>
            <div class="f240-kpi-bar"><div class="f240-kpi-fill" style="width:${sum.donePct}%"></div></div>
          </div>
          <div class="f240-kpi">
            <span class="f240-kpi-lbl">${t("Độ chính xác", "Accuracy")}</span>
            <strong class="f240-kpi-val mono ${sum.accPct != null && sum.accPct >= 80 ? "ok" : ""}">${sum.accPct != null ? sum.accPct + "%" : "—"}</strong>
            <span class="f240-kpi-meta">${sum.correct} ${t("câu đúng", "correct")}</span>
          </div>
          <button type="button" class="f240-kpi f240-kpi-btn ${ui.statusFilter === "wrong" && ui.mode === "drill" ? "active-err" : ""}" data-f240-kpi="wrong">
            <span class="f240-kpi-lbl">${t("Câu làm sai", "Missed")}</span>
            <strong class="f240-kpi-val mono ${sum.wrongCount ? "err" : ""}">${sum.wrongCount}</strong>
            <span class="f240-kpi-meta">${t("Bấm để ôn ngay", "Tap to drill")}</span>
          </button>
          <button type="button" class="f240-kpi f240-kpi-btn ${ui.statusFilter === "starred" && ui.mode === "drill" ? "active-warn" : ""}" data-f240-kpi="starred">
            <span class="f240-kpi-lbl">${t("Câu đánh dấu", "Starred")}</span>
            <strong class="f240-kpi-val mono">${sum.starCount}</strong>
            <span class="f240-kpi-meta">${t("Bấm để xem lại", "Tap to review")}</span>
          </button>
        </div>

        <div class="f240-ch-strip" aria-label="${t("Tiến độ 6 chương", "6-chapter mastery strip")}">
          ${CH_META.map((c) => {
            const st = sum.byCh[c.id] || { done: 0, correct: 0, total: 40 };
            const pct = st.total ? Math.round((st.done / st.total) * 100) : 0;
            const acc = st.done ? Math.round((st.correct / st.done) * 100) : null;
            const isSel = ui.chFilter === c.id && (ui.mode === "drill" || ui.mode === "sheet");
            return `
              <button type="button" class="f240-ch-card ${isSel ? "active" : ""}" data-f240-ch-card="${c.id}">
                <div class="f240-ch-top">
                  <span class="f240-ch-code mono">Ch.${c.id}</span>
                  <span class="f240-ch-cnt mono">${st.done}/${st.total}</span>
                </div>
                <div class="f240-ch-name">${esc(t(c.shortVi, c.shortEn))}</div>
                <div class="f240-ch-bar"><div class="f240-ch-fill ${pct === 100 ? "ok" : ""}" style="width:${pct}%"></div></div>
                <div class="f240-ch-meta mono">${acc != null ? `${acc}% ${t("đúng", "acc")}` : `${t("Thi", "Exam")}: ${HUB_BLUEPRINT[c.id]}c`}</div>
              </button>
            `;
          }).join("")}
        </div>
      </section>
    `;
  }

  function renderModeTabs(sum) {
    const tabs = [
      { id: "drill", ico: ICO.target, lbl: t("Luyện từng câu", "Focus Drill"), badge: "240" },
      { id: "sheet", ico: ICO.list, lbl: t("Ôn cấp tốc", "Speed Review"), badge: t("Nhanh", "Fast") },
      { id: "mock", ico: ICO.clock, lbl: t("Thi thử 40 câu", "Mock Exam"), badge: ui.mockSession && !ui.mockSession.done ? "Live" : "40c" },
      { id: "cheatsheet", ico: ICO.book, lbl: t("Công thức & Luật", "Formulas & Law"), badge: "2026" }
    ];
    return `
      <nav class="f240-mode-bar" role="tablist" aria-label="${t("Chế độ ôn tập 240 câu", "240-question study modes")}">
        ${tabs.map((tb) => `
          <button type="button" role="tab" aria-selected="${ui.mode === tb.id ? "true" : "false"}" class="f240-mode-btn ${ui.mode === tb.id ? "active" : ""}" data-f240-mode="${tb.id}">
            ${tb.ico}
            <span class="f240-mode-lbl">${esc(tb.lbl)}</span>
            <span class="f240-mode-badge mono ${tb.badge === "Live" ? "live" : ""}">${esc(tb.badge)}</span>
          </button>
        `).join("")}
      </nav>
    `;
  }

  function renderFilterBar(sum, filteredCount, showSheetExtras) {
    const statusChips = [
      { id: "all", lbl: t("Tất cả", "All") },
      { id: "unseen", lbl: t("Chưa làm", "Unseen") },
      { id: "wrong", lbl: t(`Làm sai (${sum.wrongCount})`, `Missed (${sum.wrongCount})`) },
      { id: "starred", lbl: t(`Đánh dấu (${sum.starCount})`, `Starred (${sum.starCount})`) },
      { id: "calc", lbl: t("Tính toán (40)", "Calc (40)") },
      { id: "law", lbl: t("Luật VN (67)", "VN Law (67)") }
    ];

    return `
      <div class="f240-filter-panel">
        <div class="f240-filter-row">
          <div class="f240-chip-group" role="group" aria-label="${t("Lọc theo chương", "Filter by chapter")}">
            <button type="button" class="f240-chip ${ui.chFilter === 0 ? "active" : ""}" data-f240-ch="0">${t("Tất cả 6 chương", "All 6 Ch.")}</button>
            ${CH_META.map((c) => `
              <button type="button" class="f240-chip ${ui.chFilter === c.id ? "active" : ""}" data-f240-ch="${c.id}">Ch.${c.id}</button>
            `).join("")}
          </div>
          <div class="f240-search-wrap">
            <span class="f240-search-ico">${ICO.search}</span>
            <input type="search" id="f240SearchInput" class="f240-search-inp" value="${esc(ui.searchQuery)}" placeholder="${t("Tìm số câu, từ khóa (vd: 173, 57/2026, Sharpe)...", "Search # or keyword (e.g. 173, 57/2026, Sharpe)...")}" autocomplete="off">
            ${ui.searchQuery ? `<button type="button" class="f240-search-clear" id="f240SearchClear" aria-label="${t("Xóa tìm kiếm", "Clear search")}">${ICO.x}</button>` : ""}
          </div>
        </div>

        <div class="f240-filter-row f240-filter-row-2">
          <div class="f240-chip-group" role="group" aria-label="${t("Lọc theo trạng thái", "Filter by status")}">
            ${statusChips.map((sc) => `
              <button type="button" class="f240-chip f240-chip-soft ${ui.statusFilter === sc.id ? "active" : ""}" data-f240-status="${sc.id}">${esc(sc.lbl)}</button>
            `).join("")}
          </div>

          <div class="f240-tool-actions">
            ${showSheetExtras ? `
              <button type="button" class="btn btn-sm ${ui.sheetRevealAll ? "btn-primary" : ""}" id="f240SheetRevealBtn">
                ${ui.sheetRevealAll ? ICO.eyeOff : ICO.eye}
                ${ui.sheetRevealAll ? t("Ẩn đáp án (Tự nhẩm)", "Hide Answers") : t("Hiện tất cả đáp án", "Reveal All Answers")}
              </button>
            ` : `
              <button type="button" class="btn btn-sm ${persisted.prefs.shuffleOpts ? "btn-primary" : ""}" id="f240ShuffleBtn">
                ${ICO.shuffle} ${t("Xáo trộn A–D", "Shuffle A–D")}
              </button>
              <button type="button" class="btn btn-sm ${ui.showMatrix ? "btn-primary" : ""}" id="f240MatrixBtn">
                ${ICO.grid} ${t("Bảng chọn câu", "Question Map")} (${filteredCount})
              </button>
            `}
          </div>
        </div>
      </div>
    `;
  }

  function renderDrillView(sum) {
    const filtered = getFilteredQuestions();
    const dLang = getDisplayLang();

    if (!filtered.length) {
      return `
        ${renderFilterBar(sum, 0, false)}
        <div class="f240-empty">
          <div class="f240-empty-title">${t("Không tìm thấy câu hỏi phù hợp với bộ lọc hiện tại", "No questions match the current filter")}</div>
          <p class="small muted">${t("Bạn có thể xóa từ khóa hoặc quay về hiển thị toàn bộ 240 câu.", "Clear your search or reset filters to view all 240 questions.")}</p>
          <button type="button" class="btn btn-primary btn-sm" id="f240ResetFilterBtn">${ICO.rotate} ${t("Hiển thị lại cả 240 câu", "Show All 240 Questions")}</button>
        </div>
      `;
    }

    let activeIdx = filtered.findIndex((x) => x.num === ui.currentNum);
    if (activeIdx < 0) {
      activeIdx = 0;
      ui.currentNum = filtered[0].num;
    }
    const item = filtered[activeIdx];
    const ansRec = persisted.answers[item.num];
    const isAnswered = !!(ansRec && typeof ansRec.picked === "number");
    const isRevealed = isAnswered || !!ui.drillReveal[item.num];
    const isStarred = !!persisted.stars[item.num];
    const elimMap = ui.drillElim[item.num] || {};
    const order = getOptOrder(item.num, !!persisted.prefs.shuffleOpts);
    const chInfo = CH_META.find((c) => c.id === item.ch) || CH_META[0];
    const correctDisplayIdx = order.indexOf(item.ans);
    const correctDisplayLetter = LETTERS[correctDisplayIdx >= 0 ? correctDisplayIdx : item.ans];

    const matrixHtml = ui.showMatrix ? `
      <div class="f240-matrix-box">
        <div class="f240-matrix-head">
          <span class="small"><strong>${t("Bảng chọn nhanh", "Quick Jump Map")}</strong> · ${filtered.length} ${t("câu trong bộ lọc", "questions")}</span>
          <div class="f240-matrix-legend">
            <span><i class="f240-dot ok"></i>${t("Đúng", "Right")}</span>
            <span><i class="f240-dot err"></i>${t("Sai", "Wrong")}</span>
            <span><i class="f240-dot"></i>${t("Chưa làm", "Unseen")}</span>
          </div>
        </div>
        <div class="f240-matrix-grid">
          ${filtered.map((q) => {
            const rec = persisted.answers[q.num];
            const stCls = rec ? (rec.correct ? "ok" : "err") : "";
            const starCls = persisted.stars[q.num] ? "starred" : "";
            const curCls = q.num === item.num ? "current" : "";
            return `<button type="button" class="f240-mcell mono ${stCls} ${starCls} ${curCls}" data-f240-jump="${q.num}" aria-label="${t("Câu", "Question")} ${q.num}">${q.num}</button>`;
          }).join("")}
        </div>
      </div>
    ` : "";

    return `
      ${renderFilterBar(sum, filtered.length, false)}
      ${matrixHtml}

      <article class="f240-qcard" data-f240-qnum="${item.num}">
        <div class="f240-qhead">
          <div class="f240-qhead-left">
            <span class="f240-qnum mono">${t("Câu", "Q")} ${item.num} <span class="f240-qnum-dim">/ 240</span></span>
            <span class="f240-qch">${esc(t(chInfo.shortVi, chInfo.shortEn))}</span>
            ${renderTagPills(item.tags)}
          </div>
          <div class="f240-qhead-right">
            ${isAnswered ? `<button type="button" class="btn btn-ghost btn-sm" id="f240RetryOneBtn" title="${t("Làm lại câu này", "Retry this question")}">${ICO.rotate} <span class="f240-hide-xs">${t("Làm lại", "Retry")}</span></button>` : ""}
            <button type="button" class="btn btn-sm f240-star-btn ${isStarred ? "starred" : ""}" id="f240StarBtn" aria-pressed="${isStarred ? "true" : "false"}">
              ${isStarred ? ICO.starFill : ICO.star}
              <span>${isStarred ? t("Đã lưu", "Starred") : t("Đánh dấu", "Star")}</span>
            </button>
          </div>
        </div>

        <div class="f240-qbody">
          ${renderStemHtml(item, dLang)}

          <div class="f240-opts" role="radiogroup" aria-label="${t("Các phương án trả lời", "Answer choices")}">
            ${order.map((origIdx, dispIdx) => {
              const letter = LETTERS[dispIdx];
              const isElim = !!elimMap[origIdx] && !isRevealed;
              let cls = "f240-opt";
              if (isElim) cls += " elim";
              if (isRevealed) {
                if (origIdx === item.ans) cls += " correct";
                else if (isAnswered && ansRec.picked === origIdx) cls += " wrong";
                else cls += " dimmed";
              }
              return `
                <div class="${cls}">
                  <button type="button" class="f240-opt-pick" data-f240-pick="${origIdx}" ${isAnswered ? "disabled" : ""}>
                    <span class="f240-opt-key mono">${letter}</span>
                    <span class="f240-opt-content">${renderOptTextHtml(item, origIdx, dLang)}</span>
                    ${isRevealed && origIdx === item.ans ? `<span class="f240-opt-mark ok">${ICO.check}</span>` : ""}
                    ${isRevealed && isAnswered && ansRec.picked === origIdx && origIdx !== item.ans ? `<span class="f240-opt-mark err">${ICO.x}</span>` : ""}
                  </button>
                  ${!isRevealed ? `
                    <button type="button" class="f240-strike-btn ${isElim ? "active" : ""}" data-f240-strike="${origIdx}" aria-label="${t("Gạch bỏ phương án", "Eliminate option")} ${letter}" title="${t("Gạch bỏ phương án sai", "Strike out option")}">
                      ${ICO.strike}
                    </button>
                  ` : ""}
                </div>
              `;
            }).join("")}
          </div>

          ${isRevealed ? `
            <div class="f240-expl ${isAnswered ? (ansRec.correct ? "ok" : "err") : "info"}">
              <div class="f240-expl-head">
                <span class="f240-expl-badge">
                  ${isAnswered ? (ansRec.correct ? ICO.check : ICO.x) : ICO.eye}
                  ${isAnswered
                    ? (ansRec.correct
                        ? t(`Chính xác · Đáp án ${correctDisplayLetter}`, `Correct · Answer ${correctDisplayLetter}`)
                        : t(`Chưa chính xác · Đáp án đúng là ${correctDisplayLetter}`, `Incorrect · Correct answer is ${correctDisplayLetter}`))
                    : t(`Đáp án đúng: ${correctDisplayLetter}`, `Correct answer: ${correctDisplayLetter}`)}
                </span>
                ${item.ref ? `<span class="f240-ref-pill">${esc(item.ref)}</span>` : ""}
              </div>
              <div class="f240-expl-body">
                <p class="f240-expl-vi">${esc(item.explVi || "")}</p>
                ${(dLang === "en" || dLang === "bi") && item.explEn ? `<p class="f240-expl-en">${esc(item.explEn)}</p>` : ""}
              </div>
            </div>
          ` : ""}
        </div>

        <div class="f240-qfoot">
          <button type="button" class="btn btn-sm" id="f240PrevBtn" ${activeIdx <= 0 ? "disabled" : ""}>${ICO.arrowL} ${t("Câu trước", "Previous")}</button>
          <div class="f240-qfoot-mid">
            <span class="mono small muted">${activeIdx + 1} / ${filtered.length}</span>
            ${!isRevealed ? `<button type="button" class="btn btn-ghost btn-sm" id="f240RevealOneBtn">${ICO.eye} ${t("Xem đáp án", "Show Answer")}</button>` : ""}
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="f240NextBtn" ${activeIdx >= filtered.length - 1 ? "disabled" : ""}>${t("Câu tiếp", "Next")} ${ICO.arrowR}</button>
        </div>

        <div class="f240-kbd-bar desk-kbd-hint">
          <span><kbd class="kbd">A</kbd>–<kbd class="kbd">D</kbd> ${t("Chọn đáp án", "Pick answer")}</span>
          <span><kbd class="kbd">←</kbd> <kbd class="kbd">→</kbd> ${t("Chuyển câu", "Prev / Next")}</span>
          <span><kbd class="kbd">S</kbd> ${t("Đánh dấu", "Star")}</span>
          <span><kbd class="kbd">Enter</kbd> ${t("Câu tiếp sau khi chọn", "Next after answer")}</span>
        </div>
      </article>
    `;
  }

  function renderSheetView(sum) {
    const filtered = getFilteredQuestions();
    const dLang = getDisplayLang();
    const perPage = ui.chFilter ? 40 : ui.sheetPerPage;
    const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
    if (ui.sheetPage > totalPages) ui.sheetPage = totalPages;
    if (ui.sheetPage < 1) ui.sheetPage = 1;
    const start = (ui.sheetPage - 1) * perPage;
    const pageItems = filtered.slice(start, start + perPage);

    const pagerHtml = totalPages > 1 ? `
      <div class="f240-pager">
        <button type="button" class="btn btn-sm" data-f240-page="${ui.sheetPage - 1}" ${ui.sheetPage <= 1 ? "disabled" : ""}>${ICO.arrowL} ${t("Trang trước", "Prev")}</button>
        <div class="f240-page-nums">
          ${Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => `
            <button type="button" class="f240-pg-btn mono ${p === ui.sheetPage ? "active" : ""}" data-f240-page="${p}">${p}</button>
          `).join("")}
        </div>
        <button type="button" class="btn btn-sm" data-f240-page="${ui.sheetPage + 1}" ${ui.sheetPage >= totalPages ? "disabled" : ""}>${t("Trang sau", "Next")} ${ICO.arrowR}</button>
      </div>
    ` : "";

    return `
      ${renderFilterBar(sum, filtered.length, true)}
      ${!filtered.length ? `
        <div class="f240-empty">
          <div class="f240-empty-title">${t("Không có câu hỏi nào trong bộ lọc này", "No questions in this filter")}</div>
          <button type="button" class="btn btn-primary btn-sm" id="f240ResetFilterBtn">${ICO.rotate} ${t("Đặt lại bộ lọc", "Reset Filters")}</button>
        </div>
      ` : `
        <div class="f240-sheet-meta">
          <span class="small muted">${t(`Đang xem câu ${start + 1}–${start + pageItems.length} trên tổng số ${filtered.length} câu`, `Showing ${start + 1}–${start + pageItems.length} of ${filtered.length} questions`)}</span>
          ${pagerHtml}
        </div>
        <div class="f240-sheet-list">
          ${pageItems.map((item) => {
            const ansRec = persisted.answers[item.num];
            const isStarred = !!persisted.stars[item.num];
            const showAns = ui.sheetRevealAll || !!ui.sheetRevealed[item.num] || !!(ansRec && typeof ansRec.picked === "number");
            return `
              <article class="f240-scard" data-sheet-num="${item.num}">
                <div class="f240-scard-head">
                  <div class="f240-qhead-left">
                    <span class="f240-qnum mono">${t("Câu", "Q")} ${item.num}</span>
                    <span class="f240-qch mono">Ch.${item.ch}</span>
                    ${renderTagPills(item.tags)}
                  </div>
                  <div class="f240-qhead-right">
                    <button type="button" class="btn btn-ghost btn-sm" data-sheet-drill="${item.num}">${t("Luyện kỹ", "Drill")}</button>
                    <button type="button" class="btn btn-ghost btn-sm f240-star-btn ${isStarred ? "starred" : ""}" data-sheet-star="${item.num}" aria-label="${t("Đánh dấu câu", "Star question")} ${item.num}">
                      ${isStarred ? ICO.starFill : ICO.star}
                    </button>
                  </div>
                </div>
                <div class="f240-scard-stem">${renderStemHtml(item, dLang)}</div>
                <div class="f240-sopts">
                  ${[0, 1, 2, 3].map((oi) => {
                    let ocls = "f240-sopt";
                    if (showAns) {
                      if (oi === item.ans) ocls += " correct";
                      else if (ansRec && ansRec.picked === oi) ocls += " wrong";
                    }
                    return `
                      <button type="button" class="${ocls}" data-sheet-pick="${item.num}|${oi}">
                        <span class="f240-opt-key mono">${LETTERS[oi]}</span>
                        <span class="f240-opt-content">${renderOptTextHtml(item, oi, dLang)}</span>
                      </button>
                    `;
                  }).join("")}
                </div>
                ${showAns ? `
                  <div class="f240-sexpl">
                    <div class="f240-sexpl-top">
                      <strong>${t(`Đáp án ${LETTERS[item.ans]}`, `Answer ${LETTERS[item.ans]}`)}</strong>
                      ${item.ref ? `<span class="f240-ref-pill">${esc(item.ref)}</span>` : ""}
                    </div>
                    <p>${esc(item.explVi || "")}</p>
                    ${dLang === "en" && item.explEn ? `<p class="f240-expl-en">${esc(item.explEn)}</p>` : ""}
                  </div>
                ` : `
                  <div class="f240-scard-foot">
                    <button type="button" class="btn btn-ghost btn-sm" data-sheet-reveal="${item.num}">${ICO.eye} ${t("Hiện đáp án & giải thích", "Reveal answer & explanation")}</button>
                  </div>
                `}
              </article>
            `;
          }).join("")}
        </div>
        ${pagerHtml ? `<div class="f240-sheet-foot-pager">${pagerHtml}</div>` : ""}
      `}
    `;
  }

  function renderMockView(sum) {
    const sess = ui.mockSession;
    if (!sess) {
      const wrongStarCount = new Set([
        ...Object.keys(persisted.wrongSet),
        ...Object.keys(persisted.stars)
      ]).size;

      const presets = [
        {
          id: "hub40",
          tag: t("Khuyên dùng · Sát đề nhất", "Recommended · Official Matrix"),
          title: t("Đề chuẩn Ma trận Cuối kỳ HUB", "Official HUB Final Exam Matrix"),
          meta: t("40 câu · 45 phút · Ch.1(4) · Ch.2(6) · Ch.3(10) · Ch.4(4) · Ch.5(10) · Ch.6(6)", "40 Qs · 45 min · Ch.1(4) · Ch.2(6) · Ch.3(10) · Ch.4(4) · Ch.5(10) · Ch.6(6)"),
          desc: t("Chương 3 (M&A) và Chương 5 (Tư vấn DN) chiếm đúng 50% đề thi như ma trận HUB.", "Ch.3 (M&A) and Ch.5 (Corp. Advisory) account for 50% of the exam.")
        },
        {
          id: "even36",
          tag: t("Phủ đều kiến thức", "Even Coverage"),
          title: t("Tổng hợp đều 6 chương", "Balanced 6-Chapter Mix"),
          meta: t("36 câu · 40 phút · Mỗi chương 6 câu ngẫu nhiên", "36 Qs · 40 min · 6 random Qs per chapter"),
          desc: t("Kiểm tra đồng đều cả 6 chương để phát hiện chương nào còn hổng kiến thức.", "Tests all 6 chapters equally to expose weak chapters fast.")
        },
        {
          id: "calc40",
          tag: t("Luyện bấm máy", "Quantitative"),
          title: t("Chuyên sâu 40 câu Tính toán", "All 40 Calculation Questions"),
          meta: t("40 câu · 50 phút · Toàn bộ bài tập tính số trong bộ 240 câu", "40 Qs · 50 min · Every quantitative problem in the 240 pool"),
          desc: t("Tập trung toàn bộ câu tính hạn mức bảo lãnh, đấu giá, tỷ lệ hoán đổi, HPR, Sharpe, ký quỹ và biên độ HOSE.", "Focuses on underwriting cap, auctions, M&A swap ratios, HPR, Sharpe, margin calls, and HOSE ticks.")
        },
        {
          id: "wrong",
          tag: t(`Đang có ${wrongStarCount} câu`, `${wrongStarCount} questions ready`),
          title: t("Tổng ôn Câu sai & Đánh dấu", "Missed & Starred Retest"),
          meta: t("Tối đa 40 câu · Tự động lấy từ danh sách sai và đánh dấu", "Up to 40 Qs · Built from your missed & starred list"),
          desc: t("Gom toàn bộ các câu từng làm sai hoặc đánh dấu để xử lý dứt điểm trước ngày thi.", "Re-drills every question you missed or bookmarked until 100% mastered.")
        }
      ];

      return `
        <section class="f240-mock-setup">
          <div class="f240-preset-grid">
            ${presets.map((p) => `
              <button type="button" class="f240-preset-card ${ui.mockPreset === p.id ? "active" : ""}" data-mock-preset="${p.id}">
                <div class="f240-preset-top">
                  <span class="tag ${p.id === "hub40" ? "tag-brand" : ""}">${esc(p.tag)}</span>
                  <span class="f240-preset-radio ${ui.mockPreset === p.id ? "checked" : ""}"></span>
                </div>
                <div class="f240-preset-title">${esc(p.title)}</div>
                <div class="f240-preset-meta mono">${esc(p.meta)}</div>
                <p class="f240-preset-desc">${esc(p.desc)}</p>
              </button>
            `).join("")}
          </div>

          <div class="f240-mock-config">
            <div class="f240-mock-toggles">
              <label class="f240-toggle-item">
                <input type="checkbox" id="f240MockEnToggle" ${ui.mockEnOnly ? "checked" : ""}>
                <span>
                  <strong>${t("Đề thi tiếng Anh thuần (Như phòng thi thật)", "Pure English Exam Mode (Real Test Feel)")}</strong>
                  <small>${t("Ẩn bản dịch tiếng Việt trong lúc làm bài; khi nộp bài sẽ hiện đủ dịch + giải thích chi tiết.", "Hides Vietnamese translations during the test; full translations & explanations appear upon submission.")}</small>
                </span>
              </label>
              <label class="f240-toggle-item">
                <input type="checkbox" id="f240MockShufToggle" ${ui.mockShuffleOpts ? "checked" : ""}>
                <span>
                  <strong>${t("Xáo trộn thứ tự phương án A–D", "Shuffle A–D Option Order")}</strong>
                  <small>${t("Tránh học vẹt vị trí đáp án — buộc nhớ đúng bản chất nội dung.", "Prevents memorizing letter positions so you verify true understanding.")}</small>
                </span>
              </label>
            </div>
            <div class="f240-mock-start-wrap">
              <button type="button" class="btn btn-primary" id="f240StartMockBtn">${ICO.spark} ${t("Bắt đầu làm bài thi", "Start Mock Exam")}</button>
            </div>
          </div>

          ${persisted.mockHistory.length ? `
            <div class="f240-history-box">
              <div class="f240-history-head">
                <h3>${t("Lịch sử thi thử gần đây", "Recent Mock Exam Attempts")}</h3>
                <span class="small muted">${persisted.mockHistory.length} ${t("lượt thi", "attempts")}</span>
              </div>
              <div class="f240-history-list">
                ${persisted.mockHistory.slice(0, 8).map((h) => `
                  <div class="f240-hist-row">
                    <div class="f240-hist-main">
                      <div class="f240-hist-title">${esc(h.label)}</div>
                      <div class="f240-hist-sub mono">${fmtDateShort(h.ts)} · ${fmtTimer(h.timeSec)} · ${h.correct}/${h.total} ${t("câu đúng", "correct")}</div>
                    </div>
                    <div class="f240-hist-right">
                      <span class="f240-score-pill mono ${h.score10 >= 8 ? "ok" : h.score10 >= 5 ? "warn" : "err"}">${h.score10.toFixed(2)} / 10</span>
                      ${h.wrongNums && h.wrongNums.length ? `<button type="button" class="btn btn-sm" data-retest-hist="${esc(h.id)}">${t(`Thi lại ${h.wrongNums.length} câu sai`, `Retest ${h.wrongNums.length} missed`)}</button>` : ""}
                    </div>
                  </div>
                `).join("")}
              </div>
            </div>
          ` : ""}
        </section>
      `;
    }

    const byNum = {};
    getData().forEach((x) => { byNum[x.num] = x; });

    /* ---- Completed Mock Results ---- */
    if (sess.done && sess.result) {
      const res = sess.result;
      const gradeLbl = res.score10 >= 8.5
        ? t("Xuất sắc · Sẵn sàng đi thi", "Excellent · Exam Ready")
        : res.score10 >= 7.0
          ? t("Khá tốt · Ôn thêm câu sai", "Good · Polish Missed Items")
          : res.score10 >= 5.0
            ? t("Đạt yêu cầu · Cần củng cố", "Passing · Needs Review")
            : t("Cần ôn kỹ lại các chương yếu", "Needs Deeper Review");
      const gradeCls = res.score10 >= 8 ? "ok" : res.score10 >= 5 ? "warn" : "err";

      const reviewEntries = sess.items.filter((entry) => {
        if (sess.reviewFilter === "wrong") {
          const it = byNum[entry.num];
          return !it || sess.picked[entry.num] !== it.ans;
        }
        return true;
      });

      return `
        <section class="f240-result-wrap">
          <div class="f240-result-hero">
            <div class="f240-result-score-box ${gradeCls}">
              <span class="f240-result-lbl">${t("Điểm quy đổi thang 10", "10-Point Exam Score")}</span>
              <div class="f240-result-score mono">${res.score10.toFixed(2)}</div>
              <div class="f240-result-grade">${esc(gradeLbl)}</div>
            </div>
            <div class="f240-result-detail">
              <h2 class="f240-result-title">${esc(res.label)}</h2>
              <div class="f240-result-metrics mono">
                <span>${t("Đúng", "Correct")}: <strong>${res.correct}/${res.total}</strong> (${res.pct}%)</span>
                <span>${t("Thời gian", "Time")}: <strong>${fmtTimer(res.timeSec)}</strong></span>
                <span>${t("Sai / Bỏ trống", "Missed")}: <strong>${res.wrongNums.length}</strong></span>
              </div>
              <div class="f240-ch-breakdown">
                ${CH_META.map((c) => {
                  const b = res.chBreakdown[c.id];
                  if (!b || !b.total) return "";
                  const p = Math.round((b.ok / b.total) * 100);
                  return `
                    <div class="f240-bd-row">
                      <span class="f240-bd-lbl">Ch.${c.id} · ${esc(t(c.shortVi, c.shortEn))}</span>
                      <div class="f240-bd-bar"><div class="f240-bd-fill ${p >= 80 ? "ok" : p >= 50 ? "warn" : "err"}" style="width:${p}%"></div></div>
                      <span class="f240-bd-val mono">${b.ok}/${b.total} (${p}%)</span>
                    </div>
                  `;
                }).join("")}
              </div>
              <div class="f240-result-actions">
                ${res.wrongNums.length ? `<button type="button" class="btn btn-primary btn-sm" id="f240RetestWrongBtn">${ICO.rotate} ${t(`Thi lại ${res.wrongNums.length} câu sai`, `Retest ${res.wrongNums.length} Missed`)}</button>` : ""}
                <button type="button" class="btn btn-sm" id="f240NewMockBtn">${ICO.spark} ${t("Làm đề mới", "New Mock Exam")}</button>
                <button type="button" class="btn btn-ghost btn-sm" id="f240ExitMockBtn">${t("Quay về chọn đề", "Back to Presets")}</button>
              </div>
            </div>
          </div>

          <div class="f240-rev-bar">
            <div class="f240-chip-group">
              <button type="button" class="f240-chip ${sess.reviewFilter === "wrong" ? "active" : ""}" data-mock-rev="wrong">${t(`Chỉ xem câu sai (${res.wrongNums.length})`, `Missed Only (${res.wrongNums.length})`)}</button>
              <button type="button" class="f240-chip ${sess.reviewFilter === "all" ? "active" : ""}" data-mock-rev="all">${t(`Tất cả bài làm (${res.total})`, `All Questions (${res.total})`)}</button>
            </div>
          </div>

          <div class="f240-sheet-list">
            ${!reviewEntries.length ? `
              <div class="f240-empty">
                <div class="f240-empty-title">${t("Tuyệt vời! Bạn làm đúng 100% không sai câu nào.", "Perfect 100%! Zero missed questions.")}</div>
              </div>
            ` : reviewEntries.map((entry) => {
              const item = byNum[entry.num];
              if (!item) return "";
              const picked = sess.picked[entry.num];
              const isOk = typeof picked === "number" && picked === item.ans;
              const qPos = sess.items.indexOf(entry) + 1;
              return `
                <article class="f240-scard ${isOk ? "rev-ok" : "rev-err"}">
                  <div class="f240-scard-head">
                    <div class="f240-qhead-left">
                      <span class="f240-qnum mono">#${qPos} · ${t("Câu", "Q")} ${item.num}</span>
                      <span class="f240-qch mono">Ch.${item.ch}</span>
                      <span class="f240-tag ${isOk ? "f240-tag-ok" : "f240-tag-err"}">${isOk ? t("Đúng", "Correct") : (typeof picked === "number" ? t("Sai", "Wrong") : t("Bỏ trống", "Skipped"))}</span>
                    </div>
                    <button type="button" class="btn btn-ghost btn-sm f240-star-btn ${persisted.stars[item.num] ? "starred" : ""}" data-sheet-star="${item.num}">
                      ${persisted.stars[item.num] ? ICO.starFill : ICO.star}
                    </button>
                  </div>
                  <div class="f240-scard-stem">${renderStemHtml(item, "bi")}</div>
                  <div class="f240-sopts">
                    ${entry.order.map((oi, di) => {
                      let ocls = "f240-sopt static";
                      if (oi === item.ans) ocls += " correct";
                      else if (picked === oi) ocls += " wrong";
                      return `
                        <div class="${ocls}">
                          <span class="f240-opt-key mono">${LETTERS[di]}</span>
                          <span class="f240-opt-content">${renderOptTextHtml(item, oi, "bi")}</span>
                        </div>
                      `;
                    }).join("")}
                  </div>
                  <div class="f240-sexpl">
                    <div class="f240-sexpl-top">
                      <strong>${t(`Đáp án đúng: ${LETTERS[entry.order.indexOf(item.ans)]}`, `Correct: ${LETTERS[entry.order.indexOf(item.ans)]}`)}</strong>
                      ${item.ref ? `<span class="f240-ref-pill">${esc(item.ref)}</span>` : ""}
                    </div>
                    <p>${esc(item.explVi || "")}</p>
                  </div>
                </article>
              `;
            }).join("")}
          </div>
        </section>
      `;
    }

    /* ---- Active Live Exam Runner ---- */
    const curEntry = sess.items[sess.idx] || sess.items[0];
    const item = byNum[curEntry.num];
    const answeredCount = Object.keys(sess.picked).length;
    const isFlagged = !!sess.flags[item.num];
    const elimMap = sess.elim[item.num] || {};
    const runnerLang = ui.mockEnOnly ? "en" : "bi";
    const unanswered = sess.items.length - answeredCount;

    return `
      <section class="f240-runner">
        <div class="f240-runner-bar">
          <div class="f240-runner-info">
            <span class="f240-runner-title">${esc(sess.label)}</span>
            <span class="f240-runner-prog mono">${t("Đã chọn", "Answered")} ${answeredCount}/${sess.items.length}</span>
          </div>
          <div class="f240-runner-actions">
            <span class="f240-timer mono ${sess.remainSec <= 60 ? "danger" : sess.remainSec <= 300 ? "warn" : ""}" id="f240MockTimer">${fmtTimer(sess.remainSec)}</span>
            <button type="button" class="btn btn-sm f240-mob-nav-btn" id="f240MockNavMobBtn">${ICO.grid} ${sess.idx + 1}/${sess.items.length}</button>
            <button type="button" class="btn btn-primary btn-sm" id="f240SubmitMockBtn">${t("Nộp bài", "Submit")}</button>
          </div>
        </div>

        ${sess.showSubmitConfirm ? `
          <div class="f240-submit-banner">
            <div class="f240-submit-msg">
              ${ICO.alert}
              <span>${unanswered > 0
                ? t(`Bạn còn ${unanswered} câu chưa chọn đáp án. Bạn có chắc muốn nộp bài ngay?`, `You still have ${unanswered} unanswered questions. Submit anyway?`)
                : t("Bạn đã trả lời đủ tất cả các câu. Xác nhận nộp bài để chấm điểm?", "All questions answered. Confirm submission to grade?")}</span>
            </div>
            <div class="f240-submit-btns">
              <button type="button" class="btn btn-sm" id="f240CancelSubmitBtn">${t("Tiếp tục làm", "Keep Working")}</button>
              <button type="button" class="btn btn-primary btn-sm" id="f240ConfirmSubmitBtn">${t("Xác nhận nộp bài", "Confirm Submit")}</button>
            </div>
          </div>
        ` : ""}

        <div class="f240-runner-grid">
          <article class="f240-qcard">
            <div class="f240-qhead">
              <div class="f240-qhead-left">
                <span class="f240-qnum mono">${t("Câu", "Q")} ${sess.idx + 1} <span class="f240-qnum-dim">/ ${sess.items.length}</span></span>
                <span class="f240-qch mono">Ch.${item.ch} · #${item.num}</span>
              </div>
              <div class="f240-qhead-right">
                <button type="button" class="btn btn-sm f240-flag-btn ${isFlagged ? "flagged" : ""}" id="f240FlagBtn">
                  ${isFlagged ? ICO.flagFill : ICO.flag}
                  <span>${isFlagged ? t("Đã gắn cờ", "Flagged") : t("Gắn cờ xem lại", "Flag")}</span>
                </button>
              </div>
            </div>

            <div class="f240-qbody">
              ${renderStemHtml(item, runnerLang)}
              <div class="f240-opts">
                ${curEntry.order.map((origIdx, dispIdx) => {
                  const letter = LETTERS[dispIdx];
                  const isSelected = sess.picked[item.num] === origIdx;
                  const isElim = !!elimMap[origIdx] && !isSelected;
                  return `
                    <div class="f240-opt ${isSelected ? "selected" : ""} ${isElim ? "elim" : ""}">
                      <button type="button" class="f240-opt-pick" data-mock-pick="${origIdx}">
                        <span class="f240-opt-key mono">${letter}</span>
                        <span class="f240-opt-content">${renderOptTextHtml(item, origIdx, runnerLang)}</span>
                      </button>
                      <button type="button" class="f240-strike-btn ${isElim ? "active" : ""}" data-mock-strike="${origIdx}" aria-label="${t("Gạch bỏ", "Eliminate")} ${letter}">
                        ${ICO.strike}
                      </button>
                    </div>
                  `;
                }).join("")}
              </div>
            </div>

            <div class="f240-qfoot">
              <button type="button" class="btn btn-sm" id="f240MockPrevBtn" ${sess.idx <= 0 ? "disabled" : ""}>${ICO.arrowL} ${t("Câu trước", "Previous")}</button>
              <button type="button" class="btn btn-ghost btn-sm" id="f240AbortMockBtn">${t("Hủy đề", "Exit")}</button>
              <button type="button" class="btn btn-primary btn-sm" id="f240MockNextBtn" ${sess.idx >= sess.items.length - 1 ? "disabled" : ""}>${t("Câu tiếp", "Next")} ${ICO.arrowR}</button>
            </div>
          </article>

          <aside class="f240-runner-side ${ui.mockNavOpenMob ? "open" : ""}">
            <div class="f240-side-head">
              <strong>${t("Phiếu trả lời", "Answer Sheet")}</strong>
              <span class="mono small muted">${answeredCount}/${sess.items.length}</span>
            </div>
            <div class="f240-nav-grid">
              ${sess.items.map((en, i) => {
                const picked = typeof sess.picked[en.num] === "number";
                const fl = !!sess.flags[en.num];
                const cur = i === sess.idx;
                return `<button type="button" class="f240-ncell mono ${picked ? "done" : ""} ${fl ? "flagged" : ""} ${cur ? "current" : ""}" data-mock-jump="${i}">${i + 1}</button>`;
              }).join("")}
            </div>
            <div class="f240-matrix-legend" style="margin-top:10px">
              <span><i class="f240-dot done"></i>${t("Đã chọn", "Answered")}</span>
              <span><i class="f240-dot flag"></i>${t("Gắn cờ", "Flagged")}</span>
              <span><i class="f240-dot"></i>${t("Chưa làm", "Blank")}</span>
            </div>
          </aside>
        </div>
      </section>
    `;
  }

  function renderCheatsheetView() {
    return `
      <section class="f240-cheat">
        <div class="f240-cheat-section">
          <div class="f240-cheat-head">
            <h2>${ICO.scale} ${t("Luật Chứng khoán & Nghị định 2025–2026 hay ra bẫy", "High-Yield 2025–2026 Vietnamese Legal Rules")}</h2>
            <p class="small muted">${t("Bấm vào số câu ở từng mục để nhảy thẳng tới câu hỏi thực hành tương ứng.", "Tap any question chip to jump straight into practicing that exact question.")}</p>
          </div>
          <div class="f240-cheat-grid">
            ${LAW_CHEATSHEET.map((item) => `
              <article class="f240-cheat-card">
                <span class="f240-tag f240-tag-law">${esc(t(item.cat, item.catEn))}</span>
                <h3>${esc(t(item.title, item.titleEn))}</h3>
                <p>${esc(t(item.rule, item.ruleEn))}</p>
                <div class="f240-qchip-row">
                  ${item.qs.map((n) => `<button type="button" class="f240-qchip mono" data-cheat-jump="${n}">${t("Câu", "Q")} ${n}</button>`).join("")}
                </div>
              </article>
            `).join("")}
          </div>
        </div>

        <div class="f240-cheat-section">
          <div class="f240-cheat-head">
            <h2>${ICO.calc} ${t("Bộ Công thức Định lượng (Trọn bộ 40 câu tính toán)", "Quantitative Formulas (All 40 Calculation Questions)")}</h2>
            <p class="small muted">${t("Các công thức xuất hiện lặp lại nhiều nhất trong đề thi — bấm số câu để làm ngay.", "Most frequently tested formulas — tap any question chip to drill immediately.")}</p>
          </div>
          <div class="f240-cheat-grid">
            ${FORMULA_CHEATSHEET.map((f) => `
              <article class="f240-cheat-card">
                <span class="f240-tag f240-tag-calc">${esc(t(f.group, f.groupEn))}</span>
                <h3>${esc(t(f.name, f.nameEn))}</h3>
                <div class="f240-formula-box mono">${esc(f.formula)}</div>
                <p class="f240-cheat-note">${esc(f.note)}</p>
                <div class="f240-qchip-row">
                  ${f.qs.map((n) => `<button type="button" class="f240-qchip mono" data-cheat-jump="${n}">${t("Câu", "Q")} ${n}</button>`).join("")}
                </div>
              </article>
            `).join("")}
          </div>
        </div>
      </section>
    `;
  }

  /* ---------------- Main Render & Event Binding ---------------- */
  function render() {
    if (!rootEl) return;
    const data = getData();
    if (!data.length) {
      rootEl.innerHTML = `<div class="panel panel-pad"><p class="muted">${t("Không tải được dữ liệu 240 câu ôn tập.", "Unable to load 240 final review questions.")}</p></div>`;
      return;
    }

    const sum = computeSummary();
    const isLiveMock = ui.mode === "mock" && ui.mockSession && !ui.mockSession.done;
    let bodyHtml = "";
    if (ui.mode === "drill") bodyHtml = renderDrillView(sum);
    else if (ui.mode === "sheet") bodyHtml = renderSheetView(sum);
    else if (ui.mode === "mock") bodyHtml = renderMockView(sum);
    else bodyHtml = renderCheatsheetView();

    rootEl.innerHTML = `
      <div class="f240-shell">
        ${isLiveMock ? "" : renderHeader(sum)}
        ${renderModeTabs(sum)}
        <div class="f240-stage">
          ${bodyHtml}
        </div>
      </div>
    `;

    bindEvents();
    if (hostCtx.enhanceInteractiveA11y) hostCtx.enhanceInteractiveA11y(rootEl);
    if (hostCtx.upgradeNativeTitles) hostCtx.upgradeNativeTitles(rootEl);
  }

  function jumpToDrillQuestion(num) {
    ui.mode = "drill";
    ui.chFilter = 0;
    ui.statusFilter = "all";
    ui.searchQuery = "";
    ui.pinnedNum = 0;
    ui.currentNum = num;
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function bindEvents() {
    if (!rootEl) return;

    // Language pill
    rootEl.querySelectorAll("[data-f240-lang]").forEach((btn) => {
      btn.onclick = () => {
        persisted.prefs.displayLang = btn.dataset.f240Lang;
        savePersisted();
        if (hostCtx.SFX && hostCtx.SFX.tap) hostCtx.SFX.tap();
        render();
      };
    });

    // Quick Mock CTA
    const qm = document.getElementById("f240QuickMockBtn");
    if (qm) qm.onclick = () => {
      ui.mode = "mock";
      if (hostCtx.SFX && hostCtx.SFX.tap) hostCtx.SFX.tap();
      render();
    };

    // KPI shortcuts (wrong / starred)
    rootEl.querySelectorAll("[data-f240-kpi]").forEach((btn) => {
      btn.onclick = () => {
        const k = btn.dataset.f240Kpi;
        ui.mode = "drill";
        ui.chFilter = 0;
        ui.searchQuery = "";
        ui.pinnedNum = 0;
        ui.statusFilter = ui.statusFilter === k ? "all" : k;
        if (hostCtx.SFX && hostCtx.SFX.tap) hostCtx.SFX.tap();
        render();
      };
    });

    // Chapter heatmap cards
    rootEl.querySelectorAll("[data-f240-ch-card]").forEach((btn) => {
      btn.onclick = () => {
        const cid = Number(btn.dataset.f240ChCard);
        if (ui.mode === "cheatsheet" || ui.mode === "mock") {
          if (ui.mockSession && !ui.mockSession.done) return;
          ui.mode = "drill";
        }
        ui.chFilter = ui.chFilter === cid ? 0 : cid;
        ui.pinnedNum = 0;
        ui.sheetPage = 1;
        if (hostCtx.SFX && hostCtx.SFX.tap) hostCtx.SFX.tap();
        render();
      };
    });

    // Mode tabs
    rootEl.querySelectorAll("[data-f240-mode]").forEach((btn) => {
      btn.onclick = () => {
        ui.mode = btn.dataset.f240Mode;
        if (hostCtx.SFX && hostCtx.SFX.tap) hostCtx.SFX.tap();
        render();
      };
    });

    // Chapter & Status filter chips
    rootEl.querySelectorAll("[data-f240-ch]").forEach((btn) => {
      btn.onclick = () => {
        ui.chFilter = Number(btn.dataset.f240Ch);
        ui.pinnedNum = 0;
        ui.sheetPage = 1;
        if (hostCtx.SFX && hostCtx.SFX.tap) hostCtx.SFX.tap();
        render();
      };
    });
    rootEl.querySelectorAll("[data-f240-status]").forEach((btn) => {
      btn.onclick = () => {
        ui.statusFilter = btn.dataset.f240Status;
        ui.pinnedNum = 0;
        ui.sheetPage = 1;
        if (hostCtx.SFX && hostCtx.SFX.tap) hostCtx.SFX.tap();
        render();
      };
    });

    // Live Search
    const sInp = document.getElementById("f240SearchInput");
    if (sInp) {
      sInp.oninput = () => {
        const pos = sInp.selectionStart;
        ui.searchQuery = sInp.value;
        ui.sheetPage = 1;
        render();
        const nextInp = document.getElementById("f240SearchInput");
        if (nextInp) {
          nextInp.focus();
          try { nextInp.setSelectionRange(pos, pos); } catch (e) {}
        }
      };
    }
    const sClr = document.getElementById("f240SearchClear");
    if (sClr) sClr.onclick = () => { ui.searchQuery = ""; ui.sheetPage = 1; render(); };

    const resetF = document.getElementById("f240ResetFilterBtn");
    if (resetF) resetF.onclick = () => { ui.chFilter = 0; ui.statusFilter = "all"; ui.searchQuery = ""; ui.sheetPage = 1; render(); };

    // Shuffle & Matrix toggles
    const shBtn = document.getElementById("f240ShuffleBtn");
    if (shBtn) shBtn.onclick = () => {
      persisted.prefs.shuffleOpts = !persisted.prefs.shuffleOpts;
      ui.optOrderMap = {};
      savePersisted();
      if (hostCtx.SFX && hostCtx.SFX.tap) hostCtx.SFX.tap();
      render();
    };
    const mBtn = document.getElementById("f240MatrixBtn");
    if (mBtn) mBtn.onclick = () => { ui.showMatrix = !ui.showMatrix; render(); };

    // Jump matrix cells
    rootEl.querySelectorAll("[data-f240-jump]").forEach((btn) => {
      btn.onclick = () => {
        ui.pinnedNum = 0;
        ui.currentNum = Number(btn.dataset.f240Jump);
        if (hostCtx.SFX && hostCtx.SFX.tap) hostCtx.SFX.tap();
        render();
      };
    });

    // Drill interactions
    const filtered = (ui.mode === "drill") ? getFilteredQuestions() : [];
    const activeIdx = filtered.findIndex((x) => x.num === ui.currentNum);
    const curItem = activeIdx >= 0 ? filtered[activeIdx] : null;

    if (curItem) {
      rootEl.querySelectorAll("[data-f240-pick]").forEach((btn) => {
        btn.onclick = () => {
          const origIdx = Number(btn.dataset.f240Pick);
          ui.pinnedNum = curItem.num;
          const ok = recordAnswer(curItem, origIdx);
          if (ok && hostCtx.spawnMicroBurst) hostCtx.spawnMicroBurst(btn, "var(--ok)");
          render();
        };
      });
      rootEl.querySelectorAll("[data-f240-strike]").forEach((btn) => {
        btn.onclick = (e) => {
          e.stopPropagation();
          const oi = Number(btn.dataset.f240Strike);
          if (!ui.drillElim[curItem.num]) ui.drillElim[curItem.num] = {};
          ui.drillElim[curItem.num][oi] = !ui.drillElim[curItem.num][oi];
          if (hostCtx.SFX && hostCtx.SFX.tap) hostCtx.SFX.tap();
          render();
        };
      });
      const starBtn = document.getElementById("f240StarBtn");
      if (starBtn) starBtn.onclick = () => { toggleStar(curItem.num); render(); };
      const retryBtn = document.getElementById("f240RetryOneBtn");
      if (retryBtn) retryBtn.onclick = () => {
        delete persisted.answers[curItem.num];
        delete ui.drillReveal[curItem.num];
        delete ui.drillElim[curItem.num];
        savePersisted();
        render();
      };
      const revBtn = document.getElementById("f240RevealOneBtn");
      if (revBtn) revBtn.onclick = () => { ui.drillReveal[curItem.num] = true; render(); };
      const prevBtn = document.getElementById("f240PrevBtn");
      if (prevBtn) prevBtn.onclick = () => {
        if (activeIdx > 0) { ui.pinnedNum = 0; ui.currentNum = filtered[activeIdx - 1].num; render(); }
      };
      const nextBtn = document.getElementById("f240NextBtn");
      if (nextBtn) nextBtn.onclick = () => {
        if (activeIdx < filtered.length - 1) { ui.pinnedNum = 0; ui.currentNum = filtered[activeIdx + 1].num; render(); }
      };
    }

    // Speed Sheet interactions
    const sRevAll = document.getElementById("f240SheetRevealBtn");
    if (sRevAll) sRevAll.onclick = () => { ui.sheetRevealAll = !ui.sheetRevealAll; render(); };

    rootEl.querySelectorAll("[data-f240-page]").forEach((btn) => {
      btn.onclick = () => {
        ui.sheetPage = Number(btn.dataset.f240Page);
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
    });
    rootEl.querySelectorAll("[data-sheet-pick]").forEach((btn) => {
      btn.onclick = () => {
        const parts = btn.dataset.sheetPick.split("|");
        const num = Number(parts[0]);
        const oi = Number(parts[1]);
        const item = getData().find((x) => x.num === num);
        if (item) {
          recordAnswer(item, oi);
          ui.sheetRevealed[num] = true;
          render();
        }
      };
    });
    rootEl.querySelectorAll("[data-sheet-reveal]").forEach((btn) => {
      btn.onclick = () => { ui.sheetRevealed[Number(btn.dataset.sheetReveal)] = true; render(); };
    });
    rootEl.querySelectorAll("[data-sheet-star]").forEach((btn) => {
      btn.onclick = () => { toggleStar(Number(btn.dataset.sheetStar)); render(); };
    });
    rootEl.querySelectorAll("[data-sheet-drill]").forEach((btn) => {
      btn.onclick = () => jumpToDrillQuestion(Number(btn.dataset.sheetDrill));
    });

    // Mock Setup interactions
    rootEl.querySelectorAll("[data-mock-preset]").forEach((btn) => {
      btn.onclick = () => { ui.mockPreset = btn.dataset.mockPreset; render(); };
    });
    const enTog = document.getElementById("f240MockEnToggle");
    if (enTog) enTog.onchange = () => { ui.mockEnOnly = enTog.checked; };
    const shufTog = document.getElementById("f240MockShufToggle");
    if (shufTog) shufTog.onchange = () => { ui.mockShuffleOpts = shufTog.checked; };
    const startBtn = document.getElementById("f240StartMockBtn");
    if (startBtn) startBtn.onclick = () => startMockSession(ui.mockPreset);

    rootEl.querySelectorAll("[data-retest-hist]").forEach((btn) => {
      btn.onclick = () => {
        const rec = persisted.mockHistory.find((h) => h.id === btn.dataset.retestHist);
        if (rec && rec.wrongNums && rec.wrongNums.length) {
          startMockSession("custom", rec.wrongNums, t(`Thi lại ${rec.wrongNums.length} câu sai`, `Retest ${rec.wrongNums.length} Missed`));
        }
      };
    });

    // Mock Live Runner interactions
    const sess = ui.mockSession;
    if (sess && !sess.done) {
      const curEntry = sess.items[sess.idx];
      rootEl.querySelectorAll("[data-mock-pick]").forEach((btn) => {
        btn.onclick = () => {
          sess.picked[curEntry.num] = Number(btn.dataset.mockPick);
          if (hostCtx.SFX && hostCtx.SFX.tap) hostCtx.SFX.tap();
          render();
        };
      });
      rootEl.querySelectorAll("[data-mock-strike]").forEach((btn) => {
        btn.onclick = (e) => {
          e.stopPropagation();
          const oi = Number(btn.dataset.mockStrike);
          if (!sess.elim[curEntry.num]) sess.elim[curEntry.num] = {};
          sess.elim[curEntry.num][oi] = !sess.elim[curEntry.num][oi];
          render();
        };
      });
      const flBtn = document.getElementById("f240FlagBtn");
      if (flBtn) flBtn.onclick = () => { sess.flags[curEntry.num] = !sess.flags[curEntry.num]; render(); };
      const mp = document.getElementById("f240MockPrevBtn");
      if (mp) mp.onclick = () => { if (sess.idx > 0) { sess.idx--; render(); } };
      const mn = document.getElementById("f240MockNextBtn");
      if (mn) mn.onclick = () => { if (sess.idx < sess.items.length - 1) { sess.idx++; render(); } };
      const mMob = document.getElementById("f240MockNavMobBtn");
      if (mMob) mMob.onclick = () => { ui.mockNavOpenMob = !ui.mockNavOpenMob; render(); };
      rootEl.querySelectorAll("[data-mock-jump]").forEach((btn) => {
        btn.onclick = () => { sess.idx = Number(btn.dataset.mockJump); ui.mockNavOpenMob = false; render(); };
      });
      const subBtn = document.getElementById("f240SubmitMockBtn");
      if (subBtn) subBtn.onclick = () => { sess.showSubmitConfirm = true; render(); };
      const cSub = document.getElementById("f240CancelSubmitBtn");
      if (cSub) cSub.onclick = () => { sess.showSubmitConfirm = false; render(); };
      const okSub = document.getElementById("f240ConfirmSubmitBtn");
      if (okSub) okSub.onclick = () => finishMockSession(false);
      const abBtn = document.getElementById("f240AbortMockBtn");
      if (abBtn) abBtn.onclick = () => { stopMockTimer(); ui.mockSession = null; render(); };
    }

    // Mock Result interactions
    if (sess && sess.done) {
      rootEl.querySelectorAll("[data-mock-rev]").forEach((btn) => {
        btn.onclick = () => { sess.reviewFilter = btn.dataset.mockRev; render(); };
      });
      const rw = document.getElementById("f240RetestWrongBtn");
      if (rw && sess.result && sess.result.wrongNums.length) {
        rw.onclick = () => startMockSession("custom", sess.result.wrongNums, t(`Thi lại ${sess.result.wrongNums.length} câu sai`, `Retest ${sess.result.wrongNums.length} Missed`));
      }
      const nm = document.getElementById("f240NewMockBtn");
      if (nm) nm.onclick = () => startMockSession(ui.mockPreset);
      const ex = document.getElementById("f240ExitMockBtn");
      if (ex) ex.onclick = () => { ui.mockSession = null; render(); };
    }

    // Cheatsheet jumps
    rootEl.querySelectorAll("[data-cheat-jump]").forEach((btn) => {
      btn.onclick = () => jumpToDrillQuestion(Number(btn.dataset.cheatJump));
    });
  }

  /* ---------------- Keyboard Shortcuts (Desktop) ---------------- */
  function attachKeyHandler() {
    detachKeyHandler();
    keyListener = (e) => {
      if (!rootEl || !document.body.contains(rootEl)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      const cmdOv = document.getElementById("cmdOverlay");
      if (cmdOv && !cmdOv.classList.contains("hidden")) return;

      if (ui.mode === "drill") {
        const filtered = getFilteredQuestions();
        const activeIdx = filtered.findIndex((x) => x.num === ui.currentNum);
        const item = activeIdx >= 0 ? filtered[activeIdx] : null;
        if (!item) return;
        const k = e.key.toLowerCase();
        const order = getOptOrder(item.num, !!persisted.prefs.shuffleOpts);
        const ansRec = persisted.answers[item.num];
        const isAnswered = !!(ansRec && typeof ansRec.picked === "number");

        if (!isAnswered && (k === "a" || k === "b" || k === "c" || k === "d" || k === "1" || k === "2" || k === "3" || k === "4")) {
          e.preventDefault();
          const dispIdx = ({ a: 0, b: 1, c: 2, d: 3, "1": 0, "2": 1, "3": 2, "4": 3 })[k];
          if (dispIdx != null && order[dispIdx] != null) {
            ui.pinnedNum = item.num;
            recordAnswer(item, order[dispIdx]);
            render();
          }
        } else if (e.key === "ArrowRight" || (e.key === "Enter" && isAnswered)) {
          if (activeIdx < filtered.length - 1) {
            e.preventDefault();
            ui.pinnedNum = 0;
            ui.currentNum = filtered[activeIdx + 1].num;
            render();
          }
        } else if (e.key === "ArrowLeft") {
          if (activeIdx > 0) {
            e.preventDefault();
            ui.pinnedNum = 0;
            ui.currentNum = filtered[activeIdx - 1].num;
            render();
          }
        } else if (k === "s") {
          e.preventDefault();
          toggleStar(item.num);
          render();
        }
      } else if (ui.mode === "mock" && ui.mockSession && !ui.mockSession.done) {
        const sess = ui.mockSession;
        const curEntry = sess.items[sess.idx];
        const k = e.key.toLowerCase();
        if (k === "a" || k === "b" || k === "c" || k === "d" || k === "1" || k === "2" || k === "3" || k === "4") {
          e.preventDefault();
          const dispIdx = ({ a: 0, b: 1, c: 2, d: 3, "1": 0, "2": 1, "3": 2, "4": 3 })[k];
          if (dispIdx != null && curEntry.order[dispIdx] != null) {
            sess.picked[curEntry.num] = curEntry.order[dispIdx];
            render();
          }
        } else if (e.key === "ArrowRight" && sess.idx < sess.items.length - 1) {
          e.preventDefault();
          sess.idx++;
          render();
        } else if (e.key === "ArrowLeft" && sess.idx > 0) {
          e.preventDefault();
          sess.idx--;
          render();
        }
      }
    };
    window.addEventListener("keydown", keyListener);
  }

  function detachKeyHandler() {
    if (keyListener) {
      window.removeEventListener("keydown", keyListener);
      keyListener = null;
    }
  }

  /* ---------------- Public Lifecycle API ---------------- */
  function mount(container, ctx, opts) {
    rootEl = container;
    hostCtx = ctx || {};
    persisted = loadPersisted();

    if (opts && typeof opts === "object") {
      if (opts.mode && ["drill", "sheet", "mock", "cheatsheet"].includes(opts.mode)) {
        ui.mode = opts.mode;
      }
      if (opts.qNum && Number(opts.qNum) >= 1 && Number(opts.qNum) <= 240) {
        ui.mode = "drill";
        ui.chFilter = 0;
        ui.statusFilter = "all";
        ui.searchQuery = "";
        ui.currentNum = Number(opts.qNum);
      }
      if (opts.autoStartMock) {
        ui.mode = "mock";
        ui.mockPreset = opts.autoStartMock;
      }
    }

    attachKeyHandler();
    if (ui.mockSession && !ui.mockSession.done) startMockTimer();
    render();
  }

  function cleanup() {
    stopMockTimer();
    detachKeyHandler();
    rootEl = null;
  }

  function resetMemoryState() {
    stopMockTimer();
    persisted = defaultPersisted();
    ui.mode = "drill";
    ui.chFilter = 0;
    ui.statusFilter = "all";
    ui.searchQuery = "";
    ui.currentNum = 1;
    ui.showMatrix = false;
    ui.drillReveal = {};
    ui.drillElim = {};
    ui.optOrderMap = {};
    ui.sheetRevealAll = false;
    ui.sheetRevealed = {};
    ui.sheetPage = 1;
    ui.mockSession = null;
  }

  function getSummary() {
    persisted = loadPersisted();
    return computeSummary();
  }

  window.IB_FINAL240_STUDIO = {
    mount,
    cleanup,
    resetMemoryState,
    getSummary
  };
})();
