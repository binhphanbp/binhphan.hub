/* ==========================================================================
   BAF736 · Chapter 02 Share Issuance Auction Studio (Slides 38-57)
   100% Additive & Isolated Module — Zero Side-Effects on Core Course Data
   3-Step Natural Learning Flow:
     Step 1: Rules, 10s Live Bid Validator & 10-Question Trap Drill
     Step 2: Order-Book Lab (Slide 54 Interactive Worksheet + Instant Calculator)
     Step 3: 4-Round Auction Arena (2+ / 1+ Bidding Simulator + Same-Book Replay)
   Onboarding & Help System:
     - First-Visit 3-Step Welcome Roadmap Card
     - 6-Step Interactive Spotlight Guided Tour (Desktop Popover + Mobile Sheet)
     - Complete Interactive User Manual Modal with Quick-Jump Actions
   ========================================================================== */
(function () {
  "use strict";

  const STORAGE_KEY = "ibc_auction_stats";
  const TOUR_SEEN_KEY = "ibc_auction_tour_seen";

  function lang() {
    return (window.I18N && window.I18N.lang) || "vi";
  }
  function isEn() {
    return lang() === "en";
  }
  function t(vi, en) {
    return isEn() ? en : vi;
  }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function fmtInt(n) {
    if (!Number.isFinite(n)) return "—";
    return Math.round(n).toLocaleString(isEn() ? "en-US" : "vi-VN");
  }
  function fmtDec(n, digits) {
    if (!Number.isFinite(n)) return "—";
    const d = digits == null ? 2 : digits;
    return n.toLocaleString(isEn() ? "en-US" : "vi-VN", {
      minimumFractionDigits: d,
      maximumFractionDigits: d
    });
  }
  function fmtMoney(n) {
    if (!Number.isFinite(n)) return "—";
    const abs = Math.abs(n);
    if (abs >= 1e12) return fmtDec(n / 1e12, 3) + (isEn() ? " tn VND" : " nghìn tỷ đ");
    if (abs >= 1e9) return fmtDec(n / 1e9, 3) + (isEn() ? " bn VND" : " tỷ đ");
    if (abs >= 1e6) return fmtDec(n / 1e6, 2) + (isEn() ? " mn VND" : " triệu đ");
    return fmtInt(n) + (isEn() ? " VND" : " đ");
  }
  function fmtExactVnd(n) {
    if (!Number.isFinite(n)) return "—";
    return fmtInt(n) + (isEn() ? " VND" : " đ");
  }
  function parseNumInput(val) {
    if (typeof val === "number") return Number.isFinite(val) ? val : NaN;
    let raw = String(val == null ? "" : val).trim();
    if (!raw) return NaN;
    raw = raw.replace(/(vnđ|vnd|đồng|dong|đ|cổ\s*phần|co\s*phan|shares|share|cp)\s*$/i, "").trim();
    const compact = raw.replace(/\s+/g, "");
    if (!compact) return NaN;
    if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(compact)) {
      return Number(compact.replace(/\./g, "").replace(",", "."));
    }
    if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(compact)) {
      return Number(compact.replace(/,/g, ""));
    }
    if (/^-?\d+,\d+$/.test(compact)) {
      const parts = compact.split(",");
      if (parts[1].length === 3 && parts[0].replace("-", "").length <= 3) return Number(compact.replace(",", ""));
      return Number(compact.replace(",", "."));
    }
    if (/^-?\d+\.\d+$/.test(compact)) {
      const parts = compact.split(".");
      if (parts[1].length === 3 && parts[0].replace("-", "").length <= 3 && Number(parts[0].replace("-", "")) > 0) {
        return Number(compact.replace(".", ""));
      }
      return Number(compact);
    }
    return Number(compact.replace(/[,_]/g, ""));
  }

  /* ---------------- Safe Storage ---------------- */
  function safeGet(k) {
    try { return localStorage.getItem(k); } catch (e) { return null; }
  }
  function safeSet(k, v) {
    try { localStorage.setItem(k, v); } catch (e) {}
  }
  function loadStats() {
    const def = {
      worksheetsPassed: {},
      arenaBest: {},
      arenaPlays: 0,
      arena2Plus: 0,
      arena1Plus: 0,
      drillBest: 0,
      drillAttempts: 0
    };
    try {
      const raw = safeGet(STORAGE_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      return Object.assign(def, parsed && typeof parsed === "object" ? parsed : {});
    } catch (e) {
      return def;
    }
  }
  function saveStats(st) {
    safeSet(STORAGE_KEY, JSON.stringify(st));
  }
  function isTourSeen() {
    return safeGet(TOUR_SEEN_KEY) === "1";
  }
  function markTourSeen() {
    safeSet(TOUR_SEEN_KEY, "1");
  }

  /* ---------------- Inline Vector Icons (1.5px stroke, zero emoji) ---------------- */
  const svgIco = (body, cls) =>
    `<svg class="ico ${cls || ""}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
  const ICO = {
    gavel: svgIco(`<path d="m14.5 12.5-8 8a2.119 2.119 0 1 1-3-3l8-8"/><path d="m16 16 6-6"/><path d="m8 8 6-6"/><path d="m9 7 8 8"/><path d="m21 11-8-8"/>`),
    calc: svgIco(`<rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="8.01" y2="10"/><line x1="12" y1="10" x2="12.01" y2="10"/><line x1="16" y1="10" x2="16.01" y2="10"/><line x1="8" y1="14" x2="8.01" y2="14"/><line x1="12" y1="14" x2="12.01" y2="14"/><line x1="16" y1="14" x2="16.01" y2="14"/><line x1="8" y1="18" x2="12" y2="18"/><line x1="16" y1="18" x2="16.01" y2="18"/>`),
    trophy: svgIco(`<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>`),
    shield: svgIco(`<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>`),
    compass: svgIco(`<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>`, "ico-sm"),
    book: svgIco(`<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>`, "ico-sm"),
    check: svgIco(`<polyline points="20 6 9 17 4 12"/>`, "ico-sm"),
    x: svgIco(`<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>`, "ico-sm"),
    alert: svgIco(`<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>`, "ico-sm"),
    plus: svgIco(`<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>`, "ico-sm"),
    trash: svgIco(`<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>`, "ico-sm"),
    shuffle: svgIco(`<polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/>`, "ico-sm"),
    rotate: svgIco(`<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>`, "ico-sm"),
    eye: svgIco(`<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>`, "ico-sm"),
    arrowL: svgIco(`<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>`, "ico-sm"),
    arrowR: svgIco(`<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>`, "ico-sm"),
    spark: svgIco(`<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>`, "ico-sm"),
    paste: svgIco(`<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/>`, "ico-sm"),
    help: svgIco(`<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>`, "ico-sm"),
    sort: svgIco(`<line x1="4" y1="6" x2="14" y2="6"/><line x1="4" y1="12" x2="11" y2="12"/><line x1="4" y1="18" x2="8" y2="18"/><polyline points="15 15 18 18 21 15"/><line x1="18" y1="6" x2="18" y2="18"/>`, "ico-sm")
  };

  /* ==========================================================================
     1. DETERMINISTIC SHARE AUCTION ENGINE (Slides 38-57 · Law on Securities)
     ========================================================================== */
  function runAuctionEngine(rawCfg, rawBids) {
    const cfg = {
      offered: Math.max(1, Math.floor(Number(rawCfg && rawCfg.offered) || 0)),
      reserve: Math.max(1, Math.floor(Number(rawCfg && rawCfg.reserve) || 0)),
      tick: Math.max(1, Math.floor(Number(rawCfg && rawCfg.tick) || 100)),
      minLot: Math.max(1, Math.floor(Number(rawCfg && rawCfg.minLot) || 100)),
      lotStep: Math.max(1, Math.floor(Number(rawCfg && rawCfg.lotStep) || 100)),
      depositPct: Math.max(0, Math.min(100, Number(rawCfg && rawCfg.depositPct != null ? rawCfg.depositPct : 10))),
      maxPriceLevels: Math.max(1, Math.floor(Number(rawCfg && rawCfg.maxPriceLevels) || 2)),
      maxOwnershipShares: Math.max(0, Math.floor(Number(rawCfg && rawCfg.maxOwnershipShares) || 0))
    };

    const inputList = Array.isArray(rawBids) ? rawBids : [];

    const invTotals = new Map();
    inputList.forEach((b, idx) => {
      const name = String(b && b.investor ? b.investor : `NĐT ${idx + 1}`).trim() || `NĐT ${idx + 1}`;
      const invKey = b && b.investorGroup ? String(b.investorGroup) : name;
      const price = parseNumInput(b && b.price);
      const qty = parseNumInput(b && b.qty);
      const hasReg = b && b.registeredQty != null && String(b.registeredQty).trim() !== "";
      const regVal = hasReg ? parseNumInput(b.registeredQty) : (Number.isFinite(qty) && qty > 0 ? qty : 0);
      if (!invTotals.has(invKey)) {
        invTotals.set(invKey, {
          invKey,
          displayName: name,
          lines: 0,
          totalQty: 0,
          explicitReg: hasReg && Number.isFinite(regVal) ? Math.max(0, Math.floor(regVal)) : null,
          sumReg: 0,
          distinctPrices: new Set(),
          rowIndices: []
        });
      }
      const agg = invTotals.get(invKey);
      agg.lines += 1;
      agg.rowIndices.push(idx);
      if (Number.isFinite(qty) && qty > 0) agg.totalQty += Math.floor(qty);
      if (Number.isFinite(price) && price > 0) agg.distinctPrices.add(price);
      if (hasReg && Number.isFinite(regVal)) {
        agg.explicitReg = agg.explicitReg == null ? Math.max(0, Math.floor(regVal)) : Math.max(agg.explicitReg, Math.max(0, Math.floor(regVal)));
      } else if (Number.isFinite(qty) && qty > 0) {
        agg.sumReg += Math.floor(qty);
      }
    });

    const perRowDeposit = new Array(inputList.length).fill(0);
    invTotals.forEach((agg) => {
      const invRegQty = agg.explicitReg != null ? agg.explicitReg : agg.sumReg;
      const totalInvDep = Math.round((cfg.depositPct / 100) * cfg.reserve * invRegQty);
      if (agg.rowIndices.length === 1) {
        perRowDeposit[agg.rowIndices[0]] = totalInvDep;
        return;
      }
      const sumQ = agg.totalQty;
      let allocatedDep = 0;
      agg.rowIndices.forEach((rIdx) => {
        const b = inputList[rIdx];
        const q = parseNumInput(b && b.qty);
        const cleanQ = Number.isFinite(q) && q > 0 ? Math.floor(q) : 0;
        const share = sumQ > 0 ? Math.floor((totalInvDep * cleanQ) / sumQ) : Math.floor(totalInvDep / agg.rowIndices.length);
        perRowDeposit[rIdx] = share;
        allocatedDep += share;
      });
      const remDep = totalInvDep - allocatedDep;
      if (remDep > 0 && agg.rowIndices.length > 0) {
        perRowDeposit[agg.rowIndices[0]] += remDep;
      }
    });

    const rows = inputList.map((b, idx) => {
      const id = b && b.id != null ? String(b.id) : `row_${idx}`;
      const investor = String(b && b.investor ? b.investor : `NĐT ${idx + 1}`).trim() || `NĐT ${idx + 1}`;
      const invKey = b && b.investorGroup ? String(b.investorGroup) : investor;
      const price = parseNumInput(b && b.price);
      const qty = parseNumInput(b && b.qty);
      const hasExplicitReg = b && b.registeredQty != null && String(b.registeredQty).trim() !== "";
      const regForRow = hasExplicitReg
        ? Math.max(0, Math.floor(parseNumInput(b.registeredQty) || 0))
        : (Number.isFinite(qty) && qty > 0 ? Math.floor(qty) : 0);
      const agg = invTotals.get(invKey);
      const reasonsVi = [];
      const reasonsEn = [];

      if (b && b.blank) {
        reasonsVi.push("Phiếu trống hoặc chưa nộp phiếu");
        reasonsEn.push("Blank or unsubmitted bid form");
      }
      if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(qty) || qty <= 0) {
        reasonsVi.push("Thiếu giá đặt hoặc khối lượng hợp lệ");
        reasonsEn.push("Missing valid bid price or quantity");
      } else {
        if (price < cfg.reserve) {
          reasonsVi.push(`Giá đặt (${fmtInt(price)} đ) thấp hơn giá khởi điểm (${fmtInt(cfg.reserve)} đ)`);
          reasonsEn.push(`Bid price (${fmtInt(price)}) is below reserve (${fmtInt(cfg.reserve)})`);
        }
        const priceInt = Math.round(price);
        const tickOk = Math.abs(price - priceInt) < 1e-6 && ((priceInt - cfg.reserve) % cfg.tick === 0) && (cfg.reserve % cfg.tick !== 0 || priceInt % cfg.tick === 0);
        if (!tickOk) {
          reasonsVi.push(`Sai bước giá ${fmtInt(cfg.tick)} đ (${fmtDec(price, price % 1 === 0 ? 0 : 2)} đ)`);
          reasonsEn.push(`Off ${fmtInt(cfg.tick)} tick size (${price})`);
        }
        if (qty < cfg.minLot) {
          reasonsVi.push(`Khối lượng (${fmtInt(qty)}) thấp hơn mức tối thiểu (${fmtInt(cfg.minLot)} CP)`);
          reasonsEn.push(`Quantity (${fmtInt(qty)}) below minimum lot (${fmtInt(cfg.minLot)})`);
        }
        if (Math.abs(qty - Math.round(qty)) > 1e-6 || (cfg.lotStep > 1 && Math.round(qty) % cfg.lotStep !== 0)) {
          reasonsVi.push(`Khối lượng (${fmtInt(qty)}) không chia hết bội lô ${fmtInt(cfg.lotStep)} CP`);
          reasonsEn.push(`Quantity (${fmtInt(qty)}) is not a multiple of ${fmtInt(cfg.lotStep)}`);
        }
        if (qty > cfg.offered) {
          reasonsVi.push(`Khối lượng đặt (${fmtInt(qty)}) vượt tổng chào bán (${fmtInt(cfg.offered)} CP)`);
          reasonsEn.push(`Bid qty (${fmtInt(qty)}) exceeds total offered (${fmtInt(cfg.offered)})`);
        }
        if (hasExplicitReg && agg && agg.explicitReg != null && agg.totalQty > agg.explicitReg) {
          reasonsVi.push(`Tổng KL đặt (${fmtInt(agg.totalQty)}) vượt KL đăng ký (${fmtInt(agg.explicitReg)} CP)`);
          reasonsEn.push(`Total bid qty (${fmtInt(agg.totalQty)}) exceeds registered qty (${fmtInt(agg.explicitReg)})`);
        }
        if (agg && agg.distinctPrices.size > cfg.maxPriceLevels) {
          reasonsVi.push(`Đặt ${agg.distinctPrices.size} mức giá, vượt tối đa ${cfg.maxPriceLevels} mức/phiếu`);
          reasonsEn.push(`Submitted ${agg.distinctPrices.size} price levels, exceeding max ${cfg.maxPriceLevels}/form`);
        }
        if (cfg.maxOwnershipShares > 0 && agg && agg.totalQty > cfg.maxOwnershipShares) {
          reasonsVi.push(`Vượt trần sở hữu tối đa (${fmtInt(cfg.maxOwnershipShares)} CP)`);
          reasonsEn.push(`Exceeds maximum ownership cap (${fmtInt(cfg.maxOwnershipShares)} shares)`);
        }
      }

      const valid = reasonsVi.length === 0;
      const cleanQty = Number.isFinite(qty) && qty > 0 ? Math.floor(qty) : 0;
      const cleanPrice = Number.isFinite(price) && price > 0 ? price : 0;
      const deposit = b && b.depositShareQty != null
        ? Math.round((cfg.depositPct / 100) * cfg.reserve * Number(b.depositShareQty))
        : perRowDeposit[idx];

      return {
        id,
        origIndex: idx,
        investor,
        invKey,
        persona: b && b.persona ? b.persona : "",
        isUser: !!(b && b.isUser),
        price: cleanPrice,
        qty: cleanQty,
        registeredQty: regForRow,
        deposit,
        valid,
        reasonsVi,
        reasonsEn,
        allocated: 0,
        oddLotBonus: 0,
        exactProRata: null,
        status: valid ? "pending" : "invalid",
        tieType: "none",
        rank: null,
        grossPayment: 0,
        netDue: 0,
        depositForfeited: valid ? 0 : deposit,
        depositRefund: 0
      };
    });

    const invalidRows = rows.filter((r) => !r.valid);
    const validRows = rows.filter((r) => r.valid);

    const tierMap = new Map();
    validRows.forEach((r) => {
      if (!tierMap.has(r.price)) tierMap.set(r.price, []);
      tierMap.get(r.price).push(r);
    });
    const sortedPrices = [...tierMap.keys()].sort((a, b) => b - a);

    let remaining = cfg.offered;
    let cumValid = 0;
    let cumAllocated = 0;
    const tiers = [];
    let rankCounter = 0;

    sortedPrices.forEach((price) => {
      const group = tierMap.get(price);
      const tierQty = group.reduce((s, r) => s + r.qty, 0);
      const remBefore = remaining;
      let tierAllocated = 0;
      let tieType = "none";
      let oddLotAwardedTo = null;
      let oddLotResidual = 0;

      if (remaining <= 0) {
        group.forEach((r) => {
          rankCounter++;
          r.rank = rankCounter;
          r.allocated = 0;
          r.status = "lost";
          r.tieType = group.length > 1 ? "unfilled-tie" : "none";
        });
      } else if (tierQty <= remaining) {
        tieType = group.length > 1 ? "non-binding" : "none";
        group.forEach((r) => {
          rankCounter++;
          r.rank = rankCounter;
          r.allocated = r.qty;
          r.status = "full";
          r.tieType = tieType;
          tierAllocated += r.allocated;
        });
        remaining -= tierQty;
      } else {
        if (group.length === 1) {
          const r = group[0];
          rankCounter++;
          r.rank = rankCounter;
          r.allocated = remaining;
          r.status = "partial";
          r.tieType = "single-partial";
          tierAllocated = remaining;
          remaining = 0;
        } else {
          tieType = "binding";
          const floors = group.map((r) => {
            const exact = (remaining * r.qty) / tierQty;
            r.exactProRata = exact;
            return Math.floor(exact);
          });
          const sumFloors = floors.reduce((s, x) => s + x, 0);
          oddLotResidual = remaining - sumFloors;

          let largestIdx = 0;
          for (let i = 1; i < group.length; i++) {
            if (group[i].qty > group[largestIdx].qty) largestIdx = i;
          }

          group.forEach((r, i) => {
            rankCounter++;
            r.rank = rankCounter;
            r.tieType = "binding";
            let alloc = floors[i];
            if (oddLotResidual > 0 && i === largestIdx) {
              alloc += oddLotResidual;
              r.oddLotBonus = oddLotResidual;
              oddLotAwardedTo = r.investor;
            }
            r.allocated = alloc;
            r.status = alloc > 0 ? "prorata" : "lost";
            tierAllocated += alloc;
          });
          remaining = 0;
        }
      }

      cumValid += tierQty;
      cumAllocated += tierAllocated;
      tiers.push({
        price,
        rows: group,
        tierQty,
        remBefore,
        tierAllocated,
        cumValid,
        cumAllocated,
        tieType,
        oddLotResidual,
        oddLotAwardedTo
      });
    });

    let totalProceeds = 0;
    let highestWinPrice = null;
    let lowestWinPrice = null;
    let totalAllocatedQty = 0;
    let totalDepositValid = 0;
    let totalDepositForfeited = 0;
    let totalNetDue = 0;

    rows.forEach((r) => {
      if (!r.valid) {
        r.grossPayment = 0;
        r.netDue = 0;
        r.depositForfeited = r.deposit;
        r.depositRefund = 0;
        totalDepositForfeited += r.deposit;
        return;
      }
      totalDepositValid += r.deposit;
      if (r.allocated > 0) {
        r.grossPayment = r.price * r.allocated;
        const diff = r.grossPayment - r.deposit;
        r.netDue = Math.max(0, diff);
        r.depositRefund = diff < 0 ? Math.abs(diff) : 0;
        totalProceeds += r.grossPayment;
        totalAllocatedQty += r.allocated;
        totalNetDue += r.netDue;
        if (highestWinPrice === null || r.price > highestWinPrice) highestWinPrice = r.price;
        if (lowestWinPrice === null || r.price < lowestWinPrice) lowestWinPrice = r.price;
      } else {
        r.grossPayment = 0;
        r.netDue = 0;
        r.depositRefund = r.deposit;
      }
    });

    const investorSettlements = [];
    invTotals.forEach((agg) => {
      if (agg.rowIndices.length < 2) return;
      const gRows = agg.rowIndices.map((i) => rows[i]);
      const sumBid = gRows.reduce((s, r) => s + r.qty, 0);
      const sumAlloc = gRows.reduce((s, r) => s + r.allocated, 0);
      const sumGross = gRows.reduce((s, r) => s + r.grossPayment, 0);
      const sumDep = gRows.reduce((s, r) => s + r.deposit, 0);
      const sumForfeit = gRows.reduce((s, r) => s + r.depositForfeited, 0);
      const creditableDep = sumDep - sumForfeit;
      const netDue = sumAlloc > 0 ? Math.max(0, sumGross - creditableDep) : 0;
      const refund = sumAlloc > 0 ? Math.max(0, creditableDep - sumGross) : creditableDep;
      investorSettlements.push({
        invKey: agg.invKey,
        investor: agg.displayName,
        lines: gRows.length,
        registeredQty: agg.explicitReg != null ? agg.explicitReg : agg.sumReg,
        totalBidQty: sumBid,
        totalAllocated: sumAlloc,
        totalGross: sumGross,
        avgPaid: sumAlloc > 0 ? sumGross / sumAlloc : 0,
        totalDeposit: sumDep,
        totalForfeited: sumForfeit,
        netDue,
        refund
      });
    });

    const totalRegisteredQty = rows.reduce((s, r) => s + r.qty, 0);
    const totalValidQty = validRows.reduce((s, r) => s + r.qty, 0);
    const totalInvalidQty = invalidRows.reduce((s, r) => s + r.qty, 0);
    const weightedAvgPrice = totalAllocatedQty > 0 ? totalProceeds / totalAllocatedQty : 0;
    const unsubscribedQty = Math.max(0, cfg.offered - totalAllocatedQty);
    const bidToCover = cfg.offered > 0 ? totalValidQty / cfg.offered : 0;

    const rankedRows = [
      ...validRows.slice().sort((a, b) => (a.rank || 9999) - (b.rank || 9999)),
      ...invalidRows
    ];

    return {
      cfg,
      rows,
      rankedRows,
      validRows,
      invalidRows,
      tiers,
      investorSettlements,
      totalRegisteredQty,
      totalValidQty,
      totalInvalidQty,
      totalInvalidCount: invalidRows.length,
      totalAllocatedQty,
      unsubscribedQty,
      bidToCover,
      highestWinPrice,
      lowestWinPrice,
      weightedAvgPrice,
      weightedAvgRounded: Math.round(weightedAvgPrice),
      totalProceeds,
      totalDepositValid,
      totalDepositForfeited,
      totalNetDue
    };
  }

  /* ==========================================================================
     2. FOUR CANONICAL PRESETS
     ========================================================================== */
  const PRESETS = [
    {
      id: "slide52",
      codeVi: "Slide 52–56",
      codeEn: "Slide 52–56",
      titleVi: "Bài gốc Slide 52–56 (59,44 triệu CP)",
      titleEn: "Textbook Slide 52–56 (59.44M Shares)",
      descVi: "Xác định phiếu không hợp lệ, phân bổ khối lượng trúng cho từng nhà đầu tư và tính giá trúng thấp nhất, giá bình quân.",
      descEn: "Screen invalid bids, allocate shares to each investor, and compute the lowest winning price and weighted average.",
      cfg: { offered: 59440000, reserve: 30500, tick: 100, minLot: 100, lotStep: 100, depositPct: 10, maxPriceLevels: 2 },
      bids: [
        { investor: "A", price: 67800, qty: 3000000 },
        { investor: "B", price: 62000, qty: 100000 },
        { investor: "C", price: 250000, qty: 290000 },
        { investor: "D", price: 71250, qty: 150000 },
        { investor: "E", price: 69700, qty: 10000000 },
        { investor: "F", price: 70600, qty: 19510000 },
        { investor: "G", price: 71500, qty: 9500000 },
        { investor: "H", price: 67800, qty: 7000000 },
        { investor: "K", price: 72100, qty: 4800000 },
        { investor: "L", price: 71600, qty: 10700000 }
      ],
      noteVi: "D bị loại vì 71.250 đ sai bước giá 100 đ; C đặt 250.000 đ hợp lệ (không có giá trần); A và H chia 4.640.000 CP còn lại theo tỷ lệ 3:7 (1.392.000 và 3.248.000 CP). Bình quân: 71.550,27 đ.",
      noteEn: "D breaches the 100-VND tick; C (250,000) is valid (no ceiling); A & H split 4,640,000 remaining shares 3:7 (1,392,000 & 3,248,000). Weighted avg: 71,550.27."
    },
    {
      id: "slide57",
      codeVi: "Slide 57",
      codeEn: "Slide 57",
      titleVi: "Biến thể Slide 57 (E & F cùng đặt 71.000 đ)",
      titleEn: "Slide 57 Variant (E & F Tied @ 71,000)",
      descVi: "Giữ nguyên sổ lệnh Slide 53 nhưng đổi giá đặt của E và F cùng bằng 71.000 đ. Tính lại phân bổ và giá bình quân.",
      descEn: "Using Slide 53's book, change both E and F to bid 71,000. Recompute allocations and weighted average price.",
      cfg: { offered: 59440000, reserve: 30500, tick: 100, minLot: 100, lotStep: 100, depositPct: 10, maxPriceLevels: 2 },
      bids: [
        { investor: "A", price: 67800, qty: 3000000 },
        { investor: "B", price: 62000, qty: 100000 },
        { investor: "C", price: 250000, qty: 290000 },
        { investor: "D", price: 71250, qty: 150000 },
        { investor: "E", price: 71000, qty: 10000000 },
        { investor: "F", price: 71000, qty: 19510000 },
        { investor: "G", price: 71500, qty: 9500000 },
        { investor: "H", price: 67800, qty: 7000000 },
        { investor: "K", price: 72100, qty: 4800000 },
        { investor: "L", price: 71600, qty: 10700000 }
      ],
      noteVi: "Sau C, K, L, G (25,29 triệu CP), cung còn lại 34,15 triệu CP ≥ 29,51 triệu CP (E + F) nên cả E và F trúng trọn 100%. Tổng thu tăng lên 4.273,752 tỷ đ; bình quân đạt 71.900,27 đ.",
      noteEn: "After C, K, L, G (25.29M), 34.15M remains ≥ 29.51M (E+F), so both fill 100%. Proceeds rise to 4,273.752B; weighted avg rises to 71,900.27."
    },
    {
      id: "bluestar",
      codeVi: "BlueStar IPO",
      codeEn: "BlueStar IPO",
      titleVi: "Bài tập cổ phần hoá BlueStar (10 triệu CP)",
      titleEn: "BlueStar IPO Privatization (10M Shares)",
      descVi: "Phân bổ 10 triệu CP đấu giá công khai, sau đó tính tổng thu kèm 3 triệu CP chiến lược (90% giá bình quân) và 2 triệu ESOP (15.000 đ).",
      descEn: "Allocate 10M public auction shares, then compute total proceeds with 3M strategic shares (90% of avg) and 2M ESOP (15,000).",
      cfg: { offered: 10000000, reserve: 20000, tick: 100, minLot: 100, lotStep: 100, depositPct: 10, maxPriceLevels: 2 },
      bids: [
        { investor: "A", price: 35500, qty: 1000000 },
        { investor: "B", price: 35000, qty: 2000000 },
        { investor: "D", price: 34000, qty: 2500000 },
        { investor: "E", price: 30000, qty: 3000000 },
        { investor: "F", price: 29500, qty: 2500000 },
        { investor: "G", price: 28000, qty: 2000000 },
        { investor: "J", price: 27500, qty: 3000000 },
        { investor: "K", price: 26000, qty: 1500000 }
      ],
      extraTranches: {
        strategicQty: 3000000,
        strategicPct: 0.9,
        strategicFloor: 15000,
        esopQty: 2000000,
        esopPrice: 15000
      },
      noteVi: "Tổng thu đấu giá 10 triệu CP = 324,75 tỷ đ → Giá bình quân đúng là 32.475 đ. Giá NĐT chiến lược = 29.227,5 đ (87,6825 tỷ đ), ESOP = 30 tỷ đ → Tổng toàn đợt: 442,4325 tỷ đ.",
      noteEn: "Auction proceeds = 324.75B / 10M = exactly 32,475 VND. Strategic (3M @ 29,227.5) = 87.6825B; ESOP = 30B → Total offering 442.4325B."
    },
    {
      id: "mock1200",
      codeVi: "Bài lớp 1.200 CP",
      codeEn: "Drill 1,200",
      titleVi: "Bài thực hành nhanh 1.200 CP",
      titleEn: "Quick 1,200-Share Drill",
      descVi: "Phân bổ 1.200 CP cho 6 nhà đầu tư, xác định phiếu vi phạm và tính tiền cọc 10% cùng số tiền nộp thêm.",
      descEn: "Allocate 1,200 shares across 6 bidders, screen invalid forms, and calculate 10% deposits and net cash due.",
      cfg: { offered: 1200, reserve: 10000, tick: 100, minLot: 100, lotStep: 100, depositPct: 10, maxPriceLevels: 2 },
      bids: [
        { investor: "A", price: 14200, qty: 300 },
        { investor: "B", price: 13500, qty: 400 },
        { investor: "C", price: 12700, qty: 600 },
        { investor: "D", price: 12700, qty: 400 },
        { investor: "E", price: 12000, qty: 300 },
        { investor: "F", price: 13550, qty: 100 }
      ],
      noteVi: "F (13.550 đ) sai bước giá 100 đ nên mất cọc 100.000 đ. 500 CP cuối tại 12.700 đ chia C = 300, D = 200. NĐT C cọc 600.000 đ, giá trị mua 3.810.000 đ → nộp thêm 3.210.000 đ.",
      noteEn: "F (13,550) breaches the 100 tick and forfeits 100,000. Remaining 500 @ 12,700 splits C=300, D=200. C pays 3,210,000 net after 600,000 deposit."
    }
  ];

  let randomSeedCounter = 1;
  function generateRandomProblem() {
    randomSeedCounter += 1;
    const offeredChoices = [2000, 3000, 5000, 10000];
    const reserveChoices = [15000, 20000, 25000, 30000];
    const offered = offeredChoices[Math.floor(Math.random() * offeredChoices.length)];
    const reserve = reserveChoices[Math.floor(Math.random() * reserveChoices.length)];
    const tick = 100;
    const lot = 100;

    const snapLot = (v) => Math.max(lot, Math.round(v / lot) * lot);
    const pHigh = reserve + (Math.floor(Math.random() * 6) + 12) * 500;
    const p2 = pHigh - (Math.floor(Math.random() * 3) + 2) * 500;
    const p3 = p2 - (Math.floor(Math.random() * 3) + 1) * 400;
    const pTie = p3 - (Math.floor(Math.random() * 3) + 2) * 300;
    const pLow = Math.max(reserve, pTie - 1200);

    const q1 = snapLot(offered * 0.22);
    const q2 = snapLot(offered * 0.26);
    const q3 = snapLot(offered * 0.24);
    const remAtTie = Math.max(lot * 2, offered - (q1 + q2 + q3));
    const qTieBig = snapLot(remAtTie * 0.85);
    const qTieSmall = snapLot(remAtTie * 0.55);
    const qLow = snapLot(offered * 0.18);

    const trap2BelowReserve = Math.random() < 0.5;
    const raw = [
      { investor: "A", price: pTie, qty: qTieSmall },
      { investor: "B", price: p2, qty: q2 },
      { investor: "C", price: pHigh, qty: q1 },
      { investor: "D", price: p2 + 50, qty: snapLot(offered * 0.1) },
      { investor: "E", price: pLow, qty: qLow },
      { investor: "F", price: p3, qty: q3 },
      { investor: "G", price: pTie, qty: qTieBig },
      trap2BelowReserve
        ? { investor: "H", price: reserve - 500, qty: snapLot(offered * 0.12) }
        : { investor: "H", price: p3 + 200, qty: snapLot(offered * 0.1) + 50 }
    ];
    for (let i = raw.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = raw[i]; raw[i] = raw[j]; raw[j] = tmp;
    }
    const labels = ["A", "B", "C", "D", "E", "F", "G", "H"];
    raw.forEach((r, idx) => { r.investor = labels[idx]; });

    return {
      id: "random_" + randomSeedCounter,
      codeVi: `Đề mới #${randomSeedCounter}`,
      codeEn: `Random #${randomSeedCounter}`,
      titleVi: `Đề luyện ngẫu nhiên #${randomSeedCounter} (${fmtInt(offered)} CP)`,
      titleEn: `Random Drill #${randomSeedCounter} (${fmtInt(offered)} Shares)`,
      descVi: "Lọc các phiếu vi phạm quy định, phân bổ khối lượng trúng (kể cả phần lẻ nếu phát sinh) và tính giá bình quân.",
      descEn: "Screen invalid bids, allocate winning shares (including any odd-lot residual), and compute the weighted average price.",
      cfg: { offered, reserve, tick, minLot: lot, lotStep: lot, depositPct: 10, maxPriceLevels: 2 },
      bids: raw,
      noteVi: "Áp dụng đúng 5 bước: Lọc phiếu sai bước giá/giá khởi điểm/bội lô → Xếp giá giảm dần → Phân bổ dần → Chia tỷ lệ mức cuối (cổ phần lẻ cộng cho NĐT đặt KL lớn nhất) → Tính giá bình quân.",
      noteEn: "Follow the 5 steps: Screen invalid bids → Rank descending → Fill sequentially → Pro-rate ties (odd-lot to largest bidder) → Compute weighted average."
    };
  }

  /* ==========================================================================
     3. INTERACTIVE DEMAND VS. SUPPLY SVG STEP CHART
     ========================================================================== */
  function renderDemandCurveSvg(res, highlightInvestor) {
    if (!res || !res.tiers || !res.tiers.length) {
      return `<div class="auc-chart-empty small muted">${t("Chưa có lệnh hợp lệ để vẽ đồ thị cung – cầu.", "No valid bids to plot demand vs. supply.")}</div>`;
    }
    const W = 640, H = 268;
    const padL = 68, padR = 26, padT = 24, padB = 46;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const maxQty = Math.max(res.cfg.offered * 1.15, res.totalValidQty * 1.06, 1);
    const prices = res.tiers.map((tr) => tr.price);
    const sortedP = prices.slice().sort((a, b) => a - b);
    const p90 = sortedP[Math.max(0, sortedP.length - 2)] || sortedP[sortedP.length - 1];
    const rawMaxP = sortedP[sortedP.length - 1];
    const clippedOutlier = rawMaxP > p90 * 1.8 && sortedP.length >= 3;
    const maxP = clippedOutlier ? Math.ceil((p90 * 1.25) / 100) * 100 : Math.ceil((rawMaxP * 1.08) / 100) * 100;
    const minP = Math.max(0, Math.floor((Math.min(res.cfg.reserve, sortedP[0]) * 0.88) / 100) * 100);
    const pSpan = Math.max(100, maxP - minP);

    const xOf = (q) => padL + (q / maxQty) * plotW;
    const yOf = (p) => {
      const clamped = Math.min(maxP, Math.max(minP, p));
      return padT + plotH - ((clamped - minP) / pSpan) * plotH;
    };

    let gridSvg = "";
    for (let i = 0; i <= 4; i++) {
      const pVal = minP + (pSpan * i) / 4;
      const y = yOf(pVal);
      gridSvg += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="var(--border)" stroke-dasharray="3 3" stroke-width="1"/>`;
      gridSvg += `<text x="${padL - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" class="auc-svg-axis">${fmtInt(Math.round(pVal))}</text>`;
    }

    let cumX = 0;
    let barsSvg = "";
    let stepPath = "";
    res.tiers.forEach((tr) => {
      const x1 = xOf(cumX);
      const x2 = xOf(cumX + tr.tierQty);
      const yTop = yOf(tr.price);
      const barW = Math.max(2, x2 - x1);
      const barH = Math.max(2, padT + plotH - yTop);
      const hasUser = highlightInvestor && tr.rows.some((r) => r.investor === highlightInvestor || r.isUser);
      const isWin = tr.tierAllocated > 0;
      const isProRata = tr.tieType === "binding" || tr.tieType === "single-partial";

      let fill = isWin ? "var(--brand-soft)" : "var(--bg-muted)";
      let stroke = isWin ? "var(--brand)" : "var(--border-strong)";
      if (isProRata) {
        fill = "var(--warn-soft)";
        stroke = "var(--warn)";
      }
      if (hasUser) {
        fill = "var(--ok-soft)";
        stroke = "var(--ok)";
      }

      barsSvg += `<rect x="${x1.toFixed(1)}" y="${yTop.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="${hasUser ? 2 : 1.2}" rx="2">
        <title>${esc(tr.rows.map((r) => r.investor).join(", "))} · ${fmtExactVnd(tr.price)} · KL ${fmtInt(tr.tierQty)} CP (${t("Trúng", "Filled")}: ${fmtInt(tr.tierAllocated)})</title>
      </rect>`;

      if (hasUser) {
        const cx = x1 + barW / 2;
        const badgeY = Math.max(padT + 11, yTop - 6);
        barsSvg += `<text x="${cx.toFixed(1)}" y="${badgeY.toFixed(1)}" text-anchor="middle" class="auc-svg-user-lbl">${t("Bạn", "You")}</text>`;
      }

      if (!stepPath) stepPath = `M ${x1.toFixed(1)} ${yTop.toFixed(1)} L ${x2.toFixed(1)} ${yTop.toFixed(1)}`;
      else stepPath += ` L ${x1.toFixed(1)} ${yTop.toFixed(1)} L ${x2.toFixed(1)} ${yTop.toFixed(1)}`;
      cumX += tr.tierQty;
    });

    const supX = xOf(res.cfg.offered);
    const supplySvg = `
      <line x1="${supX.toFixed(1)}" y1="${padT - 4}" x2="${supX.toFixed(1)}" y2="${padT + plotH}" stroke="var(--err)" stroke-width="2" stroke-dasharray="5 4"/>
      <text x="${Math.min(W - padR - 4, supX + 5).toFixed(1)}" y="${padT + 10}" text-anchor="${supX > W - 150 ? "end" : "start"}" class="auc-svg-sup-lbl">${t("Cung chào bán", "Offered")}: ${fmtInt(res.cfg.offered)}</text>
    `;

    let refSvg = "";
    if (res.weightedAvgPrice > 0) {
      const yAvg = yOf(res.weightedAvgPrice);
      refSvg += `<line x1="${padL}" y1="${yAvg.toFixed(1)}" x2="${W - padR}" y2="${yAvg.toFixed(1)}" stroke="var(--violet)" stroke-width="1.6" stroke-dasharray="4 3"/>`;
      refSvg += `<text x="${W - padR - 4}" y="${Math.max(padT + 12, yAvg - 5).toFixed(1)}" text-anchor="end" class="auc-svg-avg-lbl">${t("Bình quân (1+)", "W.Avg (1+)")}: ${fmtInt(res.weightedAvgRounded)}</text>`;
    }
    if (res.lowestWinPrice != null) {
      const yLow = yOf(res.lowestWinPrice);
      const shiftDown = res.weightedAvgPrice > 0 && Math.abs(yOf(res.weightedAvgPrice) - yLow) < 15;
      refSvg += `<line x1="${padL}" y1="${yLow.toFixed(1)}" x2="${W - padR}" y2="${yLow.toFixed(1)}" stroke="var(--ok)" stroke-width="1.8" stroke-dasharray="2 2"/>`;
      refSvg += `<text x="${W - padR - 4}" y="${(shiftDown ? yLow + 13 : Math.max(padT + 22, yLow - 5)).toFixed(1)}" text-anchor="end" class="auc-svg-low-lbl">${t("Trúng thấp nhất (2+)", "Lowest Win (2+)")}: ${fmtInt(res.lowestWinPrice)}</text>`;
    }

    const xTicks = [0, 0.25, 0.5, 0.75, 1];
    const xAxisSvg = xTicks.map((ratio) => {
      const q = Math.round(maxQty * ratio);
      const x = xOf(q);
      const lbl = q >= 1e6 ? (q / 1e6).toFixed(1) + "tr" : (q >= 1e3 ? (q / 1e3).toFixed(0) + "k" : String(q));
      return `<text x="${x.toFixed(1)}" y="${H - 22}" text-anchor="middle" class="auc-svg-axis">${lbl}</text>`;
    }).join("");

    const outlierNote = clippedOutlier
      ? `<div class="auc-chart-note small muted">${t(`Lệnh ${fmtExactVnd(rawMaxP)} được thu gọn trục tung để dễ quan sát vùng khớp lệnh.`, `Outlier bid (${fmtExactVnd(rawMaxP)}) scaled on Y-axis to keep the clearing region clear.`)}</div>`
      : "";

    return `
      <div class="auc-chart-wrap">
        <svg class="auc-chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${t("Đồ thị đường cầu bậc thang so với tổng cung chào bán", "Step demand curve versus total offered supply")}">
          ${gridSvg}
          ${barsSvg}
          ${stepPath ? `<path d="${stepPath}" fill="none" stroke="var(--brand)" stroke-width="1.6" opacity="0.75"/>` : ""}
          ${supplySvg}
          ${refSvg}
          <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="var(--border-strong)" stroke-width="1.2"/>
          <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="var(--border-strong)" stroke-width="1.2"/>
          ${xAxisSvg}
          <text x="${padL + plotW / 2}" y="${H - 5}" text-anchor="middle" class="auc-svg-title">${t("Khối lượng đặt mua tích luỹ (CP)", "Cumulative Valid Demand (shares)")}</text>
          <text x="14" y="${padT + plotH / 2}" text-anchor="middle" transform="rotate(-90 14 ${padT + plotH / 2})" class="auc-svg-title">${t("Giá đặt (VND)", "Bid Price (VND)")}</text>
        </svg>
        <div class="auc-chart-legend">
          <span><i class="auc-leg-dot is-win"></i>${t("Trúng 100%", "Full fill")}</span>
          <span><i class="auc-leg-dot is-tie"></i>${t("Chia tỷ lệ / Biên", "Marginal / Pro-rata")}</span>
          <span><i class="auc-leg-dot is-lost"></i>${t("Không trúng", "Unfilled")}</span>
          ${highlightInvestor ? `<span><i class="auc-leg-dot is-user"></i>${t("Lệnh của bạn", "Your bid")}</span>` : ""}
        </div>
        ${outlierNote}
      </div>`;
  }

  /* ==========================================================================
     4. FOUR-ROUND AUCTION ARENA
     ========================================================================== */
  const MOODS = [
    {
      id: "hot",
      priceShift: 1,
      qtyMult: 1.2,
      tagCls: "tag-err",
      labelVi: "Cầu mạnh (~1,7×–2,0×)",
      labelEn: "Heavy Demand (~1.7x–2.0x)",
      hintVi: "Nhiều nhóm đặt khối lượng lớn, giá cắt biên có xu hướng đẩy cao.",
      hintEn: "Heavy volume across peers tends to push the clearing price up."
    },
    {
      id: "balanced",
      priceShift: 0,
      qtyMult: 1.0,
      tagCls: "tag-brand",
      labelVi: "Cầu cân bằng (~1,4×–1,6×)",
      labelEn: "Balanced Demand (~1.4x–1.6x)",
      hintVi: "Giá đặt phân bổ đều quanh vùng định giá tham chiếu.",
      hintEn: "Bids distribute evenly around baseline fair value."
    },
    {
      id: "cool",
      priceShift: -1,
      qtyMult: 0.85,
      tagCls: "tag-ok",
      labelVi: "Cầu thận trọng (~1,15×–1,35×)",
      labelEn: "Light Demand (~1.15x–1.35x)",
      hintVi: "Đa số đặt giá dè dặt, tránh đặt quá cao so với mặt bằng.",
      hintEn: "Peers bid cautiously; avoid overpaying above a soft cutoff."
    }
  ];

  function pickMood() {
    return MOODS[Math.floor(Math.random() * MOODS.length)];
  }
  function snapToStep(val, step, minVal) {
    return Math.max(minVal, Math.round(val / step) * step);
  }
  function randDelta(step, maxSteps) {
    return (Math.floor(Math.random() * (maxSteps * 2 + 1)) - maxSteps) * step;
  }

  const ARENA_ROUNDS = [
    {
      id: 1,
      badgeVi: "Vòng 1 · Cơ bản",
      badgeEn: "Round 1 · Basics",
      titleVi: "Đấu giá trả theo giá đặt (Pay-as-Bid)",
      titleEn: "Pay-as-Bid Auction Basics",
      storyVi: "Chào bán 10.000 CP, khởi điểm 20.000 đ, cùng 10 đối thủ nộp phiếu kín. Vùng định giá tham chiếu: 25.500–31.500 đ.",
      storyEn: "10,000 shares offered at 20,000 reserve against 10 sealed-bid peers. Fair-value reference: 25,500–31,500 VND.",
      cfg: { offered: 10000, reserve: 20000, tick: 100, minLot: 100, lotStep: 100, depositPct: 10, maxPriceLevels: 1 },
      userRegisteredCap: 1500,
      placeholderP1Vi: "VD: 26.000 – 31.000",
      placeholderP1En: "e.g. 26,000 – 31,000",
      allowSplit: false,
      generateSession() {
        const mood = pickMood();
        const pBias = mood.priceShift * 1200;
        const qS = (q) => snapToStep(q * mood.qtyMult + randDelta(100, 2), 100, 500);
        const pS = (p) => snapToStep(p + pBias + randDelta(100, 3), 100, 20000);
        const peers = [
          { investor: "Minh", persona: t("Đặt giá cao chắc suất", "High bidder"), price: pS(36200), qty: qS(1000) },
          { investor: "Huy", persona: t("Quỹ tổ chức", "Institutional"), price: pS(32400), qty: qS(2100) },
          { investor: "Trang", persona: t("Trên trung vị", "Above median"), price: pS(30300), qty: qS(1500) },
          { investor: "Khang", persona: t("Theo định giá P/E", "Valuation"), price: pS(29100), qty: qS(1600) },
          { investor: "Vy", persona: t("Nhắm vùng bình quân", "Near average"), price: pS(28000), qty: qS(1400) },
          { investor: "Nam", persona: t("Vùng biên cầu", "Marginal"), price: pS(27200), qty: qS(1500) },
          { investor: "Linh", persona: t("Đặt sát đáy trúng", "Cutoff hunter"), price: pS(26400), qty: qS(1500) },
          { investor: "Đức", persona: t("Thận trọng", "Conservative"), price: pS(25200), qty: qS(1400) },
          { investor: "Thảo", persona: t("Gần giá khởi điểm", "Near floor"), price: pS(23200), qty: qS(1600) },
          { investor: "Tuấn", persona: t("Sát khởi điểm", "Floor bid"), price: pS(21200), qty: qS(1400) }
        ];
        return { mood, peers };
      }
    },
    {
      id: 2,
      badgeVi: "Vòng 2 · Quy định",
      badgeEn: "Round 2 · Rules",
      titleVi: "Bước giá 500 đ, bội lô 200 CP & cọc 10%",
      titleEn: "500 Tick, 200-Share Lot & 10% Deposit",
      storyVi: "Chào bán 12.000 CP, khởi điểm 30.500 đ, bước giá 500 đ, bội lô 200 CP. Vùng định giá tham chiếu: 34.000–39.500 đ.",
      storyEn: "12,000 shares offered, 30,500 reserve, 500 tick, 200-share lot multiple. Fair-value reference: 34,000–39,500 VND.",
      cfg: { offered: 12000, reserve: 30500, tick: 500, minLot: 200, lotStep: 200, depositPct: 10, maxPriceLevels: 1 },
      userRegisteredCap: 1600,
      placeholderP1Vi: "Bội 500 đ · VD: 35.000",
      placeholderP1En: "500 tick · e.g. 35,000",
      allowSplit: false,
      generateSession() {
        const mood = pickMood();
        const pBias = mood.priceShift * 1000;
        const qS = (q) => snapToStep(q * mood.qtyMult + randDelta(200, 1), 200, 600);
        const pS = (p) => snapToStep(p + pBias + randDelta(500, 1), 500, 30500);
        const peers = [
          { investor: "Bảo", persona: t("Đặt cao", "Aggressive"), price: pS(44500), qty: qS(1400) },
          { investor: "Quân", persona: t("Quỹ tổ chức", "Fund"), price: pS(40000), qty: qS(2400) },
          { investor: "Ngọc", persona: t("An toàn", "Safe"), price: pS(38000), qty: qS(2000) },
          { investor: "Phúc", persona: t("Sai bước giá 250 đ", "Off-tick"), price: 37250, qty: 1200 },
          { investor: "Chi", persona: t("Sát bình quân", "Near avg"), price: pS(36500), qty: qS(2000) },
          { investor: "Hòa", persona: t("Vùng biên", "Marginal"), price: pS(35500), qty: qS(2000) },
          { investor: "Mai", persona: t("Sát đáy trúng", "Cutoff"), price: pS(34500), qty: qS(1800) },
          { investor: "Sơn", persona: t("Sai bội lô 200 CP", "Wrong lot"), price: 36000, qty: 300 },
          { investor: "An", persona: t("Thấp hơn biên", "Low"), price: pS(33000), qty: qS(1800) },
          { investor: "Hằng", persona: t("Đặt khởi điểm", "At reserve"), price: 30500, qty: qS(2000) }
        ];
        return { mood, peers };
      }
    },
    {
      id: 3,
      badgeVi: "Vòng 3 · Trùng giá",
      badgeEn: "Round 3 · Ties",
      titleVi: "Đám đông trùng giá số tròn & mẹo +1 bước giá",
      titleEn: "Round-Number Tie Clusters & +1 Tick Edge",
      storyVi: "Chào bán 15.000 CP, khởi điểm 25.000 đ, bước giá 100 đ. Nhiều đối thủ có xu hướng đặt tập trung tại các mốc số tròn (29.000–33.000 đ).",
      storyEn: "15,000 shares offered, 25,000 reserve, 100 tick. Peers tend to cluster heavily on round numbers (29,000–33,000 VND).",
      cfg: { offered: 15000, reserve: 25000, tick: 100, minLot: 100, lotStep: 100, depositPct: 10, maxPriceLevels: 1 },
      userRegisteredCap: 2000,
      placeholderP1Vi: "VD: 29.500 – 33.000",
      placeholderP1En: "e.g. 29,500 – 33,000",
      allowSplit: false,
      generateSession() {
        const mood = pickMood();
        const clusterLow = 30000 + mood.priceShift * 1000;
        const clusterHigh = clusterLow + 2000;
        const qS = (q) => snapToStep(q * (0.95 + Math.random() * 0.15), 100, 1000);
        const peers = [
          { investor: "Long", persona: t("Đặt rất cao", "High"), price: clusterHigh + 9000, qty: qS(1200) },
          { investor: "Phương", persona: t("Quỹ đặt số tròn", "Fund"), price: clusterHigh + 3000, qty: qS(2700) },
          { investor: "Tài", persona: t(`Trùng mốc ${fmtInt(clusterHigh)}`, `${fmtInt(clusterHigh)} tie`), price: clusterHigh, qty: qS(2400) },
          { investor: "Nhung", persona: t(`Trùng mốc ${fmtInt(clusterHigh)}`, `${fmtInt(clusterHigh)} tie`), price: clusterHigh, qty: qS(2000) },
          { investor: "Hiếu", persona: t("Nhích +1 bước giá", "+1 tick"), price: clusterLow + 100, qty: qS(1700) },
          { investor: "Kiên", persona: t(`Trùng mốc ${fmtInt(clusterLow)}`, `${fmtInt(clusterLow)} tie`), price: clusterLow, qty: qS(2200) },
          { investor: "Yến", persona: t(`Trùng mốc ${fmtInt(clusterLow)}`, `${fmtInt(clusterLow)} tie`), price: clusterLow, qty: qS(1900) },
          { investor: "Dũng", persona: t(`Trùng mốc ${fmtInt(clusterLow)}`, `${fmtInt(clusterLow)} tie`), price: clusterLow, qty: qS(1800) },
          { investor: "Hà", persona: t("Dưới mốc trùng", "Below tie"), price: clusterLow - 1000, qty: qS(1900) },
          { investor: "Vinh", persona: t("Thận trọng", "Low"), price: Math.max(25000, clusterLow - 2500), qty: qS(1500) },
          { investor: "Tâm", persona: t("Sai bước giá 50 đ", "Off-tick"), price: clusterLow + 1250, qty: 1000 }
        ];
        return { mood, peers };
      }
    },
    {
      id: 4,
      badgeVi: "Vòng 4 · 2 mức giá",
      badgeEn: "Round 4 · 2 Levels",
      titleVi: "Đặt tối đa 2 mức giá trên cùng 1 phiếu (Slide 52)",
      titleEn: "Two Price Levels on One Bid Form (Slide 52)",
      storyVi: "Chào bán 20.000 CP, khởi điểm 30.000 đ, bước giá 100 đ. Được ghi tối đa 2 mức giá với tổng KL ≤ 2.000 CP. Vùng định giá: 33.500–40.500 đ.",
      storyEn: "20,000 shares offered, 30,000 reserve, 100 tick. Up to 2 price levels allowed with total qty ≤ 2,000. Reference: 33,500–40,500.",
      cfg: { offered: 20000, reserve: 30000, tick: 100, minLot: 100, lotStep: 100, depositPct: 10, maxPriceLevels: 2 },
      userRegisteredCap: 2000,
      placeholderP1Vi: "Mức 1 · VD: 36.500",
      placeholderP1En: "Level 1 · e.g. 36,500",
      placeholderP2Vi: "Mức 2 · VD: 34.500",
      placeholderP2En: "Level 2 · e.g. 34,500",
      allowSplit: true,
      generateSession() {
        const mood = pickMood();
        const pBias = mood.priceShift * 1200;
        const qS = (q) => snapToStep(q * mood.qtyMult + randDelta(100, 2), 100, 1000);
        const pS = (p) => snapToStep(p + pBias + randDelta(100, 3), 100, 30000);
        const peers = [
          { investor: "Nhóm A", persona: t("Đặt rất cao", "Extreme high"), price: pS(54500), qty: qS(1500) },
          { investor: "Nhóm B", persona: t("Quỹ tổ chức", "Institutional"), price: pS(41000), qty: qS(3000) },
          { investor: "Nhóm C", persona: t("Vùng cao", "High"), price: pS(39200), qty: qS(2700) },
          { investor: "Nhóm D", persona: t("Sát bình quân", "Near avg"), price: pS(37700), qty: qS(2800) },
          { investor: "Nhóm E", persona: t("Dưới bình quân", "Below avg"), price: pS(36400), qty: qS(2500) },
          { investor: "Nhóm F", persona: t("Trung thấp", "Mid-low"), price: pS(35500), qty: qS(2400) },
          { investor: "Nhóm G", persona: t("Vùng cắt biên", "Clearing"), price: pS(34700), qty: qS(2400) },
          { investor: "Nhóm H", persona: t("Sát đáy trúng", "Cutoff"), price: pS(34000), qty: qS(2500) },
          { investor: "Nhóm I", persona: t("Thấp hơn biên", "Below cutoff"), price: pS(32800), qty: qS(2300) },
          { investor: "Nhóm K", persona: t("Gần khởi điểm", "Near floor"), price: 31000, qty: qS(2100) },
          { investor: "Nhóm L", persona: t("Sai bước giá 50 đ", "Off-tick"), price: 36450, qty: 1500 }
        ];
        return { mood, peers };
      }
    }
  ];

  /* ==========================================================================
     5. 10-QUESTION REGULATION DRILL (Slides 38-57 & pp. 174-176)
     ========================================================================== */
  const TRAP_QUESTIONS = [
    {
      id: "AUC-01",
      src: "Slide Ch.2 · Q5 (tr. 174)",
      qVi: "Trong cổ phần hoá doanh nghiệp nhà nước tại Việt Nam, cơ chế định giá nào được sử dụng rộng rãi nhất?",
      qEn: "Which pricing mechanism has been widely used in Vietnam for SOE IPOs?",
      optsVi: ["A. Dựng sổ (Book-building)", "B. Đấu giá cổ phần (Auction)", "C. Chào bán giá cố định không cạnh tranh", "D. Chào bán riêng lẻ thuần tuý"],
      optsEn: ["A. Book-building", "B. Auction", "C. Fixed-price offering", "D. Pure private placement"],
      ans: 1,
      explVi: "Đấu giá cổ phần công khai qua Sở GDCK là cơ chế định giá phổ biến nhất trong cổ phần hoá DNNN tại Việt Nam (Slide Ch.2, tr. 37 & Q5 tr. 174).",
      explEn: "Public share auctions have been widely used in Vietnam's SOE IPOs (Ch.2 Slides, p. 37 & Q5 p. 174)."
    },
    {
      id: "AUC-02",
      src: "Slide Ch.2 · tr. 37 & Q6 (tr. 175)",
      qVi: "Điểm khác biệt cốt lõi về thanh toán giữa Dựng sổ (Book-building) và Đấu giá cổ phần (Auction) là gì?",
      qEn: "What is the key pricing difference between Book-building and a Share Auction?",
      optsVi: ["A. Dựng sổ trả theo giá đặt từng NĐT; Đấu giá trả theo 1 giá chung", "B. Cả hai phương thức đều áp dụng 1 mức giá thanh toán chung", "C. Dựng sổ áp dụng 1 giá chung; Đấu giá mỗi NĐT trúng trả đúng giá mình đặt", "D. Đấu giá luôn có giá trần, còn Dựng sổ không có giá khởi điểm"],
      optsEn: ["A. Book-building is pay-as-bid; Auction uses one clearing price", "B. Both use a single uniform clearing price", "C. Book-building sets one clearing price; Auction is pay-as-bid (winners pay own bid)", "D. Auction enforces a ceiling whereas book-building has no floor"],
      ans: 2,
      explVi: "Trong đấu giá cổ phần, mỗi NĐT trúng thanh toán đúng mức giá mình đã đặt (pay-as-bid), khác dựng sổ dùng một giá thanh toán chung (Slide 37, 50 & Q6 tr. 175).",
      explEn: "In a share auction, each winner pays their own winning bid (pay-as-bid), unlike book-building's uniform clearing price (Slides 37, 50 & Q6 p. 175)."
    },
    {
      id: "AUC-03",
      src: "Slide Ch.2 · Q7 (tr. 176)",
      qVi: "Còn lại 90.000 cổ phần tại mức giá trúng thấp nhất. NĐT X đặt mua 200.000 CP và NĐT Y đặt mua 100.000 CP cùng mức giá đó. NĐT X được phân bổ bao nhiêu cổ phần?",
      qEn: "90,000 shares remain at the lowest winning price. Investor X bid 200,000 and Investor Y bid 100,000 at that price. How many shares does X receive?",
      optsVi: ["A. 60.000 cổ phần", "B. 45.000 cổ phần", "C. 90.000 cổ phần", "D. 30.000 cổ phần"],
      optsEn: ["A. 60,000 shares", "B. 45,000 shares", "C. 90,000 shares", "D. 30,000 shares"],
      ans: 0,
      explVi: "Chia tỷ lệ theo Slide 49: Q_X = 90.000 × 200.000 / (200.000 + 100.000) = 60.000 CP (Y nhận 30.000 CP).",
      explEn: "Pro-rata formula (Slide 49): Q_X = 90,000 × 200,000 / 300,000 = 60,000 shares (Y gets 30,000)."
    },
    {
      id: "AUC-04",
      src: "Slide Ch.2 · tr. 47 & 53",
      qVi: "Ở ví dụ Slide 53 (khởi điểm 30.500 đ, bước giá 100 đ), vì sao phiếu NĐT D (71.250 đ · 150.000 CP) bị loại dù giá đặt cao hơn giá khởi điểm?",
      qEn: "In Slide 53 (reserve 30,500; tick 100), why is Investor D's bid (71,250 · 150,000 shares) rejected?",
      optsVi: ["A. Vượt quá giá trần của phiên đấu giá", "B. Khối lượng 150.000 CP không chia hết cho 100", "C. Giá 71.250 đ vi phạm bước giá 100 đ (lẻ 50 đ)", "D. NĐT D nộp phiếu muộn hơn người khác"],
      optsEn: ["A. Exceeds the price ceiling", "B. 150,000 shares is not a multiple of 100", "C. 71,250 breaches the 100-VND tick-size rule", "D. Submitted later than other bidders"],
      ans: 2,
      explVi: "Bước giá quy định là 100 đ nên 71.250 đ (lẻ 50 đ) không hợp lệ, bị loại ở Bước 1 và tịch thu tiền cọc (Slide 47).",
      explEn: "With a 100-VND tick size, 71,250 is off-tick → rejected in Step 1 with deposit forfeiture (Slide 47)."
    },
    {
      id: "AUC-05",
      src: "Slide Ch.2 · tr. 53–56",
      qVi: "Trong ví dụ Slide 53 (khởi điểm 30.500 đ, bước giá 100 đ), NĐT C đặt 290.000 CP với giá 250.000 đ. Phiếu của C được xử lý thế nào?",
      qEn: "In Slide 53 (reserve 30,500; tick 100), Investor C bids 250,000 for 290,000 shares. How is C treated?",
      optsVi: ["A. Bị loại vì quá cao bất thường", "B. Hợp lệ, được phân bổ đầu tiên 290.000 CP và trả đúng 250.000 đ/CP", "C. Hợp lệ và chỉ thanh toán theo giá bình quân 71.550 đ/CP", "D. Hợp lệ và chỉ thanh toán theo giá trúng thấp nhất 67.800 đ/CP"],
      optsEn: ["A. Rejected as an abnormal outlier", "B. Valid, filled first (290,000 shares), and pays 250,000/share", "C. Valid, paying the 71,550 weighted average price", "D. Valid, paying the 67,800 lowest winning price"],
      ans: 1,
      explVi: "Đấu giá cổ phần không có giá trần. Giá 250.000 đ ≥ 30.500 đ và đúng bước giá 100 đ nên hợp lệ, ưu tiên khớp trước và trả đúng 250.000 đ/CP.",
      explEn: "Share auctions have no price ceiling. 250,000 meets reserve & tick rules, fills first, and pays 250,000/share."
    },
    {
      id: "AUC-06",
      src: "Slide Ch.2 · tr. 57",
      qVi: "Biến thể Slide 57: Nếu cả E (10 triệu CP) và F (19,51 triệu CP) cùng đặt 71.000 đ khi đã phân bổ 25,29 triệu trong tổng 59,44 triệu CP, có phải chia tỷ lệ cho E và F không?",
      qEn: "Slide 57: If E (10M) and F (19.51M) both bid 71,000 when 25.29M of 59.44M shares are allocated, do E and F get pro-rated?",
      optsVi: ["A. Có, cứ trùng giá là phải chia tỷ lệ", "B. Không, vì cung còn lại (34,15 triệu) ≥ tổng cầu E + F (29,51 triệu) nên cả hai trúng 100%", "C. Ưu tiên người nộp phiếu sớm hơn", "D. Ưu tiên F vì đặt khối lượng lớn hơn"],
      optsEn: ["A. Yes, tied prices always pro-rate", "B. No, remaining supply (34.15M) ≥ E+F demand (29.51M), so both fill 100%", "C. Prioritize the earlier submission", "D. Prioritize F for bidding more shares"],
      ans: 1,
      explVi: "Chỉ chia tỷ lệ khi tổng cầu tại mức giá trùng vượt quá lượng CP còn lại. Ở đây 34,15 triệu ≥ 29,51 triệu nên cả E và F đều trúng trọn.",
      explEn: "Pro-rata applies only when tied demand exceeds remaining supply. Here 34.15M ≥ 29.51M, so both receive 100%."
    },
    {
      id: "AUC-07",
      src: "Slide Ch.2 · tr. 50",
      qVi: "Khi chia tỷ lệ tại mức giá trúng thấp nhất phát sinh cổ phần lẻ, phần cổ phần lẻ đó được phân bổ cho ai?",
      qEn: "When pro-rata allocation at the lowest winning price leaves odd-lot residual shares, who receives them?",
      optsVi: ["A. Huỷ bỏ không phân bổ", "B. NĐT nộp phiếu sớm nhất tại mức giá đó", "C. NĐT có khối lượng đặt mua lớn nhất tại mức giá trùng đó", "D. Chia đều cho tất cả NĐT tham gia"],
      optsEn: ["A. Cancelled and left unsold", "B. Earliest bidder at that price", "C. Investor with the largest bid quantity at that tied price", "D. Split evenly across all participants"],
      ans: 2,
      explVi: "Theo nguyên tắc phân bổ Slide 50, cổ phần lẻ (nếu có) được cộng cho nhà đầu tư có khối lượng đặt mua lớn nhất tại mức giá đó.",
      explEn: "Per Slide 50, odd-lot shares are awarded to the investor with the largest bid quantity at that tied price."
    },
    {
      id: "AUC-08",
      src: "Slide Ch.2 · tr. 40 & 45",
      qVi: "NĐT đăng ký mua 1.000 CP (khởi điểm 20.000 đ) và đặt phiếu hợp lệ giá 26.000 đ nhưng không trúng vì giá cắt là 28.000 đ. Tiền cọc 10% được tính và xử lý thế nào?",
      qEn: "An investor registers 1,000 shares (reserve 20,000) and submits a valid 26,000 bid, but loses to a 28,000 cutoff. How is the 10% deposit handled?",
      optsVi: ["A. Cọc 2.600.000 đ (theo giá đặt) và bị tịch thu", "B. Cọc 2.000.000 đ (theo giá khởi điểm) và được hoàn trả 100%", "C. Cọc 2.000.000 đ và bị tịch thu 50%", "D. Cọc 2.800.000 đ (theo giá cắt) và được hoàn trả"],
      optsEn: ["A. 2,600,000 (of bid price) and forfeited", "B. 2,000,000 (of reserve price) and refunded in full", "C. 2,000,000 with 50% forfeited", "D. 2,800,000 (of cutoff price) and refunded"],
      ans: 1,
      explVi: "Tiền cọc 10% luôn tính trên Giá khởi điểm × KL đăng ký (2.000.000 đ). Phiếu hợp lệ nhưng không trúng giá được hoàn cọc 100%.",
      explEn: "The 10% deposit is always based on Reserve × Registered Qty (2,000,000). Valid unsuccessful bids receive a full refund."
    },
    {
      id: "AUC-09",
      src: "Slide Ch.2 · tr. 40, 46, 47",
      qVi: "Trường hợp nào sau đây KHÔNG bị loại phiếu và KHÔNG mất tiền đặt cọc?",
      qEn: "Which case does NOT invalidate a bid form or forfeit the deposit?",
      optsVi: ["A. Đăng ký 1.000 CP nhưng ghi trên phiếu 1.200 CP", "B. Đã đăng ký nhưng không nộp phiếu hoặc nộp phiếu trắng", "C. Đặt 2 mức giá hợp lệ trên 1 phiếu (thể lệ cho tối đa 2 mức) với tổng KL ≤ KL đăng ký", "D. Trúng đấu giá nhưng từ chối thanh toán nhận cổ phần"],
      optsEn: ["A. Registering 1,000 shares but bidding for 1,200", "B. Failing to submit or submitting a blank form", "C. Bidding 2 valid price levels on one form (max 2 allowed) with total qty ≤ registered", "D. Winning shares but refusing to pay"],
      ans: 2,
      explVi: "A, B, D đều vi phạm quy chế đấu giá và mất cọc (Slide 40, 47). Đặt tối đa 2 mức giá hợp lệ trong hạn mức đăng ký (Slide 52) là hoàn toàn hợp lệ.",
      explEn: "A, B, and D breach auction rules and forfeit deposit (Slides 40, 47). Up to 2 valid levels within registered qty (Slide 52) is valid."
    },
    {
      id: "AUC-10",
      src: "Slide Ch.2 · tr. 50 & 56",
      qVi: "Phiên đấu giá phân bổ hết 10.000.000 CP thu 324,75 tỷ đồng (giá trúng thấp nhất 29.500 đ, cao nhất 35.500 đ). Giá đấu giá thành công bình quân là bao nhiêu?",
      qEn: "An auction places 10,000,000 shares for 324.75 billion VND (lowest win 29,500; highest 35,500). What is the weighted average successful price?",
      optsVi: ["A. 32.500 đ (trung bình cộng cao nhất và thấp nhất)", "B. 32.475 đ (tổng giá trị trúng / tổng cổ phần trúng)", "C. 29.500 đ (bằng giá trúng thấp nhất)", "D. 32.800 đ (làm tròn lên theo bước giá)"],
      optsEn: ["A. 32,500 (simple midpoint of high and low)", "B. 32,475 (total proceeds / total shares allocated)", "C. 29,500 (lowest winning price)", "D. 32,800 (rounded up)"],
      ans: 1,
      explVi: "Giá thành công bình quân là trung bình gia quyền theo khối lượng trúng: 324.750.000.000 / 10.000.000 = 32.475 đ.",
      explEn: "Weighted average successful price = Total Proceeds / Total Allocated Shares = 324.75B / 10M = 32,475 VND."
    }
  ];

  /* ==========================================================================
     6. GUIDED ONBOARDING TOUR STEPS (6 Interactive Spotlight Steps)
     ========================================================================== */
  const TOUR_STEPS = [
    {
      tab: "radar",
      target: "#aucMainTabs",
      titleVi: "Lộ trình 3 bước từ cơ bản đến thực chiến",
      titleEn: "3-Step Path: Rules → Order Book → Live Arena",
      bodyVi: "Phòng thực hành chia đúng 3 bước nối tiếp từ trái sang phải: (1) Nắm quy định đấu giá, (2) Luyện giải sổ lệnh phân bổ, và (3) Đấu thử 4 vòng săn mốc 2+ / 1+.",
      bodyEn: "Follow the 3 tabs from left to right: (1) Learn the rules, (2) Solve allocation order books, and (3) Practice 4 bidding rounds for 2+ / 1+."
    },
    {
      tab: "radar",
      target: "#aucRulesStepsCard",
      titleVi: "Bước 1: Nắm 5 bước phân bổ & quy chế trong 60 giây",
      titleEn: "Step 1: Master the 5 Allocation Steps in 60s",
      bodyVi: "Xem nhanh 5 bước chuẩn Slide 51 (Lọc phiếu → Xếp giá giảm dần → Phân bổ dần → Chia tỷ lệ → Thanh toán), 6 điều kiện hợp lệ và 8 lỗi bị loại mất cọc 10%.",
      bodyEn: "Review the 5-step sequence (Slide 51), 6 valid-form checks, and 8 deposit-forfeit traps before solving problems."
    },
    {
      tab: "radar",
      target: "#aucPreflightCard",
      titleVi: "Kiểm tra nhanh phiếu đặt giá ngay trên lớp",
      titleEn: "Validate Your Bid Before Sealing in Class",
      bodyVi: "Khi giảng viên công bố giá khởi điểm, bước giá và bội lô, nhập nhanh vào đây trước khi ghi phiếu giấy để đảm bảo không mất cọc và nhận cảnh báo tránh trùng số tròn.",
      bodyEn: "Enter the lecturer's live reserve, tick, and lot rules here to verify 100% bid validity, compute your 10% deposit, and avoid round-number ties."
    },
    {
      tab: "workbench",
      target: "#aucWbModeSeg",
      titleVi: "Bước 2: Tự làm bài tập hoặc dùng Máy tính sổ lệnh",
      titleEn: "Step 2: Interactive Worksheet vs. Instant Calculator",
      bodyVi: "Chọn \"Tự luyện Slide 54\" để tự phân bổ bài tập kinh điển có chấm điểm từng dòng, hoặc chuyển sang \"Tính sổ lệnh\" để nhập/dán bất kỳ đề nào và xem đáp án tức thì.",
      bodyEn: "Use \"Worksheet\" to solve Slide 52–57 problems with step-by-step grading, or \"Order-Book Calc\" to enter/paste any order book for instant results."
    },
    {
      tab: "workbench",
      target: "#aucWsToolbar",
      titleVi: "Trợ lý nháp giúp tính nhanh không sai số",
      titleEn: "Smart Scratchpad Tools While Solving",
      bodyVi: "Bấm \"Xếp giá giảm dần\" để sắp sẵn bảng như giấy nháp, theo dõi tổng cổ phần đã điền theo thời gian thực và bấm \"Điền 0 ô trống\" cho các lệnh không trúng.",
      bodyEn: "Sort bids descending like scratch paper, watch your live allocated share tally, and fill remaining losing rows with 0 in one tap."
    },
    {
      tab: "arena",
      target: "#aucArenaStepper",
      titleVi: "Bước 3: Đấu thử 4 vòng săn 2+ / 1+",
      titleEn: "Step 3: 4-Round 2+ / 1+ Bidding Arena",
      bodyVi: "Chọn lần lượt 4 vòng tăng độ khó (cơ bản, bước giá 500 đ, đám đông trùng số tròn, đặt 2 mức giá). Đọc mức cầu của phòng rồi đặt giá kín — trúng ở giá thấp nhất đạt 2+, thấp hơn bình quân đạt 1+.",
      bodyEn: "Play 4 progressive rounds against simulated classmates. Read the room demand mood and seal your bid — hit the lowest winning price for 2+ or beat the weighted average for 1+."
    }
  ];

  /* ==========================================================================
     7. MODULE INTERNAL UI STATE (Starts at Step 1: "radar" for logical flow)
     ========================================================================== */
  function clonePreset(p) {
    return {
      id: p.id,
      codeVi: p.codeVi || "",
      codeEn: p.codeEn || "",
      titleVi: p.titleVi,
      titleEn: p.titleEn,
      descVi: p.descVi,
      descEn: p.descEn,
      noteVi: p.noteVi,
      noteEn: p.noteEn,
      extraTranches: p.extraTranches || null,
      cfg: Object.assign({}, p.cfg),
      bids: p.bids.map((b, i) => ({
        id: "b" + i,
        investor: b.investor,
        price: b.price,
        qty: b.qty,
        registeredQty: b.registeredQty != null ? b.registeredQty : ""
      }))
    };
  }

  const localState = {
    tab: "radar", // Natural order: "radar" (1. Nắm luật) -> "workbench" (2. Sổ lệnh) -> "arena" (3. Đấu thử)
    wbMode: "worksheet",
    presetId: "slide52",
    activeProblem: clonePreset(PRESETS[0]),
    wsInputs: {},
    wsLowest: "",
    wsAvg: "",
    wsSortDesc: false,
    wsGraded: null,
    wsShowFull: false,
    wsHintStep: 0,

    solverCfg: Object.assign({}, PRESETS[0].cfg),
    solverBids: PRESETS[0].bids.map((b, i) => ({ id: "s" + i, investor: b.investor, price: String(b.price), qty: String(b.qty), registeredQty: "" })),
    solverNextId: 50,
    solverPasteOpen: false,
    solverPasteText: "",
    solverExtra: PRESETS[0].extraTranches || null,

    arenaRoundId: 1,
    arenaMood: MOODS[1],
    arenaPeers: null,
    arenaP1: "",
    arenaQ1: "",
    arenaP2: "",
    arenaQ2: "",
    arenaUseSplit: false,
    arenaPrecheck: null,
    arenaResult: null,
    arenaIsReplay: false,

    preflight: {
      reserve: "30500",
      tick: "100",
      lot: "100",
      registered: "1000",
      bidPrice: "35000",
      bidQty: "1000"
    },
    drillPicked: {},

    // Onboarding Tour & User Manual overlay state
    tourActive: false,
    tourIdx: 0,
    manualOpen: false
  };

  function resetWorksheetForProblem(prob) {
    localState.activeProblem = clonePreset(prob);
    localState.presetId = prob.id;
    localState.wsInputs = {};
    localState.activeProblem.bids.forEach((b) => {
      localState.wsInputs[b.id] = { invalid: false, qty: "" };
    });
    localState.wsLowest = "";
    localState.wsAvg = "";
    localState.wsSortDesc = false;
    localState.wsGraded = null;
    localState.wsShowFull = false;
    localState.wsHintStep = 0;
  }

  function loadPresetIntoSolver(prob) {
    localState.solverCfg = Object.assign({}, prob.cfg);
    localState.solverBids = prob.bids.map((b) => ({
      id: "s" + (localState.solverNextId++),
      investor: b.investor,
      price: String(b.price),
      qty: String(b.qty),
      registeredQty: b.registeredQty != null ? String(b.registeredQty) : ""
    }));
    localState.solverExtra = prob.extraTranches || null;
  }

  function loadArenaRound(roundId, keepInputs) {
    const r = ARENA_ROUNDS.find((x) => x.id === roundId) || ARENA_ROUNDS[0];
    localState.arenaRoundId = r.id;
    const sess = r.generateSession();
    localState.arenaMood = sess.mood;
    localState.arenaPeers = sess.peers;
    localState.arenaIsReplay = false;
    if (!keepInputs) {
      localState.arenaP1 = "";
      localState.arenaQ1 = String(r.allowSplit ? Math.floor(r.userRegisteredCap * 0.6) : r.userRegisteredCap);
      localState.arenaP2 = "";
      localState.arenaQ2 = r.allowSplit ? String(r.userRegisteredCap - Math.floor(r.userRegisteredCap * 0.6)) : "";
      localState.arenaUseSplit = !!r.allowSplit;
    }
    localState.arenaPrecheck = null;
    localState.arenaResult = null;
  }

  resetWorksheetForProblem(PRESETS[0]);
  loadArenaRound(1, false);

  /* ==========================================================================
     8. SHARED RENDERERS
     ========================================================================== */
  function renderFiveStepBreakdown(res, extraTranches) {
    const invTxt = res.invalidRows.length
      ? res.invalidRows.map((r) => `<b>${esc(r.investor)}</b> (${esc(isEn() ? r.reasonsEn[0] : r.reasonsVi[0])})`).join("; ")
      : t("Không có phiếu vi phạm.", "No invalid bids.");

    const tierOrderTxt = res.tiers.map((tr) => `${tr.rows.map((r) => esc(r.investor)).join("+")} (${fmtInt(tr.price)})`).join(" → ");
    const bindingTier = res.tiers.find((tr) => tr.tieType === "binding");
    const nonBindingTies = res.tiers.filter((tr) => tr.tieType === "non-binding");
    const partialTier = res.tiers.find((tr) => tr.tieType === "single-partial");

    let step4Txt = t("Không phát sinh chia tỷ lệ.", "No pro-rata tie occurred.");
    if (bindingTier) {
      const parts = bindingTier.rows.map((r) => {
        const base = `${esc(r.investor)}: ${fmtInt(bindingTier.remBefore)} × ${fmtInt(r.qty)} / ${fmtInt(bindingTier.tierQty)} = <b>${fmtInt(r.allocated)} CP</b>`;
        return r.oddLotBonus > 0 ? `${base} (+${fmtInt(r.oddLotBonus)} ${t("CP lẻ", "odd-lot")})` : base;
      }).join(" · ");
      step4Txt = `${t(`Trùng giá tại ${fmtExactVnd(bindingTier.price)} (còn ${fmtInt(bindingTier.remBefore)} CP / cầu ${fmtInt(bindingTier.tierQty)} CP):`, `Binding tie @ ${fmtExactVnd(bindingTier.price)} (${fmtInt(bindingTier.remBefore)} left / ${fmtInt(bindingTier.tierQty)} demanded):`)} ${parts}.`;
    } else if (partialTier) {
      const r = partialTier.rows[0];
      step4Txt = t(
        `NĐT <b>${esc(r.investor)}</b> tại ${fmtExactVnd(partialTier.price)} nhận trọn phần còn lại <b>${fmtInt(r.allocated)} CP</b>.`,
        `<b>${esc(r.investor)}</b> @ ${fmtExactVnd(partialTier.price)} fills the remaining <b>${fmtInt(r.allocated)} shares</b>.`
      );
    }
    if (nonBindingTies.length) {
      const nbTxt = nonBindingTies.map((tr) => `${tr.rows.map((r) => esc(r.investor)).join(" & ")} (${fmtExactVnd(tr.price)}: ${fmtInt(tr.tierQty)} ≤ ${fmtInt(tr.remBefore)})`).join("; ");
      step4Txt += ` <span class="auc-inline-note">${t("Trùng giá đủ cung (không chia tỷ lệ):", "Non-binding tie (full fill):")} ${nbTxt}.</span>`;
    }

    let consolidatedHtml = "";
    if (res.investorSettlements && res.investorSettlements.length) {
      consolidatedHtml = `
        <div class="auc-callout auc-callout-ok" style="margin-top:12px">
          <div class="auc-callout-title">${ICO.check} ${t("Quyết toán gộp (đặt nhiều mức giá trên 1 phiếu)", "Consolidated Multi-Level Settlement")}</div>
          <div class="small" style="line-height:1.6">
            ${res.investorSettlements.map((s) => `
              <div><b>${esc(s.investor)}</b> (${s.lines} ${t("mức giá", "levels")}, ${t("đăng ký", "reg")} ${fmtInt(s.registeredQty)} CP): ${t("Trúng", "Filled")} <b>${fmtInt(s.totalAllocated)} CP</b> · ${t("Giá trị", "Gross")} <b>${fmtExactVnd(s.totalGross)}</b> · ${t("Cọc 10%", "10% dep")} <b>${fmtExactVnd(s.totalDeposit)}</b>${s.totalForfeited > 0 ? ` (${t("mất", "forfeit")} ${fmtExactVnd(s.totalForfeited)})` : ""} → ${s.netDue > 0 ? `<b>${t("Nộp thêm", "Net due")} ${fmtExactVnd(s.netDue)}</b>` : `<b>${t("Hoàn cọc", "Refund")} ${fmtExactVnd(s.refund)}</b>`}</div>`).join("")}
          </div>
        </div>`;
    }

    let extraHtml = "";
    if (extraTranches && res.weightedAvgPrice > 0) {
      const stratPrice = Math.max(extraTranches.strategicFloor, res.weightedAvgPrice * extraTranches.strategicPct);
      const stratProceeds = stratPrice * extraTranches.strategicQty;
      const esopProceeds = extraTranches.esopPrice * extraTranches.esopQty;
      const grandTotal = res.totalProceeds + stratProceeds + esopProceeds;
      extraHtml = `
        <div class="auc-callout auc-callout-info" style="margin-top:12px">
          <div class="auc-callout-title">${ICO.spark} ${t("Tổng thu toàn bộ đợt chào bán", "Total Offering Proceeds")}</div>
          <div class="small" style="line-height:1.65">
            <div>1. ${t("Đấu giá công khai", "Public Auction")}: <b>${fmtInt(res.totalAllocatedQty)} CP</b> · ${t("Bình quân", "Avg")} <b>${fmtDec(res.weightedAvgPrice, 2)} đ</b> → <b>${fmtMoney(res.totalProceeds)}</b></div>
            <div>2. ${t("NĐT Chiến lược", "Strategic")}: <b>${fmtInt(extraTranches.strategicQty)} CP</b> @ 90% = <b>${fmtDec(stratPrice, 1)} đ</b> → <b>${fmtMoney(stratProceeds)}</b></div>
            <div>3. ${t("ESOP", "ESOP")}: <b>${fmtInt(extraTranches.esopQty)} CP</b> @ ${fmtExactVnd(extraTranches.esopPrice)} → <b>${fmtMoney(esopProceeds)}</b></div>
            <div style="margin-top:4px;padding-top:6px;border-top:1px solid var(--border)"><b>${t("Tổng cộng", "Grand Total")}: ${fmtMoney(grandTotal)}</b> (${fmtExactVnd(grandTotal)})</div>
          </div>
        </div>`;
    }

    return `
      <div class="auc-steps-grid">
        <div class="auc-step-card">
          <div class="auc-step-num">01 · ${t("Lọc phiếu", "Screen")}</div>
          <div class="small">${t(`Hợp lệ ${fmtInt(res.totalValidQty)} / ${fmtInt(res.totalRegisteredQty)} CP (${fmtDec(res.bidToCover, 2)}×).`, `Valid ${fmtInt(res.totalValidQty)} / ${fmtInt(res.totalRegisteredQty)} (${fmtDec(res.bidToCover, 2)}x).`)} ${invTxt}</div>
        </div>
        <div class="auc-step-card">
          <div class="auc-step-num">02 · ${t("Xếp giá giảm dần", "Rank Descending")}</div>
          <div class="small">${tierOrderTxt || "—"}</div>
        </div>
        <div class="auc-step-card">
          <div class="auc-step-num">03 · ${t("Phân bổ dần", "Sequential Fill")}</div>
          <div class="small">${t(`Đã phân bổ ${fmtInt(res.totalAllocatedQty)} / ${fmtInt(res.cfg.offered)} CP${res.unsubscribedQty > 0 ? ` (còn dư ${fmtInt(res.unsubscribedQty)} CP)` : " (hết 100%)"}.`, `Allocated ${fmtInt(res.totalAllocatedQty)} / ${fmtInt(res.cfg.offered)}${res.unsubscribedQty > 0 ? ` (${fmtInt(res.unsubscribedQty)} unsold)` : " (100% placed)"}.`)}</div>
        </div>
        <div class="auc-step-card">
          <div class="auc-step-num">04 · ${t("Chia tỷ lệ trùng giá", "Pro-rate Ties")}</div>
          <div class="small">${step4Txt}</div>
        </div>
        <div class="auc-step-card">
          <div class="auc-step-num">05 · ${t("Thanh toán & Bình quân", "Settle & Average")}</div>
          <div class="small">${t(`Tổng thu: <b>${fmtMoney(res.totalProceeds)}</b> · Bình quân: <b>${fmtDec(res.weightedAvgPrice, 2)} đ</b> · Trúng thấp nhất: <b>${res.lowestWinPrice != null ? fmtExactVnd(res.lowestWinPrice) : "—"}</b>.`, `Proceeds: <b>${fmtMoney(res.totalProceeds)}</b> · W.Avg: <b>${fmtDec(res.weightedAvgPrice, 2)}</b> · Lowest win: <b>${res.lowestWinPrice != null ? fmtExactVnd(res.lowestWinPrice) : "—"}</b>.`)}</div>
        </div>
      </div>
      ${consolidatedHtml}
      ${extraHtml}`;
  }

  function renderResultKpiStrip(res) {
    return `
      <div class="auc-kpi-grid">
        <div class="auc-kpi">
          <div class="auc-kpi-lbl">${t("KL hợp lệ / Chào bán", "Valid / Offered")}</div>
          <div class="auc-kpi-val mono">${fmtInt(res.totalValidQty)}</div>
          <div class="auc-kpi-sub">${fmtDec(res.bidToCover, 2)}× · ${res.totalInvalidCount} ${t("bị loại", "invalid")}</div>
        </div>
        <div class="auc-kpi">
          <div class="auc-kpi-lbl">${t("Giá trúng thấp nhất", "Lowest Winning Price")}</div>
          <div class="auc-kpi-val mono" style="color:var(--ok-ink)">${res.lowestWinPrice != null ? fmtExactVnd(res.lowestWinPrice) : "—"}</div>
          <div class="auc-kpi-sub">${t("Mốc 2+", "2+ target")}</div>
        </div>
        <div class="auc-kpi">
          <div class="auc-kpi-lbl">${t("Giá bình quân", "Weighted Avg Price")}</div>
          <div class="auc-kpi-val mono" style="color:var(--brand-ink)">${res.totalAllocatedQty > 0 ? fmtDec(res.weightedAvgPrice, 2) + (isEn() ? "" : " đ") : "—"}</div>
          <div class="auc-kpi-sub">${t(`Tròn: ${fmtExactVnd(res.weightedAvgRounded)} · Mốc 1+`, `Rounded: ${fmtExactVnd(res.weightedAvgRounded)} · 1+`)}</div>
        </div>
        <div class="auc-kpi">
          <div class="auc-kpi-lbl">${t("Tổng tiền thu", "Total Proceeds")}</div>
          <div class="auc-kpi-val mono">${fmtMoney(res.totalProceeds)}</div>
          <div class="auc-kpi-sub">${t("Cọc mất:", "Forfeited:")} ${fmtMoney(res.totalDepositForfeited)}</div>
        </div>
      </div>`;
  }

  function statusTagHtml(r) {
    if (!r.valid) return `<span class="tag tag-err">${t("Loại · Mất cọc", "Invalid")}</span>`;
    if (r.status === "full") return `<span class="tag tag-ok">${t("Trúng 100%", "Full fill")}</span>`;
    if (r.status === "prorata") return `<span class="tag tag-warn">${t("Chia tỷ lệ", "Pro-rata")}${r.oddLotBonus > 0 ? ` (+${fmtInt(r.oddLotBonus)})` : ""}</span>`;
    if (r.status === "partial") return `<span class="tag tag-warn">${t("Trúng 1 phần", "Partial")}</span>`;
    return `<span class="tag">${t("Không trúng", "Unfilled")}</span>`;
  }

  function renderAllocationTable(res, showPersona) {
    return `
      <div class="auc-tbl-swipe-hint small muted" aria-hidden="true">${t("← Vuốt ngang bảng để xem đầy đủ cột tiền cọc & kết quả →", "← Swipe table horizontally for deposits & status →")}</div>
      <div class="tbl-wrap auc-tbl-wrap">
        <table class="tbl auc-tbl auc-tbl-compact">
          <thead>
            <tr>
              <th>#</th>
              <th>${t("Nhà đầu tư", "Investor")}</th>
              <th class="num">${t("Giá đặt", "Price")}</th>
              <th class="num">${t("KL đặt", "Bid Qty")}</th>
              <th class="num">${t("KL trúng", "Filled")}</th>
              <th class="num">${t("Giá trị trúng", "Gross")}</th>
              <th class="num">${t(`Cọc ${res.cfg.depositPct}%`, `${res.cfg.depositPct}% Dep`)}</th>
              <th class="num">${t("Nộp thêm / Hoàn", "Net / Refund")}</th>
              <th>${t("Kết quả", "Status")}</th>
            </tr>
          </thead>
          <tbody>
            ${res.rankedRows.map((r) => {
              const netCell = !r.valid
                ? `<span style="color:var(--err-ink);font-weight:600">${t("Tịch thu", "Forfeit")} ${fmtMoney(r.depositForfeited)}</span>`
                : (r.allocated === 0
                  ? `<span class="muted">${t("Hoàn", "Refund")} ${fmtMoney(r.depositRefund)}</span>`
                  : (r.depositRefund > 0
                    ? `<span style="color:var(--ok-ink)">${t("Hoàn", "Refund")} ${fmtMoney(r.depositRefund)}</span>`
                    : `<b>${fmtMoney(r.netDue)}</b>`));
              const rowCls = !r.valid ? "auc-row-invalid" : (r.isUser ? "auc-row-user" : (r.status === "prorata" || r.status === "partial" ? "auc-row-margin" : ""));
              return `
                <tr class="${rowCls}">
                  <td class="mono muted">${r.rank != null ? r.rank : "—"}</td>
                  <td class="auc-col-inv">
                    <div style="font-weight:620;color:var(--ink)">${esc(r.investor)}${r.isUser ? ` <span class="tag tag-brand">${t("Bạn", "You")}</span>` : ""}</div>
                    ${showPersona && r.persona ? `<div class="small muted">${esc(r.persona)}</div>` : ""}
                    ${!r.valid ? `<div class="small" style="color:var(--err-ink);margin-top:2px">${esc(isEn() ? r.reasonsEn.join(" · ") : r.reasonsVi.join(" · "))}</div>` : ""}
                  </td>
                  <td class="num mono">${r.price > 0 ? fmtInt(r.price) : "—"}</td>
                  <td class="num mono">${r.qty > 0 ? fmtInt(r.qty) : "—"}</td>
                  <td class="num mono"><b>${fmtInt(r.allocated)}</b></td>
                  <td class="num mono" data-tip="${r.grossPayment > 0 ? esc(fmtExactVnd(r.grossPayment)) : ""}">${r.grossPayment > 0 ? fmtMoney(r.grossPayment) : "—"}</td>
                  <td class="num mono muted" data-tip="${esc(fmtExactVnd(r.deposit))}">${fmtMoney(r.deposit)}</td>
                  <td class="num mono" data-tip="${esc(fmtExactVnd(r.allocated > 0 ? r.netDue : r.depositRefund))}">${netCell}</td>
                  <td>${statusTagHtml(r)}</td>
                </tr>`;
            }).join("")}
          </tbody>
        </table>
      </div>`;
  }

  /* ==========================================================================
     9. STEP 1 TAB: RULES, LIVE BID VALIDATOR & 10-QUESTION DRILL ("radar")
     ========================================================================== */
  function renderPreflightOutput() {
    const pf = localState.preflight;
    const reserve = Math.max(1, parseNumInput(pf.reserve) || 0);
    const tick = Math.max(1, parseNumInput(pf.tick) || 100);
    const lot = Math.max(1, parseNumInput(pf.lot) || 100);
    const reg = Math.max(1, parseNumInput(pf.registered) || 0);
    const bidP = parseNumInput(pf.bidPrice);
    const bidQ = parseNumInput(pf.bidQty);

    const check = runAuctionEngine(
      { offered: Math.max(reg * 10, 1000000), reserve, tick, minLot: lot, lotStep: lot, depositPct: 10, maxPriceLevels: 2 },
      [{ investor: "You", price: bidP, qty: bidQ, registeredQty: reg }]
    );
    const r = check.rows[0];
    const dep = Math.round(0.1 * reserve * reg);
    const gross = r && r.valid ? r.price * r.qty : 0;
    const net = Math.max(0, gross - dep);
    const isRoundNumber = r && r.valid && tick <= 500 && (r.price % (tick * 10) === 0);

    if (!r || !r.valid) {
      return `
        <div class="auc-callout auc-callout-err" style="margin-top:12px">
          <div class="auc-callout-title">${ICO.alert} ${t(`Phiếu không hợp lệ — Mất cọc 10% (${fmtExactVnd(dep)})`, `Invalid Bid — Forfeits 10% (${fmtExactVnd(dep)})`)}</div>
          <div class="small" style="line-height:1.55">${esc(r ? (isEn() ? r.reasonsEn.join(" · ") : r.reasonsVi.join(" · ")) : t("Nhập đầy đủ giá và khối lượng.", "Enter valid price and quantity."))}</div>
        </div>`;
    }

    return `
      <div class="auc-callout auc-callout-ok" style="margin-top:12px">
        <div class="auc-callout-title">${ICO.check} ${t("Phiếu hợp lệ", "Valid Bid Form")}</div>
        <div class="small" style="line-height:1.6">
          <div>${t("Cọc 10%:", "10% Deposit:")} <b class="mono">${fmtExactVnd(dep)}</b> · ${t("Giá trị mua:", "Gross:")} <b class="mono">${fmtExactVnd(gross)}</b> · ${t("Nộp thêm:", "Net due:")} <b class="mono">${fmtExactVnd(net)}</b></div>
          ${isRoundNumber ? `<div style="margin-top:5px;color:var(--warn-ink);font-weight:600">${ICO.spark} ${t(`Số tròn ${fmtExactVnd(r.price)} dễ trùng giá — cân nhắc ${fmtExactVnd(r.price + tick)} (+1 bước giá) để xếp trước nhóm chia tỷ lệ.`, `Round number ${fmtExactVnd(r.price)} often ties — consider ${fmtExactVnd(r.price + tick)} (+1 tick) to jump ahead of pro-rata clusters.`)}</div>` : ""}
        </div>
      </div>`;
  }

  function renderRadarTab() {
    const answeredCount = Object.keys(localState.drillPicked).length;
    const correctCount = TRAP_QUESTIONS.reduce((s, q) => s + (localState.drillPicked[q.id] === q.ans ? 1 : 0), 0);
    const allDone = answeredCount === TRAP_QUESTIONS.length;
    const pf = localState.preflight;

    return `
      <section class="panel panel-pad" id="aucRulesStepsCard">
        <div class="kicker">${t("Bước 1 · Hiểu quy chế trong 60 giây (Slide 38–57)", "Step 1 · 60-Second Regulation Reference (Slides 38–57)")}</div>
        <h2 class="auc-h2">${t("Quy trình 5 bước phân bổ & Quy chế đấu giá", "5-Step Allocation Procedure & Rules")}</h2>

        <div class="auc-steps-grid" style="margin-top:12px">
          <div class="auc-step-card">
            <div class="auc-step-num">1 · ${t("Lọc phiếu", "Screen")}</div>
            <div class="small">${t("Loại phiếu < giá khởi điểm, sai bước giá, sai bội lô, > KL đăng ký, > tổng chào bán hoặc bỏ trống.", "Reject bids below reserve, off-tick, wrong lot multiple, > registered, > offered, or blank.")}</div>
          </div>
          <div class="auc-step-card">
            <div class="auc-step-num">2 · ${t("Xếp giá giảm dần", "Rank")}</div>
            <div class="small">${t("Xếp toàn bộ phiếu hợp lệ từ giá cao xuống thấp. Không có giá trần (250.000 đ vẫn hợp lệ).", "Sort all valid bids descending by price. No price ceiling exists.")}</div>
          </div>
          <div class="auc-step-card">
            <div class="auc-step-num">3 · ${t("Phân bổ dần", "Fill")}</div>
            <div class="small">${t("Phân bổ từ trên xuống tới khi hết lượng chào bán. Trùng giá mà cung còn ≥ cầu thì không chia tỷ lệ.", "Fill top-down until supply runs out. Ties with sufficient remaining supply fill 100%.")}</div>
          </div>
          <div class="auc-step-card">
            <div class="auc-step-num">4 · ${t("Chia tỷ lệ trùng giá", "Pro-rate")}</div>
            <div class="small">${t("Tại mức giá biên vượt cung: Q_i = KL còn lại × (q_i / Tổng q trùng). Cổ phần lẻ giao cho NĐT đặt lớn nhất.", "At a binding marginal tie: Q_i = Remaining × (q_i / Sum tied). Odd-lot residual goes to the largest tied bidder.")}</div>
          </div>
          <div class="auc-step-card">
            <div class="auc-step-num">5 · ${t("Thanh toán & Cọc 10%", "Settle")}</div>
            <div class="small">${t("Mỗi NĐT trả đúng giá mình đặt. Cọc = 10% × Giá khởi điểm × KL đăng ký. Nộp thêm = Tiền trúng − Cọc.", "Pay own winning bid. Deposit = 10% × Reserve × Registered Qty. Net due = Gross − Deposit.")}</div>
          </div>
        </div>

        <div class="resp-grid-2" style="margin-top:14px">
          <div class="auc-rule-box is-ok">
            <div class="auc-rule-title">${ICO.check} ${t("6 Điều kiện phiếu hợp lệ (Slide 46)", "6 Valid Form Checks (Slide 46)")}</div>
            <ul class="auc-rule-list small">
              <li>${t("Phiếu do đại lý đấu giá phát hành, có dấu treo.", "Issued by the auction agent with official seal.")}</li>
              <li>${t("Ghi đầy đủ, rõ ràng giá đặt và khối lượng.", "Complete, legible bid price and quantity.")}</li>
              <li>${t("Không tẩy xoá, sửa chữa, rách nát.", "No erasures, alterations, or tears.")}</li>
              <li>${t("Giá đặt ≥ giá khởi điểm và đúng bước giá.", "Bid price ≥ reserve price and exact tick multiple.")}</li>
              <li>${t("Tổng KL đặt ≤ KL đã đăng ký và đúng bội số lô.", "Total bid qty ≤ registered qty and exact lot multiple.")}</li>
              <li>${t("Bỏ phong bì dán kín, ký niêm phong đúng hạn.", "Sealed envelope signed across seal before deadline.")}</li>
            </ul>
          </div>

          <div class="auc-rule-box is-err">
            <div class="auc-rule-title">${ICO.alert} ${t("8 Lỗi bị loại & mất cọc 10% (Slide 40, 47)", "8 Invalidation & Forfeit Grounds (Slides 40, 47)")}</div>
            <ul class="auc-rule-list small">
              <li>${t("Đã đăng ký nhưng không nộp phiếu hoặc nộp phiếu trắng.", "Failed to submit or submitted a blank form.")}</li>
              <li>${t("Phiếu rách, tẩy xoá hoặc không đúng mẫu có dấu.", "Invalid, altered, torn, or unsealed form.")}</li>
              <li>${t("Đặt giá thấp hơn giá khởi điểm.", "Bid price below reserve price.")}</li>
              <li>${t("Vi phạm bước giá (VD: 71.250 đ khi bước giá 100 đ).", "Off-tick bid price (e.g. 71,250 on 100 tick).")}</li>
              <li>${t("Bỏ trống giá đặt hoặc khối lượng.", "Missing bid price or share quantity.")}</li>
              <li>${t("Đặt vượt KL đã đăng ký hoặc vượt tổng CP chào bán.", "Bidding above registered qty or total shares offered.")}</li>
              <li>${t("Đăng ký nhưng không đặt mua một phần hoặc toàn bộ.", "Registering without bidding in whole or part.")}</li>
              <li>${t("Trúng đấu giá nhưng từ chối nộp tiền nhận cổ phần.", "Refusing to take up and pay for awarded shares.")}</li>
            </ul>
          </div>
        </div>

        <div class="auc-traps-grid" style="margin-top:14px">
          <div class="auc-trap-card">
            <div class="auc-trap-tag mono">${t("LƯU Ý 01", "KEY RULE 01")}</div>
            <b>${t("Không có giá trần", "No price ceiling")}</b>
            <p class="small muted">${t("Lệnh 250.000 đ (Slide 53) vẫn hợp lệ, khớp trước và trả đúng giá đặt.", "Extreme bids (250,000 on Slide 53) are valid, fill first, and pay own bid.")}</p>
          </div>
          <div class="auc-trap-card">
            <div class="auc-trap-tag mono">${t("LƯU Ý 02", "KEY RULE 02")}</div>
            <b>${t("Trùng giá đủ cung không chia tỷ lệ", "Upper-tier tie fills 100%")}</b>
            <p class="small muted">${t("Slide 57: E + F (29,51 triệu) ≤ 34,15 triệu còn lại → cả hai trúng trọn.", "Slide 57: E+F (29.51M) ≤ 34.15M left → no pro-rata.")}</p>
          </div>
          <div class="auc-trap-card">
            <div class="auc-trap-tag mono">${t("LƯU Ý 03", "KEY RULE 03")}</div>
            <b>${t("Không trúng ≠ Mất cọc", "Unfilled ≠ Deposit forfeit")}</b>
            <p class="small muted">${t("Phiếu hợp lệ đặt thấp hơn giá cắt biên được hoàn cọc 100%.", "Valid bids below the cutoff receive a 100% deposit refund.")}</p>
          </div>
          <div class="auc-trap-card">
            <div class="auc-trap-tag mono">${t("LƯU Ý 04", "KEY RULE 04")}</div>
            <b>${t("Cọc 10% tính theo giá khởi điểm", "Deposit uses Reserve Price")}</b>
            <p class="small muted">${t("Luôn tính theo Giá khởi điểm × KL đăng ký, không tính theo giá đặt.", "Always 10% × Reserve × Registered Qty, never bid price.")}</p>
          </div>
          <div class="auc-trap-card">
            <div class="auc-trap-tag mono">${t("LƯU Ý 05", "KEY RULE 05")}</div>
            <b>${t("Cổ phần lẻ → NĐT đặt lớn nhất", "Odd-lot → Largest tied bidder")}</b>
            <p class="small muted">${t("Slide 50: Phần dư khi chia tỷ lệ cộng cho NĐT đặt KL lớn nhất mức đó.", "Slide 50: Odd residual shares go to the largest bidder at that price.")}</p>
          </div>
          <div class="auc-trap-card">
            <div class="auc-trap-tag mono">${t("LƯU Ý 06", "KEY RULE 06")}</div>
            <b>${t("Đấu giá ≠ Dựng sổ", "Auction ≠ Book-building")}</b>
            <p class="small muted">${t("Đấu giá trả giá mình đặt; Dựng sổ trả một mức giá chung (Slide 37).", "Auction is pay-as-bid; Book-building uses one clearing price.")}</p>
          </div>
        </div>
      </section>

      <section class="panel panel-pad" id="aucPreflightCard" style="margin-top:14px">
        <div class="kicker">${t("Công cụ dùng ngay trên lớp", "Live In-Class Utility")}</div>
        <h2 class="auc-h2">${t("Kiểm tra hợp lệ phiếu trước khi nộp", "Validate Your Bid Before Sealing")}</h2>

        <div class="auc-cfg-grid" style="margin-top:10px">
          <div class="auc-field">
            <label for="pfReserve">${t("Giá khởi điểm (đ)", "Reserve Price")}</label>
            <input type="text" inputmode="numeric" id="pfReserve" class="inp mono" value="${esc(pf.reserve)}">
          </div>
          <div class="auc-field">
            <label for="pfTick">${t("Bước giá (đ)", "Tick Size")}</label>
            <input type="text" inputmode="numeric" id="pfTick" class="inp mono" value="${esc(pf.tick)}">
          </div>
          <div class="auc-field">
            <label for="pfLot">${t("Bội số lô (CP)", "Lot Step")}</label>
            <input type="text" inputmode="numeric" id="pfLot" class="inp mono" value="${esc(pf.lot)}">
          </div>
          <div class="auc-field">
            <label for="pfReg">${t("KL đăng ký (CP)", "Registered Qty")}</label>
            <input type="text" inputmode="numeric" id="pfReg" class="inp mono" value="${esc(pf.registered)}">
          </div>
          <div class="auc-field">
            <label for="pfBidP">${t("Giá đặt (đ)", "Bid Price")}</label>
            <input type="text" inputmode="numeric" id="pfBidP" class="inp mono" value="${esc(pf.bidPrice)}">
          </div>
          <div class="auc-field">
            <label for="pfBidQ">${t("KL đặt (CP)", "Bid Qty")}</label>
            <input type="text" inputmode="numeric" id="pfBidQ" class="inp mono" value="${esc(pf.bidQty)}">
          </div>
        </div>
        <div id="aucPreflightOut">${renderPreflightOutput()}</div>

        <div class="auc-callout auc-callout-warn" style="margin-top:14px">
          <div class="auc-callout-title">${ICO.help} ${t("4 điểm cần xác nhận đầu giờ thực hành", "4 Rules to Confirm Before Class Starts")}</div>
          <ol class="auc-ask-list small">
            <li>${t("Mốc <b>1+</b> tính thấp hơn <i>giá bình quân</i> và có áp dụng khi trúng một phần không?", "Does <b>1+</b> use <i>weighted average</i> and include partial fills?")}</li>
            <li>${t("Nếu nhiều người cùng trúng ở mức giá thấp nhất thì đều được <b>2+</b> không?", "Do all tied winners at the lowest winning price receive <b>2+</b>?")}</li>
            <li>${t("Mỗi phiếu trên lớp được ghi <b>1 mức giá hay tối đa 2 mức giá</b>?", "Are <b>1 or up to 2 price levels</b> permitted per bid form?")}</li>
            <li>${t("Đấu giá <b>1 vòng hay nhiều vòng</b>, và giới hạn KL đăng ký mỗi người là bao nhiêu?", "<b>Single or multiple rounds</b>, and what is the per-student share cap?")}</li>
          </ol>
        </div>
      </section>

      <section class="panel panel-pad" id="aucDrillCard" style="margin-top:14px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px">
          <div>
            <div class="kicker">${t("Kiểm tra nhanh · Slide 38–57 & tr. 174–176", "Quick Check · Slides 38–57 & pp. 174–176")}</div>
            <h3 class="auc-h3">${t("10 Câu trắc nghiệm bẫy quy định", "10 Regulation Trap Questions")}</h3>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <span class="tag ${allDone && correctCount >= 8 ? "tag-ok" : "tag-brand"} mono">${correctCount}/${TRAP_QUESTIONS.length}</span>
            <button type="button" class="btn btn-sm" id="aucDrillResetBtn">${ICO.rotate} ${t("Làm lại", "Reset")}</button>
          </div>
        </div>

        <div class="auc-drill-list">
          ${TRAP_QUESTIONS.map((q, idx) => {
            const picked = localState.drillPicked[q.id];
            const rev = picked !== undefined;
            const opts = isEn() ? q.optsEn : q.optsVi;
            return `
              <div class="auc-q-card ${rev ? (picked === q.ans ? "is-ok" : "is-err") : ""}" data-auc-qid="${q.id}">
                <div class="auc-q-meta">
                  <span class="q-code">${q.id}</span>
                  <span class="tag">${esc(q.src)}</span>
                  <span class="small muted">${t(`Câu ${idx + 1}/10`, `Q${idx + 1}/10`)}</span>
                </div>
                <div class="auc-q-stem">${esc(isEn() ? q.qEn : q.qVi)}</div>
                <div class="auc-q-opts">
                  ${opts.map((opt, oi) => {
                    let cls = "auc-q-opt";
                    if (rev) {
                      if (oi === q.ans) cls += " is-correct";
                      else if (oi === picked) cls += " is-wrong";
                    }
                    return `<button type="button" class="${cls}" data-drill-q="${q.id}" data-drill-o="${oi}" ${rev ? "disabled" : ""}>${esc(opt)}</button>`;
                  }).join("")}
                </div>
                ${rev ? `<div class="auc-q-expl small"><b>${picked === q.ans ? t("Chính xác.", "Correct.") : t("Chưa đúng.", "Incorrect.")}</b> ${esc(isEn() ? q.explEn : q.explVi)}</div>` : ""}
              </div>`;
          }).join("")}
        </div>
      </section>

      <div class="auc-next-bar">
        <div>
          <div class="small muted">${t("Tiếp theo trong lộ trình", "Next step")}</div>
          <b>${t("Bước 2 · Luyện giải Sổ lệnh phân bổ", "Step 2 · Solve Allocation Order Books")}</b>
        </div>
        <button type="button" class="btn btn-primary" data-jump-tab="workbench">${t("Sang Bước 2", "Go to Step 2")} ${ICO.arrowR}</button>
      </div>
    `;
  }

  /* ==========================================================================
     10. STEP 2 TAB: ORDER-BOOK LAB (Worksheet Slide 54 + Instant Calculator)
     ========================================================================== */
  function computeWsTally(prob) {
    let sumEntered = 0;
    let invFlagged = 0;
    prob.bids.forEach((b) => {
      const inp = localState.wsInputs[b.id] || { invalid: false, qty: "" };
      if (inp.invalid) invFlagged += 1;
      else {
        const v = parseNumInput(inp.qty);
        if (Number.isFinite(v) && v >= 0) sumEntered += Math.round(v);
      }
    });
    const diff = prob.cfg.offered - sumEntered;
    return { sumEntered, invFlagged, diff, offered: prob.cfg.offered };
  }

  function renderWsTallyHtml(prob) {
    const tl = computeWsTally(prob);
    let badgeCls = "tag";
    let statusTxt = t(`Còn ${fmtInt(tl.diff)} CP`, `${fmtInt(tl.diff)} left`);
    if (tl.diff === 0) {
      badgeCls = "tag tag-ok";
      statusTxt = t("Khớp 100%", "100% matched");
    } else if (tl.diff < 0) {
      badgeCls = "tag tag-err";
      statusTxt = t(`Vượt ${fmtInt(Math.abs(tl.diff))} CP`, `Over by ${fmtInt(Math.abs(tl.diff))}`);
    }
    return `
      <div class="auc-tally-left">
        <span>${t("Đã điền:", "Filled:")}</span>
        <b class="mono">${fmtInt(tl.sumEntered)} / ${fmtInt(tl.offered)} CP</b>
        <span class="${badgeCls}">${statusTxt}</span>
      </div>`;
  }

  function gradeWorksheet(prob) {
    const res = runAuctionEngine(prob.cfg, prob.bids);
    const byId = new Map(res.rows.map((r) => [r.id, r]));
    let correctChecks = 0;
    let totalChecks = 0;
    const rowChecks = {};

    prob.bids.forEach((b) => {
      const truth = byId.get(b.id);
      const inp = localState.wsInputs[b.id] || { invalid: false, qty: "" };
      totalChecks += 1;
      let ok = false;
      let msgVi = "";
      let msgEn = "";

      if (!truth.valid) {
        if (inp.invalid) {
          ok = true;
          msgVi = `Đúng — ${truth.reasonsVi[0]}.`;
          msgEn = `Correct — ${truth.reasonsEn[0]}.`;
        } else {
          msgVi = `Cần loại phiếu (${truth.reasonsVi[0]}).`;
          msgEn = `Should reject (${truth.reasonsEn[0]}).`;
        }
      } else {
        const userQty = parseNumInput(inp.qty);
        if (inp.invalid) {
          msgVi = `Phiếu hợp lệ — trúng ${fmtInt(truth.allocated)} CP.`;
          msgEn = `Valid bid — receives ${fmtInt(truth.allocated)} shares.`;
        } else if (Number.isFinite(userQty) && Math.round(userQty) === truth.allocated) {
          ok = true;
          msgVi = `Đúng: ${fmtInt(truth.allocated)} CP.`;
          msgEn = `Exact: ${fmtInt(truth.allocated)} shares.`;
        } else {
          msgVi = `Đáp án: ${fmtInt(truth.allocated)} CP.`;
          msgEn = `Expected: ${fmtInt(truth.allocated)} shares.`;
        }
      }
      if (ok) correctChecks += 1;
      rowChecks[b.id] = { ok, truth, msgVi, msgEn };
    });

    totalChecks += 2;
    const userLow = parseNumInput(localState.wsLowest);
    const lowOk = res.lowestWinPrice != null && Number.isFinite(userLow) && Math.abs(userLow - res.lowestWinPrice) <= 1;
    if (lowOk) correctChecks += 1;

    const userAvg = parseNumInput(localState.wsAvg);
    const avgOk = res.totalAllocatedQty > 0 && Number.isFinite(userAvg) && Math.abs(userAvg - res.weightedAvgPrice) <= 1.5;
    if (avgOk) correctChecks += 1;

    const passed = correctChecks === totalChecks;
    if (passed) {
      const st = loadStats();
      st.worksheetsPassed[prob.id] = true;
      saveStats(st);
    }

    return { res, rowChecks, lowOk, avgOk, correctChecks, totalChecks, passed };
  }

  function renderWorkbenchTab() {
    const isWs = localState.wbMode === "worksheet";
    return `
      <div class="auc-subbar">
        <div class="seg" id="aucWbModeSeg" role="tablist">
          <button type="button" class="${isWs ? "active" : ""}" data-wbmode="worksheet">${t("Tự luyện Slide 54", "Worksheet")}</button>
          <button type="button" class="${!isWs ? "active" : ""}" data-wbmode="solver">${t("Tính sổ lệnh", "Order-Book Calc")}</button>
        </div>
        <div class="small muted">${isWs
          ? t("Tự giải bài tập rồi bấm Chấm bài để kiểm tra từng dòng.", "Solve the order book yourself, then click Grade.")
          : t("Nhập hoặc dán sổ lệnh bất kỳ để máy tính ra đáp án ngay.", "Enter or paste any order book for instant results.")}
        </div>
      </div>
      ${isWs ? renderWorksheetBody() : renderSolverBody()}
      <div class="auc-next-bar">
        <div>
          <div class="small muted">${t("Tiếp theo trong lộ trình", "Next step")}</div>
          <b>${t("Bước 3 · Đấu thử 4 vòng săn 2+ / 1+", "Step 3 · 4-Round 2+ / 1+ Bidding Arena")}</b>
        </div>
        <button type="button" class="btn btn-primary" data-jump-tab="arena">${t("Sang Bước 3", "Go to Step 3")} ${ICO.arrowR}</button>
      </div>
    `;
  }

  function renderWorksheetBody() {
    const prob = localState.activeProblem;
    const g = localState.wsGraded;
    const truthPreview = g ? g.res : runAuctionEngine(prob.cfg, prob.bids);
    const stats = loadStats();

    const displayBids = localState.wsSortDesc
      ? prob.bids.slice().sort((a, b) => b.price - a.price)
      : prob.bids;

    const hintsVi = [
      `Bước 1 (Lọc phiếu): Kiểm tra bước giá ${fmtInt(prob.cfg.tick)} đ, giá khởi điểm ${fmtInt(prob.cfg.reserve)} đ và bội lô ${fmtInt(prob.cfg.lotStep)} CP. Đề này có ${truthPreview.totalInvalidCount} phiếu vi phạm.`,
      `Bước 2–3 (Xếp giá & phân bổ): Bấm "Xếp giá giảm dần" rồi cộng dồn khối lượng từ trên xuống cho tới ${fmtInt(prob.cfg.offered)} CP.`,
      `Bước 4–5 (Chia tỷ lệ & bình quân): Tại mức cắt biên (${truthPreview.lowestWinPrice != null ? fmtExactVnd(truthPreview.lowestWinPrice) : "—"}), áp dụng Q_i = KL còn lại × q_i / Tổng q trùng; sau đó lấy Tổng tiền trúng / ${fmtInt(truthPreview.totalAllocatedQty)}.`
    ];
    const hintsEn = [
      `Step 1 (Screen): Check ${fmtInt(prob.cfg.tick)} tick, ${fmtInt(prob.cfg.reserve)} reserve, and ${fmtInt(prob.cfg.lotStep)} lot multiple. There are ${truthPreview.totalInvalidCount} invalid bid(s).`,
      `Steps 2–3 (Rank & Fill): Click "Sort High→Low" and accumulate valid bids up to ${fmtInt(prob.cfg.offered)} shares.`,
      `Steps 4–5 (Pro-rate & Avg): At the cutoff (${truthPreview.lowestWinPrice != null ? fmtExactVnd(truthPreview.lowestWinPrice) : "—"}), apply Q_i = Remaining × q_i / Sum(q_tied), then divide Total Proceeds by ${fmtInt(truthPreview.totalAllocatedQty)}.`
    ];

    return `
      <div class="auc-preset-bar">
        ${PRESETS.map((p) => {
          const done = !!stats.worksheetsPassed[p.id];
          const act = localState.presetId === p.id;
          return `<button type="button" class="btn btn-sm ${act ? "btn-primary" : ""}" data-auc-preset="${p.id}">
            ${done ? ICO.check : ""} <span>${esc(isEn() ? p.codeEn : p.codeVi)}</span>
          </button>`;
        }).join("")}
        <button type="button" class="btn btn-sm ${String(localState.presetId).startsWith("random_") ? "btn-primary" : ""}" id="aucBtnRandomWs">
          ${ICO.shuffle} <span>${t("Sinh đề mới", "New Random")}</span>
        </button>
      </div>

      <section class="panel panel-pad auc-problem-card">
        <div class="auc-prob-head">
          <div class="auc-prob-head-txt">
            <div class="kicker">${esc(isEn() ? prob.codeEn : prob.codeVi)}</div>
            <h2 class="auc-h2">${esc(isEn() ? prob.titleEn : prob.titleVi)}</h2>
            <p class="small muted" style="margin-top:4px">${esc(isEn() ? prob.descEn : prob.descVi)}</p>
          </div>
          <button type="button" class="btn btn-sm" id="aucCopyToSolver">${ICO.calc} ${t("Chuyển sang Tính sổ lệnh", "Open in Calculator")}</button>
        </div>

        <div class="auc-param-strip">
          <div class="auc-param-pill"><span>${t("Chào bán", "Offered")}</span><b class="mono">${fmtInt(prob.cfg.offered)} CP</b></div>
          <div class="auc-param-pill"><span>${t("Khởi điểm", "Reserve")}</span><b class="mono">${fmtExactVnd(prob.cfg.reserve)}</b></div>
          <div class="auc-param-pill"><span>${t("Bước giá", "Tick")}</span><b class="mono">${fmtExactVnd(prob.cfg.tick)}</b></div>
          <div class="auc-param-pill"><span>${t("Bội số lô", "Lot Step")}</span><b class="mono">${fmtInt(prob.cfg.lotStep)} CP</b></div>
          <div class="auc-param-pill"><span>${t("Đặt cọc", "Deposit")}</span><b class="mono">${prob.cfg.depositPct}%</b></div>
          <div class="auc-param-pill"><span>${t("Mức giá tối đa", "Max Levels")}</span><b class="mono">${prob.cfg.maxPriceLevels}</b></div>
        </div>

        <div class="auc-ws-toolbar" id="aucWsToolbar">
          <div id="aucWsTally">${renderWsTallyHtml(prob)}</div>
          <div class="auc-ws-tools">
            <button type="button" class="btn btn-sm ${localState.wsSortDesc ? "btn-primary" : ""}" id="aucWsSortBtn">${ICO.sort} ${localState.wsSortDesc ? t("Đã xếp giảm dần", "Sorted High→Low") : t("Xếp giá giảm dần", "Sort High→Low")}</button>
            <button type="button" class="btn btn-sm" id="aucWsFillZeroBtn">${t("Điền 0 ô trống", "Fill Empty = 0")}</button>
          </div>
        </div>

        <div class="tbl-wrap auc-tbl-wrap auc-ws-wrap">
          <table class="tbl auc-tbl auc-ws-table">
            <thead>
              <tr>
                <th>${t("NĐT", "Investor")}</th>
                <th class="num">${t("Giá đặt (VND)", "Bid Price")}</th>
                <th class="num">${t("KL đặt (CP)", "Bid Qty")}</th>
                <th style="text-align:center">${t("Loại phiếu", "Invalid")}</th>
                <th>${t("KL trúng (CP)", "Allocated Qty")}</th>
                ${g ? `<th>${t("Chấm bài", "Result")}</th>` : ""}
              </tr>
            </thead>
            <tbody>
              ${displayBids.map((b) => {
                const inp = localState.wsInputs[b.id] || { invalid: false, qty: "" };
                const chk = g ? g.rowChecks[b.id] : null;
                const trCls = chk ? (chk.ok ? "auc-row-ok" : "auc-row-err") : "";
                return `
                  <tr class="${trCls}">
                    <td class="auc-ws-inv-cell">
                      <b>${esc(b.investor)}</b>
                      <span class="auc-mob-meta mono">${fmtInt(b.price)} đ · ${fmtInt(b.qty)} CP</span>
                    </td>
                    <td class="num mono auc-desk-col">${fmtInt(b.price)}</td>
                    <td class="num mono auc-desk-col">${fmtInt(b.qty)}</td>
                    <td class="auc-ws-chk-cell">
                      <label class="auc-chk-wrap">
                        <input type="checkbox" data-ws-inv="${esc(b.id)}" ${inp.invalid ? "checked" : ""}>
                        <span>${t("Loại", "Reject")}</span>
                      </label>
                    </td>
                    <td class="auc-ws-qty-cell">
                      <input type="text" inputmode="numeric" class="inp mono auc-ws-inp" data-ws-qty="${esc(b.id)}"
                        value="${esc(inp.invalid ? "0" : inp.qty)}"
                        ${inp.invalid ? "disabled" : ""}
                        placeholder="${inp.invalid ? t("Đã loại phiếu", "Rejected") : t("KL trúng (hoặc 0)", "Allocated (or 0)")}">
                    </td>
                    ${chk ? `<td class="auc-ws-res-cell small" style="color:${chk.ok ? "var(--ok-ink)" : "var(--err-ink)"};font-weight:580">${chk.ok ? ICO.check : ICO.x} ${esc(isEn() ? chk.msgEn : chk.msgVi)}</td>` : ""}
                  </tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>

        <div class="auc-ws-summary-grid">
          <div class="auc-field">
            <label for="aucWsLowest">${t("Giá trúng thấp nhất (VND)", "Lowest Winning Price (VND)")}</label>
            <input type="text" inputmode="numeric" id="aucWsLowest" class="inp mono" value="${esc(localState.wsLowest)}" placeholder="${t("VD: 67.800", "e.g. 67,800")}">
            ${g ? `<div class="small" style="margin-top:4px;color:${g.lowOk ? "var(--ok-ink)" : "var(--err-ink)"}">${g.lowOk ? `${ICO.check} ${t("Chính xác", "Exact")}` : `${ICO.x} ${t("Đáp án:", "Expected:")} ${fmtExactVnd(g.res.lowestWinPrice)}`}</div>` : ""}
          </div>
          <div class="auc-field">
            <label for="aucWsAvg">${t("Giá thành công bình quân (VND)", "Weighted Avg Price (VND)")}</label>
            <input type="text" inputmode="decimal" id="aucWsAvg" class="inp mono" value="${esc(localState.wsAvg)}" placeholder="${t("VD: 71.550,27", "e.g. 71,550.27")}">
            ${g ? `<div class="small" style="margin-top:4px;color:${g.avgOk ? "var(--ok-ink)" : "var(--err-ink)"}">${g.avgOk ? `${ICO.check} ${t("Chính xác", "Exact")}` : `${ICO.x} ${t("Đáp án:", "Expected:")} ${fmtDec(g.res.weightedAvgPrice, 2)} đ`}</div>` : ""}
          </div>
        </div>

        ${localState.wsHintStep > 0 ? `
          <div class="auc-callout auc-callout-info" style="margin-top:12px">
            <div class="auc-callout-title">${ICO.help} ${t(`Gợi ý ${localState.wsHintStep}/3`, `Hint ${localState.wsHintStep}/3`)}</div>
            <div class="small" style="line-height:1.6">${esc(isEn() ? hintsEn[localState.wsHintStep - 1] : hintsVi[localState.wsHintStep - 1])}</div>
          </div>` : ""}

        <div class="auc-action-row">
          <button type="button" class="btn btn-primary" id="aucWsGradeBtn">${ICO.check} ${t("Chấm bài", "Grade")}</button>
          <button type="button" class="btn" id="aucWsHintBtn">${ICO.help} ${t("Gợi ý", "Hint")}</button>
          <button type="button" class="btn" id="aucWsRevealBtn">${ICO.eye} ${localState.wsShowFull ? t("Ẩn lời giải", "Hide Solution") : t("Xem lời giải", "Show Solution")}</button>
          <button type="button" class="btn btn-ghost" id="aucWsResetBtn">${ICO.rotate} ${t("Làm lại", "Reset")}</button>
        </div>
      </section>

      ${g ? `
        <section class="panel panel-pad auc-grade-banner ${g.passed ? "is-pass" : "is-review"}">
          <div class="auc-grade-head">
            <div>
              <div class="kicker" style="color:${g.passed ? "var(--ok-ink)" : "var(--warn-ink)"}">${g.passed ? t("HOÀN THÀNH · 100%", "PERFECT · 100%") : t("KẾT QUẢ CHẤM BÀI", "GRADING RESULT")}</div>
              <h3 class="auc-h3">${t(`Đúng ${g.correctChecks}/${g.totalChecks} mục`, `Scored ${g.correctChecks}/${g.totalChecks}`)}</h3>
            </div>
            <span class="tag ${g.passed ? "tag-ok" : "tag-warn"} mono">${Math.round((g.correctChecks / g.totalChecks) * 100)}%</span>
          </div>
          <p class="small" style="margin-top:6px;line-height:1.6">${esc(isEn() ? prob.noteEn : prob.noteVi)}</p>
        </section>` : ""}

      ${(g || localState.wsShowFull) ? `
        <section class="panel panel-pad" style="margin-top:14px">
          <div class="kicker">${t("Lời giải 5 bước · Slide 51", "5-Step Solution · Slide 51")}</div>
          <h3 class="auc-h3" style="margin-bottom:12px">${t("Bảng phân bổ & Thanh toán tiền cọc", "Allocation & Deposit Settlement")}</h3>
          ${renderResultKpiStrip(truthPreview)}
          ${renderFiveStepBreakdown(truthPreview, prob.extraTranches)}
          <div style="margin-top:14px">${renderAllocationTable(truthPreview, false)}</div>
          <div style="margin-top:16px">
            <div class="kicker" style="margin-bottom:6px">${t("Đồ thị Cung – Cầu", "Demand vs. Supply")}</div>
            ${renderDemandCurveSvg(truthPreview, null)}
          </div>
        </section>` : ""}
    `;
  }

  function renderSolverBody() {
    const res = runAuctionEngine(localState.solverCfg, localState.solverBids);
    return `
      <div class="auc-preset-bar">
        ${PRESETS.map((p) => `<button type="button" class="btn btn-sm" data-solver-preset="${p.id}">${esc(isEn() ? p.codeEn : p.codeVi)}</button>`).join("")}
        <button type="button" class="btn btn-sm" id="aucSolverRandom">${ICO.shuffle} ${t("Đề ngẫu nhiên", "Random")}</button>
        <button type="button" class="btn btn-sm" id="aucSolverPasteToggle">${ICO.paste} ${t("Dán nhiều dòng", "Bulk Paste")}</button>
        <button type="button" class="btn btn-sm btn-ghost" id="aucSolverClear">${ICO.trash} ${t("Sổ trống", "Clear")}</button>
      </div>

      ${localState.solverPasteOpen ? `
        <section class="panel panel-pad auc-paste-box" style="margin-bottom:14px">
          <div class="kicker">${t("Mỗi dòng: Tên  Giá  Khối lượng", "One per line: Name  Price  Qty")}</div>
          <textarea id="aucSolverPasteTa" class="inp mono" rows="5" placeholder="A 67.800 đ 3.000.000 CP&#10;B 62.000 100.000&#10;C 250.000 290.000">${esc(localState.solverPasteText)}</textarea>
          <div class="auc-action-row" style="margin-top:8px">
            <button type="button" class="btn btn-sm btn-primary" id="aucSolverPasteApply">${ICO.check} ${t("Nạp vào bảng", "Import")}</button>
            <button type="button" class="btn btn-sm btn-ghost" id="aucSolverPasteCancel">${t("Đóng", "Cancel")}</button>
          </div>
        </section>` : ""}

      <section class="panel panel-pad">
        <div class="kicker">${t("Tham số đợt đấu giá", "Offering Parameters")}</div>
        <div class="auc-cfg-grid">
          <div class="auc-field">
            <label for="sCfgOffered">${t("KL chào bán (CP)", "Shares Offered")}</label>
            <input type="number" min="1" id="sCfgOffered" class="inp mono" value="${esc(localState.solverCfg.offered)}">
          </div>
          <div class="auc-field">
            <label for="sCfgReserve">${t("Giá khởi điểm (đ)", "Reserve Price")}</label>
            <input type="number" min="1" id="sCfgReserve" class="inp mono" value="${esc(localState.solverCfg.reserve)}">
          </div>
          <div class="auc-field">
            <label for="sCfgTick">${t("Bước giá (đ)", "Tick Size")}</label>
            <input type="number" min="1" id="sCfgTick" class="inp mono" value="${esc(localState.solverCfg.tick)}">
          </div>
          <div class="auc-field">
            <label for="sCfgLot">${t("Bội số lô (CP)", "Lot Step")}</label>
            <input type="number" min="1" id="sCfgLot" class="inp mono" value="${esc(localState.solverCfg.lotStep)}">
          </div>
          <div class="auc-field">
            <label for="sCfgDep">${t("Tiền cọc (%)", "Deposit (%)")}</label>
            <input type="number" min="0" max="100" id="sCfgDep" class="inp mono" value="${esc(localState.solverCfg.depositPct)}">
          </div>
          <div class="auc-field">
            <label for="sCfgLevels">${t("Mức giá tối đa", "Max Levels")}</label>
            <input type="number" min="1" max="10" id="sCfgLevels" class="inp mono" value="${esc(localState.solverCfg.maxPriceLevels)}">
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin:16px 0 8px">
          <div class="kicker" style="margin:0">${t(`Sổ lệnh (${localState.solverBids.length} dòng)`, `Order Book (${localState.solverBids.length} rows)`)}</div>
          <button type="button" class="btn btn-sm btn-primary" id="aucSolverAddRow">${ICO.plus} ${t("Thêm lệnh", "Add Bid")}</button>
        </div>

        <div class="tbl-wrap auc-tbl-wrap auc-solver-wrap">
          <table class="tbl auc-tbl auc-solver-table">
            <thead>
              <tr>
                <th>${t("Nhà đầu tư", "Investor")}</th>
                <th>${t("Giá đặt (VND)", "Bid Price")}</th>
                <th>${t("KL đặt (CP)", "Bid Qty")}</th>
                <th>${t("KL đăng ký (tuỳ chọn)", "Registered (opt)")}</th>
                <th style="width:46px"></th>
              </tr>
            </thead>
            <tbody>
              ${localState.solverBids.map((row) => `
                <tr>
                  <td data-lbl="${t("NĐT", "Investor")}"><input type="text" class="inp auc-cell-inp" data-srow-f="investor" data-srow-id="${esc(row.id)}" value="${esc(row.investor)}" aria-label="${t("Tên NĐT", "Investor")}"></td>
                  <td data-lbl="${t("Giá đặt", "Price")}"><input type="text" inputmode="numeric" class="inp mono auc-cell-inp" data-srow-f="price" data-srow-id="${esc(row.id)}" value="${esc(row.price)}" aria-label="${t("Giá đặt", "Bid price")}"></td>
                  <td data-lbl="${t("KL đặt", "Qty")}"><input type="text" inputmode="numeric" class="inp mono auc-cell-inp" data-srow-f="qty" data-srow-id="${esc(row.id)}" value="${esc(row.qty)}" aria-label="${t("Khối lượng", "Bid qty")}"></td>
                  <td data-lbl="${t("KL đăng ký", "Registered")}"><input type="text" inputmode="numeric" class="inp mono auc-cell-inp" data-srow-f="registeredQty" data-srow-id="${esc(row.id)}" value="${esc(row.registeredQty)}" placeholder="${t("= KL đặt", "= Bid qty")}" aria-label="${t("KL đăng ký", "Registered qty")}"></td>
                  <td class="auc-srow-del-cell"><button type="button" class="btn btn-sm btn-ghost btn-icon" data-srow-del="${esc(row.id)}" aria-label="${t("Xoá dòng", "Delete row")}">${ICO.trash}</button></td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </section>

      <section class="panel panel-pad" id="aucSolverOut" style="margin-top:14px">
        ${renderSolverOutputInner(res, localState.solverExtra)}
      </section>
    `;
  }

  function renderSolverOutputInner(res, extra) {
    return `
      <div class="kicker">${t("Kết quả phân bổ", "Allocation Result")}</div>
      ${renderResultKpiStrip(res)}
      ${renderFiveStepBreakdown(res, extra)}
      <div style="margin-top:14px">${renderAllocationTable(res, false)}</div>
      <div style="margin-top:16px">
        <div class="kicker" style="margin-bottom:6px">${t("Đồ thị Cung – Cầu", "Demand vs. Supply")}</div>
        ${renderDemandCurveSvg(res, null)}
      </div>
    `;
  }

  /* ==========================================================================
     11. STEP 3 TAB: 4-ROUND AUCTION ARENA ("arena")
     ========================================================================== */
  function validateArenaForm(round) {
    const p1 = parseNumInput(localState.arenaP1);
    const q1 = parseNumInput(localState.arenaQ1);
    const useSplit = round.allowSplit && localState.arenaUseSplit;
    const p2 = useSplit ? parseNumInput(localState.arenaP2) : NaN;
    const q2 = useSplit ? parseNumInput(localState.arenaQ2) : NaN;

    const userBids = [];
    if (!useSplit) {
      userBids.push({
        id: "user_1",
        investor: t("Bạn", "You"),
        investorGroup: "__USER__",
        persona: t("Lệnh của bạn", "Your bid"),
        isUser: true,
        price: p1,
        qty: q1,
        registeredQty: round.userRegisteredCap
      });
    } else {
      const hasLeg2 = String(localState.arenaP2 || "").trim() !== "" || String(localState.arenaQ2 || "").trim() !== "";
      userBids.push({
        id: "user_1",
        investor: t("Bạn · Mức 1", "You · Level 1"),
        investorGroup: "__USER__",
        persona: t("Mức giá 1", "Level 1"),
        isUser: true,
        price: p1,
        qty: q1,
        registeredQty: round.userRegisteredCap
      });
      if (hasLeg2) {
        userBids.push({
          id: "user_2",
          investor: t("Bạn · Mức 2", "You · Level 2"),
          investorGroup: "__USER__",
          persona: t("Mức giá 2", "Level 2"),
          isUser: true,
          price: p2,
          qty: q2,
          registeredQty: round.userRegisteredCap
        });
      }
    }
    return userBids;
  }

  function evaluateArenaSubmission(round, isReplay) {
    const userBids = validateArenaForm(round);
    const peers = (localState.arenaPeers || round.generateSession().peers).map((p, idx) => Object.assign({ id: "peer_" + idx, isUser: false }, p));
    const res = runAuctionEngine(round.cfg, [...peers, ...userBids]);

    const userRows = res.rows.filter((r) => r.isUser);
    const anyInvalid = userRows.some((r) => !r.valid);
    const wonRows = userRows.filter((r) => r.valid && r.allocated > 0);
    const totalWonQty = wonRows.reduce((s, r) => s + r.allocated, 0);
    const totalGross = wonRows.reduce((s, r) => s + r.grossPayment, 0);
    const userAvgPaid = totalWonQty > 0 ? totalGross / totalWonQty : 0;
    const totalDeposit = userRows.reduce((s, r) => s + r.deposit, 0);
    const totalForfeited = userRows.reduce((s, r) => s + r.depositForfeited, 0);
    const netCashDue = totalWonQty > 0 ? Math.max(0, totalGross - (totalDeposit - totalForfeited)) : 0;
    const invalidLegNoteVi = anyInvalid && totalWonQty > 0
      ? ` Lưu ý: 1 dòng lệnh bị loại (${userRows.find((r) => !r.valid).reasonsVi[0]}), mất cọc ${fmtExactVnd(totalForfeited)}.`
      : "";
    const invalidLegNoteEn = anyInvalid && totalWonQty > 0
      ? ` Note: 1 bid leg was rejected (${userRows.find((r) => !r.valid).reasonsEn[0]}), forfeiting ${fmtExactVnd(totalForfeited)}.`
      : "";

    let tier = "missed";
    let headlineVi = "";
    let headlineEn = "";
    let coachVi = "";
    let coachEn = "";

    const hitLowest = wonRows.some((r) => res.lowestWinPrice != null && r.price === res.lowestWinPrice);
    const hitBelowAvg = wonRows.some((r) => r.price < res.weightedAvgPrice);

    if (anyInvalid && totalWonQty === 0) {
      tier = "invalid";
      headlineVi = "Phiếu không hợp lệ · Mất cọc 10%";
      headlineEn = "Invalid Bid · 10% Deposit Forfeited";
      const reason = userRows.find((r) => !r.valid);
      coachVi = `${reason ? reason.reasonsVi.join("; ") : "Phiếu vi phạm quy định"}. Tịch thu ${fmtExactVnd(totalForfeited)} tiền cọc (Slide 40, 47).`;
      coachEn = `${reason ? reason.reasonsEn.join("; ") : "Rule violation"}. Forfeited ${fmtExactVnd(totalForfeited)} deposit (Slides 40, 47).`;
    } else if (totalWonQty === 0) {
      tier = "missed";
      headlineVi = "Không trúng giá · Hoàn cọc 100%";
      headlineEn = "Unfilled · 100% Deposit Refunded";
      const maxUserP = Math.max(...userRows.map((r) => r.price));
      const gap = res.lowestWinPrice != null ? res.lowestWinPrice - maxUserP : 0;
      coachVi = `Giá đặt (${fmtExactVnd(maxUserP)}) thấp hơn giá trúng thấp nhất (${fmtExactVnd(res.lowestWinPrice)}) là ${fmtExactVnd(gap)}. Phiếu hợp lệ nên được hoàn toàn bộ cọc ${fmtExactVnd(totalDeposit)}.`;
      coachEn = `Your bid (${fmtExactVnd(maxUserP)}) was ${fmtExactVnd(gap)} below the lowest winning price (${fmtExactVnd(res.lowestWinPrice)}). Full ${fmtExactVnd(totalDeposit)} deposit refunded.`;
    } else if (hitLowest) {
      tier = "2plus";
      headlineVi = "Đạt mốc 2+ · Trúng đúng giá thấp nhất";
      headlineEn = "2+ Target · Lowest Winning Price";
      coachVi = `Trúng ${fmtInt(totalWonQty)} CP tại đúng mức đáy ${fmtExactVnd(res.lowestWinPrice)}, rẻ hơn bình quân (${fmtDec(res.weightedAvgPrice, 2)} đ) là ${fmtExactVnd(Math.round(res.weightedAvgPrice - res.lowestWinPrice))}/CP. Thực nộp thêm: ${fmtExactVnd(netCashDue)}.` + invalidLegNoteVi;
      coachEn = `Filled ${fmtInt(totalWonQty)} shares right at the ${fmtExactVnd(res.lowestWinPrice)} cutoff, beating the ${fmtDec(res.weightedAvgPrice, 2)} average by ${fmtExactVnd(Math.round(res.weightedAvgPrice - res.lowestWinPrice))}/share.` + invalidLegNoteEn;
    } else if (hitBelowAvg) {
      tier = "1plus";
      headlineVi = "Đạt mốc 1+ · Thấp hơn giá bình quân";
      headlineEn = "1+ Target · Below Weighted Average";
      const saving = Math.round(res.weightedAvgPrice - userAvgPaid);
      coachVi = `Trúng ${fmtInt(totalWonQty)} CP ở mức bình quân ${fmtExactVnd(Math.round(userAvgPaid))}, thấp hơn giá bình quân phiên (${fmtDec(res.weightedAvgPrice, 2)} đ) là ${fmtExactVnd(saving)}/CP. Thực nộp thêm: ${fmtExactVnd(netCashDue)}.` + invalidLegNoteVi;
      coachEn = `Filled ${fmtInt(totalWonQty)} shares at ${fmtExactVnd(Math.round(userAvgPaid))}, saving ${fmtExactVnd(saving)}/share below the ${fmtDec(res.weightedAvgPrice, 2)} average.` + invalidLegNoteEn;
    } else {
      tier = "curse";
      headlineVi = "Trúng giá · Cao hơn bình quân (Winner's Curse)";
      headlineEn = "Filled · Above Weighted Average (Winner's Curse)";
      const overpay = Math.round(userAvgPaid - res.weightedAvgPrice);
      coachVi = `Trúng ${fmtInt(totalWonQty)} CP nhưng giá mua (${fmtExactVnd(Math.round(userAvgPaid))}) cao hơn bình quân phiên (${fmtDec(res.weightedAvgPrice, 2)} đ) là ${fmtExactVnd(overpay)}/CP. Hãy thử hạ giá gần vùng biên cầu hơn.` + invalidLegNoteVi;
      coachEn = `Filled ${fmtInt(totalWonQty)} shares, but paid ${fmtExactVnd(overpay)}/share above the ${fmtDec(res.weightedAvgPrice, 2)} average. Shade closer to the cutoff next time.` + invalidLegNoteEn;
    }

    if (!isReplay) {
      const st = loadStats();
      st.arenaPlays = (st.arenaPlays || 0) + 1;
      const rankOrder = { invalid: 0, missed: 1, curse: 2, "1plus": 3, "2plus": 4 };
      const prev = st.arenaBest[round.id];
      if (!prev || (rankOrder[tier] || 0) >= (rankOrder[prev] || 0)) {
        st.arenaBest[round.id] = tier;
      }
      if (tier === "2plus") st.arena2Plus = (st.arena2Plus || 0) + 1;
      if (tier === "1plus") st.arena1Plus = (st.arena1Plus || 0) + 1;
      saveStats(st);
    }

    return { res, userRows, tier, isReplay: !!isReplay, headlineVi, headlineEn, coachVi, coachEn, totalWonQty, userAvgPaid, totalDeposit, totalForfeited, netCashDue };
  }

  function renderArenaTab() {
    const round = ARENA_ROUNDS.find((r) => r.id === localState.arenaRoundId) || ARENA_ROUNDS[0];
    const mood = localState.arenaMood || MOODS[1];
    const stats = loadStats();
    const out = localState.arenaResult;
    const depPreview = Math.round((round.cfg.depositPct / 100) * round.cfg.reserve * round.userRegisteredCap);

    return `
      <div class="auc-goal-strip small">
        <span><b>2+</b> ${t("trúng giá thấp nhất", "lowest winning price")}</span>
        <span class="muted">·</span>
        <span><b>1+</b> ${t("thấp hơn giá bình quân", "below weighted avg")}</span>
        <span class="muted">·</span>
        <span>${t("Sai quy định mất cọc 10%", "Rule breach forfeits 10%")}</span>
      </div>

      <div class="auc-round-stepper" id="aucArenaStepper">
        ${ARENA_ROUNDS.map((r) => {
          const best = stats.arenaBest[r.id];
          const act = r.id === round.id;
          const badge = best === "2plus" ? "2+" : (best === "1plus" ? "1+" : "");
          return `<button type="button" class="auc-round-pill ${act ? "active" : ""} ${best === "2plus" || best === "1plus" ? "won" : ""}" data-arena-round="${r.id}">
            <span class="auc-round-num">${t(`Vòng ${r.id}`, `R${r.id}`)}</span>
            <span class="auc-round-sub">${esc(isEn() ? r.badgeEn.split("·")[1] : r.badgeVi.split("·")[1])}</span>
            ${badge ? `<span class="tag tag-ok mono">${badge}</span>` : ""}
          </button>`;
        }).join("")}
      </div>

      <section class="panel panel-pad auc-arena-card">
        <div class="auc-prob-head">
          <div class="auc-prob-head-txt">
            <div class="kicker">${esc(isEn() ? round.badgeEn : round.badgeVi)}</div>
            <h2 class="auc-h2">${esc(isEn() ? round.titleEn : round.titleVi)}</h2>
            <p class="small muted" style="margin-top:4px;line-height:1.55">${esc(isEn() ? round.storyEn : round.storyVi)}</p>
          </div>
          <button type="button" class="btn btn-sm" id="aucArenaReshuffle">${ICO.shuffle} ${t("Đổi phiên mới", "New Session")}</button>
        </div>

        <div class="auc-mood-bar">
          <span class="tag ${mood.tagCls}">${esc(isEn() ? mood.labelEn : mood.labelVi)}</span>
          <span class="small muted">${esc(isEn() ? mood.hintEn : mood.hintVi)}</span>
        </div>

        <div class="auc-param-strip" style="margin-top:10px">
          <div class="auc-param-pill"><span>${t("Chào bán", "Offered")}</span><b class="mono">${fmtInt(round.cfg.offered)} CP</b></div>
          <div class="auc-param-pill"><span>${t("Khởi điểm", "Reserve")}</span><b class="mono">${fmtExactVnd(round.cfg.reserve)}</b></div>
          <div class="auc-param-pill"><span>${t("Bước giá", "Tick")}</span><b class="mono">${fmtExactVnd(round.cfg.tick)}</b></div>
          <div class="auc-param-pill"><span>${t("Bội lô", "Lot Step")}</span><b class="mono">${fmtInt(round.cfg.lotStep)} CP</b></div>
          <div class="auc-param-pill"><span>${t("KL đăng ký", "Registered")}</span><b class="mono">${fmtInt(round.userRegisteredCap)} CP</b></div>
          <div class="auc-param-pill"><span>${t("Cọc 10%", "10% Deposit")}</span><b class="mono">${fmtExactVnd(depPreview)}</b></div>
        </div>

        <div class="auc-bid-form">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px">
            <div class="kicker" style="margin:0">${t("Phiếu đặt giá của bạn", "Your Bid Form")}${localState.arenaIsReplay ? ` <span class="tag tag-warn">${t("Lượt thử lại", "Replay")}</span>` : ""}</div>
            ${round.allowSplit ? `
              <label class="auc-chk-wrap">
                <input type="checkbox" id="aucArenaSplitChk" ${localState.arenaUseSplit ? "checked" : ""}>
                <span class="small" style="font-weight:600">${t("Đặt 2 mức giá (Slide 52)", "Use 2 price levels (Slide 52)")}</span>
              </label>` : ""}
          </div>

          <div class="auc-bid-legs">
            <div class="auc-bid-leg">
              ${round.allowSplit && localState.arenaUseSplit ? `<div class="small" style="font-weight:650;color:var(--ink);margin-bottom:8px">${t("Mức giá 1 (An toàn)", "Level 1 (Safe)")}</div>` : ""}
              <div class="auc-leg-inputs">
                <div class="auc-field">
                  <label for="aucArenaP1">${t("Giá đặt (VND)", "Bid Price (VND)")}</label>
                  <input type="text" inputmode="numeric" id="aucArenaP1" class="inp mono" value="${esc(localState.arenaP1)}" placeholder="${esc(isEn() ? round.placeholderP1En : round.placeholderP1Vi)}">
                </div>
                <div class="auc-field">
                  <label for="aucArenaQ1">${t("Khối lượng (CP)", "Quantity (shares)")}</label>
                  <input type="text" inputmode="numeric" id="aucArenaQ1" class="inp mono" value="${esc(localState.arenaQ1)}" placeholder="${t(`Tối đa ${fmtInt(round.userRegisteredCap)}`, `Max ${fmtInt(round.userRegisteredCap)}`)}">
                </div>
              </div>
            </div>

            ${round.allowSplit && localState.arenaUseSplit ? `
              <div class="auc-bid-leg">
                <div class="small" style="font-weight:650;color:var(--brand-ink);margin-bottom:8px">${t("Mức giá 2 (Săn giá thấp)", "Level 2 (Cutoff Hunt)")}</div>
                <div class="auc-leg-inputs">
                  <div class="auc-field">
                    <label for="aucArenaP2">${t("Giá đặt 2 (VND)", "Bid Price 2 (VND)")}</label>
                    <input type="text" inputmode="numeric" id="aucArenaP2" class="inp mono" value="${esc(localState.arenaP2)}" placeholder="${esc(isEn() ? round.placeholderP2En : round.placeholderP2Vi)}">
                  </div>
                  <div class="auc-field">
                    <label for="aucArenaQ2">${t("Khối lượng 2 (CP)", "Quantity 2 (shares)")}</label>
                    <input type="text" inputmode="numeric" id="aucArenaQ2" class="inp mono" value="${esc(localState.arenaQ2)}" placeholder="${t("KL1 + KL2 ≤ 2.000", "Q1 + Q2 ≤ 2,000")}">
                  </div>
                </div>
              </div>` : ""}
          </div>

          ${localState.arenaPrecheck ? `
            <div class="auc-callout ${localState.arenaPrecheck.ok ? "auc-callout-ok" : "auc-callout-err"}" style="margin-top:12px">
              <div class="auc-callout-title">${localState.arenaPrecheck.ok ? ICO.check : ICO.alert} ${esc(localState.arenaPrecheck.title)}</div>
              <div class="small">${esc(localState.arenaPrecheck.detail)}</div>
            </div>` : ""}

          <div class="auc-action-row">
            <button type="button" class="btn btn-primary" id="aucArenaSubmit">${ICO.gavel} ${localState.arenaIsReplay ? t("Thử lại trên sổ lệnh này", "Replay on Same Book") : t("Nộp phiếu & Mở kết quả", "Submit & Reveal")}</button>
            <button type="button" class="btn" id="aucArenaPrecheckBtn">${ICO.shield} ${t("Kiểm tra hợp lệ", "Check Validity")}</button>
          </div>
        </div>
      </section>

      ${out ? renderArenaResultSection(round, out) : ""}
    `;
  }

  function renderArenaResultSection(round, out) {
    const toneMap = {
      "2plus": "is-pass",
      "1plus": "is-pass",
      curse: "is-review",
      missed: "is-neutral",
      invalid: "is-fail"
    };
    const nextRound = ARENA_ROUNDS.find((r) => r.id === round.id + 1);
    return `
      <section class="panel panel-pad auc-grade-banner ${toneMap[out.tier] || "is-neutral"}" style="margin-top:14px">
        <div class="auc-grade-head">
          <div>
            <div class="kicker">${t(`Kết quả Vòng ${round.id}`, `Round ${round.id}`)}${out.isReplay ? ` · ${t("Lượt thử lại", "Replay")}` : ""}</div>
            <h3 class="auc-h3">${esc(isEn() ? out.headlineEn : out.headlineVi)}</h3>
          </div>
          <div class="auc-outcome-badge mono">
            ${out.tier === "2plus" ? `<span class="tag tag-ok">2+</span>` : ""}
            ${out.tier === "1plus" ? `<span class="tag tag-ok">1+</span>` : ""}
            ${out.tier === "curse" ? `<span class="tag tag-warn">Winner's Curse</span>` : ""}
            ${out.tier === "missed" ? `<span class="tag">${t("Hoàn cọc", "Refunded")}</span>` : ""}
            ${out.tier === "invalid" ? `<span class="tag tag-err">${t("Mất cọc 10%", "Forfeit")}</span>` : ""}
          </div>
        </div>
        <p class="small" style="margin-top:8px;line-height:1.6">${esc(isEn() ? out.coachEn : out.coachVi)}</p>
        <div class="auc-action-row" style="margin-top:12px">
          <button type="button" class="btn" id="aucArenaWhatIfBtn">${ICO.calc} ${t("Thử lại trên cùng sổ lệnh", "Replay Same Book")}</button>
          <button type="button" class="btn" id="aucArenaRetryBtn">${ICO.shuffle} ${t("Đấu vòng mới", "New Session")}</button>
          ${nextRound ? `<button type="button" class="btn btn-primary" id="aucArenaNextBtn">${t(`Vòng ${nextRound.id}`, `Round ${nextRound.id}`)} ${ICO.arrowR}</button>` : ""}
        </div>
      </section>

      <section class="panel panel-pad" style="margin-top:14px">
        <div class="kicker">${t("Sổ lệnh sau khi mở niêm phong", "Revealed Order Book")}</div>
        ${renderResultKpiStrip(out.res)}
        <div style="margin:14px 0">
          ${renderDemandCurveSvg(out.res, "__USER__")}
        </div>
        ${renderAllocationTable(out.res, true)}
      </section>
    `;
  }

  /* ==========================================================================
     12. WELCOME ONBOARDING CARD, SPOTLIGHT GUIDED TOUR & USER MANUAL MODAL
     ========================================================================== */
  function renderWelcomeCard() {
    if (isTourSeen()) return "";
    return `
      <section class="auc-welcome-card" id="aucWelcomeCard">
        <div class="auc-welcome-head">
          <div>
            <div class="kicker">${t("Bắt đầu nhanh trong 1 phút", "Quick Start · 1 Minute")}</div>
            <h2 class="auc-h2">${t("Phòng này giúp bạn chuẩn bị trọn vẹn buổi thực hành Đấu giá Chương 02", "Master Chapter 02 Share Auctions in 3 Guided Steps")}</h2>
          </div>
          <button type="button" class="btn btn-sm btn-ghost btn-icon" id="aucWelcomeClose" aria-label="${t("Ẩn hướng dẫn mở đầu", "Dismiss quick start")}">${ICO.x}</button>
        </div>

        <div class="auc-roadmap-grid">
          <button type="button" class="auc-roadmap-step" data-jump-tab="radar">
            <span class="auc-roadmap-num mono">01</span>
            <div>
              <b>${t("Nắm luật & Kiểm phiếu", "Learn Rules & Validate")}</b>
              <p class="small muted">${t("Đọc 5 bước phân bổ, kiểm tra hợp lệ phiếu và làm 10 câu bẫy.", "Review 5 rules, validate live bids, and pass 10 trap checks.")}</p>
            </div>
          </button>
          <button type="button" class="auc-roadmap-step" data-jump-tab="workbench">
            <span class="auc-roadmap-num mono">02</span>
            <div>
              <b>${t("Luyện giải Sổ lệnh", "Solve Order Books")}</b>
              <p class="small muted">${t("Tự giải đề Slide 52–57 có chấm bài, hoặc dùng Máy tính sổ lệnh.", "Solve Slide 52–57 step-by-step or run the instant calculator.")}</p>
            </div>
          </button>
          <button type="button" class="auc-roadmap-step" data-jump-tab="arena">
            <span class="auc-roadmap-num mono">03</span>
            <div>
              <b>${t("Đấu thử săn 2+ / 1+", "Practice 2+ / 1+ Arena")}</b>
              <p class="small muted">${t("Đặt giá kín 4 vòng với đối thủ ảo để luyện cảm giác canh giá.", "Bid across 4 sealed-bid rounds to sharpen clearing intuition.")}</p>
            </div>
          </button>
        </div>

        <div class="auc-action-row" style="margin-top:12px">
          <button type="button" class="btn btn-primary" id="aucStartTourFromWelcome">${ICO.compass} ${t("Bắt đầu Tour hướng dẫn (6 bước)", "Start Interactive Tour (6 Steps)")}</button>
          <button type="button" class="btn" id="aucOpenManualFromWelcome">${ICO.book} ${t("Đọc Sổ tay sử dụng", "Open User Manual")}</button>
        </div>
      </section>`;
  }

  let activeTourEl = null;
  let activeManualEl = null;
  let tourRepositionRaf = 0;
  let boundRepaintFn = null;
  let boundSfx = { tap() {}, flip() {}, complete() {} };
  let boundKeyHandler = null;
  let boundResizeHandler = null;

  function cleanupOverlays() {
    if (tourRepositionRaf) {
      cancelAnimationFrame(tourRepositionRaf);
      tourRepositionRaf = 0;
    }
    if (activeTourEl && activeTourEl.parentNode) activeTourEl.remove();
    activeTourEl = null;
    if (activeManualEl && activeManualEl.parentNode) activeManualEl.remove();
    activeManualEl = null;
    localState.tourActive = false;
    localState.manualOpen = false;
    document.body.classList.remove("auc-modal-lock");
    if (boundKeyHandler) {
      document.removeEventListener("keydown", boundKeyHandler, true);
      boundKeyHandler = null;
    }
    if (boundResizeHandler) {
      window.removeEventListener("resize", boundResizeHandler);
      window.removeEventListener("scroll", boundResizeHandler, true);
      boundResizeHandler = null;
    }
  }

  function positionTourSpotlight(step) {
    if (!activeTourEl) return;
    const spot = activeTourEl.querySelector("#aucTourSpot");
    const card = activeTourEl.querySelector("#aucTourCard");
    if (!spot || !card) return;

    const target = document.querySelector(step.target);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isMob = vw <= 760;

    if (!target) {
      spot.style.opacity = "0";
      if (!isMob) {
        card.style.left = Math.max(16, (vw - card.offsetWidth) / 2) + "px";
        card.style.top = Math.max(76, (vh - card.offsetHeight) / 2) + "px";
      }
      return;
    }

    const r = target.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) {
      spot.style.opacity = "0";
      return;
    }
    const pad = 6;
    const sx = Math.max(4, r.left - pad);
    const sy = Math.max(4, r.top - pad);
    const sw = Math.min(vw - sx - 4, r.width + pad * 2);
    let sh = Math.min(vh - sy - 4, Math.max(38, r.height + pad * 2));

    if (isMob) {
      card.style.left = "";
      card.style.top = "";
      const cardRect = card.getBoundingClientRect();
      const availAboveCard = (cardRect.top > 120 ? cardRect.top : vh - 240) - sy - 12;
      if (availAboveCard >= 72) {
        sh = Math.min(sh, availAboveCard);
      }
      spot.style.opacity = "1";
      spot.style.left = sx.toFixed(1) + "px";
      spot.style.top = sy.toFixed(1) + "px";
      spot.style.width = sw.toFixed(1) + "px";
      spot.style.height = sh.toFixed(1) + "px";
      return;
    }

    spot.style.opacity = "1";
    spot.style.left = sx.toFixed(1) + "px";
    spot.style.top = sy.toFixed(1) + "px";
    spot.style.width = sw.toFixed(1) + "px";
    spot.style.height = sh.toFixed(1) + "px";

    const cw = card.offsetWidth || 368;
    const ch = card.offsetHeight || 210;
    let cx = Math.max(16, Math.min(vw - cw - 16, sx + sw / 2 - cw / 2));
    let cy = sy + sh + 14;
    if (cy + ch > vh - 16) {
      cy = sy - ch - 14;
    }
    if (cy < 66) {
      // Tall target fills viewport — dock popover neatly at bottom-right so target header stays unobstructed
      cx = Math.max(16, vw - cw - 24);
      cy = Math.max(66, vh - ch - 24);
    }
    card.style.left = Math.round(cx) + "px";
    card.style.top = Math.round(cy) + "px";
  }

  function renderTourStep() {
    if (!localState.tourActive) return;
    const step = TOUR_STEPS[localState.tourIdx] || TOUR_STEPS[0];

    // Switch tab cleanly if needed before measuring target
    if (localState.tab !== step.tab && boundRepaintFn) {
      localState.tab = step.tab;
      if (step.tab === "workbench" && step.target === "#aucWsToolbar") {
        localState.wbMode = "worksheet";
      }
      boundRepaintFn();
    }

    if (!activeTourEl) {
      activeTourEl = document.createElement("div");
      activeTourEl.id = "aucTourLayer";
      activeTourEl.className = "auc-tour-layer";
      activeTourEl.setAttribute("role", "dialog");
      activeTourEl.setAttribute("aria-modal", "true");
      activeTourEl.setAttribute("aria-label", t("Tour hướng dẫn sử dụng", "Interactive Guided Tour"));
      document.body.appendChild(activeTourEl);
    }

    const total = TOUR_STEPS.length;
    const idx = localState.tourIdx;
    const isLast = idx === total - 1;
    const pct = Math.round(((idx + 1) / total) * 100);

    activeTourEl.innerHTML = `
      <div class="auc-tour-click-shield" id="aucTourBackdrop"></div>
      <div class="auc-tour-spot" id="aucTourSpot" aria-hidden="true"></div>
      <div class="auc-tour-card" id="aucTourCard">
        <div class="auc-tour-top">
          <span class="tag tag-brand mono">${t(`Bước ${idx + 1}/${total}`, `Step ${idx + 1}/${total}`)}</span>
          <button type="button" class="btn btn-sm btn-ghost btn-icon" id="aucTourSkipBtn" aria-label="${t("Đóng hướng dẫn", "Close tour")}">${ICO.x}</button>
        </div>
        <div class="auc-tour-progress"><div class="auc-tour-progress-fill" style="width:${pct}%"></div></div>
        <h3 class="auc-tour-title">${esc(isEn() ? step.titleEn : step.titleVi)}</h3>
        <p class="auc-tour-body">${esc(isEn() ? step.bodyEn : step.bodyVi)}</p>
        <div class="auc-tour-actions">
          <button type="button" class="btn btn-sm btn-ghost" id="aucTourPrevBtn" ${idx === 0 ? "disabled" : ""}>${ICO.arrowL} ${t("Trước", "Back")}</button>
          <div class="auc-tour-dots" aria-hidden="true">
            ${TOUR_STEPS.map((_, di) => `<span class="auc-tour-dot ${di === idx ? "active" : (di < idx ? "done" : "")}"></span>`).join("")}
          </div>
          <button type="button" class="btn btn-sm btn-primary" id="aucTourNextBtn">${isLast ? `${ICO.check} ${t("Hoàn tất", "Finish")}` : `${t("Tiếp theo", "Next")} ${ICO.arrowR}`}</button>
        </div>
      </div>
    `;

    const finishTour = () => {
      markTourSeen();
      boundSfx.complete();
      cleanupOverlays();
      if (boundRepaintFn) boundRepaintFn();
    };
    const closeTour = () => {
      markTourSeen();
      boundSfx.tap();
      cleanupOverlays();
      if (boundRepaintFn) boundRepaintFn();
    };
    const nextStep = () => {
      if (isLast) { finishTour(); return; }
      boundSfx.tap();
      localState.tourIdx += 1;
      renderTourStep();
    };
    const prevStep = () => {
      if (localState.tourIdx <= 0) return;
      boundSfx.tap();
      localState.tourIdx -= 1;
      renderTourStep();
    };

    activeTourEl.querySelector("#aucTourSkipBtn").onclick = closeTour;
    activeTourEl.querySelector("#aucTourBackdrop").onclick = closeTour;
    activeTourEl.querySelector("#aucTourNextBtn").onclick = nextStep;
    activeTourEl.querySelector("#aucTourPrevBtn").onclick = prevStep;

    // Scroll target cleanly into upper viewport (never hidden behind topbar or mobile bottom tour sheet)
    const target = document.querySelector(step.target);
    if (target) {
      const r = target.getBoundingClientRect();
      const targetTopAbs = window.scrollY + r.top;
      const desiredOffset = window.innerWidth <= 760 ? 68 : 78;
      window.scrollTo({ top: Math.max(0, targetTopAbs - desiredOffset), behavior: "instant" });
    }

    positionTourSpotlight(step);
    requestAnimationFrame(() => positionTourSpotlight(step));

    if (!boundKeyHandler) {
      boundKeyHandler = (e) => {
        if (!localState.tourActive) return;
        if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeTour(); }
        else if (e.key === "ArrowRight") { e.preventDefault(); nextStep(); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); prevStep(); }
      };
      document.addEventListener("keydown", boundKeyHandler, true);
    }
    if (!boundResizeHandler) {
      boundResizeHandler = () => {
        if (!localState.tourActive) return;
        if (tourRepositionRaf) cancelAnimationFrame(tourRepositionRaf);
        tourRepositionRaf = requestAnimationFrame(() => {
          positionTourSpotlight(TOUR_STEPS[localState.tourIdx] || TOUR_STEPS[0]);
        });
      };
      window.addEventListener("resize", boundResizeHandler);
      window.addEventListener("scroll", boundResizeHandler, true);
    }
  }

  function startGuidedTour(startIdx) {
    cleanupOverlays();
    localState.tourActive = true;
    localState.tourIdx = startIdx || 0;
    renderTourStep();
  }

  function openUserManual() {
    const prevFocus = document.activeElement;
    cleanupOverlays();
    localState.manualOpen = true;
    document.body.classList.add("auc-modal-lock");

    activeManualEl = document.createElement("div");
    activeManualEl.id = "aucManualOverlay";
    activeManualEl.className = "auc-manual-overlay";
    activeManualEl.setAttribute("role", "dialog");
    activeManualEl.setAttribute("aria-modal", "true");
    activeManualEl.setAttribute("aria-labelledby", "aucManualTitle");

    activeManualEl.innerHTML = `
      <div class="auc-manual-dialog">
        <div class="auc-manual-handle" aria-hidden="true"><span></span></div>
        <div class="auc-manual-head">
          <div>
            <div class="kicker">${t("Sổ tay hướng dẫn sử dụng", "User Manual")}</div>
            <h2 class="auc-h2" id="aucManualTitle">${t("Cách dùng Phòng Thực hành Đấu giá Cổ phiếu", "How to Use Share Issuance Auction Studio")}</h2>
          </div>
          <button type="button" class="btn btn-sm btn-ghost btn-icon" id="aucManualCloseBtn" aria-label="${t("Đóng sổ tay", "Close manual")}">${ICO.x}</button>
        </div>

        <nav class="auc-manual-nav" aria-label="${t("Mục lục sổ tay", "Manual sections")}">
          <button type="button" class="auc-manual-pill active" data-manual-sec="aucManSec1">${t("1. Mục đích", "1. Purpose")}</button>
          <button type="button" class="auc-manual-pill" data-manual-sec="aucManSec2">${t("2. Luật 2+/1+", "2. 2+/1+ Rules")}</button>
          <button type="button" class="auc-manual-pill" data-manual-sec="aucManSec3">${t("3. Công cụ (3 bước)", "3. 3-Step Tools")}</button>
          <button type="button" class="auc-manual-pill" data-manual-sec="aucManSec4">${t("4. Lộ trình 20p", "4. 20-Min Plan")}</button>
          <button type="button" class="auc-manual-pill" data-manual-sec="aucManSec5">${t("5. Mẹo nhanh", "5. Quick Tips")}</button>
        </nav>

        <div class="auc-manual-body" id="aucManualBody">
          <div class="auc-manual-hero">
            <div class="small auc-manual-hero-txt">${t(
              "Muốn được dẫn đi xem trực tiếp từng nút bấm trên màn hình? Khởi chạy Tour hướng dẫn tương tác 6 bước ngay.",
              "Want a live walkthrough pointing to every control on screen? Start the 6-step interactive spotlight tour."
            )}</div>
            <button type="button" class="btn btn-sm btn-primary" id="aucManualLaunchTour">${ICO.compass} ${t("Chạy Tour tương tác (6 bước)", "Start Interactive Tour (6 Steps)")}</button>
          </div>

          <section class="auc-manual-sec" id="aucManSec1">
            <h3>${t("1. Phòng này dùng để làm gì?", "1. What Is This Studio For?")}</h3>
            <div class="auc-manual-grid">
              <div class="auc-manual-card">
                <b>${t("Trước buổi học (20 phút)", "Before Class (20 min)")}</b>
                <p class="small muted">${t("Nắm trọn quy chế đấu giá Slide 38–57, giải thuần thục bài tập sổ lệnh và tập đặt giá kín để sẵn sàng săn điểm cộng 2+ / 1+.", "Master Slide 38–57 rules, practice allocation order books, and build 2+/1+ bidding intuition.")}</p>
              </div>
              <div class="auc-manual-card">
                <b>${t("Ngay trong giờ thực hành", "Live in Class")}</b>
                <p class="small muted">${t("Mở nhanh công cụ Kiểm tra hợp lệ phiếu (Bước 1) trong 10 giây trước khi nộp phiếu giấy để tránh tuyệt đối lỗi sai bước giá hay bội lô gây mất cọc 10%.", "Use the Live Bid Validator (Step 1) in 10 seconds before sealing your bid form to guarantee 0% deposit forfeiture.")}</p>
              </div>
              <div class="auc-manual-card">
                <b>${t("Khi tự làm bài tập & ôn thi", "Homework & Exam Prep")}</b>
                <p class="small muted">${t("Mở Tính sổ lệnh (Bước 2), nhập hoặc dán sổ lệnh bất kỳ để đối chiếu kết quả phân bổ, chia tỷ lệ, cổ phần lẻ và giá bình quân.", "Use Order-Book Calc (Step 2) to verify allocations, pro-rata splits, odd-lot shares, deposits, and weighted average.")}</p>
              </div>
            </div>
          </section>

          <section class="auc-manual-sec" id="aucManSec2">
            <h3>${t("2. Hiểu nhanh luật ăn điểm 2+ / 1+ & Tiền cọc 10%", "2. Scoring Rules (2+ / 1+) & 10% Deposit")}</h3>
            <div class="auc-manual-outcomes">
              <div class="auc-outcome-row">
                <span class="tag tag-ok mono">2+</span>
                <div class="small"><b>${t("Trúng đúng giá thấp nhất", "Lowest winning price")}</b> — ${t("Mua được cổ phần tại đúng mức cắt biên thấp nhất của phiên.", "Filled right at the auction's lowest winning cutoff price.")}</div>
              </div>
              <div class="auc-outcome-row">
                <span class="tag tag-ok mono">1+</span>
                <div class="small"><b>${t("Trúng thấp hơn giá bình quân", "Below weighted average")}</b> — ${t("Giá đặt trúng thấp hơn giá đấu giá thành công bình quân (Tổng thu / Tổng CP trúng).", "Winning bid is below the weighted average successful price (Total proceeds / Total shares filled).")}</div>
              </div>
              <div class="auc-outcome-row">
                <span class="tag tag-warn">${t("Mua đắt", "Overpaid")}</span>
                <div class="small"><b>${t("Trúng cao hơn giá bình quân", "Above weighted average")}</b> — ${t("Vẫn trúng cổ phần nhưng trả đúng mức giá đặt cao của mình (Winner's Curse).", "Still receives shares, but pays own high bid price above the room average (Winner's Curse).")}</div>
              </div>
              <div class="auc-outcome-row">
                <span class="tag">${t("Hoàn cọc", "Refund")}</span>
                <div class="small"><b>${t("Không trúng giá · Hoàn cọc 100%", "Unfilled · 100% Refund")}</b> — ${t("Phiếu hợp lệ nhưng đặt thấp hơn giá cắt biên; không bị phạt, nhận lại toàn bộ tiền cọc.", "Valid bid placed below the cutoff; zero penalty and full deposit refund.")}</div>
              </div>
              <div class="auc-outcome-row">
                <span class="tag tag-err">${t("Mất cọc 10%", "Forfeit 10%")}</span>
                <div class="small"><b>${t("Phiếu không hợp lệ · Bị loại", "Invalid bid · Rejected")}</b> — ${t("Thấp hơn giá khởi điểm, sai bước giá, sai bội lô, vượt KL đăng ký hoặc bỏ trống → tịch thu cọc (10% × Giá khởi điểm × KL đăng ký).", "Below reserve, off-tick, wrong lot multiple, above registered qty, or blank → forfeits 10% × Reserve × Registered Qty.")}</div>
              </div>
            </div>
          </section>

          <section class="auc-manual-sec" id="aucManSec3">
            <h3>${t("3. Giải thích 3 bước & từng công cụ", "3. The 3 Steps & Built-In Tools")}</h3>
            <div class="auc-manual-steps">
              <div class="auc-manual-row">
                <span class="auc-roadmap-num mono">01</span>
                <div style="flex:1;min-width:0">
                  <b>${t("Bước 1 · Nắm luật & Kiểm tra phiếu", "Step 1 · Rules & Live Bid Validator")}</b>
                  <p class="small muted">${t("Gồm 3 phần nối tiếp: (a) 5 bước phân bổ Slide 51, 6 điều kiện hợp lệ, 8 lỗi mất cọc & 6 lưu ý trọng tâm; (b) Công cụ Kiểm tra hợp lệ phiếu trước khi nộp (tự tính cọc 10%, tiền nộp thêm, cảnh báo số tròn +1 bước giá) và 4 điểm cần xác nhận đầu giờ; (c) 10 câu trắc nghiệm bẫy quy định có đáp án giải thích.", "Includes 3 sections: (a) Slide 51's 5 steps, 6 valid checks, 8 forfeit traps & 6 key rules; (b) Live Bid Validator (10% deposit, net cash due, +1 tick anti-tie alert) plus 4 pre-class clarifications; (c) 10 regulation trap questions with explanations.")}</p>
                  <div class="auc-manual-row-actions">
                    <button type="button" class="btn btn-sm" data-manual-jump="radar">${t("Mở Bước 1", "Open Step 1")}</button>
                    <button type="button" class="btn btn-sm btn-ghost" data-manual-jump="radar" data-manual-anchor="#aucPreflightCard">${t("Mở Kiểm tra phiếu", "Open Bid Validator")}</button>
                  </div>
                </div>
              </div>

              <div class="auc-manual-row">
                <span class="auc-roadmap-num mono">02</span>
                <div style="flex:1;min-width:0">
                  <b>${t("Bước 2 · Xưởng Sổ lệnh (2 chế độ)", "Step 2 · Order-Book Lab (2 Modes)")}</b>
                  <p class="small muted">${t("<b>Tự luyện Slide 54:</b> Có sẵn 4 bài kinh điển (Slide 52–56, Slide 57, BlueStar IPO, Bài lớp 1.200 CP) + nút Sinh đề mới. Tích ô Loại cho phiếu vi phạm, bấm Xếp giá giảm dần, điền KL trúng (theo dõi tổng đã điền trực tiếp), bấm Điền 0 ô trống rồi Chấm bài.", "<b>Worksheet:</b> 4 canonical problems (Slide 52–56, Slide 57, BlueStar IPO, Drill 1,200) + New Random. Flag invalid bids, click Sort High→Low, enter allocations with live tally, Fill Empty = 0, and Grade.")}</p>
                  <p class="small muted" style="margin-top:4px">${t("<b>Tính sổ lệnh:</b> Chỉnh tự do 6 tham số phiên, nhập từng dòng hoặc bấm Dán nhiều dòng — hệ thống giải tức thì 5 bước, bảng tiền cọc và đồ thị Cung – Cầu.", "<b>Order-Book Calc:</b> Edit all 6 parameters, add rows or use Bulk Paste — outputs instant 5-step settlement, deposits, and supply-demand chart.")}</p>
                  <div class="auc-manual-row-actions">
                    <button type="button" class="btn btn-sm" data-manual-jump="workbench" data-manual-mode="worksheet">${t("Tự luyện Slide 54", "Open Worksheet")}</button>
                    <button type="button" class="btn btn-sm btn-ghost" data-manual-jump="workbench" data-manual-mode="solver">${t("Mở Tính sổ lệnh", "Open Calculator")}</button>
                  </div>
                </div>
              </div>

              <div class="auc-manual-row">
                <span class="auc-roadmap-num mono">03</span>
                <div style="flex:1;min-width:0">
                  <b>${t("Bước 3 · Đấu thử 4 vòng săn 2+ / 1+", "Step 3 · 4-Round 2+ / 1+ Bidding Arena")}</b>
                  <p class="small muted">${t("Giả lập 4 vòng đấu giá kín với 10–11 đối thủ ảo (gồm cả phiếu sai bước giá/bội lô bị loại và mức cầu thay đổi theo từng phiên): cơ bản trả theo giá đặt, bước giá 500 đ / bội lô 200 CP, đám đông trùng số tròn (+1 bước giá), và đặt tối đa 2 mức giá trên 1 phiếu. Sau khi mở kết quả, bấm \"Thử lại trên cùng sổ lệnh\" để thử điều chỉnh giá rút kinh nghiệm.", "4 progressive sealed-bid rounds against 10–11 virtual peers (including invalid off-tick/wrong-lot bids and dynamic demand moods): pay-as-bid basics, 500 tick / 200 lot, round-number tie clusters (+1 tick edge), and 2 price levels on one form. After reveal, click \"Replay Same Book\" to test alternative bids.")}</p>
                  <div class="auc-manual-row-actions">
                    <button type="button" class="btn btn-sm" data-manual-jump="arena">${t("Mở Bước 3", "Open Step 3")}</button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section class="auc-manual-sec" id="aucManSec4">
            <h3>${t("4. Lộ trình ôn gợi ý 20 phút trước giờ học", "4. Suggested 20-Minute Pre-Class Plan")}</h3>
            <ol class="auc-ask-list small">
              <li><b>${t("Phút 1–3:", "Min 1–3:")}</b> ${t("Đọc 5 bước phân bổ & làm nhanh 10 câu bẫy quy định ở Bước 1.", "Review the 5 steps and answer the 10 trap questions in Step 1.")}</li>
              <li><b>${t("Phút 4–10:", "Min 4–10:")}</b> ${t("Tự giải Bài gốc Slide 52–56 và Biến thể Slide 57 ở Bước 2 (thêm BlueStar IPO nếu muốn luyện phần chiến lược & ESOP).", "Solve Slide 52–56 and Slide 57 in Step 2 (plus BlueStar IPO for strategic & ESOP tranches).")}</li>
              <li><b>${t("Phút 11–18:", "Min 11–18:")}</b> ${t("Chơi trọn 4 vòng Đấu thử ở Bước 3, chú ý Vòng 3 (mẹo +1 bước giá) và Vòng 4 (đặt 2 mức giá).", "Play all 4 Arena rounds in Step 3, focusing on Round 3 (+1 tick) and Round 4 (2 price levels).")}</li>
              <li><b>${t("Phút 19–20:", "Min 19–20:")}</b> ${t("Xem lại 4 điểm cần xác nhận đầu giờ ở Bước 1 để hỏi rõ thể lệ riêng của giảng viên.", "Review the 4 pre-class clarification points in Step 1.")}</li>
            </ol>
          </section>

          <section class="auc-manual-sec" id="aucManSec5">
            <h3>${t("5. Mẹo thao tác nhanh", "5. Quick Tips")}</h3>
            <ul class="auc-rule-list small">
              <li>${t("Nhập số linh hoạt: gõ 67800, 67.800 hay dán 67.800 đ đều được nhận diện chính xác; giá bình quân hỗ trợ cả 71.550,27 hoặc 71550.27.", "Flexible number parsing: 67800, 67,800, or pasted currency units parse automatically; weighted average supports decimals like 71,550.27.")}</li>
              <li>${t("Dán nhiều dòng trong Tính sổ lệnh: mỗi dòng ghi theo mẫu Tên  Giá  Khối lượng (tuỳ chọn cột 4 là KL đăng ký), hỗ trợ tự tách đơn vị đ / CP.", "Bulk Paste in Order-Book Calc: format each line as Name  Price  Qty (optional 4th column: Registered Qty); currency & share labels strip automatically.")}</li>
              <li>${t("Đặt nhiều mức giá cho cùng 1 nhà đầu tư trong Tính sổ lệnh: nhập cùng tên NĐT trên 2 dòng và điền cùng KL đăng ký — hệ thống tự tính 1 lần cọc 10% duy nhất và xuất mục Quyết toán gộp.", "Multi-level bids in Order-Book Calc: reuse the same Investor name & Registered Qty across rows for a single 10% deposit and Consolidated Settlement.")}</li>
              <li>${t("Toàn bộ phòng thực hành hoạt động ngoại tuyến (Offline PWA) trên cả điện thoại và máy tính.", "The entire studio works 100% offline as a PWA on mobile and desktop.")}</li>
            </ul>
          </section>
        </div>

        <div class="auc-manual-foot">
          <button type="button" class="btn btn-primary" id="aucManualDoneBtn">${t("Đã hiểu, bắt đầu học", "Got it, let's start")}</button>
        </div>
      </div>
    `;

    document.body.appendChild(activeManualEl);

    const restoreFocus = () => {
      if (prevFocus && typeof prevFocus.focus === "function" && prevFocus.isConnected) {
        try { prevFocus.focus(); } catch (e) {}
      }
    };
    const closeManual = () => {
      boundSfx.tap();
      cleanupOverlays();
      restoreFocus();
    };
    activeManualEl.onclick = (e) => {
      if (e.target === activeManualEl) closeManual();
    };
    const closeBtn = activeManualEl.querySelector("#aucManualCloseBtn");
    closeBtn.onclick = closeManual;
    activeManualEl.querySelector("#aucManualDoneBtn").onclick = closeManual;
    activeManualEl.querySelector("#aucManualLaunchTour").onclick = () => {
      boundSfx.tap();
      startGuidedTour(0);
    };

    // Quick section nav pills inside User Manual (auto-centers active pill horizontally on mobile)
    const bodyEl = activeManualEl.querySelector("#aucManualBody");
    const navEl = activeManualEl.querySelector(".auc-manual-nav");
    const pills = Array.from(activeManualEl.querySelectorAll("[data-manual-sec]"));
    let lastActiveSec = "aucManSec1";
    const syncActivePill = (secId, smoothNav) => {
      let targetPill = null;
      pills.forEach((p) => {
        const on = p.dataset.manualSec === secId;
        p.classList.toggle("active", on);
        if (on) targetPill = p;
      });
      if (targetPill && navEl && (secId !== lastActiveSec || smoothNav)) {
        const left = targetPill.offsetLeft - (navEl.clientWidth - targetPill.offsetWidth) / 2;
        navEl.scrollTo({ left: Math.max(0, left), behavior: smoothNav ? "smooth" : "auto" });
      }
      lastActiveSec = secId;
    };
    pills.forEach((pill) => {
      pill.onclick = () => {
        boundSfx.tap();
        const secId = pill.dataset.manualSec;
        const sec = activeManualEl && activeManualEl.querySelector("#" + secId);
        if (sec && bodyEl) {
          const top = sec.offsetTop - 12;
          bodyEl.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
        }
        syncActivePill(secId, true);
      };
    });
    if (bodyEl) {
      bodyEl.addEventListener("scroll", () => {
        const atBottom = bodyEl.scrollTop + bodyEl.clientHeight >= bodyEl.scrollHeight - 16;
        let currentId = pills[0] ? pills[0].dataset.manualSec : "aucManSec1";
        if (atBottom && pills.length) {
          currentId = pills[pills.length - 1].dataset.manualSec;
        } else {
          const st = bodyEl.scrollTop + 28;
          for (const p of pills) {
            const sec = activeManualEl && activeManualEl.querySelector("#" + p.dataset.manualSec);
            if (sec && sec.offsetTop <= st) currentId = p.dataset.manualSec;
          }
        }
        syncActivePill(currentId, true);
      }, { passive: true });
    }

    activeManualEl.querySelectorAll("[data-manual-jump]").forEach((btn) => {
      btn.onclick = () => {
        const targetTab = btn.dataset.manualJump;
        const targetMode = btn.dataset.manualMode || "";
        const targetAnchor = btn.dataset.manualAnchor || "";
        boundSfx.tap();
        cleanupOverlays();
        localState.tab = targetTab;
        if (targetTab === "workbench" && targetMode) {
          localState.wbMode = targetMode;
        }
        if (boundRepaintFn) boundRepaintFn();
        if (targetAnchor) {
          requestAnimationFrame(() => {
            const el = document.querySelector(targetAnchor);
            if (el) {
              const y = window.scrollY + el.getBoundingClientRect().top - 78;
              window.scrollTo({ top: Math.max(0, y), behavior: "instant" });
            }
          });
        } else {
          window.scrollTo({ top: 0, behavior: "instant" });
        }
      };
    });

    // Focus close button on open & trap Tab inside dialog
    try { closeBtn.focus(); } catch (e) {}

    boundKeyHandler = (e) => {
      if (!localState.manualOpen || !activeManualEl) return;
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        closeManual();
      } else if (e.key === "Tab") {
        const focusables = Array.from(activeManualEl.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'))
          .filter((el) => el.offsetParent !== null);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", boundKeyHandler, true);
  }

  /* ==========================================================================
     13. STUDIO SHELL MOUNT & EVENT WIRING
     ========================================================================== */
  function mount(container, helpers) {
    if (!container) return;
    const sfx = (helpers && helpers.SFX) || { tap() {}, flip() {}, correct() {}, wrong() {}, complete() {} };
    const toast = (helpers && helpers.showToast) || function () {};
    const burst = (helpers && helpers.spawnMicroBurst) || function () {};
    const syncSlides = (helpers && helpers.syncSlidingControls) || function () {};
    const enhanceA11y = (helpers && helpers.enhanceInteractiveA11y) || function () {};
    const upgradeTips = (helpers && helpers.upgradeNativeTitles) || function () {};
    boundSfx = sfx;

    function repaint() {
      const stats = loadStats();
      const wsDoneCount = Object.keys(stats.worksheetsPassed || {}).length;
      const arenaWonCount = Object.values(stats.arenaBest || {}).filter((v) => v === "2plus" || v === "1plus").length;
      const step1Done = (stats.drillBest || 0) >= 8;
      const step2Done = wsDoneCount >= 1;
      const step3Done = arenaWonCount >= 1;

      container.innerHTML = `
        <div class="page-header stagger" style="--i:0">
          <div style="flex:1;min-width:0">
            <div class="kicker">${t("CHƯƠNG 02 · SLIDE 38–57", "CHAPTER 02 · SLIDES 38–57")}</div>
            <h1 class="h1">${t("Phòng Thực hành Đấu giá Cổ phiếu", "Share Issuance Auction Studio")}</h1>
            <p class="lead">${t(
              "Đi theo 3 bước: Nắm quy định, Luyện giải sổ lệnh và Đấu thử 4 vòng săn 2+ / 1+.",
              "Follow 3 steps: Learn rules, Solve order books, and Practice 4 bidding rounds."
            )}</p>
            <div class="auc-help-actions">
              <button type="button" class="btn btn-sm" id="aucBtnStartTour">${ICO.compass} <span>${t("Tour hướng dẫn", "Guided Tour")}</span></button>
              <button type="button" class="btn btn-sm" id="aucBtnOpenManual">${ICO.book} <span>${t("Sổ tay sử dụng", "User Manual")}</span></button>
            </div>
          </div>
          <div class="auc-header-stats">
            <div class="auc-hstat">
              <span class="auc-hstat-lbl">${t("Câu bẫy", "Rule Drill")}</span>
              <b class="mono">${stats.drillBest || 0}/10</b>
            </div>
            <div class="auc-hstat">
              <span class="auc-hstat-lbl">${t("Bài sổ lệnh", "Workbooks")}</span>
              <b class="mono">${wsDoneCount}/${PRESETS.length}+</b>
            </div>
            <div class="auc-hstat">
              <span class="auc-hstat-lbl">${t("Vòng 1+/2+", "Arena 1+/2+")}</span>
              <b class="mono">${arenaWonCount}/4</b>
            </div>
          </div>
        </div>

        ${renderWelcomeCard()}

        <div class="uline-tabs auc-main-tabs" id="aucMainTabs" role="tablist">
          <button type="button" class="uline-tab ${localState.tab === "radar" ? "active" : ""}" data-auctab="radar">
            <span class="auc-tab-step ${step1Done ? "is-done" : ""}">${step1Done ? ICO.check : "1"}</span>
            <span>${t("Nắm luật", "Rules")}</span>
          </button>
          <button type="button" class="uline-tab ${localState.tab === "workbench" ? "active" : ""}" data-auctab="workbench">
            <span class="auc-tab-step ${step2Done ? "is-done" : ""}">${step2Done ? ICO.check : "2"}</span>
            <span>${t("Sổ lệnh", "Order Book")}</span>
          </button>
          <button type="button" class="uline-tab ${localState.tab === "arena" ? "active" : ""}" data-auctab="arena">
            <span class="auc-tab-step ${step3Done ? "is-done" : ""}">${step3Done ? ICO.check : "3"}</span>
            <span>${t("Đấu thử 2+/1+", "Arena 2+/1+")}</span>
          </button>
        </div>

        <div class="auc-body" id="aucTabBody">
          ${localState.tab === "radar" ? renderRadarTab() : ""}
          ${localState.tab === "workbench" ? renderWorkbenchTab() : ""}
          ${localState.tab === "arena" ? renderArenaTab() : ""}
        </div>
      `;

      bindEvents();
      upgradeTips(container);
      enhanceA11y(container);
      syncSlides(container);
    }

    boundRepaintFn = repaint;

    function bindEvents() {
      const btnTour = container.querySelector("#aucBtnStartTour");
      if (btnTour) btnTour.onclick = () => { sfx.tap(); startGuidedTour(0); };
      const btnManual = container.querySelector("#aucBtnOpenManual");
      if (btnManual) btnManual.onclick = () => { sfx.tap(); openUserManual(); };
      const btnWelcomeTour = container.querySelector("#aucStartTourFromWelcome");
      if (btnWelcomeTour) btnWelcomeTour.onclick = () => { sfx.tap(); startGuidedTour(0); };
      const btnWelcomeManual = container.querySelector("#aucOpenManualFromWelcome");
      if (btnWelcomeManual) btnWelcomeManual.onclick = () => { sfx.tap(); openUserManual(); };
      const btnWelcomeClose = container.querySelector("#aucWelcomeClose");
      if (btnWelcomeClose) {
        btnWelcomeClose.onclick = () => {
          sfx.tap();
          markTourSeen();
          repaint();
        };
      }

      container.querySelectorAll("[data-jump-tab]").forEach((btn) => {
        btn.onclick = () => {
          sfx.tap();
          localState.tab = btn.dataset.jumpTab;
          repaint();
          window.scrollTo({ top: 0, behavior: "instant" });
        };
      });

      container.querySelectorAll("[data-auctab]").forEach((btn) => {
        btn.onclick = () => {
          if (localState.tab === btn.dataset.auctab) return;
          sfx.tap();
          localState.tab = btn.dataset.auctab;
          repaint();
          if (window.scrollY > 120) window.scrollTo({ top: 0, behavior: "instant" });
        };
      });

      container.querySelectorAll("[data-wbmode]").forEach((btn) => {
        btn.onclick = () => {
          if (localState.wbMode === btn.dataset.wbmode) return;
          sfx.tap();
          localState.wbMode = btn.dataset.wbmode;
          repaint();
        };
      });

      container.querySelectorAll("[data-auc-preset]").forEach((btn) => {
        btn.onclick = () => {
          const found = PRESETS.find((p) => p.id === btn.dataset.aucPreset);
          if (!found) return;
          sfx.flip();
          resetWorksheetForProblem(found);
          repaint();
        };
      });

      const rndWs = container.querySelector("#aucBtnRandomWs");
      if (rndWs) {
        rndWs.onclick = () => {
          sfx.flip();
          resetWorksheetForProblem(generateRandomProblem());
          repaint();
          toast(t("Đã tạo đề ngẫu nhiên mới.", "Generated a new random drill."));
        };
      }

      const copyToSolver = container.querySelector("#aucCopyToSolver");
      if (copyToSolver) {
        copyToSolver.onclick = () => {
          sfx.tap();
          loadPresetIntoSolver(localState.activeProblem);
          localState.wbMode = "solver";
          repaint();
        };
      }

      const refreshWsTally = () => {
        const el = container.querySelector("#aucWsTally");
        if (el) el.innerHTML = renderWsTallyHtml(localState.activeProblem);
      };

      const sortWsBtn = container.querySelector("#aucWsSortBtn");
      if (sortWsBtn) {
        sortWsBtn.onclick = () => {
          sfx.tap();
          localState.wsSortDesc = !localState.wsSortDesc;
          repaint();
        };
      }

      const fillZeroBtn = container.querySelector("#aucWsFillZeroBtn");
      if (fillZeroBtn) {
        fillZeroBtn.onclick = () => {
          sfx.tap();
          let filled = 0;
          localState.activeProblem.bids.forEach((b) => {
            const inp = localState.wsInputs[b.id] || { invalid: false, qty: "" };
            if (!inp.invalid && String(inp.qty || "").trim() === "") {
              inp.qty = "0";
              localState.wsInputs[b.id] = inp;
              filled++;
            }
          });
          repaint();
          toast(filled ? t(`Đã điền 0 cho ${filled} ô trống.`, `Filled ${filled} empty cells with 0.`) : t("Không còn ô trống.", "No empty cells left."));
        };
      }

      container.querySelectorAll("[data-ws-inv]").forEach((chk) => {
        chk.onchange = () => {
          sfx.tap();
          const id = chk.dataset.wsInv;
          if (!localState.wsInputs[id]) localState.wsInputs[id] = { invalid: false, qty: "" };
          localState.wsInputs[id].invalid = chk.checked;
          if (chk.checked) localState.wsInputs[id].qty = "0";
          else if (localState.wsInputs[id].qty === "0") localState.wsInputs[id].qty = "";
          const qtyEl = container.querySelector(`[data-ws-qty="${id}"]`);
          if (qtyEl) {
            qtyEl.disabled = chk.checked;
            qtyEl.value = chk.checked ? "0" : localState.wsInputs[id].qty;
            qtyEl.placeholder = chk.checked ? t("Đã loại phiếu", "Rejected") : t("KL trúng (hoặc 0)", "Allocated (or 0)");
          }
          refreshWsTally();
        };
      });

      container.querySelectorAll("[data-ws-qty]").forEach((inp) => {
        inp.oninput = () => {
          const id = inp.dataset.wsQty;
          if (!localState.wsInputs[id]) localState.wsInputs[id] = { invalid: false, qty: "" };
          localState.wsInputs[id].qty = inp.value;
          refreshWsTally();
        };
      });

      const wsLow = container.querySelector("#aucWsLowest");
      if (wsLow) wsLow.oninput = () => { localState.wsLowest = wsLow.value; };
      const wsAvg = container.querySelector("#aucWsAvg");
      if (wsAvg) wsAvg.oninput = () => { localState.wsAvg = wsAvg.value; };

      const gradeBtn = container.querySelector("#aucWsGradeBtn");
      if (gradeBtn) {
        gradeBtn.onclick = () => {
          const report = gradeWorksheet(localState.activeProblem);
          localState.wsGraded = report;
          if (report.passed) {
            sfx.complete();
            burst(gradeBtn, "var(--ok)");
            toast(t("Chính xác 100%.", "100% accurate."));
          } else {
            sfx.wrong();
            toast(t(`Đúng ${report.correctChecks}/${report.totalChecks} mục.`, `Scored ${report.correctChecks}/${report.totalChecks}.`));
          }
          repaint();
        };
      }

      const hintBtn = container.querySelector("#aucWsHintBtn");
      if (hintBtn) {
        hintBtn.onclick = () => {
          sfx.tap();
          localState.wsHintStep = localState.wsHintStep >= 3 ? 1 : localState.wsHintStep + 1;
          repaint();
        };
      }

      const revBtn = container.querySelector("#aucWsRevealBtn");
      if (revBtn) {
        revBtn.onclick = () => {
          sfx.flip();
          localState.wsShowFull = !localState.wsShowFull;
          repaint();
        };
      }

      const resetWsBtn = container.querySelector("#aucWsResetBtn");
      if (resetWsBtn) {
        resetWsBtn.onclick = () => {
          sfx.tap();
          resetWorksheetForProblem(localState.activeProblem);
          repaint();
        };
      }

      // Live Calculator bindings
      const refreshSolverOut = () => {
        const outEl = container.querySelector("#aucSolverOut");
        if (!outEl) return;
        const res = runAuctionEngine(localState.solverCfg, localState.solverBids);
        outEl.innerHTML = renderSolverOutputInner(res, localState.solverExtra);
      };

      const bindCfg = (id, key, extraSync) => {
        const el = container.querySelector(id);
        if (!el) return;
        el.oninput = () => {
          const v = Number(el.value);
          if (Number.isFinite(v) && v >= 0) {
            localState.solverCfg[key] = v;
            if (extraSync) extraSync(v);
            localState.solverExtra = null;
            refreshSolverOut();
          }
        };
      };
      bindCfg("#sCfgOffered", "offered");
      bindCfg("#sCfgReserve", "reserve");
      bindCfg("#sCfgTick", "tick");
      bindCfg("#sCfgLot", "lotStep", (v) => { localState.solverCfg.minLot = v; });
      bindCfg("#sCfgDep", "depositPct");
      bindCfg("#sCfgLevels", "maxPriceLevels");

      container.querySelectorAll("[data-solver-preset]").forEach((btn) => {
        btn.onclick = () => {
          const p = PRESETS.find((x) => x.id === btn.dataset.solverPreset);
          if (!p) return;
          sfx.flip();
          loadPresetIntoSolver(p);
          repaint();
        };
      });

      const sRnd = container.querySelector("#aucSolverRandom");
      if (sRnd) {
        sRnd.onclick = () => {
          sfx.flip();
          loadPresetIntoSolver(generateRandomProblem());
          repaint();
        };
      }

      const sClear = container.querySelector("#aucSolverClear");
      if (sClear) {
        sClear.onclick = () => {
          sfx.tap();
          localState.solverExtra = null;
          localState.solverBids = [
            { id: "s" + (localState.solverNextId++), investor: "A", price: String(localState.solverCfg.reserve + 5000), qty: "1000", registeredQty: "" },
            { id: "s" + (localState.solverNextId++), investor: "B", price: String(localState.solverCfg.reserve + 2000), qty: "1000", registeredQty: "" }
          ];
          repaint();
        };
      }

      const sPasteTog = container.querySelector("#aucSolverPasteToggle");
      if (sPasteTog) {
        sPasteTog.onclick = () => {
          sfx.tap();
          localState.solverPasteOpen = !localState.solverPasteOpen;
          repaint();
        };
      }
      const sPasteCancel = container.querySelector("#aucSolverPasteCancel");
      if (sPasteCancel) {
        sPasteCancel.onclick = () => {
          sfx.tap();
          localState.solverPasteOpen = false;
          repaint();
        };
      }
      const sPasteApply = container.querySelector("#aucSolverPasteApply");
      if (sPasteApply) {
        sPasteApply.onclick = () => {
          const ta = container.querySelector("#aucSolverPasteTa");
          const raw = ta ? ta.value : "";
          localState.solverPasteText = raw;
          const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
          const parsed = [];
          lines.forEach((line, idx) => {
            const cleanLine = line.replace(/\b(vnđ|vnd|cp|shares)\b/gi, " ").trim();
            const cols = cleanLine.split(/[\t;|]+|\s{2,}|\s+/).filter(Boolean);
            if (cols.length >= 3) {
              const pNum = parseNumInput(cols[1]);
              const qNum = parseNumInput(cols[2]);
              const rNum = cols[3] ? parseNumInput(cols[3]) : NaN;
              parsed.push({
                id: "s" + (localState.solverNextId++),
                investor: cols[0],
                price: Number.isFinite(pNum) ? String(pNum) : cols[1],
                qty: Number.isFinite(qNum) ? String(qNum) : cols[2],
                registeredQty: Number.isFinite(rNum) ? String(rNum) : ""
              });
            } else if (cols.length === 2) {
              const pNum = parseNumInput(cols[0]);
              const qNum = parseNumInput(cols[1]);
              parsed.push({
                id: "s" + (localState.solverNextId++),
                investor: `NĐT ${idx + 1}`,
                price: Number.isFinite(pNum) ? String(pNum) : cols[0],
                qty: Number.isFinite(qNum) ? String(qNum) : cols[1],
                registeredQty: ""
              });
            }
          });
          if (!parsed.length) {
            sfx.wrong();
            toast(t("Nhập mỗi dòng theo mẫu: Tên  Giá  KL", "Format each line as: Name  Price  Qty"));
            return;
          }
          sfx.correct(1);
          localState.solverBids = parsed;
          localState.solverExtra = null;
          localState.solverPasteOpen = false;
          repaint();
          toast(t(`Đã nạp ${parsed.length} lệnh.`, `Imported ${parsed.length} bids.`));
        };
      }

      const sAdd = container.querySelector("#aucSolverAddRow");
      if (sAdd) {
        sAdd.onclick = () => {
          sfx.tap();
          localState.solverExtra = null;
          localState.solverBids.push({
            id: "s" + (localState.solverNextId++),
            investor: `NĐT ${localState.solverBids.length + 1}`,
            price: String(localState.solverCfg.reserve),
            qty: String(localState.solverCfg.lotStep || 100),
            registeredQty: ""
          });
          repaint();
        };
      }

      container.querySelectorAll("[data-srow-f]").forEach((inp) => {
        inp.oninput = () => {
          const row = localState.solverBids.find((r) => r.id === inp.dataset.srowId);
          if (!row) return;
          row[inp.dataset.srowF] = inp.value;
          localState.solverExtra = null;
          refreshSolverOut();
        };
      });

      container.querySelectorAll("[data-srow-del]").forEach((btn) => {
        btn.onclick = () => {
          sfx.tap();
          localState.solverExtra = null;
          localState.solverBids = localState.solverBids.filter((r) => r.id !== btn.dataset.srowDel);
          repaint();
        };
      });

      // Step 3: Arena bindings
      container.querySelectorAll("[data-arena-round]").forEach((btn) => {
        btn.onclick = () => {
          const rid = Number(btn.dataset.arenaRound);
          if (rid === localState.arenaRoundId) return;
          sfx.flip();
          loadArenaRound(rid, false);
          repaint();
        };
      });

      const arReshuffle = container.querySelector("#aucArenaReshuffle");
      if (arReshuffle) {
        arReshuffle.onclick = () => {
          sfx.flip();
          loadArenaRound(localState.arenaRoundId, false);
          repaint();
          toast(t("Đã tạo phiên đấu giá mới.", "Started a new auction session."));
        };
      }

      const arSplit = container.querySelector("#aucArenaSplitChk");
      if (arSplit) {
        arSplit.onchange = () => {
          sfx.tap();
          localState.arenaUseSplit = arSplit.checked;
          localState.arenaPrecheck = null;
          repaint();
        };
      }

      const bindArenaInp = (id, field) => {
        const el = container.querySelector(id);
        if (el) el.oninput = () => { localState[field] = el.value; localState.arenaPrecheck = null; };
      };
      bindArenaInp("#aucArenaP1", "arenaP1");
      bindArenaInp("#aucArenaQ1", "arenaQ1");
      bindArenaInp("#aucArenaP2", "arenaP2");
      bindArenaInp("#aucArenaQ2", "arenaQ2");

      const arPrecheck = container.querySelector("#aucArenaPrecheckBtn");
      if (arPrecheck) {
        arPrecheck.onclick = () => {
          const round = ARENA_ROUNDS.find((r) => r.id === localState.arenaRoundId) || ARENA_ROUNDS[0];
          const userBids = validateArenaForm(round);
          const checkRes = runAuctionEngine(round.cfg, userBids);
          const bad = checkRes.rows.filter((r) => !r.valid);
          if (bad.length === 0) {
            sfx.correct(1);
            localState.arenaPrecheck = {
              ok: true,
              title: t("Phiếu hợp lệ", "Valid bid form"),
              detail: t("Đạt đủ quy định về giá khởi điểm, bước giá, bội lô và hạn mức đăng ký.", "Meets reserve, tick, lot multiple, and registered cap rules.")
            };
          } else {
            sfx.wrong();
            localState.arenaPrecheck = {
              ok: false,
              title: t("Phiếu không hợp lệ — Sẽ mất cọc 10%", "Invalid bid — Will forfeit 10% deposit"),
              detail: bad.map((b) => (isEn() ? b.reasonsEn : b.reasonsVi).join("; ")).join(" | ")
            };
          }
          repaint();
        };
      }

      const arSubmit = container.querySelector("#aucArenaSubmit");
      if (arSubmit) {
        arSubmit.onclick = () => {
          const round = ARENA_ROUNDS.find((r) => r.id === localState.arenaRoundId) || ARENA_ROUNDS[0];
          const resObj = evaluateArenaSubmission(round, localState.arenaIsReplay);
          localState.arenaResult = resObj;
          localState.arenaPrecheck = null;
          if (resObj.tier === "2plus" || resObj.tier === "1plus") {
            sfx.complete();
            burst(arSubmit, "var(--ok)");
          } else if (resObj.tier === "invalid") {
            sfx.wrong();
          } else {
            sfx.flip();
          }
          repaint();
        };
      }

      const arWhatIf = container.querySelector("#aucArenaWhatIfBtn");
      if (arWhatIf) {
        arWhatIf.onclick = () => {
          sfx.tap();
          localState.arenaIsReplay = true;
          localState.arenaPrecheck = null;
          repaint();
          const p1El = container.querySelector("#aucArenaP1");
          if (p1El) { p1El.focus(); p1El.select(); }
        };
      }

      const arRetry = container.querySelector("#aucArenaRetryBtn");
      if (arRetry) {
        arRetry.onclick = () => {
          sfx.flip();
          loadArenaRound(localState.arenaRoundId, false);
          repaint();
        };
      }

      const arNext = container.querySelector("#aucArenaNextBtn");
      if (arNext) {
        arNext.onclick = () => {
          sfx.flip();
          loadArenaRound(Math.min(ARENA_ROUNDS.length, localState.arenaRoundId + 1), false);
          repaint();
        };
      }

      // Step 1: Live Bid Validator
      const bindPf = (id, key) => {
        const el = container.querySelector(id);
        if (!el) return;
        el.oninput = () => {
          localState.preflight[key] = el.value;
          const out = container.querySelector("#aucPreflightOut");
          if (out) out.innerHTML = renderPreflightOutput();
        };
      };
      bindPf("#pfReserve", "reserve");
      bindPf("#pfTick", "tick");
      bindPf("#pfLot", "lot");
      bindPf("#pfReg", "registered");
      bindPf("#pfBidP", "bidPrice");
      bindPf("#pfBidQ", "bidQty");

      // Step 1: 10-question drill
      container.querySelectorAll("[data-drill-q]").forEach((btn) => {
        btn.onclick = () => {
          const qid = btn.dataset.drillQ;
          const oi = Number(btn.dataset.drillO);
          if (localState.drillPicked[qid] !== undefined) return;
          localState.drillPicked[qid] = oi;
          const q = TRAP_QUESTIONS.find((x) => x.id === qid);
          const isRight = q && oi === q.ans;
          if (isRight) {
            sfx.correct(1);
            burst(btn, "var(--ok)");
          } else {
            sfx.wrong();
          }
          const scoreNow = TRAP_QUESTIONS.reduce((s, x) => s + (localState.drillPicked[x.id] === x.ans ? 1 : 0), 0);
          const st = loadStats();
          if (scoreNow > (st.drillBest || 0)) st.drillBest = scoreNow;
          if (Object.keys(localState.drillPicked).length === TRAP_QUESTIONS.length) {
            st.drillAttempts = (st.drillAttempts || 0) + 1;
            if (scoreNow >= 8) sfx.complete();
          }
          saveStats(st);
          repaint();
        };
      });

      const drillReset = container.querySelector("#aucDrillResetBtn");
      if (drillReset) {
        drillReset.onclick = () => {
          sfx.tap();
          localState.drillPicked = {};
          repaint();
        };
      }
    }

    repaint();
  }

  function resetMemoryState() {
    cleanupOverlays();
    resetWorksheetForProblem(PRESETS[0]);
    loadPresetIntoSolver(PRESETS[0]);
    loadArenaRound(1, false);
    localState.drillPicked = {};
    localState.tab = "radar";
    localState.wbMode = "worksheet";
  }

  window.IB_AUCTION_STUDIO = {
    mount,
    cleanup: cleanupOverlays,
    startTour: startGuidedTour,
    openManual: openUserManual,
    runEngine: runAuctionEngine,
    PRESETS,
    ARENA_ROUNDS,
    TRAP_QUESTIONS,
    TOUR_STEPS,
    resetMemoryState
  };
})();
