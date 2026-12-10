/* ==========================================================================
   BAF736 · Chapter 02 Share Issuance Auction Studio (Slides 38-57)
   100% Additive & Isolated Module — Zero Side-Effects on Core Course Data
   Sub-modules:
     1. Allocation Workbench (Slide 54 Interactive Worksheet + Live Solver)
     2. 4-Round Auction Arena (Realistic 2+ / 1+ Bidding Simulator + What-If)
     3. 60s Rule Radar + 10s Live Class Bid Pre-Flight + 10-Q Trap Speed Drill
   ========================================================================== */
(function () {
  "use strict";

  const STORAGE_KEY = "ibc_auction_stats";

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
    if (abs >= 1e12) {
      return fmtDec(n / 1e12, 3) + (isEn() ? " tn VND" : " nghìn tỷ đ");
    }
    if (abs >= 1e9) {
      return fmtDec(n / 1e9, 3) + (isEn() ? " bn VND" : " tỷ đ");
    }
    if (abs >= 1e6) {
      return fmtDec(n / 1e6, 2) + (isEn() ? " mn VND" : " triệu đ");
    }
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
    // Strip common Vietnamese/English currency & share suffixes when pasting from slides/tables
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
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      return Object.assign(def, parsed && typeof parsed === "object" ? parsed : {});
    } catch (e) {
      return def;
    }
  }
  function saveStats(st) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch (e) {}
  }

  /* ---------------- Inline Vector Icons (1.5px stroke, zero emoji) ---------------- */
  const svgIco = (body, cls) =>
    `<svg class="ico ${cls || ""}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
  const ICO = {
    gavel: svgIco(`<path d="m14.5 12.5-8 8a2.119 2.119 0 1 1-3-3l8-8"/><path d="m16 16 6-6"/><path d="m8 8 6-6"/><path d="m9 7 8 8"/><path d="m21 11-8-8"/>`),
    calc: svgIco(`<rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="8.01" y2="10"/><line x1="12" y1="10" x2="12.01" y2="10"/><line x1="16" y1="10" x2="16.01" y2="10"/><line x1="8" y1="14" x2="8.01" y2="14"/><line x1="12" y1="14" x2="12.01" y2="14"/><line x1="16" y1="14" x2="16.01" y2="14"/><line x1="8" y1="18" x2="12" y2="18"/><line x1="16" y1="18" x2="16.01" y2="18"/>`),
    trophy: svgIco(`<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>`),
    shield: svgIco(`<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>`),
    check: svgIco(`<polyline points="20 6 9 17 4 12"/>`, "ico-sm"),
    x: svgIco(`<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>`, "ico-sm"),
    alert: svgIco(`<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>`, "ico-sm"),
    plus: svgIco(`<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>`, "ico-sm"),
    trash: svgIco(`<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>`, "ico-sm"),
    shuffle: svgIco(`<polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/>`, "ico-sm"),
    rotate: svgIco(`<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>`, "ico-sm"),
    eye: svgIco(`<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>`, "ico-sm"),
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

    // Aggregate per-investor check (total qty vs registeredQty, price level count & single deposit base!)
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

    // Compute exact non-duplicated per-row deposit share for each investor group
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

    // Step 1: Screen every bid row against Slides 40, 46, 47, 52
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
        reasonsVi.push("Phiếu trống / không nộp phiếu (Slide 47)");
        reasonsEn.push("Blank or unsubmitted bid form (Slide 47)");
      }
      if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(qty) || qty <= 0) {
        reasonsVi.push("Thiếu giá đặt hoặc khối lượng hợp lệ (Slide 47)");
        reasonsEn.push("Missing valid bid price or share quantity (Slide 47)");
      } else {
        if (price < cfg.reserve) {
          reasonsVi.push(`Giá đặt (${fmtInt(price)}đ) thấp hơn giá khởi điểm (${fmtInt(cfg.reserve)}đ)`);
          reasonsEn.push(`Bid price (${fmtInt(price)}) is below reserve price (${fmtInt(cfg.reserve)})`);
        }
        const priceInt = Math.round(price);
        const tickOk = Math.abs(price - priceInt) < 1e-6 && ((priceInt - cfg.reserve) % cfg.tick === 0) && (cfg.reserve % cfg.tick !== 0 || priceInt % cfg.tick === 0);
        if (!tickOk) {
          reasonsVi.push(`Vi phạm bước giá ${fmtInt(cfg.tick)}đ (${fmtDec(price, price % 1 === 0 ? 0 : 2)}đ không chia hết bước giá)`);
          reasonsEn.push(`Breaches ${fmtInt(cfg.tick)} tick-size rule (${price} is off-tick)`);
        }
        if (qty < cfg.minLot) {
          reasonsVi.push(`Khối lượng (${fmtInt(qty)}) thấp hơn mức đặt tối thiểu (${fmtInt(cfg.minLot)} CP)`);
          reasonsEn.push(`Quantity (${fmtInt(qty)}) is below minimum lot (${fmtInt(cfg.minLot)})`);
        }
        if (Math.abs(qty - Math.round(qty)) > 1e-6 || (cfg.lotStep > 1 && Math.round(qty) % cfg.lotStep !== 0)) {
          reasonsVi.push(`Khối lượng (${fmtInt(qty)}) không phải bội số của ${fmtInt(cfg.lotStep)} CP`);
          reasonsEn.push(`Quantity (${fmtInt(qty)}) is not a multiple of ${fmtInt(cfg.lotStep)}`);
        }
        if (qty > cfg.offered) {
          reasonsVi.push(`Khối lượng đặt (${fmtInt(qty)}) vượt tổng số cổ phần chào bán (${fmtInt(cfg.offered)})`);
          reasonsEn.push(`Bid quantity (${fmtInt(qty)}) exceeds total shares offered (${fmtInt(cfg.offered)})`);
        }
        if (hasExplicitReg && agg && agg.explicitReg != null && agg.totalQty > agg.explicitReg) {
          reasonsVi.push(`Tổng KL đặt (${fmtInt(agg.totalQty)}) vượt KL đã đăng ký (${fmtInt(agg.explicitReg)})`);
          reasonsEn.push(`Total bid qty (${fmtInt(agg.totalQty)}) exceeds registered qty (${fmtInt(agg.explicitReg)})`);
        }
        if (agg && agg.distinctPrices.size > cfg.maxPriceLevels) {
          reasonsVi.push(`Đặt ${agg.distinctPrices.size} mức giá, vượt tối đa ${cfg.maxPriceLevels} mức/phiếu (Slide 52)`);
          reasonsEn.push(`Submitted ${agg.distinctPrices.size} price levels, exceeding max ${cfg.maxPriceLevels}/form (Slide 52)`);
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

    // Step 2: Group valid bids by price descending
    const tierMap = new Map();
    validRows.forEach((r) => {
      if (!tierMap.has(r.price)) tierMap.set(r.price, []);
      tierMap.get(r.price).push(r);
    });
    const sortedPrices = [...tierMap.keys()].sort((a, b) => b - a);

    // Step 3 & 4: Sequential Fill & Pro-Rata + Odd-Lot Residual (Slide 49-50)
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

    // Step 5: Pay-as-bid settlement & Deposit accounting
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

    // Consolidated per-investor settlements for multi-line (Split-Bid) investors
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
     2. FOUR CANONICAL PRESET PROBLEMS (Slides 52-57 + BlueStar + Mock Class)
     ========================================================================== */
  const PRESETS = [
    {
      id: "slide52",
      codeVi: "Slide 52–56",
      codeEn: "Slide 52–56",
      titleVi: "Bài gốc Slide 52–56 (59,44 triệu CP)",
      titleEn: "Core Textbook Slide 52–56 (59.44M Shares)",
      descVi: "Đề chuẩn trong giáo trình của TS. Ngô Sỹ Nam: có bẫy bước giá (NĐT D = 71.250đ), giá cực cao vẫn hợp lệ (C = 250.000đ) và chia tỷ lệ trùng giá cuối cùng (A & H tại 67.800đ).",
      descEn: "Official HUB slide example: off-tick trap (D = 71,250), no-ceiling extreme bid (C = 250,000), and binding pro-rata tie at the margin (A & H @ 67,800).",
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
      noteVi: "Điểm mấu chốt: D bị loại vì 71.250đ không chia hết bước giá 100đ; C đặt 250.000đ vẫn hợp lệ vì không có giá trần; A & H chia 4.640.000 CP còn lại theo tỷ lệ 3:7 (1.392.000 và 3.248.000). Bình quân: 71.550,27đ.",
      noteEn: "Key traps: D fails the 100-VND tick rule; C (250,000) is valid (no ceiling); A & H split 4,640,000 remaining shares 3:7 (1,392,000 & 3,248,000). Weighted avg: 71,550.27."
    },
    {
      id: "slide57",
      codeVi: "Slide 57",
      codeEn: "Slide 57",
      titleVi: "Biến thể Slide 57 (E & F trùng 71.000đ)",
      titleEn: "Slide 57 Variant (E & F Tied @ 71,000)",
      descVi: "Câu hỏi mở rộng cuối Slide 57: điều gì xảy ra nếu cả E và F đều đặt 71.000đ? Bẫy tâm lý: trùng giá ở vùng trên KHÔNG bị chia tỷ lệ vì lượng cung còn lại vẫn đủ!",
      descEn: "Slide 57 challenge: what if both E & F bid 71,000? Trap: an upper-tier tie is non-binding when remaining supply (34.15M) exceeds combined tie demand (29.51M).",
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
      noteVi: "Sau C, K, L, G (25,29tr CP), còn 34,15tr CP >= 29,51tr (E+F) nên cả E và F đều mua trọn 100%. A & H vẫn chia 4,64tr CP tại 67.800đ. Tổng thu tăng +20,804 tỷ đ thành 4.273,752 tỷ đ; giá bình quân lên 71.900,27đ.",
      noteEn: "After C, K, L, G (25.29M), 34.15M remains >= 29.51M (E+F), so both receive 100%. Proceeds rise by +20.804B to 4,273.752B; weighted avg rises to 71,900.27."
    },
    {
      id: "bluestar",
      codeVi: "BlueStar IPO",
      codeEn: "BlueStar IPO",
      titleVi: "Bài BlueStar (Chuẩn hoá 32.475đ)",
      titleEn: "BlueStar IPO (Corrected 32,475 Avg)",
      descVi: "Bài tập tổng hợp cổ phần hoá 15 triệu CP (10tr đấu giá + 3tr chiến lược @ 90% giá bình quân + 2tr ESOP @ 15.000đ). Đính chính lỗi đáp án cũ từng ghi nhầm 32.800đ!",
      descEn: "15M-share privatization case (10M auction + 3M strategic @ 90% weighted avg + 2M ESOP @ 15,000). Fixes the widely circulated 32,800 answer-key error.",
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
      noteVi: "Lưu ý đính chính quan trọng: Tổng thu đấu giá 10tr CP = 35,5 + 70 + 85 + 90 + 44,25 = 324,75 tỷ đ -> Giá bình quân chuẩn xác là 32.475đ (KHÔNG phải 32.800đ như vài bản giải trôi nổi). Giá bán NĐT chiến lược = 90% × 32.475 = 29.227,5đ (thu 87,6825 tỷ); ESOP 2tr × 15.000 = 30 tỷ -> Tổng đợt phát hành 442,4325 tỷ đ.",
      noteEn: "Important correction: Auction proceeds = 324.75B / 10M = exactly 32,475 VND (not 32,800). Strategic (3M @ 90% = 29,227.5) = 87.6825B; ESOP (2M @ 15,000) = 30B -> Total offering 442.4325B."
    },
    {
      id: "mock1200",
      codeVi: "Bài lớp 1.200 CP",
      codeEn: "Class Drill 1,200",
      titleVi: "Bài thực hành nhanh 1.200 CP (Cọc & Thanh toán)",
      titleEn: "Fast Classroom Drill (1,200 Shares + Deposit)",
      descVi: "Sổ lệnh cỡ nhỏ 6 nhà đầu tư để bấm máy siêu tốc trong 2 phút: rèn kỹ năng lọc bước giá, chia tỷ lệ 6:4 và tính tiền cọc 10% + số tiền phải nộp thêm.",
      descEn: "Compact 6-bidder drill for 2-minute speed solving: tick screening, 6:4 pro-rata split, 10% deposit, and net cash due.",
      cfg: { offered: 1200, reserve: 10000, tick: 100, minLot: 100, lotStep: 100, depositPct: 10, maxPriceLevels: 2 },
      bids: [
        { investor: "A", price: 14200, qty: 300 },
        { investor: "B", price: 13500, qty: 400 },
        { investor: "C", price: 12700, qty: 600 },
        { investor: "D", price: 12700, qty: 400 },
        { investor: "E", price: 12000, qty: 300 },
        { investor: "F", price: 13550, qty: 100 }
      ],
      noteVi: "F đặt 13.550đ vi phạm bước giá 100đ (bị loại, mất cọc 100.000đ). Còn 500 CP tại 12.700đ chia C = 300, D = 200. NĐT C cọc 10% × 10.000 × 600 = 600.000đ, tổng mua 3.810.000đ -> nộp thêm 3.210.000đ.",
      noteEn: "F (13,550) breaches the 100 tick and forfeits 100,000 deposit. Remaining 500 @ 12,700 splits C=300, D=200. C's 10% deposit is 600,000 vs 3,810,000 purchase -> net due 3,210,000."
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
      codeVi: `Đề ngẫu nhiên #${randomSeedCounter}`,
      codeEn: `Random #${randomSeedCounter}`,
      titleVi: `Đề luyện tổng hợp ngẫu nhiên #${randomSeedCounter} (${fmtInt(offered)} CP)`,
      titleEn: `Random Trap Drill #${randomSeedCounter} (${fmtInt(offered)} Shares)`,
      descVi: "Đề sinh tự động gồm 2 phiếu bẫy quy định (sai bước giá / dưới giá khởi điểm / sai bội lô) và 1 mức giá trùng bị chia tỷ lệ (có thể xuất hiện cổ phần lẻ dồn cho NĐT đặt lớn nhất).",
      descEn: "Auto-generated drill featuring 2 invalid-bid traps and 1 binding pro-rata tie (including odd-lot residual allocation when applicable).",
      cfg: { offered, reserve, tick, minLot: lot, lotStep: lot, depositPct: 10, maxPriceLevels: 2 },
      bids: raw,
      noteVi: "Kiểm tra lần lượt: (1) Loại phiếu sai bước giá, dưới giá khởi điểm hoặc sai bội số lô -> (2) Xếp giá giảm dần -> (3) Chia pro-rata tại mức giá cuối, cộng phần cổ phần lẻ (nếu có) cho NĐT đặt KL lớn nhất tại mức giá đó.",
      noteEn: "Follow the 5 steps: Screen invalid bids -> Rank descending -> Fill sequentially -> Pro-rate binding tie (give any odd-lot shares to the largest tied bidder) -> Settle pay-as-bid."
    };
  }

  /* ==========================================================================
     3. INTERACTIVE DEMAND VS. SUPPLY SVG STEP CHART
     ========================================================================== */
  function renderDemandCurveSvg(res, highlightInvestor) {
    if (!res || !res.tiers || !res.tiers.length) {
      return `<div class="auc-chart-empty small muted">${t("Chưa có lệnh hợp lệ để vẽ đồ thị cung – cầu.", "No valid bids available to plot demand vs. supply.")}</div>`;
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
      ? `<div class="auc-chart-note small muted">${t(`Lưu ý hiển thị: Có lệnh giá cực cao (${fmtExactVnd(rawMaxP)}) được nén trục tung để dễ quan sát vùng khớp lệnh.`, `Display note: Extreme high bid (${fmtExactVnd(rawMaxP)}) capped on Y-axis so the clearing region remains legible.`)}</div>`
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
          <text x="${padL + plotW / 2}" y="${H - 5}" text-anchor="middle" class="auc-svg-title">${t("Khối lượng đặt mua tích luỹ (cổ phần)", "Cumulative Valid Demand (shares)")}</text>
          <text x="14" y="${padT + plotH / 2}" text-anchor="middle" transform="rotate(-90 14 ${padT + plotH / 2})" class="auc-svg-title">${t("Giá đặt (VND)", "Bid Price (VND)")}</text>
        </svg>
        <div class="auc-chart-legend">
          <span><i class="auc-leg-dot is-win"></i>${t("Trúng trọn khối lượng", "Fully filled")}</span>
          <span><i class="auc-leg-dot is-tie"></i>${t("Cắt biên / Chia tỷ lệ", "Marginal / Pro-rata")}</span>
          <span><i class="auc-leg-dot is-lost"></i>${t("Không trúng giá", "Unfilled")}</span>
          ${highlightInvestor ? `<span><i class="auc-leg-dot is-user"></i>${t("Lệnh của bạn", "Your bid(s)")}</span>` : ""}
        </div>
        ${outlierNote}
      </div>`;
  }

  /* ==========================================================================
     4. FOUR-ROUND AUCTION ARENA (Realistic Dynamic Demand Moods + What-If)
     ========================================================================== */
  const MOODS = [
    {
      id: "hot",
      priceShift: 1,
      qtyMult: 1.2,
      tagCls: "tag-err",
      labelVi: "Phòng nóng · Cầu mạnh (~1,7×–2,0×)",
      labelEn: "Hot Room · Heavy Demand (~1.7x–2.0x)",
      hintVi: "Nhiều nhóm đăng ký khối lượng lớn và sẵn sàng trả giá cao — giá cắt biên có xu hướng đẩy lên phía trên vùng định giá.",
      hintEn: "Many peers are bidding aggressively with heavy volume — expect the clearing price to push higher."
    },
    {
      id: "balanced",
      priceShift: 0,
      qtyMult: 1.0,
      tagCls: "tag-brand",
      labelVi: "Cân bằng · Cầu vừa (~1,35×–1,65×)",
      labelEn: "Balanced · Moderate Demand (~1.35x–1.65x)",
      hintVi: "Phân bố giá đặt khá đều quanh định giá cơ bản — cơ hội rất tốt để canh sát vùng bình quân ăn 1+ hoặc giá đáy 2+.",
      hintEn: "Bids cluster evenly around fair value — prime setup for disciplined 1+ or 2+ targeting."
    },
    {
      id: "cool",
      priceShift: -1,
      qtyMult: 0.85,
      tagCls: "tag-ok",
      labelVi: "Thận trọng · Cầu nhẹ (~1,15×–1,35×)",
      labelEn: "Cautious · Lighter Demand (~1.15x–1.35x)",
      hintVi: "Cả lớp khá dè dặt với rủi ro Winner's Curse — đừng đặt quá vống kẻo trả đắt hơn mặt bằng chung!",
      hintEn: "Classmates are cautious about Winner's Curse — avoid overpaying above a soft clearing zone."
    }
  ];

  function pickMood() {
    return MOODS[Math.floor(Math.random() * MOODS.length)];
  }
  function snapToStep(val, step, minVal) {
    const snapped = Math.round(val / step) * step;
    return Math.max(minVal, snapped);
  }
  function randDelta(step, maxSteps) {
    return (Math.floor(Math.random() * (maxSteps * 2 + 1)) - maxSteps) * step;
  }

  const ARENA_ROUNDS = [
    {
      id: 1,
      badgeVi: "Vòng 1 · Cơ bản",
      badgeEn: "Round 1 · Basics",
      titleVi: "Làm quen Đấu giá Pay-as-Bid & Tránh Winner's Curse",
      titleEn: "Pay-as-Bid Mechanics & Avoiding Winner's Curse",
      storyVi: "Doanh nghiệp chào bán 10.000 CP với giá khởi điểm 20.000đ. Có 10 sinh viên khác cùng nộp phiếu kín. Định giá tham chiếu cơ bản nằm quanh 25.500–31.500đ.",
      storyEn: "Issuer offers 10,000 shares at 20,000 VND reserve. 10 classmates submit sealed bids. Baseline fair-value reference spans 25,500–31,500 VND.",
      tipVi: "Chiến thuật: Đọc tín hiệu cầu của phòng đấu giá bên dưới rồi tự chọn giá! Đặt quá cao (ví dụ 36.000đ) sẽ dính Winner's Curse (trả đắt hơn bình quân = 0 điểm cộng). Hãy canh vùng biên để ăn 1+ hoặc 2+.",
      tipEn: "Tactic: Read the room demand mood below and choose your own bid! Overbidding triggers Winner's Curse (0 bonus). Aim below the weighted average (1+) or right on the cutoff (2+).",
      cfg: { offered: 10000, reserve: 20000, tick: 100, minLot: 100, lotStep: 100, depositPct: 10, maxPriceLevels: 1 },
      userRegisteredCap: 1500,
      placeholderP1Vi: "VD: 26.000 – 31.000",
      placeholderP1En: "e.g. 26,000 – 31,000",
      neutralHint: { p1: 29500, q1: 1000 },
      allowSplit: false,
      generateSession() {
        const mood = pickMood();
        const pBias = mood.priceShift * 1200;
        const qS = (q) => snapToStep(q * mood.qtyMult + randDelta(100, 2), 100, 500);
        const pS = (p) => snapToStep(p + pBias + randDelta(100, 3), 100, 20000);
        const peers = [
          { investor: "Minh (FOMO)", persona: t("Sợ trượt hàng, đặt rất cao", "FOMO high bidder"), price: pS(36200), qty: qS(1000) },
          { investor: "Huy (Quỹ nội)", persona: t("Tổ chức đặt lớn chắc suất", "Institutional whale"), price: pS(32400), qty: qS(2100) },
          { investor: "Trang (Chắc tay)", persona: t("Đặt trên vùng trung vị", "Safe above-median"), price: pS(30300), qty: qS(1500) },
          { investor: "Khang (Phân tích)", persona: t("Định giá sát P/E ngành", "Valuation analyst"), price: pS(29100), qty: qS(1600) },
          { investor: "Vy (Cân bằng)", persona: t("Săn 1+ dưới bình quân", "1+ hunter"), price: pS(28000), qty: qS(1400) },
          { investor: "Nam (Thận trọng)", persona: t("Đặt vùng biên cầu", "Marginal region"), price: pS(27200), qty: qS(1500) },
          { investor: "Linh (Săn đáy)", persona: t("Săn 2+ sát biên", "2+ bottom hunter"), price: pS(26400), qty: qS(1500) },
          { investor: "Đức (Giá mềm)", persona: t("Trả giá thấp giữ vốn", "Conservative"), price: pS(25200), qty: qS(1400) },
          { investor: "Thảo (Sát sàn)", persona: t("Đặt gần giá khởi điểm", "Floor hugger"), price: pS(23200), qty: qS(1600) },
          { investor: "Tuấn (Thử vận may)", persona: t("Đặt sát khởi điểm", "Bottom fisher"), price: pS(21200), qty: qS(1400) }
        ];
        return { mood, peers };
      }
    },
    {
      id: 2,
      badgeVi: "Vòng 2 · Bẫy quy định",
      badgeEn: "Round 2 · Rule Traps",
      titleVi: "Kiểm soát Phiếu hợp lệ · Bước giá 500đ · Lô 200 CP & Mất cọc 10%",
      titleEn: "Strict Bid Validator · 500 Tick · 200 Lot & 10% Deposit Forfeit",
      storyVi: "Thầy đổi thể lệ gắt hơn! Chào bán 12.000 CP, giá khởi điểm 30.500đ, BƯỚC GIÁ 500đ, LÔ TỐI THIỂU & BỘI SỐ 200 CP, cọc 10% theo giá khởi điểm. Định giá quanh 34.000–39.500đ; bạn đăng ký tối đa 1.600 CP.",
      storyEn: "Stricter rules! 12,000 shares offered, 30,500 reserve, 500-VND TICK SIZE, 200-SHARE LOT MULTIPLE, 10% deposit at reserve. Fair value ~34,000–39,500; registered cap is 1,600 shares.",
      tipVi: "Cảnh giác cực độ: Đặt 35.200đ (sai bước 500đ), 500 CP (không chia hết 200), 30.000đ (dưới khởi điểm) hoặc 1.800 CP (vượt đăng ký) sẽ bị LOẠI PHIẾU và TỊCH THU 10% TIỀN CỌC ngay lập tức!",
      tipEn: "Stay sharp: 35,200 (off 500 tick), 500 shares (not multiple of 200), < 30,500, or > 1,600 registered will INVALIDATE your form and FORFEIT your 10% deposit!",
      cfg: { offered: 12000, reserve: 30500, tick: 500, minLot: 200, lotStep: 200, depositPct: 10, maxPriceLevels: 1 },
      userRegisteredCap: 1600,
      placeholderP1Vi: "Bội 500đ · VD: 34.500 – 38.500",
      placeholderP1En: "500 tick · e.g. 34,500 – 38,500",
      neutralHint: { p1: 37000, q1: 1200 },
      allowSplit: false,
      generateSession() {
        const mood = pickMood();
        const pBias = mood.priceShift * 1000;
        const qS = (q) => snapToStep(q * mood.qtyMult + randDelta(200, 1), 200, 600);
        const pS = (p) => snapToStep(p + pBias + randDelta(500, 1), 500, 30500);
        const peers = [
          { investor: "Bảo (Đặt gấp)", persona: t("Đặt cao bất chấp", "Aggressive"), price: pS(44500), qty: qS(1400) },
          { investor: "Quân (Quỹ ngoại)", persona: t("Tổ chức gom mạnh", "Foreign fund"), price: pS(40000), qty: qS(2400) },
          { investor: "Ngọc (An toàn)", persona: t("Ưu tiên chắc suất", "Safe bidder"), price: pS(38000), qty: qS(2000) },
          { investor: "Phúc (Nhầm bước giá)", persona: t("Bẫy! Đặt lẻ 250đ bị loại", "Trap: off-tick 250"), price: 37250, qty: 1200 },
          { investor: "Chi (Phân tích)", persona: t("Đặt sát vùng bình quân", "Near average"), price: pS(36500), qty: qS(2000) },
          { investor: "Hòa (Biên cầu)", persona: t("Nhắm vùng 1+", "1+ region"), price: pS(35500), qty: qS(2000) },
          { investor: "Mai (Săn 2+)", persona: t("Đặt sát đáy trúng", "2+ hunter"), price: pS(34500), qty: qS(1800) },
          { investor: "Sơn (Nhầm lô 300)", persona: t("Bẫy! Sai bội lô 200 CP", "Trap: wrong lot multiple"), price: 36000, qty: 300 },
          { investor: "An (Thấp)", persona: t("Đặt dưới vùng cắt", "Below clearing"), price: pS(33000), qty: qS(1800) },
          { investor: "Hằng (Sát sàn)", persona: t("Đặt đúng giá khởi điểm", "At reserve"), price: 30500, qty: qS(2000) }
        ];
        return { mood, peers };
      }
    },
    {
      id: 3,
      badgeVi: "Vòng 3 · Trùng giá",
      badgeEn: "Round 3 · Ties & +1 Tick",
      titleVi: "Đám đông Trùng giá Số tròn & Chiến thuật +1 Bước giá",
      titleEn: "Round-Number Tie Clusters & The +1 Tick Edge",
      storyVi: "Chào bán 15.000 CP, khởi điểm 25.000đ, bước giá 100đ, lô 100 CP. Tâm lý lớp học dồn dày vào các mốc số tròn (32.000đ, 30.000đ) — rất dễ xảy ra chia tỷ lệ pro-rata ngay tại số tròn!",
      storyEn: "15,000 shares offered, 25,000 reserve, 100 tick, 100 lot. Classmates crowd heavily onto round numbers (32,000 & 30,000), triggering binding pro-rata ties.",
      tipVi: "Mẹo thực chiến: Nếu dự đoán đám đông kẹt ở số tròn (như 30.000đ), đặt nhích +1 bước giá (30.100đ) giúp bạn vượt lên TRƯỚC toàn bộ nhóm trùng giá để khớp 100% — hoặc đặt đúng số tròn để săn 2+ kèm rủi ro chia tỷ lệ!",
      tipEn: "Pro tip: Bidding +1 tick above a crowded round price (30,100 vs 30,000) leaps ahead of the tie for 100% fill; bidding the round price hunts 2+ with pro-rata risk.",
      cfg: { offered: 15000, reserve: 25000, tick: 100, minLot: 100, lotStep: 100, depositPct: 10, maxPriceLevels: 1 },
      userRegisteredCap: 2000,
      placeholderP1Vi: "VD: 29.500 – 33.000 (thử +100đ)",
      placeholderP1En: "e.g. 29,500 – 33,000 (try +100)",
      neutralHint: { p1: 31500, q1: 1500 },
      allowSplit: false,
      generateSession() {
        const mood = pickMood();
        // Shift round cluster cleanly: cool -> 29,000/31,000; balanced -> 30,000/32,000; hot -> 31,000/33,000
        const clusterLow = 30000 + mood.priceShift * 1000;
        const clusterHigh = clusterLow + 2000;
        const qS = (q) => snapToStep(q * (0.95 + Math.random() * 0.15), 100, 1000);
        const peers = [
          { investor: "Long (Đặt vống)", persona: t("Sợ lỡ kèo, đặt rất cao", "High overbidder"), price: clusterHigh + 9000, qty: qS(1200) },
          { investor: "Phương (Quỹ)", persona: t("Đặt số tròn cao", "Round-number fund"), price: clusterHigh + 3000, qty: qS(2700) },
          { investor: "Tài (Trùng số tròn)", persona: t(`Đám đông mốc ${fmtInt(clusterHigh)}`, `${fmtInt(clusterHigh)} cluster`), price: clusterHigh, qty: qS(2400) },
          { investor: "Nhung (Trùng số tròn)", persona: t(`Đám đông mốc ${fmtInt(clusterHigh)}`, `${fmtInt(clusterHigh)} cluster`), price: clusterHigh, qty: qS(2000) },
          { investor: "Hiếu (Nhích +100)", persona: t("Mẹo +1 bước giá", "+1 tick strategist"), price: clusterLow + 100, qty: qS(1700) },
          { investor: "Kiên (Trùng đáy)", persona: t(`Đám đông mốc ${fmtInt(clusterLow)}`, `${fmtInt(clusterLow)} tie cluster`), price: clusterLow, qty: qS(2200) },
          { investor: "Yến (Trùng đáy)", persona: t(`Đám đông mốc ${fmtInt(clusterLow)}`, `${fmtInt(clusterLow)} tie cluster`), price: clusterLow, qty: qS(1900) },
          { investor: "Dũng (Trùng đáy)", persona: t(`Đám đông mốc ${fmtInt(clusterLow)}`, `${fmtInt(clusterLow)} tie cluster`), price: clusterLow, qty: qS(1800) },
          { investor: "Hà (Thấp hơn)", persona: t("Đặt dưới nhóm trùng", "Below tie"), price: clusterLow - 1000, qty: qS(1900) },
          { investor: "Vinh (Cẩn trọng)", persona: t("Đặt thấp giữ vốn", "Low bid"), price: Math.max(25000, clusterLow - 2500), qty: qS(1500) },
          { investor: "Tâm (Sai bước giá)", persona: t("Bẫy! Lẻ 50đ bị loại", "Trap: off-tick"), price: clusterLow + 1250, qty: 1000 }
        ];
        return { mood, peers };
      }
    },
    {
      id: 4,
      badgeVi: "Vòng 4 · Split-Bid",
      badgeEn: "Round 4 · Split-Bid",
      titleVi: "Đòn Quyết định: Chia 2 Mức giá trên 1 Phiếu (Slide 52)",
      titleEn: "Master Strategy: 2 Price Levels on 1 Bid Form (Slide 52)",
      storyVi: "Đấu trường chung kết! Chào bán 20.000 CP, khởi điểm 30.000đ, bước giá 100đ, lô 100 CP. Thể lệ Slide 52 cho phép ghi TỐI ĐA 2 MỨC GIÁ trên cùng 1 phiếu (tổng KL1 + KL2 <= 2.000 CP đã đăng ký). Định giá vùng 33.500–40.500đ.",
      storyEn: "Final round! 20,000 shares offered, 30,000 reserve, 100 tick, 100 lot. Slide 52 allows up to 2 PRICE LEVELS on one bid form (Q1 + Q2 <= 2,000 registered). Fair value ~33,500–40,500.",
      tipVi: "Chiến thuật 'Hai chân': Chia tổng 2.000 CP thành Lệnh 1 an toàn (dưới bình quân để khoá chắc 1+) và Lệnh 2 sâu hơn (để săn mốc 2+ mà không sợ trắng tay!). Lưu ý tổng tiền cọc 10% vẫn chỉ tính một lần trên 2.000 CP đăng ký.",
      tipEn: "Dual-leg tactic: Split your 2,000 shares into a safe Leg 1 (locking in 1+) and a deeper Leg 2 (hunting 2+ with downside protection). Deposit is charged once on your 2,000 registered shares.",
      cfg: { offered: 20000, reserve: 30000, tick: 100, minLot: 100, lotStep: 100, depositPct: 10, maxPriceLevels: 2 },
      userRegisteredCap: 2000,
      placeholderP1Vi: "Mức 1 an toàn · VD: 36.000 – 38.000",
      placeholderP1En: "Safe Leg 1 · e.g. 36,000 – 38,000",
      placeholderP2Vi: "Mức 2 săn đáy · VD: 33.500 – 35.500",
      placeholderP2En: "Deep Leg 2 · e.g. 33,500 – 35,500",
      neutralHint: { p1: 37500, q1: 1200, p2: 34500, q2: 800 },
      allowSplit: true,
      generateSession() {
        const mood = pickMood();
        const pBias = mood.priceShift * 1200;
        const qS = (q) => snapToStep(q * mood.qtyMult + randDelta(100, 2), 100, 1000);
        const pS = (p) => snapToStep(p + pBias + randDelta(100, 3), 100, 30000);
        const peers = [
          { investor: "Đại gia A", persona: t("Đặt vống kéo bình quân lên", "Extreme high bid lifts avg"), price: pS(54500), qty: qS(1500) },
          { investor: "Quỹ Beta", persona: t("Tổ chức đặt lớn", "Institutional"), price: pS(41000), qty: qS(3000) },
          { investor: "Nhóm C", persona: t("Chắc suất vùng cao", "High safe"), price: pS(39200), qty: qS(2700) },
          { investor: "Nhóm D", persona: t("Sát vùng bình quân", "Near avg"), price: pS(37700), qty: qS(2800) },
          { investor: "Nhóm E", persona: t("Săn 1+ dưới TB", "1+ bidder"), price: pS(36400), qty: qS(2500) },
          { investor: "Nhóm F", persona: t("Vùng trung thấp", "Mid-low"), price: pS(35500), qty: qS(2400) },
          { investor: "Nhóm G", persona: t("Vùng cắt biên", "Clearing zone"), price: pS(34700), qty: qS(2400) },
          { investor: "Nhóm H", persona: t("Săn đáy 2+", "2+ hunter"), price: pS(34000), qty: qS(2500) },
          { investor: "Nhóm I", persona: t("Thấp hơn biên", "Below cutoff"), price: pS(32800), qty: qS(2300) },
          { investor: "Nhóm K", persona: t("Sát sàn khởi điểm", "Floor hugger"), price: 31000, qty: qS(2100) },
          { investor: "Nhóm L (Lỗi)", persona: t("Bẫy! Lẻ 50đ sai bước giá", "Trap: off-tick"), price: 36450, qty: 1500 }
        ];
        return { mood, peers };
      }
    }
  ];

  /* ==========================================================================
     5. 10-QUESTION REGULATION TRAP SPEED DRILL (Grounded in Slides 38-57 & 174-176)
     ========================================================================== */
  const TRAP_QUESTIONS = [
    {
      id: "AUC-01",
      src: "Slide Ch.2 · Q5 (tr. 174)",
      qVi: "Trong thực tiễn IPO cổ phần hoá doanh nghiệp nhà nước tại Việt Nam, cơ chế định giá nào được sử dụng rộng rãi nhất?",
      qEn: "Which pricing mechanism has been widely used in Vietnam for SOE IPOs?",
      optsVi: [
        "A. Dựng sổ (Book-building)",
        "B. Đấu giá cổ phần (Auction)",
        "C. Chào bán giá cố định không cạnh tranh (Fixed-price offering)",
        "D. Chào bán riêng lẻ thuần tuý (Pure private placement)"
      ],
      optsEn: [
        "A. Book-building",
        "B. Auction",
        "C. Fixed-price offering",
        "D. Pure private placement"
      ],
      ans: 1,
      explVi: "Đáp án đúng là B (Đấu giá / Auction). Theo Slide Chương 2 (tr. 37 & Q5 tr. 174), đấu giá công khai qua Sở GDCK là phương thức định giá phổ biến trong cổ phần hoá DNNN tại Việt Nam.",
      explEn: "Correct: B (Auction). Per Ch.2 Slides (p. 37 & Q5 p. 174), public share auctions have been widely used in Vietnam's SOE equitizations."
    },
    {
      id: "AUC-02",
      src: "Slide Ch.2 · tr. 37 & Q6 (tr. 175)",
      qVi: "Điểm khác biệt cốt lõi giữa phân bổ theo Dựng sổ (Book-building) và Đấu giá cổ phần (Auction) là gì?",
      qEn: "What is the key difference in pricing/allocation between Book-building and a Share Auction?",
      optsVi: [
        "A. Dựng sổ thu theo giá đặt từng NĐT; Đấu giá thu theo 1 giá chung",
        "B. Cả hai phương thức đều thu cùng 1 mức giá thanh toán duy nhất",
        "C. Dựng sổ ấn định 1 mức giá chung; Đấu giá mỗi NĐT trúng trả đúng mức giá mình đã đặt (pay-as-bid)",
        "D. Đấu giá luôn có giá trần, còn Dựng sổ không có giá khởi điểm"
      ],
      optsEn: [
        "A. Book-building is pay-as-bid; Auction uses a single clearing price",
        "B. Both methods use a single uniform clearing price",
        "C. Book-building sets a single clearing price; Auction is pay-as-bid (each winner pays their own winning bid)",
        "D. Auction enforces a strict price ceiling whereas book-building has no floor"
      ],
      ans: 2,
      explVi: "Đáp án C. Trong đấu giá cổ phần (Slide 37, 50, Q6 tr. 175), mỗi NĐT trúng giá thanh toán đúng giá đặt của chính mình — đây chính là lý do xuất hiện rủi ro Winner's Curse nếu đặt quá cao.",
      explEn: "Correct: C. In a share auction (Slides 37, 50, Q6 p. 175), each successful investor pays their own winning bid price (pay-as-bid), unlike book-building's uniform clearing price."
    },
    {
      id: "AUC-03",
      src: "Slide Ch.2 · Q7 (tr. 176)",
      qVi: "Còn lại 90.000 cổ phần tại mức giá trúng thấp nhất. Nhà đầu tư X đặt mua 200.000 CP và Nhà đầu tư Y đặt mua 100.000 CP cùng tại mức giá đó. Nhà đầu tư X được phân bổ bao nhiêu cổ phần?",
      qEn: "90,000 shares remain at the lowest winning price. Investor X bid for 200,000 shares and Investor Y bid for 100,000 shares at that price. How many shares does X receive?",
      optsVi: [
        "A. 60.000 cổ phần",
        "B. 45.000 cổ phần",
        "C. 90.000 cổ phần",
        "D. 30.000 cổ phần"
      ],
      optsEn: [
        "A. 60,000 shares",
        "B. 45,000 shares",
        "C. 90,000 shares",
        "D. 30,000 shares"
      ],
      ans: 0,
      explVi: "Đáp án A. Áp dụng công thức chia tỷ lệ Slide 49: Q_X = 90.000 × 200.000 / (200.000 + 100.000) = 90.000 × 2/3 = 60.000 CP (và Y nhận 30.000 CP).",
      explEn: "Correct: A. Pro-rata formula (Slide 49): Q_X = 90,000 × 200,000 / 300,000 = 60,000 shares (Y gets 30,000)."
    },
    {
      id: "AUC-04",
      src: "Slide Ch.2 · tr. 47 & 53",
      qVi: "Trong ví dụ Slide 53 (giá khởi điểm 30.500đ, bước giá 100đ), vì sao phiếu của NĐT D (71.250đ · 150.000 CP) bị loại dù giá đặt cao hơn nhiều so với giá khởi điểm?",
      qEn: "In the Slide 53 example (reserve 30,500; tick 100), why is Investor D's bid (71,250 · 150,000 shares) rejected even though it is well above the reserve price?",
      optsVi: [
        "A. Vì vượt quá giá trần quy định của phiên đấu giá",
        "B. Vì khối lượng 150.000 CP không phải bội số của 100",
        "C. Vì 71.250đ vi phạm quy định bước giá 100đ (lẻ 50đ)",
        "D. Vì NĐT D nộp phiếu trễ hơn các NĐT khác"
      ],
      optsEn: [
        "A. It exceeds the auction price ceiling",
        "B. 150,000 shares is not a multiple of 100",
        "C. 71,250 breaches the 100-VND tick-size rule",
        "D. Investor D submitted after other bidders"
      ],
      ans: 2,
      explVi: "Đáp án C. Bước giá là 100đ nên mọi mức giá hợp lệ phải chia hết cho 100đ. Giá 71.250đ lẻ 50đ -> vi phạm quy định bước giá (Slide 47), bị loại ngay ở Bước 1 và mất tiền cọc!",
      explEn: "Correct: C. With a 100-VND tick size, 71,250 is off-tick -> invalidated in Step 1 (Slide 47) and forfeits deposit."
    },
    {
      id: "AUC-05",
      src: "Slide Ch.2 · tr. 53–56",
      qVi: "Cũng trong ví dụ Slide 53 (khởi điểm 30.500đ, bước giá 100đ), NĐT C đặt mua 290.000 CP với giá cực cao 250.000đ. Phiếu của NĐT C được xử lý thế nào?",
      qEn: "In the same Slide 53 auction (reserve 30,500; tick 100), Investor C bids 250,000 VND for 290,000 shares. How is C's bid treated?",
      optsVi: [
        "A. Bị loại vì quá cao bất thường so với mặt bằng chung",
        "B. Hợp lệ và được phân bổ đầu tiên trọn 290.000 CP, phải trả đúng 250.000đ/CP",
        "C. Hợp lệ nhưng chỉ phải thanh toán theo giá bình quân 71.550đ/CP",
        "D. Hợp lệ nhưng chỉ phải thanh toán theo giá trúng thấp nhất 67.800đ/CP"
      ],
      optsEn: [
        "A. Rejected as an abnormal outlier",
        "B. Valid, filled first in full (290,000 shares), and pays 250,000/share",
        "C. Valid, but pays only the 71,550 weighted average price",
        "D. Valid, but pays only the 67,800 lowest winning price"
      ],
      ans: 1,
      explVi: "Đáp án B. Đấu giá cổ phần KHÔNG có giá trần! Giá 250.000đ >= 30.500đ và chia hết cho 100đ nên hoàn toàn hợp lệ, được ưu tiên phân bổ đầu tiên và trả đủ 250.000đ × 290.000 = 72,5 tỷ đ.",
      explEn: "Correct: B. Share auctions have no price ceiling. 250,000 meets reserve & tick rules, fills first, and pays 250,000 per share (pay-as-bid)."
    },
    {
      id: "AUC-06",
      src: "Slide Ch.2 · tr. 57",
      qVi: "Xét biến thể Slide 57: Nếu cả E (10.000.000 CP) và F (19.510.000 CP) cùng đặt giá 71.000đ, khi trước đó đã phân bổ 25.290.000 CP trong tổng cung 59.440.000 CP, có phải chia tỷ lệ pro-rata cho E và F không?",
      qEn: "Slide 57 variant: If both E (10M) and F (19.51M) bid 71,000 when 25.29M of 59.44M shares have been allocated, do E and F get pro-rated?",
      optsVi: [
        "A. Có, vì cứ 2 NĐT trùng giá là bắt buộc phải chia tỷ lệ",
        "B. Không, vì lượng CP còn lại (34,15 triệu) >= tổng cầu của E & F (29,51 triệu) nên cả hai trúng trọn 100%",
        "C. Ưu tiên NĐT nộp phiếu sớm hơn giữa E và F",
        "D. Ưu tiên F vì F đặt khối lượng lớn hơn E"
      ],
      optsEn: [
        "A. Yes, any tied price always requires pro-rata splitting",
        "B. No, because remaining supply (34.15M) >= E+F demand (29.51M), so both fill 100%",
        "C. Prioritize whichever of E or F submitted first",
        "D. Prioritize F solely because F bid a larger quantity"
      ],
      ans: 1,
      explVi: "Đáp án B. Đây là bẫy cực hay ở Slide 57! Chỉ chia tỷ lệ pro-rata khi tổng KL đặt tại mức giá trùng VƯỢT QUÁ lượng CP còn lại. Ở đây 34,15tr >= 29,51tr nên E và F đều khớp 100%.",
      explEn: "Correct: B. Pro-rata only applies when tied demand EXCEEDS remaining supply. Here 34.15M >= 29.51M (non-binding tie), so both fill in full."
    },
    {
      id: "AUC-07",
      src: "Slide Ch.2 · tr. 50",
      qVi: "Khi chia tỷ lệ pro-rata tại mức giá trúng thấp nhất phát sinh số cổ phần lẻ (odd-lot residual), quy định phân bổ số cổ phần lẻ đó cho ai?",
      qEn: "When pro-rata allocation at the lowest winning price produces odd-lot residual shares, who receives them?",
      optsVi: [
        "A. Huỷ bỏ không bán số cổ phần lẻ đó",
        "B. Giao cho nhà đầu tư nộp phiếu sớm nhất tại mức giá đó",
        "C. Giao cho nhà đầu tư có khối lượng đặt mua lớn nhất tại mức giá trùng đó",
        "D. Chia đều cho tất cả nhà đầu tư tham gia đấu giá"
      ],
      optsEn: [
        "A. Cancelled and left unsold",
        "B. Awarded to the earliest bidder at that price",
        "C. Awarded to the investor with the largest bid quantity at that tied price",
        "D. Split evenly across all auction participants"
      ],
      ans: 2,
      explVi: "Đáp án C. Theo nguyên tắc phân bổ Slide 50, cổ phần lẻ (nếu có) được phân bổ cho nhà đầu tư có khối lượng đặt mua lớn nhất tại chính mức giá trùng đó.",
      explEn: "Correct: C. Per Slide 50, odd-lot shares (if any) are awarded to the investor with the largest bid quantity at that tied price."
    },
    {
      id: "AUC-08",
      src: "Slide Ch.2 · tr. 40 & 45",
      qVi: "Nhà đầu tư đăng ký mua 1.000 CP (giá khởi điểm 20.000đ) và đặt phiếu hợp lệ với giá 26.000đ, nhưng giá trúng thấp nhất là 28.000đ nên NĐT không trúng CP nào. Tiền đặt cọc 10% được tính và xử lý thế nào?",
      qEn: "An investor registers for 1,000 shares (reserve 20,000) and submits a valid bid at 26,000, but loses because the cutoff is 28,000. How is the 10% deposit calculated and handled?",
      optsVi: [
        "A. Cọc 2.600.000đ (10% theo giá đặt) và bị tịch thu do không trúng",
        "B. Cọc 2.000.000đ (10% theo giá khởi điểm) và được hoàn trả đầy đủ vì phiếu hợp lệ",
        "C. Cọc 2.000.000đ và bị tịch thu 50%",
        "D. Cọc 2.800.000đ (10% theo giá trúng thấp nhất) và được hoàn trả"
      ],
      optsEn: [
        "A. 2,600,000 (10% of bid price) and forfeited",
        "B. 2,000,000 (10% of reserve price) and refunded in full since the bid was valid",
        "C. 2,000,000 and 50% forfeited",
        "D. 2,800,000 (10% of cutoff price) and refunded"
      ],
      ans: 1,
      explVi: "Đáp án B. Tiền cọc 10% luôn tính theo GIÁ KHỞI ĐIỂM × KL đăng ký (10% × 20.000 × 1.000 = 2.000.000đ). Đặt phiếu hợp lệ mà không trúng giá thì KHÔNG vi phạm quy chế -> được hoàn cọc 100%!",
      explEn: "Correct: B. The 10% deposit is always based on Reserve Price × Registered Qty (2,000,000). Valid unsuccessful bidders get a 100% refund — forfeiture only applies to rule breaches."
    },
    {
      id: "AUC-09",
      src: "Slide Ch.2 · tr. 40, 46, 47",
      qVi: "Trường hợp nào sau đây KHÔNG bị loại phiếu và KHÔNG bị mất tiền đặt cọc?",
      qEn: "Which of the following does NOT invalidate a bid form or forfeit the deposit?",
      optsVi: [
        "A. Đã đăng ký mua 1.000 CP nhưng ghi trên phiếu đấu giá 1.200 CP",
        "B. Đã đăng ký mua nhưng không nộp phiếu đấu giá hoặc nộp phiếu trắng",
        "C. Đặt 2 mức giá khác nhau trên cùng 1 phiếu (thể lệ cho tối đa 2 mức), tổng KL <= KL đã đăng ký, đều >= giá khởi điểm và đúng bước giá",
        "D. Trúng đấu giá nhưng từ chối nộp tiền mua số cổ phần trúng"
      ],
      optsEn: [
        "A. Registering for 1,000 shares but bidding for 1,200 shares",
        "B. Registering but failing to submit a bid or submitting a blank form",
        "C. Submitting 2 valid price levels on one form (when max 2 allowed) with total qty <= registered qty",
        "D. Winning shares but refusing to take up and pay for awarded shares"
      ],
      ans: 2,
      explVi: "Đáp án C. Cả A, B, D đều là hành vi vi phạm quy chế đấu giá (Slide 40 & 47) dẫn tới mất cọc. Đặt tối đa 2 mức giá hợp lệ với tổng KL <= KL đăng ký (như thể lệ Slide 52) là hoàn toàn hợp lệ và là chiến thuật rất thông minh!",
      explEn: "Correct: C. A, B, and D all breach auction rules (Slides 40 & 47) and trigger deposit forfeiture. Splitting across up to 2 valid price levels within registered qty (Slide 52) is completely valid."
    },
    {
      id: "AUC-10",
      src: "Slide Ch.2 · tr. 50 & 56",
      qVi: "Sau khi đấu giá phân bổ hết 10.000.000 CP thu tổng cộng 324,75 tỷ đồng (giá trúng thấp nhất 29.500đ, giá trúng cao nhất 35.500đ), 'giá đấu giá thành công bình quân' là bao nhiêu?",
      qEn: "After an auction allocates all 10,000,000 shares for total proceeds of 324.75 billion VND (lowest win 29,500; highest win 35,500), what is the weighted average successful price?",
      optsVi: [
        "A. 32.500đ (trung bình cộng giá cao nhất và thấp nhất)",
        "B. 32.475đ (tổng giá trị trúng đấu giá / tổng số cổ phần trúng)",
        "C. 29.500đ (bằng giá trúng thấp nhất)",
        "D. 32.800đ (làm tròn lên theo bước giá)"
      ],
      optsEn: [
        "A. 32,500 (simple midpoint of highest and lowest winning price)",
        "B. 32,475 (total successful proceeds / total shares allocated)",
        "C. 29,500 (equal to lowest winning price)",
        "D. 32,800 (rounded upward)"
      ],
      ans: 1,
      explVi: "Đáp án B. Giá thành công bình quân LUÔN là trung bình gia quyền theo khối lượng trúng: Tổng tiền thu / Tổng CP trúng = 324.750.000.000 / 10.000.000 = 32.475đ (không phải trung bình cộng đơn giản của cao nhất & thấp nhất!).",
      explEn: "Correct: B. Weighted average successful price is always Total Proceeds / Total Allocated Shares = 324.75B / 10M = 32,475 VND — never a simple midpoint."
    }
  ];

  /* ==========================================================================
     6. MODULE INTERNAL UI STATE (Isolated from Core App State)
     ========================================================================== */
  function clonePreset(p) {
    return {
      id: p.id,
      codeVi: p.codeVi || p.code || "",
      codeEn: p.codeEn || p.code || "",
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
    tab: "workbench",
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

    // Live Solver state
    solverCfg: Object.assign({}, PRESETS[0].cfg),
    solverBids: PRESETS[0].bids.map((b, i) => ({ id: "s" + i, investor: b.investor, price: String(b.price), qty: String(b.qty), registeredQty: "" })),
    solverNextId: 50,
    solverPasteOpen: false,
    solverPasteText: "",
    solverExtra: PRESETS[0].extraTranches || null,

    // Arena state (starts empty — zero giveaway answers!)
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
    arenaIsWhatIf: false,

    // Rule Radar + 10s Live Class Pre-Flight Checker
    preflight: {
      reserve: "30500",
      tick: "100",
      lot: "100",
      registered: "1000",
      bidPrice: "35000",
      bidQty: "1000"
    },
    drillPicked: {}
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
    localState.arenaIsWhatIf = false;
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
     7. SHARED RENDERERS (5-Step Walkthrough + Allocation & Settlement Table)
     ========================================================================== */
  function renderFiveStepBreakdown(res, extraTranches) {
    const invTxt = res.invalidRows.length
      ? res.invalidRows.map((r) => `<b>${esc(r.investor)}</b> (${esc(isEn() ? r.reasonsEn[0] : r.reasonsVi[0])})`).join("; ")
      : t("Không có phiếu vi phạm — 100% phiếu hợp lệ.", "No invalid bids — 100% of forms are valid.");

    const tierOrderTxt = res.tiers.map((tr) => `${tr.rows.map((r) => esc(r.investor)).join("+")} (${fmtInt(tr.price)})`).join(" → ");

    const bindingTier = res.tiers.find((tr) => tr.tieType === "binding");
    const nonBindingTies = res.tiers.filter((tr) => tr.tieType === "non-binding");
    const partialTier = res.tiers.find((tr) => tr.tieType === "single-partial");

    let step4Txt = t("Không có mức giá nào bị cắt biên hay trùng giá phải chia tỷ lệ.", "No binding tie or partial fill occurred.");
    if (bindingTier) {
      const parts = bindingTier.rows.map((r) => {
        const base = `${esc(r.investor)}: ${fmtInt(bindingTier.remBefore)} × ${fmtInt(r.qty)} / ${fmtInt(bindingTier.tierQty)} = <b>${fmtInt(r.allocated)} CP</b>`;
        return r.oddLotBonus > 0 ? `${base} (+${fmtInt(r.oddLotBonus)} ${t("CP lẻ cho KL lớn nhất", "odd-lot to largest bidder")})` : base;
      }).join(" · ");
      step4Txt = `${t(`Trùng giá tại mức cắt biên ${fmtExactVnd(bindingTier.price)}: còn ${fmtInt(bindingTier.remBefore)} CP nhưng tổng cầu nhóm trùng là ${fmtInt(bindingTier.tierQty)} CP -> Chia pro-rata:`, `Binding tie @ ${fmtExactVnd(bindingTier.price)}: ${fmtInt(bindingTier.remBefore)} left vs ${fmtInt(bindingTier.tierQty)} demanded -> Pro-rata:`)} ${parts}.`;
    } else if (partialTier) {
      const r = partialTier.rows[0];
      step4Txt = t(
        `Không trùng giá ở mức biên: NĐT <b>${esc(r.investor)}</b> tại ${fmtExactVnd(partialTier.price)} đặt ${fmtInt(r.qty)} CP, nhận trọn phần còn lại <b>${fmtInt(r.allocated)} CP</b>.`,
        `Single marginal bidder: <b>${esc(r.investor)}</b> @ ${fmtExactVnd(partialTier.price)} bid ${fmtInt(r.qty)} and receives remaining <b>${fmtInt(r.allocated)} shares</b>.`
      );
    }
    if (nonBindingTies.length) {
      const nbTxt = nonBindingTies.map((tr) => `${tr.rows.map((r) => esc(r.investor)).join(" & ")} (${fmtExactVnd(tr.price)}: ${fmtInt(tr.tierQty)} <= ${fmtInt(tr.remBefore)})`).join("; ");
      step4Txt += ` <span class="auc-inline-note">${t("Trùng giá KHÔNG cần chia tỷ lệ:", "Non-binding tie (no pro-rata):")} ${nbTxt}.</span>`;
    }

    let consolidatedHtml = "";
    if (res.investorSettlements && res.investorSettlements.length) {
      consolidatedHtml = `
        <div class="auc-callout auc-callout-ok" style="margin-top:12px">
          <div class="auc-callout-title">${ICO.check} ${t("Quyết toán gộp cho NĐT đặt nhiều mức giá (Split-Bid · Slide 52)", "Consolidated Multi-Level Settlement (Split-Bid · Slide 52)")}</div>
          <div class="small" style="line-height:1.65">
            ${res.investorSettlements.map((s) => `
              <div><b>${esc(s.investor)}</b> (${s.lines} ${t("mức giá", "levels")}, ${t("đăng ký", "reg")} ${fmtInt(s.registeredQty)} CP): ${t("Trúng", "Filled")} <b>${fmtInt(s.totalAllocated)} CP</b> · ${t("Giá trị trúng", "Gross")} <b>${fmtExactVnd(s.totalGross)}</b> · ${t("Tổng cọc 10%", "Total 10% deposit")} <b>${fmtExactVnd(s.totalDeposit)}</b>${s.totalForfeited > 0 ? ` (${t("tịch thu", "forfeited")} ${fmtExactVnd(s.totalForfeited)})` : ""} → ${s.netDue > 0 ? `<b>${t("Thực nộp thêm", "Net cash due")} ${fmtExactVnd(s.netDue)}</b>` : `<b>${t("Được hoàn cọc", "Deposit refund")} ${fmtExactVnd(s.refund)}</b>`}</div>`).join("")}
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
          <div class="auc-callout-title">${ICO.spark} ${t("Tổng hợp toàn bộ đợt chào bán (Đấu giá + Chiến lược + ESOP)", "Total Offering Summary (Auction + Strategic + ESOP)")}</div>
          <div class="small" style="line-height:1.65">
            <div>1. ${t("Đấu giá công khai", "Public Auction")}: <b>${fmtInt(res.totalAllocatedQty)} CP</b> · ${t("Bình quân", "W.Avg")} <b>${fmtDec(res.weightedAvgPrice, 2)}đ</b> → <b>${fmtMoney(res.totalProceeds)}</b> (${fmtExactVnd(res.totalProceeds)})</div>
            <div>2. ${t("NĐT Chiến lược", "Strategic Investors")}: <b>${fmtInt(extraTranches.strategicQty)} CP</b> @ 90% × ${fmtDec(res.weightedAvgPrice, 2)} = <b>${fmtDec(stratPrice, 1)}đ</b> → <b>${fmtMoney(stratProceeds)}</b></div>
            <div>3. ${t("Người lao động (ESOP)", "Employee ESOP")}: <b>${fmtInt(extraTranches.esopQty)} CP</b> @ ${fmtExactVnd(extraTranches.esopPrice)} → <b>${fmtMoney(esopProceeds)}</b></div>
            <div style="margin-top:4px;padding-top:6px;border-top:1px solid var(--border)"><b>${t("Tổng thu toàn bộ đợt cổ phần hoá", "Grand Total Proceeds")}: ${fmtMoney(grandTotal)}</b> (${fmtExactVnd(grandTotal)})</div>
          </div>
        </div>`;
    }

    return `
      <div class="auc-steps-grid">
        <div class="auc-step-card">
          <div class="auc-step-num">01 · ${t("Lọc phiếu (Screen)", "Screen Bids")}</div>
          <div class="small">${t(`Tổng đăng ký ${fmtInt(res.totalRegisteredQty)} CP · Hợp lệ ${fmtInt(res.totalValidQty)} CP (${fmtDec(res.bidToCover, 2)}× cung).`, `Registered ${fmtInt(res.totalRegisteredQty)} · Valid ${fmtInt(res.totalValidQty)} (${fmtDec(res.bidToCover, 2)}x supply).`)} ${invTxt}</div>
        </div>
        <div class="auc-step-card">
          <div class="auc-step-num">02 · ${t("Xếp giá giảm dần (Rank)", "Rank Descending")}</div>
          <div class="small">${tierOrderTxt || "—"}</div>
        </div>
        <div class="auc-step-card">
          <div class="auc-step-num">03 · ${t("Phân bổ dần (Fill)", "Sequential Fill")}</div>
          <div class="small">${t(`Phân bổ từ cao xuống thấp cho tới khi hết ${fmtInt(res.cfg.offered)} CP chào bán. Đã phân bổ: ${fmtInt(res.totalAllocatedQty)} CP${res.unsubscribedQty > 0 ? ` (ế ${fmtInt(res.unsubscribedQty)} CP)` : " (bán hết 100%)"}.`, `Fill highest bids down until ${fmtInt(res.cfg.offered)} shares are exhausted. Allocated: ${fmtInt(res.totalAllocatedQty)}${res.unsubscribedQty > 0 ? ` (${fmtInt(res.unsubscribedQty)} unsold)` : " (100% placed)"}.`)}</div>
        </div>
        <div class="auc-step-card">
          <div class="auc-step-num">04 · ${t("Xử lý trùng giá (Pro-rate)", "Pro-rate Ties")}</div>
          <div class="small">${step4Txt}</div>
        </div>
        <div class="auc-step-card">
          <div class="auc-step-num">05 · ${t("Thanh toán & Cọc 10% (Pay)", "Pay-as-Bid & Deposit")}</div>
          <div class="small">${t(`Mỗi NĐT trả theo giá đặt của chính mình. Tổng thu đấu giá: <b>${fmtExactVnd(res.totalProceeds)}</b> (${fmtMoney(res.totalProceeds)}). Giá bình quân: <b>${fmtDec(res.weightedAvgPrice, 2)}đ</b> · Thấp nhất trúng: <b>${res.lowestWinPrice != null ? fmtExactVnd(res.lowestWinPrice) : "—"}</b>.`, `Pay-as-bid total proceeds: <b>${fmtExactVnd(res.totalProceeds)}</b> (${fmtMoney(res.totalProceeds)}). Weighted avg: <b>${fmtDec(res.weightedAvgPrice, 2)}</b> · Lowest win: <b>${res.lowestWinPrice != null ? fmtExactVnd(res.lowestWinPrice) : "—"}</b>.`)}</div>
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
          <div class="auc-kpi-sub">${fmtDec(res.bidToCover, 2)}× · ${res.totalInvalidCount} ${t("phiếu bị loại", "invalid")}</div>
        </div>
        <div class="auc-kpi">
          <div class="auc-kpi-lbl">${t("Giá trúng thấp nhất", "Lowest Winning Price")}</div>
          <div class="auc-kpi-val mono" style="color:var(--ok-ink)">${res.lowestWinPrice != null ? fmtExactVnd(res.lowestWinPrice) : "—"}</div>
          <div class="auc-kpi-sub">${t("Vùng điểm thưởng 2+", "Simulated 2+ target")}</div>
        </div>
        <div class="auc-kpi">
          <div class="auc-kpi-lbl">${t("Giá thành công bình quân", "Weighted Avg Price")}</div>
          <div class="auc-kpi-val mono" style="color:var(--brand-ink)">${res.totalAllocatedQty > 0 ? fmtDec(res.weightedAvgPrice, 2) + (isEn() ? "" : " đ") : "—"}</div>
          <div class="auc-kpi-sub">${t(`Làm tròn: ${fmtExactVnd(res.weightedAvgRounded)} · Vùng 1+`, `Rounded: ${fmtExactVnd(res.weightedAvgRounded)} · 1+ cutoff`)}</div>
        </div>
        <div class="auc-kpi">
          <div class="auc-kpi-lbl">${t("Tổng tiền thu đấu giá", "Total Auction Proceeds")}</div>
          <div class="auc-kpi-val mono">${fmtMoney(res.totalProceeds)}</div>
          <div class="auc-kpi-sub">${t("Cọc tịch thu:", "Forfeited:")} ${fmtMoney(res.totalDepositForfeited)}</div>
        </div>
      </div>`;
  }

  function statusTagHtml(r) {
    if (!r.valid) return `<span class="tag tag-err">${t("Loại · Mất cọc", "Invalid · Forfeit")}</span>`;
    if (r.status === "full") {
      if (r.tieType === "non-binding") return `<span class="tag tag-ok">${t("Trúng 100% (Đủ cung)", "Full (No pro-rata)")}</span>`;
      return `<span class="tag tag-ok">${t("Trúng 100%", "Full fill")}</span>`;
    }
    if (r.status === "prorata") {
      return `<span class="tag tag-warn">${t("Chia tỷ lệ", "Pro-rata")}${r.oddLotBonus > 0 ? ` (+${fmtInt(r.oddLotBonus)})` : ""}</span>`;
    }
    if (r.status === "partial") return `<span class="tag tag-warn">${t("Trúng 1 phần", "Partial fill")}</span>`;
    return `<span class="tag">${t("Không trúng", "Unfilled")}</span>`;
  }

  function renderAllocationTable(res, showPersona) {
    return `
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
     8. TAB 1: ALLOCATION WORKBENCH (Worksheet Slide 54 + Live Solver)
     ========================================================================== */
  function computeWsTally(prob) {
    let sumEntered = 0;
    let invFlagged = 0;
    let emptyValid = 0;
    prob.bids.forEach((b) => {
      const inp = localState.wsInputs[b.id] || { invalid: false, qty: "" };
      if (inp.invalid) {
        invFlagged += 1;
      } else {
        const v = parseNumInput(inp.qty);
        if (Number.isFinite(v) && v >= 0) sumEntered += Math.round(v);
        else emptyValid += 1;
      }
    });
    const diff = prob.cfg.offered - sumEntered;
    return { sumEntered, invFlagged, emptyValid, diff, offered: prob.cfg.offered };
  }

  function renderWsTallyHtml(prob) {
    const tl = computeWsTally(prob);
    let badgeCls = "tag";
    let statusTxt = t(`Còn lại ${fmtInt(tl.diff)} CP chưa phân bổ`, `${fmtInt(tl.diff)} shares remaining`);
    if (tl.diff === 0) {
      badgeCls = "tag tag-ok";
      statusTxt = t("Khớp 100% tổng cung chào bán!", "Matches 100% of offered shares!");
    } else if (tl.diff < 0) {
      badgeCls = "tag tag-err";
      statusTxt = t(`Vượt quá tổng cung ${fmtInt(Math.abs(tl.diff))} CP!`, `Over-allocated by ${fmtInt(Math.abs(tl.diff))} shares!`);
    }
    return `
      <div class="auc-tally-left small">
        <span>${t("Nháp cộng dồn:", "Running tally:")}</span>
        <b class="mono">${fmtInt(tl.sumEntered)} / ${fmtInt(tl.offered)} CP</b>
        <span class="${badgeCls}">${statusTxt}</span>
        <span class="muted">· ${t("Đã tích loại:", "Flagged invalid:")} <b class="mono">${tl.invFlagged}</b></span>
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
          msgVi = `Chuẩn! Đã loại đúng phiếu (${truth.reasonsVi[0]}).`;
          msgEn = `Correct! Properly rejected (${truth.reasonsEn[0]}).`;
        } else {
          msgVi = `Thiếu loại phiếu! Phiếu này KHÔNG hợp lệ: ${truth.reasonsVi[0]}.`;
          msgEn = `Missed trap! This bid is INVALID: ${truth.reasonsEn[0]}.`;
        }
      } else {
        const userQty = parseNumInput(inp.qty);
        if (inp.invalid) {
          msgVi = `Loại nhầm! Phiếu này HỢP LỆ và trúng ${fmtInt(truth.allocated)} CP.`;
          msgEn = `False rejection! This bid is VALID and receives ${fmtInt(truth.allocated)} shares.`;
        } else if (Number.isFinite(userQty) && Math.round(userQty) === truth.allocated) {
          ok = true;
          msgVi = `Chính xác: ${fmtInt(truth.allocated)} CP.`;
          msgEn = `Exact: ${fmtInt(truth.allocated)} shares.`;
        } else {
          msgVi = `Chưa đúng (bạn nhập ${inp.qty ? esc(inp.qty) : "trống"}, đáp án chuẩn: ${fmtInt(truth.allocated)} CP).`;
          msgEn = `Incorrect (yours: ${inp.qty ? esc(inp.qty) : "blank"}, expected: ${fmtInt(truth.allocated)} shares).`;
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
          <button type="button" class="${!isWs ? "active" : ""}" data-wbmode="solver">${t("Giải nhanh Solver", "Live Solver")}</button>
        </div>
        <div class="small muted">${isWs
          ? t("Tích phiếu loại, điền KL trúng (hoặc 0) & giá bình quân rồi bấm Chấm bài.", "Flag invalid bids, fill allocated shares (or 0) & prices, then grade.")
          : t("Chỉnh sửa hoặc dán sổ lệnh bất kỳ để giải tức thì & kiểm tra chéo.", "Edit or bulk-paste any order book for instant allocation & chart.")}
        </div>
      </div>
      ${isWs ? renderWorksheetBody() : renderSolverBody()}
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
      `Gợi ý Bước 1 (Lọc phiếu): Kiểm tra kỹ bước giá (${fmtInt(prob.cfg.tick)}đ), giá khởi điểm (${fmtInt(prob.cfg.reserve)}đ) và bội số lô (${fmtInt(prob.cfg.lotStep)} CP). Bài này có ${truthPreview.totalInvalidCount} phiếu vi phạm.`,
      `Gợi ý Bước 2–3 (Xếp giá & Phân bổ): Bấm nút "Xếp theo giá giảm dần" phía trên bảng để dễ cộng dồn khối lượng từ cao xuống thấp tới sát ${fmtInt(prob.cfg.offered)} CP!`,
      `Gợi ý Bước 4–5 (Chia tỷ lệ & Bình quân): Tại mức giá cắt biên (${truthPreview.lowestWinPrice != null ? fmtExactVnd(truthPreview.lowestWinPrice) : "—"}), áp dụng Q_i = KL còn lại × q_i / Tổng q nhóm trùng; sau đó lấy Tổng(Giá × KL trúng) / ${fmtInt(truthPreview.totalAllocatedQty)} để ra giá bình quân.`
    ];
    const hintsEn = [
      `Hint Step 1 (Screen): Check tick size (${fmtInt(prob.cfg.tick)}), reserve (${fmtInt(prob.cfg.reserve)}), and lot multiple (${fmtInt(prob.cfg.lotStep)}). There are ${truthPreview.totalInvalidCount} invalid bid(s).`,
      `Hint Steps 2–3 (Rank & Fill): Click "Sort Price High->Low" above the table to accumulate valid bids smoothly up to ${fmtInt(prob.cfg.offered)} shares!`,
      `Hint Steps 4–5 (Pro-rate & Avg): At the marginal price (${truthPreview.lowestWinPrice != null ? fmtExactVnd(truthPreview.lowestWinPrice) : "—"}), apply Q_i = Remaining × q_i / Sum(q_tied), then divide Total Proceeds by ${fmtInt(truthPreview.totalAllocatedQty)}.`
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
          ${ICO.shuffle} <span>${t("Sinh đề bẫy mới", "New Random Drill")}</span>
        </button>
      </div>

      <section class="panel panel-pad auc-problem-card">
        <div class="auc-prob-head">
          <div class="auc-prob-head-txt">
            <div class="kicker">${esc(isEn() ? prob.codeEn : prob.codeVi)} · ${t("Bài tập Sổ lệnh Đấu giá", "Auction Allocation Worksheet")}</div>
            <h2 class="auc-h2">${esc(isEn() ? prob.titleEn : prob.titleVi)}</h2>
            <p class="small muted" style="margin-top:4px">${esc(isEn() ? prob.descEn : prob.descVi)}</p>
          </div>
          <button type="button" class="btn btn-sm" id="aucCopyToSolver">${ICO.calc} ${t("Mở trong Solver", "Open in Solver")}</button>
        </div>

        <div class="auc-param-strip">
          <div class="auc-param-pill"><span>${t("KL chào bán", "Offered")}</span><b class="mono">${fmtInt(prob.cfg.offered)} CP</b></div>
          <div class="auc-param-pill"><span>${t("Giá khởi điểm", "Reserve")}</span><b class="mono">${fmtExactVnd(prob.cfg.reserve)}</b></div>
          <div class="auc-param-pill"><span>${t("Bước giá", "Tick Size")}</span><b class="mono">${fmtExactVnd(prob.cfg.tick)}</b></div>
          <div class="auc-param-pill"><span>${t("Lô tối thiểu", "Min / Lot")}</span><b class="mono">${fmtInt(prob.cfg.lotStep)} CP</b></div>
          <div class="auc-param-pill"><span>${t("Đặt cọc", "Deposit")}</span><b class="mono">${prob.cfg.depositPct}%</b></div>
          <div class="auc-param-pill"><span>${t("Số mức giá", "Max Levels")}</span><b class="mono">${prob.cfg.maxPriceLevels}</b></div>
        </div>

        <div class="auc-ws-toolbar">
          <div id="aucWsTally">${renderWsTallyHtml(prob)}</div>
          <div class="auc-ws-tools">
            <button type="button" class="btn btn-sm ${localState.wsSortDesc ? "btn-primary" : ""}" id="aucWsSortBtn">${ICO.sort} ${localState.wsSortDesc ? t("Đang xếp giá giảm dần", "Sorted High→Low") : t("Xếp giá giảm dần (Nháp)", "Sort High→Low")}</button>
            <button type="button" class="btn btn-sm" id="aucWsFillZeroBtn">${t("Điền 0 ô trống", "Fill Empty as 0")}</button>
          </div>
        </div>

        <div class="tbl-wrap auc-tbl-wrap">
          <table class="tbl auc-tbl">
            <thead>
              <tr>
                <th>${t("NĐT", "Investor")}</th>
                <th class="num">${t("Giá đặt (VND)", "Bid Price")}</th>
                <th class="num">${t("KL đặt (CP)", "Bid Qty")}</th>
                <th style="text-align:center">${t("Loại phiếu?", "Invalid?")}</th>
                <th>${t("KL trúng bạn tính (CP)", "Your Allocated Qty")}</th>
                ${g ? `<th>${t("Kết quả chấm", "Grading")}</th>` : ""}
              </tr>
            </thead>
            <tbody>
              ${displayBids.map((b) => {
                const inp = localState.wsInputs[b.id] || { invalid: false, qty: "" };
                const chk = g ? g.rowChecks[b.id] : null;
                const trCls = chk ? (chk.ok ? "auc-row-ok" : "auc-row-err") : "";
                return `
                  <tr class="${trCls}">
                    <td><b>${esc(b.investor)}</b></td>
                    <td class="num mono">${fmtInt(b.price)}</td>
                    <td class="num mono">${fmtInt(b.qty)}</td>
                    <td style="text-align:center">
                      <label class="auc-chk-wrap">
                        <input type="checkbox" data-ws-inv="${esc(b.id)}" ${inp.invalid ? "checked" : ""}>
                        <span class="small">${t("Loại", "Reject")}</span>
                      </label>
                    </td>
                    <td>
                      <input type="text" inputmode="numeric" class="inp mono auc-ws-inp" data-ws-qty="${esc(b.id)}"
                        value="${esc(inp.invalid ? "0" : inp.qty)}"
                        ${inp.invalid ? "disabled" : ""}
                        placeholder="${inp.invalid ? t("Phiếu bị loại", "Rejected") : t("Nhập KL (hoặc 0)...", "Shares (or 0)...")}">
                    </td>
                    ${chk ? `<td class="small" style="color:${chk.ok ? "var(--ok-ink)" : "var(--err-ink)"};font-weight:550">${chk.ok ? ICO.check : ICO.x} ${esc(isEn() ? chk.msgEn : chk.msgVi)}</td>` : ""}
                  </tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>

        <div class="auc-ws-summary-grid">
          <div class="auc-field">
            <label for="aucWsLowest">${t("Giá trúng thấp nhất (VND)", "Lowest Winning Price (VND)")}</label>
            <input type="text" inputmode="numeric" id="aucWsLowest" class="inp mono" value="${esc(localState.wsLowest)}" placeholder="${t("VD: 67.800", "e.g. 67,800")}">
            ${g ? `<div class="small" style="margin-top:4px;color:${g.lowOk ? "var(--ok-ink)" : "var(--err-ink)"}">${g.lowOk ? `${ICO.check} ${t("Chính xác!", "Exact!")}` : `${ICO.x} ${t("Chuẩn:", "Expected:")} ${fmtExactVnd(g.res.lowestWinPrice)}`}</div>` : ""}
          </div>
          <div class="auc-field">
            <label for="aucWsAvg">${t("Giá thành công bình quân (VND)", "Weighted Avg Successful Price (VND)")}</label>
            <input type="text" inputmode="decimal" id="aucWsAvg" class="inp mono" value="${esc(localState.wsAvg)}" placeholder="${t("VD: 71.550 hoặc 71.550,27", "e.g. 71550 or 71550.27")}">
            ${g ? `<div class="small" style="margin-top:4px;color:${g.avgOk ? "var(--ok-ink)" : "var(--err-ink)"}">${g.avgOk ? `${ICO.check} ${t("Chính xác!", "Exact!")}` : `${ICO.x} ${t("Chuẩn:", "Expected:")} ${fmtDec(g.res.weightedAvgPrice, 2)}đ (${fmtInt(g.res.weightedAvgRounded)}đ)`}</div>` : ""}
          </div>
        </div>

        ${localState.wsHintStep > 0 ? `
          <div class="auc-callout auc-callout-info" style="margin-top:12px">
            <div class="auc-callout-title">${ICO.help} ${t(`Gợi ý (${localState.wsHintStep}/3)`, `Hint (${localState.wsHintStep}/3)`)}</div>
            <div class="small" style="line-height:1.6">${esc(isEn() ? hintsEn[localState.wsHintStep - 1] : hintsVi[localState.wsHintStep - 1])}</div>
          </div>` : ""}

        <div class="auc-action-row">
          <button type="button" class="btn btn-primary" id="aucWsGradeBtn">${ICO.check} ${t("Chấm bài từng bước", "Grade Step-by-Step")}</button>
          <button type="button" class="btn" id="aucWsHintBtn">${ICO.help} ${t("Gợi ý bước tiếp theo", "Next Hint")}</button>
          <button type="button" class="btn" id="aucWsRevealBtn">${ICO.eye} ${localState.wsShowFull ? t("Ẩn lời giải", "Hide Solution") : t("Xem lời giải đầy đủ", "Show Full Solution")}</button>
          <button type="button" class="btn btn-ghost" id="aucWsResetBtn">${ICO.rotate} ${t("Làm lại", "Reset")}</button>
        </div>
      </section>

      ${g ? `
        <section class="panel panel-pad auc-grade-banner ${g.passed ? "is-pass" : "is-review"}">
          <div class="auc-grade-head">
            <div>
              <div class="kicker" style="color:${g.passed ? "var(--ok-ink)" : "var(--warn-ink)"}">${g.passed ? t("HOÀN HẢO · ĐẠT 100%", "PERFECT SCORE · 100%") : t("KẾT QUẢ CHẤM BÀI", "GRADING SUMMARY")}</div>
              <h3 class="auc-h3">${t(`Bạn đúng ${g.correctChecks}/${g.totalChecks} tiêu chí`, `You scored ${g.correctChecks}/${g.totalChecks} checkpoints`)}</h3>
            </div>
            <span class="tag ${g.passed ? "tag-ok" : "tag-warn"} mono">${Math.round((g.correctChecks / g.totalChecks) * 100)}%</span>
          </div>
          <p class="small" style="margin-top:6px;line-height:1.6">${esc(isEn() ? prob.noteEn : prob.noteVi)}</p>
        </section>` : ""}

      ${(g || localState.wsShowFull) ? `
        <section class="panel panel-pad" style="margin-top:14px">
          <div class="kicker">${t("Lời giải chuẩn 5 bước · Slide 51", "Full 5-Step Worked Solution · Slide 51")}</div>
          <h3 class="auc-h3" style="margin-bottom:12px">${t("Bảng phân bổ xếp hạng & Thanh toán tiền cọc", "Ranked Allocation & Deposit Settlement")}</h3>
          ${renderResultKpiStrip(truthPreview)}
          ${renderFiveStepBreakdown(truthPreview, prob.extraTranches)}
          <div style="margin-top:14px">${renderAllocationTable(truthPreview, false)}</div>
          <div style="margin-top:16px">
            <div class="kicker" style="margin-bottom:6px">${t("Biểu đồ Đường cầu bậc thang & Tổng cung", "Demand Curve vs. Supply Line")}</div>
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
        <button type="button" class="btn btn-sm" id="aucSolverRandom">${ICO.shuffle} ${t("Nạp đề ngẫu nhiên", "Random Book")}</button>
        <button type="button" class="btn btn-sm" id="aucSolverPasteToggle">${ICO.paste} ${t("Dán nhanh nhiều dòng", "Quick Bulk Paste")}</button>
        <button type="button" class="btn btn-sm btn-ghost" id="aucSolverClear">${ICO.trash} ${t("Sổ trống", "Clear Book")}</button>
      </div>

      ${localState.solverPasteOpen ? `
        <section class="panel panel-pad auc-paste-box" style="margin-bottom:14px">
          <div class="kicker">${t("Dán nhanh sổ lệnh từ bảng / slide (mỗi dòng: Tên  Giá  Khối lượng)", "Quick Paste Order Book (one per line: Investor  Price  Qty)")}</div>
          <textarea id="aucSolverPasteTa" class="inp mono" rows="5" placeholder="A 67.800đ 3.000.000 CP&#10;B 62.000 100.000&#10;C 250.000 290.000">${esc(localState.solverPasteText)}</textarea>
          <div class="auc-action-row" style="margin-top:8px">
            <button type="button" class="btn btn-sm btn-primary" id="aucSolverPasteApply">${ICO.check} ${t("Nạp vào bảng", "Import Rows")}</button>
            <button type="button" class="btn btn-sm btn-ghost" id="aucSolverPasteCancel">${t("Đóng", "Cancel")}</button>
          </div>
        </section>` : ""}

      <section class="panel panel-pad">
        <div class="kicker">${t("Tham số đợt đấu giá", "Auction Parameters")}</div>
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
            <label for="sCfgLot">${t("Lô / Bội số (CP)", "Min / Lot Step")}</label>
            <input type="number" min="1" id="sCfgLot" class="inp mono" value="${esc(localState.solverCfg.lotStep)}">
          </div>
          <div class="auc-field">
            <label for="sCfgDep">${t("Tiền cọc (%)", "Deposit (%)")}</label>
            <input type="number" min="0" max="100" id="sCfgDep" class="inp mono" value="${esc(localState.solverCfg.depositPct)}">
          </div>
          <div class="auc-field">
            <label for="sCfgLevels">${t("Mức giá tối đa/phiếu", "Max Price Levels")}</label>
            <input type="number" min="1" max="10" id="sCfgLevels" class="inp mono" value="${esc(localState.solverCfg.maxPriceLevels)}">
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin:16px 0 8px">
          <div class="kicker" style="margin:0">${t(`Sổ lệnh đấu giá (${localState.solverBids.length} dòng — tính tự động · hỗ trợ Split-Bid cùng tên NĐT)`, `Order Book (${localState.solverBids.length} rows — live · supports multi-level Split-Bid)`)}</div>
          <button type="button" class="btn btn-sm btn-primary" id="aucSolverAddRow">${ICO.plus} ${t("Thêm lệnh", "Add Bid")}</button>
        </div>

        <div class="tbl-wrap auc-tbl-wrap">
          <table class="tbl auc-tbl">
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
                  <td><input type="text" class="inp auc-cell-inp" data-srow-f="investor" data-srow-id="${esc(row.id)}" value="${esc(row.investor)}" aria-label="${t("Tên NĐT", "Investor")}"></td>
                  <td><input type="text" inputmode="numeric" class="inp mono auc-cell-inp" data-srow-f="price" data-srow-id="${esc(row.id)}" value="${esc(row.price)}" aria-label="${t("Giá đặt", "Bid price")}"></td>
                  <td><input type="text" inputmode="numeric" class="inp mono auc-cell-inp" data-srow-f="qty" data-srow-id="${esc(row.id)}" value="${esc(row.qty)}" aria-label="${t("Khối lượng", "Bid qty")}"></td>
                  <td><input type="text" inputmode="numeric" class="inp mono auc-cell-inp" data-srow-f="registeredQty" data-srow-id="${esc(row.id)}" value="${esc(row.registeredQty)}" placeholder="${t("= KL đặt", "= Bid qty")}" aria-label="${t("KL đăng ký", "Registered qty")}"></td>
                  <td><button type="button" class="btn btn-sm btn-ghost btn-icon" data-srow-del="${esc(row.id)}" aria-label="${t("Xoá dòng", "Delete row")}">${ICO.trash}</button></td>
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
      <div class="kicker">${t("Kết quả tính toán tức thì", "Real-Time Allocation Result")}</div>
      ${renderResultKpiStrip(res)}
      ${renderFiveStepBreakdown(res, extra)}
      <div style="margin-top:14px">${renderAllocationTable(res, false)}</div>
      <div style="margin-top:16px">
        <div class="kicker" style="margin-bottom:6px">${t("Đồ thị Cung – Cầu Đấu giá", "Auction Demand vs. Supply Chart")}</div>
        ${renderDemandCurveSvg(res, null)}
      </div>
    `;
  }

  /* ==========================================================================
     9. TAB 2: 4-ROUND AUCTION ARENA (2+ / 1+ Bidding Strategy Simulator)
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
        investor: t("Bạn (Phiếu của bạn)", "You (Your Bid)"),
        investorGroup: "__USER__",
        persona: t("Lệnh kín của bạn", "Your sealed bid"),
        isUser: true,
        price: p1,
        qty: q1,
        registeredQty: round.userRegisteredCap
      });
    } else {
      const hasLeg2 = String(localState.arenaP2 || "").trim() !== "" || String(localState.arenaQ2 || "").trim() !== "";
      userBids.push({
        id: "user_1",
        investor: t("Bạn (Mức 1 · An toàn)", "You (Leg 1 · Safe)"),
        investorGroup: "__USER__",
        persona: t("Phiếu Split-Bid · Mức giá 1", "Split-Bid · Leg 1"),
        isUser: true,
        price: p1,
        qty: q1,
        registeredQty: round.userRegisteredCap
      });
      if (hasLeg2) {
        userBids.push({
          id: "user_2",
          investor: t("Bạn (Mức 2 · Săn 2+)", "You (Leg 2 · 2+ Hunt)"),
          investorGroup: "__USER__",
          persona: t("Phiếu Split-Bid · Mức giá 2", "Split-Bid · Leg 2"),
          isUser: true,
          price: p2,
          qty: q2,
          registeredQty: round.userRegisteredCap
        });
      }
    }
    return userBids;
  }

  function evaluateArenaSubmission(round, isWhatIf) {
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
      ? ` Lưu ý quan trọng: Có 1 dòng lệnh bị loại (${userRows.find((r) => !r.valid).reasonsVi[0]}), làm mất cọc ${fmtExactVnd(totalForfeited)} của dòng đó!`
      : "";
    const invalidLegNoteEn = anyInvalid && totalWonQty > 0
      ? ` Important warning: One bid leg was rejected (${userRows.find((r) => !r.valid).reasonsEn[0]}), forfeiting ${fmtExactVnd(totalForfeited)} deposit!`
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
      headlineVi = "PHIẾU BỊ LOẠI · MẤT CỌC 10%";
      headlineEn = "BID INVALIDATED · 10% DEPOSIT FORFEITED";
      const reason = userRows.find((r) => !r.valid);
      coachVi = `Lỗi quy chế: ${reason ? reason.reasonsVi.join("; ") : "Phiếu không hợp lệ"}. Theo Slide 40 & 47, bạn mất ${fmtExactVnd(totalForfeited)} tiền cọc. Trước khi nộp phiếu trên lớp, luôn rà đủ 4 mục: >= Giá khởi điểm, chia hết Bước giá, chia hết Lô tối thiểu, và Tổng KL <= KL đăng ký!`;
      coachEn = `Rule breach: ${reason ? reason.reasonsEn.join("; ") : "Invalid form"}. Per Slides 40 & 47, you forfeit ${fmtExactVnd(totalForfeited)}. Always verify Reserve, Tick, Lot multiple, and Registered cap before sealing!`;
    } else if (totalWonQty === 0) {
      tier = "missed";
      headlineVi = "KHÔNG TRÚNG GIÁ · HOÀN CỌC 100%";
      headlineEn = "UNSUCCESSFUL BID · 100% DEPOSIT REFUNDED";
      const maxUserP = Math.max(...userRows.map((r) => r.price));
      const gap = res.lowestWinPrice != null ? res.lowestWinPrice - maxUserP : 0;
      coachVi = `Giá đặt cao nhất của bạn (${fmtExactVnd(maxUserP)}) thấp hơn giá trúng thấp nhất (${fmtExactVnd(res.lowestWinPrice)}) đúng ${fmtExactVnd(gap)}. Điểm tốt: phiếu hợp lệ nên bạn được hoàn 100% tiền cọc (${fmtExactVnd(totalDeposit)}). Hãy bấm "Thử giá khác (Cùng sổ lệnh)" để xem cần nhích bao nhiêu để trúng!`;
      coachEn = `Your highest bid (${fmtExactVnd(maxUserP)}) fell ${fmtExactVnd(gap)} below the lowest winning price (${fmtExactVnd(res.lowestWinPrice)}). Valid bids get a 100% deposit refund. Try "What-If Replay" to see what price would have won!`;
    } else if (hitLowest) {
      tier = "2plus";
      headlineVi = "XUẤT SẮC · MÔ PHỎNG ĐẠT 2+ (TRÚNG Ở GIÁ THẤP NHẤT!)";
      headlineEn = "BULLSEYE · SIMULATED 2+ (LOWEST WINNING PRICE!)";
      coachVi = `Tuyệt đỉnh! Bạn đã khớp đúng mức giá trúng thấp nhất của phiên (${fmtExactVnd(res.lowestWinPrice)}), thấp hơn giá thành công bình quân (${fmtDec(res.weightedAvgPrice, 2)}đ) tới ${fmtExactVnd(Math.round(res.weightedAvgPrice - res.lowestWinPrice))}/CP! Tổng trúng ${fmtInt(totalWonQty)} CP · cọc ${fmtExactVnd(totalDeposit)} · thực nộp thêm ${fmtExactVnd(netCashDue)}.` + invalidLegNoteVi;
      coachEn = `Bullseye! You landed right on the lowest winning price (${fmtExactVnd(res.lowestWinPrice)}), saving ${fmtExactVnd(Math.round(res.weightedAvgPrice - res.lowestWinPrice))}/share below the ${fmtDec(res.weightedAvgPrice, 2)} weighted average! Filled ${fmtInt(totalWonQty)} shares · net cash due ${fmtExactVnd(netCashDue)}.` + invalidLegNoteEn;
    } else if (hitBelowAvg) {
      tier = "1plus";
      headlineVi = "RẤT TỐT · MÔ PHỎNG ĐẠT 1+ (THẤP HƠN GIÁ BÌNH QUÂN!)";
      headlineEn = "GREAT JOB · SIMULATED 1+ (BELOW WEIGHTED AVERAGE!)";
      const saving = Math.round(res.weightedAvgPrice - userAvgPaid);
      coachVi = `Chiến thuật chuẩn chỉnh! Bạn trúng ${fmtInt(totalWonQty)} CP với giá mua bình quân ${fmtExactVnd(Math.round(userAvgPaid))}, thấp hơn giá thành công bình quân toàn phiên (${fmtDec(res.weightedAvgPrice, 2)}đ) là ${fmtExactVnd(saving)}/CP — chỉ cách mốc 2+ (${fmtExactVnd(res.lowestWinPrice)}) rất gần! Thực nộp thêm sau cọc: ${fmtExactVnd(netCashDue)}.` + invalidLegNoteVi;
      coachEn = `Smart bidding! You won ${fmtInt(totalWonQty)} shares at ${fmtExactVnd(Math.round(userAvgPaid))}, beating the ${fmtDec(res.weightedAvgPrice, 2)} weighted average by ${fmtExactVnd(saving)}/share — right next to the 2+ cutoff (${fmtExactVnd(res.lowestWinPrice)})!` + invalidLegNoteEn;
    } else {
      tier = "curse";
      headlineVi = "TRÚNG GIÁ NHƯNG DÍNH WINNER'S CURSE (CAO HƠN BÌNH QUÂN)";
      headlineEn = "WON SHARES · WINNER'S CURSE (ABOVE WEIGHTED AVERAGE)";
      const overpay = Math.round(userAvgPaid - res.weightedAvgPrice);
      coachVi = `Bạn đã mua trọn ${fmtInt(totalWonQty)} CP nhưng phải trả ${fmtExactVnd(Math.round(userAvgPaid))}/CP — ĐẮT HƠN giá thành công bình quân (${fmtDec(res.weightedAvgPrice, 2)}đ) tới ${fmtExactVnd(overpay)}/CP! Trong đấu giá pay-as-bid, đặt quá vống khiến bạn trúng hàng nhưng mất điểm cộng 1+/2+. Hãy bấm "Thử giá khác" để hạ giá sát vùng biên cầu hơn!` + invalidLegNoteVi;
      coachEn = `You filled ${fmtInt(totalWonQty)} shares at ${fmtExactVnd(Math.round(userAvgPaid))}, overpaying by ${fmtExactVnd(overpay)}/share above the ${fmtDec(res.weightedAvgPrice, 2)} weighted average. Try "What-If Replay" to shade closer to the clearing zone!` + invalidLegNoteEn;
    }

    // Only count genuine blind runs toward persistent Arena record (not What-If replays!)
    if (!isWhatIf) {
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

    return { res, userRows, tier, isWhatIf: !!isWhatIf, headlineVi, headlineEn, coachVi, coachEn, totalWonQty, userAvgPaid, totalDeposit, totalForfeited, netCashDue };
  }

  function renderArenaTab() {
    const round = ARENA_ROUNDS.find((r) => r.id === localState.arenaRoundId) || ARENA_ROUNDS[0];
    const mood = localState.arenaMood || MOODS[1];
    const stats = loadStats();
    const out = localState.arenaResult;
    const depPreview = Math.round((round.cfg.depositPct / 100) * round.cfg.reserve * round.userRegisteredCap);

    return `
      <div class="auc-callout auc-callout-info" style="margin-bottom:14px">
        <div class="auc-callout-title">${ICO.trophy} ${t("Mô phỏng chiến thuật săn điểm cộng 2+ / 1+ trên lớp", "Simulated 2+ / 1+ Classroom Bonus Strategy Arena")}</div>
        <div class="small" style="line-height:1.6">
          ${t(
            "<b>Mốc 2+</b>: Trúng ở mức giá mua thấp nhất · <b>Mốc 1+</b>: Trúng thấp hơn giá thành công bình quân · <b>Bẫy</b>: Đặt vống dính Winner's Curse, đặt sai quy chế mất cọc 10%. <i>(Mỗi lượt có tâm lý cầu khác nhau — bạn tự phân tích & đặt giá, không có sẵn đáp án!)</i>",
            "<b>2+ Target</b>: Win at the lowest winning price · <b>1+ Target</b>: Win below the weighted average · <b>Traps</b>: Overbidding triggers Winner's Curse; rule breaches forfeit your 10% deposit. <i>(Dynamic room demand every round — read the room and choose your bid!)</i>"
          )}
        </div>
      </div>

      <div class="auc-round-stepper">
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
            <p class="small muted" style="margin-top:4px;line-height:1.6">${esc(isEn() ? round.storyEn : round.storyVi)}</p>
          </div>
          <button type="button" class="btn btn-sm" id="aucArenaReshuffle">${ICO.shuffle} ${t("Đổi phòng & đối thủ mới", "New Room & Peers")}</button>
        </div>

        <div class="auc-mood-bar">
          <span class="tag ${mood.tagCls}">${esc(isEn() ? mood.labelEn : mood.labelVi)}</span>
          <span class="small muted">${esc(isEn() ? mood.hintEn : mood.hintVi)}</span>
        </div>

        <div class="auc-param-strip" style="margin-top:10px">
          <div class="auc-param-pill"><span>${t("KL chào bán", "Offered")}</span><b class="mono">${fmtInt(round.cfg.offered)} CP</b></div>
          <div class="auc-param-pill"><span>${t("Giá khởi điểm", "Reserve")}</span><b class="mono">${fmtExactVnd(round.cfg.reserve)}</b></div>
          <div class="auc-param-pill"><span>${t("Bước giá", "Tick Size")}</span><b class="mono">${fmtExactVnd(round.cfg.tick)}</b></div>
          <div class="auc-param-pill"><span>${t("Bội số lô", "Lot Multiple")}</span><b class="mono">${fmtInt(round.cfg.lotStep)} CP</b></div>
          <div class="auc-param-pill"><span>${t("KL bạn đã đăng ký", "Your Registered Cap")}</span><b class="mono">${fmtInt(round.userRegisteredCap)} CP</b></div>
          <div class="auc-param-pill"><span>${t("Tiền cọc 10% đã nộp", "10% Deposit Paid")}</span><b class="mono">${fmtExactVnd(depPreview)}</b></div>
        </div>

        <div class="auc-tip-strip small">
          ${ICO.spark} <span>${esc(isEn() ? round.tipEn : round.tipVi)}</span>
        </div>

        <div class="auc-bid-form">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px">
            <div class="kicker" style="margin:0">${t("Phiếu tham dự đấu giá kín của bạn", "Your Sealed Bid Form")}${localState.arenaIsWhatIf ? ` <span class="tag tag-warn">${t("Chế độ thử What-If", "What-If Replay")}</span>` : ""}</div>
            ${round.allowSplit ? `
              <label class="auc-chk-wrap">
                <input type="checkbox" id="aucArenaSplitChk" ${localState.arenaUseSplit ? "checked" : ""}>
                <span class="small" style="font-weight:600">${t("Bật chiến thuật 2 mức giá (Slide 52)", "Enable 2-Level Split-Bid (Slide 52)")}</span>
              </label>` : `<span class="tag">${t("Tối đa 1 mức giá", "Single price level")}</span>`}
          </div>

          <div class="auc-bid-legs">
            <div class="auc-bid-leg">
              <div class="small" style="font-weight:650;color:var(--ink);margin-bottom:8px">${round.allowSplit && localState.arenaUseSplit ? t("Mức giá 1 (An toàn khoá 1+)", "Level 1 (Safe 1+ Anchor)") : t("Lệnh đặt mua của bạn", "Your Sealed Bid")}</div>
              <div class="auc-leg-inputs">
                <div class="auc-field">
                  <label for="aucArenaP1">${t("Giá đặt 1 (VND)", "Bid Price 1 (VND)")}</label>
                  <input type="text" inputmode="numeric" id="aucArenaP1" class="inp mono" value="${esc(localState.arenaP1)}" placeholder="${esc(isEn() ? round.placeholderP1En : round.placeholderP1Vi)}">
                </div>
                <div class="auc-field">
                  <label for="aucArenaQ1">${t("Khối lượng 1 (CP)", "Quantity 1 (shares)")}</label>
                  <input type="text" inputmode="numeric" id="aucArenaQ1" class="inp mono" value="${esc(localState.arenaQ1)}" placeholder="${t(`Tối đa ${fmtInt(round.userRegisteredCap)}`, `Max ${fmtInt(round.userRegisteredCap)}`)}">
                </div>
              </div>
            </div>

            ${round.allowSplit && localState.arenaUseSplit ? `
              <div class="auc-bid-leg">
                <div class="small" style="font-weight:650;color:var(--brand-ink);margin-bottom:8px">${t("Mức giá 2 (Săn giá đáy 2+)", "Level 2 (Deep 2+ Hunter)")}</div>
                <div class="auc-leg-inputs">
                  <div class="auc-field">
                    <label for="aucArenaP2">${t("Giá đặt 2 (VND)", "Bid Price 2 (VND)")}</label>
                    <input type="text" inputmode="numeric" id="aucArenaP2" class="inp mono" value="${esc(localState.arenaP2)}" placeholder="${esc(isEn() ? round.placeholderP2En : round.placeholderP2Vi)}">
                  </div>
                  <div class="auc-field">
                    <label for="aucArenaQ2">${t("Khối lượng 2 (CP)", "Quantity 2 (shares)")}</label>
                    <input type="text" inputmode="numeric" id="aucArenaQ2" class="inp mono" value="${esc(localState.arenaQ2)}" placeholder="${t("KL1 + KL2 <= 2.000", "Q1 + Q2 <= 2,000")}">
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
            <button type="button" class="btn btn-primary" id="aucArenaSubmit">${ICO.gavel} ${localState.arenaIsWhatIf ? t("Chạy thử What-If trên sổ lệnh này", "Run What-If on Same Book") : t("Niêm phong & Mở kết quả đấu giá", "Seal Bid & Reveal Auction")}</button>
            <button type="button" class="btn" id="aucArenaPrecheckBtn">${ICO.shield} ${t("Kiểm tra hợp lệ phiếu", "Pre-Check Bid Validity")}</button>
            <button type="button" class="btn btn-ghost" id="aucArenaFillNeutral">${ICO.help} ${t("Điền mức tham chiếu nháp", "Fill Reference Draft")}</button>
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
            <div class="kicker">${t(`Kết quả Vòng ${round.id}`, `Round ${round.id} Outcome`)}${out.isWhatIf ? ` · ${t("Lượt thử What-If (không tính kỷ lục)", "What-If Replay (unranked)")}` : ""}</div>
            <h3 class="auc-h3">${esc(isEn() ? out.headlineEn : out.headlineVi)}</h3>
          </div>
          <div class="auc-outcome-badge mono">
            ${out.tier === "2plus" ? `<span class="tag tag-ok">2+ BONUS</span>` : ""}
            ${out.tier === "1plus" ? `<span class="tag tag-ok">1+ BONUS</span>` : ""}
            ${out.tier === "curse" ? `<span class="tag tag-warn">Winner's Curse</span>` : ""}
            ${out.tier === "missed" ? `<span class="tag">${t("Hoàn cọc 100%", "100% Refund")}</span>` : ""}
            ${out.tier === "invalid" ? `<span class="tag tag-err">${t("Mất cọc 10%", "Deposit Forfeit")}</span>` : ""}
          </div>
        </div>
        <p class="small" style="margin-top:8px;line-height:1.65">${esc(isEn() ? out.coachEn : out.coachVi)}</p>
        <div class="auc-action-row" style="margin-top:12px">
          <button type="button" class="btn" id="aucArenaWhatIfBtn">${ICO.calc} ${t("Thử giá khác (Cùng sổ lệnh)", "What-If Replay (Same Book)")}</button>
          <button type="button" class="btn" id="aucArenaRetryBtn">${ICO.shuffle} ${t("Đấu vòng mới (Đổi đối thủ)", "New Blind Round")}</button>
          ${nextRound ? `<button type="button" class="btn btn-primary" id="aucArenaNextBtn">${t(`Sang Vòng ${nextRound.id}`, `Next: Round ${nextRound.id}`)} ${ICO.arrowR}</button>` : ""}
        </div>
      </section>

      <section class="panel panel-pad" style="margin-top:14px">
        <div class="kicker">${t("Toàn cảnh Sổ lệnh lớp học vừa mở niêm phong", "Revealed Classroom Order Book")}</div>
        ${renderResultKpiStrip(out.res)}
        <div style="margin:14px 0">
          ${renderDemandCurveSvg(out.res, "__USER__")}
        </div>
        ${renderAllocationTable(out.res, true)}
      </section>
    `;
  }

  /* ==========================================================================
     10. TAB 3: 10s LIVE CLASS PRE-FLIGHT + 60s RULE RADAR + 10-Q TRAP DRILL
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
          <div class="auc-callout-title">${ICO.alert} ${t("CẢNH BÁO: PHIẾU KHÔNG HỢP LỆ — SẼ MẤT CỌC 10%!", "WARNING: INVALID BID — 10% DEPOSIT FORFEIT!")}</div>
          <div class="small" style="line-height:1.6">
            <div>${esc(r ? (isEn() ? r.reasonsEn.join(" · ") : r.reasonsVi.join(" · ")) : t("Vui lòng nhập đầy đủ giá & khối lượng.", "Enter valid price and quantity."))}</div>
            <div style="margin-top:4px">${t("Tiền cọc 10% gặp rủi ro tịch thu:", "10% deposit at risk:")} <b class="mono">${fmtExactVnd(dep)}</b></div>
          </div>
        </div>`;
    }

    return `
      <div class="auc-callout auc-callout-ok" style="margin-top:12px">
        <div class="auc-callout-title">${ICO.check} ${t("PHIẾU HỢP LỆ 100% — AN TOÀN TIỀN CỌC!", "100% VALID BID — DEPOSIT SAFE!")}</div>
        <div class="small" style="line-height:1.65">
          <div>${t("Tiền cọc 10% (theo giá khởi điểm):", "10% Deposit (at reserve):")} <b class="mono">${fmtExactVnd(dep)}</b> · ${t("Tổng tiền nếu trúng trọn:", "Gross if 100% filled:")} <b class="mono">${fmtExactVnd(gross)}</b> · ${t("Nộp thêm sau cọc:", "Net due:")} <b class="mono">${fmtExactVnd(net)}</b></div>
          ${isRoundNumber ? `<div style="margin-top:5px;color:var(--warn-ink);font-weight:600">${ICO.spark} ${t(`Mẹo chống trùng giá: ${fmtExactVnd(r.price)} là mốc số tròn nhiều bạn dễ đặt giống nhau — cân nhắc nhích +1 bước giá lên ${fmtExactVnd(r.price + tick)} để nhảy trước nhóm chia tỷ lệ!`, `Anti-tie tip: ${fmtExactVnd(r.price)} is a round number prone to ties — consider +1 tick (${fmtExactVnd(r.price + tick)}) to jump ahead of pro-rata clusters!`)}</div>` : ""}
        </div>
      </div>`;
  }

  function renderRadarTab() {
    const answeredCount = Object.keys(localState.drillPicked).length;
    const correctCount = TRAP_QUESTIONS.reduce((s, q) => s + (localState.drillPicked[q.id] === q.ans ? 1 : 0), 0);
    const allDone = answeredCount === TRAP_QUESTIONS.length;
    const pf = localState.preflight;

    return `
      <section class="panel panel-pad" style="margin-bottom:14px">
        <div class="kicker">${t("Dùng trực tiếp ngay trên lớp · 10 giây trước khi niêm phong phiếu", "Live In-Class Utility · 10-Second Bid Form Pre-Flight")}</div>
        <h2 class="auc-h2">${t("Kiểm tra nhanh Phiếu đặt giá & Cảnh báo số tròn", "Instant Bid Validator & +1 Tick Anti-Tie Radar")}</h2>
        <p class="small muted" style="margin-top:3px">${t("Nhập nhanh thông số thầy công bố và mức giá bạn định ghi lên phiếu giấy để kiểm tra 100% không dính lỗi bước giá/bội lô/vượt đăng ký.", "Enter the lecturer's live rules and your planned bid to verify 0% chance of invalidation & check round-number tie risk.")}</p>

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
            <label for="pfLot">${t("Bội số lô (CP)", "Lot Multiple")}</label>
            <input type="text" inputmode="numeric" id="pfLot" class="inp mono" value="${esc(pf.lot)}">
          </div>
          <div class="auc-field">
            <label for="pfReg">${t("KL đã đăng ký (CP)", "Registered Qty")}</label>
            <input type="text" inputmode="numeric" id="pfReg" class="inp mono" value="${esc(pf.registered)}">
          </div>
          <div class="auc-field">
            <label for="pfBidP">${t("Giá bạn định đặt (đ)", "Your Planned Price")}</label>
            <input type="text" inputmode="numeric" id="pfBidP" class="inp mono" value="${esc(pf.bidPrice)}">
          </div>
          <div class="auc-field">
            <label for="pfBidQ">${t("KL bạn định đặt (CP)", "Your Planned Qty")}</label>
            <input type="text" inputmode="numeric" id="pfBidQ" class="inp mono" value="${esc(pf.bidQty)}">
          </div>
        </div>
        <div id="aucPreflightOut">${renderPreflightOutput()}</div>
      </section>

      <section class="panel panel-pad">
        <div class="kicker">${t("Tờ cứu hộ 60 giây trước giờ thực hành · Slide 38–57", "60-Second Pre-Class Cheat Sheet · Slides 38–57")}</div>
        <h2 class="auc-h2">${t("Quy trình 5 bước & Toàn bộ Bẫy quy định Đấu giá", "5-Step Sequence & Complete Auction Regulation Traps")}</h2>

        <div class="auc-steps-grid" style="margin-top:12px">
          <div class="auc-step-card">
            <div class="auc-step-num">1 · Screen (${t("Lọc phiếu", "Validate")})</div>
            <div class="small">${t("Loại ngay phiếu < giá khởi điểm, sai bước giá, sai bội số lô, > KL đăng ký, > tổng chào bán hoặc để trống.", "Reject forms below reserve, off-tick, wrong lot multiple, > registered qty, > offered qty, or blank.")}</div>
          </div>
          <div class="auc-step-card">
            <div class="auc-step-num">2 · Rank (${t("Xếp giá", "Sort")})</div>
            <div class="small">${t("Xếp toàn bộ phiếu hợp lệ theo GIÁ GIẢM DẦN. Không có giá trần (250.000đ vẫn hợp lệ!).", "Sort all valid bids DESCENDING by price. No price ceiling (extreme bids are valid!).")}</div>
          </div>
          <div class="auc-step-card">
            <div class="auc-step-num">3 · Fill (${t("Phân bổ dần", "Allocate")})</div>
            <div class="small">${t("Phân bổ dần từ cao xuống thấp cho tới khi hết tổng KL chào bán. Trùng giá mà cung còn >= cầu thì KHÔNG chia tỷ lệ.", "Allocate from top down until offered shares run out. Upper-tier ties with sufficient supply do NOT pro-rate.")}</div>
          </div>
          <div class="auc-step-card">
            <div class="auc-step-num">4 · Pro-rate (${t("Chia tỷ lệ", "Pro-rate")})</div>
            <div class="small">${t("Tại mức giá trúng thấp nhất có trùng giá vượt cung: Q_i = KL còn lại × (q_i / Tổng q trùng). Cổ phần lẻ giao cho NĐT đặt KL lớn nhất.", "At a binding marginal tie: Q_i = Remaining × (q_i / Sum tied). Odd-lot residual goes to the largest bidder at that price.")}</div>
          </div>
          <div class="auc-step-card">
            <div class="auc-step-num">5 · Pay (${t("Thanh toán", "Settle")})</div>
            <div class="small">${t("Trả theo giá đặt của chính mình (pay-as-bid). Cọc 10% = 10% × Giá khởi điểm × KL đăng ký. Nộp thêm = Tiền trúng − Cọc.", "Pay your own winning bid. 10% deposit = 10% × Reserve × Registered Qty. Net due = Gross − Deposit.")}</div>
          </div>
        </div>

        <div class="resp-grid-2" style="margin-top:14px">
          <div class="auc-rule-box is-ok">
            <div class="auc-rule-title">${ICO.check} ${t("6 Điều kiện Phiếu hợp lệ (Slide 46)", "6 Valid Bid Form Checks (Slide 46)")}</div>
            <ul class="auc-rule-list small">
              <li>${t("Phiếu do đại lý đấu giá phát hành, có dấu treo hợp lệ.", "Issued by the auction agent with official seal.")}</li>
              <li>${t("Ghi đầy đủ, rõ ràng giá đặt & khối lượng (bằng số và chữ).", "Complete, legible bid price and quantity.")}</li>
              <li>${t("Không tẩy xoá, sửa chữa, rách nát.", "No erasures, alterations, or tears.")}</li>
              <li>${t("Giá đặt >= Giá khởi điểm và chia hết cho Bước giá.", "Bid price >= Reserve price and exact tick multiple.")}</li>
              <li>${t("Tổng khối lượng đặt <= Khối lượng đã đăng ký & đúng bội số lô.", "Total bid qty <= Registered qty and exact lot multiple.")}</li>
              <li>${t("Bỏ phong bì dán kín, ký niêm phong đúng quy định trước giờ đóng hòm phiếu.", "Sealed envelope signed across seal before closing time.")}</li>
            </ul>
          </div>

          <div class="auc-rule-box is-err">
            <div class="auc-rule-title">${ICO.alert} ${t("8 Lỗi bị loại phiếu & Mất cọc 10% (Slide 40, 47)", "8 Invalidation & Deposit Forfeit Grounds (Slides 40, 47)")}</div>
            <ul class="auc-rule-list small">
              <li>${t("Đã đăng ký nhưng không nộp phiếu, hoặc nộp phiếu trắng.", "Registered but failed to submit, or submitted a blank form.")}</li>
              <li>${t("Phiếu không hợp lệ (rách, tẩy xoá, sai mẫu không dấu).", "Invalid, altered, torn, or unsealed form.")}</li>
              <li>${t("Đặt giá thấp hơn giá khởi điểm.", "Bid price below reserve price.")}</li>
              <li>${t("Vi phạm bước giá (ví dụ 71.250đ khi bước giá 100đ).", "Breaching tick-size rule (e.g., 71,250 on 100 tick).")}</li>
              <li>${t("Bỏ trống giá đặt hoặc bỏ trống khối lượng.", "Omitting bid price or share quantity.")}</li>
              <li>${t("Đặt vượt khối lượng đã đăng ký hoặc vượt tổng CP chào bán.", "Bidding more than registered qty or total shares offered.")}</li>
              <li>${t("Đăng ký nhưng không đặt mua một phần hoặc toàn bộ.", "Registering but failing to bid in whole or in part.")}</li>
              <li>${t("Trúng đấu giá nhưng từ chối nộp tiền nhận cổ phần.", "Winning shares but refusing to take up & pay.")}</li>
            </ul>
          </div>
        </div>

        <div class="auc-traps-grid" style="margin-top:14px">
          <div class="auc-trap-card">
            <div class="auc-trap-tag mono">TRAP 01</div>
            <b>${t("C = 250.000đ vẫn hợp lệ!", "C = 250,000 is VALID!")}</b>
            <p class="small muted">${t("Đấu giá không có giá trần. Không được tự ý loại phiếu giá cao bất thường.", "No price ceiling exists. Never reject extreme high bids.")}</p>
          </div>
          <div class="auc-trap-card">
            <div class="auc-trap-tag mono">TRAP 02</div>
            <b>${t("Trùng giá vùng trên KHÔNG chia tỷ lệ", "Upper-tier tie does NOT pro-rate")}</b>
            <p class="small muted">${t("Slide 57: E & F cùng đặt 71.000đ (29,51tr) <= cung còn 34,15tr -> trúng 100%.", "Slide 57: E & F @ 71,000 (29.51M) <= 34.15M left -> 100% fill.")}</p>
          </div>
          <div class="auc-trap-card">
            <div class="auc-trap-tag mono">TRAP 03</div>
            <b>${t("Không trúng != Mất cọc", "Losing != Forfeiting deposit")}</b>
            <p class="small muted">${t("Phiếu hợp lệ nhưng đặt thấp hơn giá cắt biên được hoàn cọc 100%.", "Valid bids below the clearing price receive a 100% deposit refund.")}</p>
          </div>
          <div class="auc-trap-card">
            <div class="auc-trap-tag mono">TRAP 04</div>
            <b>${t("Cọc tính theo Giá khởi điểm", "Deposit uses Reserve Price")}</b>
            <p class="small muted">${t("Luôn lấy 10% × Giá khởi điểm × KL đăng ký — KHÔNG lấy giá đặt hay KL trúng.", "Always 10% × Reserve × Registered Qty — never bid price or filled qty.")}</p>
          </div>
          <div class="auc-trap-card">
            <div class="auc-trap-tag mono">TRAP 05</div>
            <b>${t("Cổ phần lẻ -> NĐT lớn nhất", "Odd-lot -> Largest tied bidder")}</b>
            <p class="small muted">${t("Slide 50: Phần dư khi chia tỷ lệ cộng cho NĐT đặt KL lớn nhất tại mức giá đó.", "Slide 50: Residual odd shares go to the largest bidder at the tied price.")}</p>
          </div>
          <div class="auc-trap-card">
            <div class="auc-trap-tag mono">TRAP 06</div>
            <b>${t("Auction != Book-building", "Pay-as-bid != Uniform price")}</b>
            <p class="small muted">${t("Đấu giá trả giá của mình; Dựng sổ trả 1 giá chung duy nhất (Slide 37).", "Auction winners pay own bid; Book-building uses one clearing price.")}</p>
          </div>
        </div>

        <div class="auc-callout auc-callout-warn" style="margin-top:14px">
          <div class="auc-callout-title">${ICO.help} ${t("4 câu nên hỏi xác nhận TS. Ngô Sỹ Nam ngay đầu buổi thực hành", "4 Quick Clarifications to Confirm with the Lecturer at Class Start")}</div>
          <ol class="auc-ask-list small">
            <li>${t("<b>Mốc 1+</b> là thấp hơn <i>giá thành công bình quân</i> đúng không thầy, và có tính cả trường hợp trúng một phần (chia tỷ lệ) không?", "Is <b>1+</b> defined strictly below the <i>weighted average successful price</i>, and do partial/pro-rata fills qualify?")}</li>
            <li>${t("<b>Mốc 2+</b> nếu có nhiều bạn cùng trúng ở mức giá mua thấp nhất thì cả nhóm cùng được 2+ hay xét thêm khối lượng?", "If multiple students tie at the lowest winning price, do all tied winners receive <b>2+</b>?")}</li>
            <li>${t("Trong lượt thực hành trên lớp, mỗi phiếu được ghi <b>1 mức giá hay tối đa 2 mức giá</b> như thể lệ Slide 52?", "Does the in-class round allow <b>1 price level or up to 2 price levels</b> per bid form (as on Slide 52)?")}</li>
            <li>${t("Lớp mình đấu giá <b>1 vòng hay nhiều vòng</b>, và có giới hạn ngân sách/khối lượng đăng ký tối đa cho mỗi sinh viên không?", "Will we run <b>1 round or multiple rounds</b>, and is there a per-student budget or share cap?")}</li>
          </ol>
        </div>
      </section>

      <section class="panel panel-pad" style="margin-top:14px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px">
          <div>
            <div class="kicker">${t("Kiểm tra tốc chiến · Bám sát Slide 38–57 & tr. 174–176", "Speed Drill · Slides 38–57 & pp. 174–176")}</div>
            <h3 class="auc-h3">${t("10 Câu Bẫy Quy Định & Phân Bổ Đấu Giá", "10 Auction Regulation & Allocation Trap Questions")}</h3>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <span class="tag ${allDone && correctCount >= 8 ? "tag-ok" : "tag-brand"} mono">${t("Đúng", "Score")}: ${correctCount}/${TRAP_QUESTIONS.length} (${answeredCount}/${TRAP_QUESTIONS.length})</span>
            <button type="button" class="btn btn-sm" id="aucDrillResetBtn">${ICO.rotate} ${t("Làm lại 10 câu", "Reset Drill")}</button>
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
                ${rev ? `<div class="auc-q-expl small"><b>${picked === q.ans ? t("Chính xác!", "Correct!") : t("Chú ý bẫy!", "Watch the trap!")}</b> ${esc(isEn() ? q.explEn : q.explVi)}</div>` : ""}
              </div>`;
          }).join("")}
        </div>
      </section>
    `;
  }

  /* ==========================================================================
     11. STUDIO SHELL MOUNT & EVENT WIRING
     ========================================================================== */
  function mount(container, helpers) {
    if (!container) return;
    const sfx = (helpers && helpers.SFX) || { tap() {}, flip() {}, correct() {}, wrong() {}, complete() {} };
    const toast = (helpers && helpers.showToast) || function () {};
    const burst = (helpers && helpers.spawnMicroBurst) || function () {};
    const syncSlides = (helpers && helpers.syncSlidingControls) || function () {};
    const enhanceA11y = (helpers && helpers.enhanceInteractiveA11y) || function () {};
    const upgradeTips = (helpers && helpers.upgradeNativeTitles) || function () {};

    function repaint() {
      const stats = loadStats();
      const wsDoneCount = Object.keys(stats.worksheetsPassed || {}).length;
      const arenaWonCount = Object.values(stats.arenaBest || {}).filter((v) => v === "2plus" || v === "1plus").length;

      container.innerHTML = `
        <div class="page-header stagger" style="--i:0">
          <div style="flex:1;min-width:0">
            <div class="kicker">${t("CHƯƠNG 02 · SLIDE 38–57 · THỰC HÀNH ĐẤU GIÁ CỔ PHẦN", "CHAPTER 02 · SLIDES 38–57 · SHARE ISSUANCE AUCTION")}</div>
            <h1 class="h1">${t("Phòng Thực hành Đấu giá Cổ phiếu", "Share Issuance Auction Studio")}</h1>
            <p class="lead">${t(
              "Tự luyện sổ lệnh chuẩn Slide 52–57, kiểm tra chéo bài tập tức thì, thực chiến đấu trường 4 vòng săn 2+/1+ và kiểm tra phiếu 10 giây trước khi nộp.",
              "Practice Slide 52–57 order books step-by-step, cross-check allocations live, train 2+/1+ bidding tactics across 4 rounds, and pre-check bids in 10 seconds."
            )}</p>
          </div>
          <div class="auc-header-stats">
            <div class="auc-hstat">
              <span class="auc-hstat-lbl">${t("Bài sổ lệnh", "Workbooks")}</span>
              <b class="mono">${wsDoneCount}/${PRESETS.length}+</b>
            </div>
            <div class="auc-hstat">
              <span class="auc-hstat-lbl">${t("Vòng thắng 1+/2+", "Arena 1+/2+")}</span>
              <b class="mono">${arenaWonCount}/4</b>
            </div>
            <div class="auc-hstat">
              <span class="auc-hstat-lbl">${t("Bẫy quy định", "Rule Drill")}</span>
              <b class="mono">${stats.drillBest || 0}/10</b>
            </div>
          </div>
        </div>

        <div class="uline-tabs auc-main-tabs" id="aucMainTabs" role="tablist">
          <button type="button" class="uline-tab ${localState.tab === "workbench" ? "active" : ""}" data-auctab="workbench">${ICO.calc} <span>${t("Xưởng Sổ lệnh", "Order-Book Lab")}</span></button>
          <button type="button" class="uline-tab ${localState.tab === "arena" ? "active" : ""}" data-auctab="arena">${ICO.trophy} <span>${t("Đấu trường 2+/1+", "2+/1+ Arena")}</span></button>
          <button type="button" class="uline-tab ${localState.tab === "radar" ? "active" : ""}" data-auctab="radar">${ICO.shield} <span>${t("Cứu hộ & 10 Bẫy", "60s Radar & Drill")}</span></button>
        </div>

        <div class="auc-body" id="aucTabBody">
          ${localState.tab === "workbench" ? renderWorkbenchTab() : ""}
          ${localState.tab === "arena" ? renderArenaTab() : ""}
          ${localState.tab === "radar" ? renderRadarTab() : ""}
        </div>
      `;

      bindEvents();
      upgradeTips(container);
      enhanceA11y(container);
      syncSlides(container);
    }

    function bindEvents() {
      container.querySelectorAll("[data-auctab]").forEach((btn) => {
        btn.onclick = () => {
          if (localState.tab === btn.dataset.auctab) return;
          sfx.tap();
          localState.tab = btn.dataset.auctab;
          repaint();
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
          toast(t("Đã sinh đề bẫy ngẫu nhiên mới!", "Generated a fresh random trap drill!"));
        };
      }

      const copyToSolver = container.querySelector("#aucCopyToSolver");
      if (copyToSolver) {
        copyToSolver.onclick = () => {
          sfx.tap();
          loadPresetIntoSolver(localState.activeProblem);
          localState.wbMode = "solver";
          repaint();
          toast(t("Đã chuyển sổ lệnh sang Solver để chỉnh sửa tự do.", "Loaded into Live Solver for custom editing."));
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
          toast(filled ? t(`Đã điền 0 cho ${filled} ô còn trống.`, `Filled ${filled} empty cells with 0.`) : t("Không còn ô nào trống.", "No empty cells left."));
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
            qtyEl.placeholder = chk.checked ? t("Phiếu bị loại", "Rejected") : t("Nhập KL (hoặc 0)...", "Shares (or 0)...");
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
            toast(t("Xuất sắc! Bạn giải đúng 100% sổ lệnh đấu giá.", "Perfect! 100% accurate auction allocation."));
          } else {
            sfx.wrong();
            toast(t(`Đúng ${report.correctChecks}/${report.totalChecks} mục — xem chi tiết từng bước bên dưới.`, `Scored ${report.correctChecks}/${report.totalChecks} — check step breakdown below.`));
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

      // Live Solver bindings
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
            // Strip standalone trailing units like "CP" or "VND"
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
            toast(t("Không đọc được dòng lệnh hợp lệ. Định dạng mỗi dòng: Tên  Giá  KL", "Could not parse rows. Format each line as: Name Price Qty"));
            return;
          }
          sfx.correct(1);
          localState.solverBids = parsed;
          localState.solverExtra = null;
          localState.solverPasteOpen = false;
          repaint();
          toast(t(`Đã nạp ${parsed.length} lệnh vào Solver!`, `Imported ${parsed.length} bids into Solver!`));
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

      // Tab 2: Arena bindings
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
          toast(t("Đã mở phòng đấu giá mới với tâm lý cầu & đối thủ mới!", "Opened a fresh auction room with new demand mood & peers!"));
        };
      }

      const arFillNeutral = container.querySelector("#aucArenaFillNeutral");
      if (arFillNeutral) {
        arFillNeutral.onclick = () => {
          const round = ARENA_ROUNDS.find((r) => r.id === localState.arenaRoundId) || ARENA_ROUNDS[0];
          sfx.tap();
          localState.arenaP1 = String(round.neutralHint.p1);
          localState.arenaQ1 = String(round.neutralHint.q1);
          if (round.allowSplit && localState.arenaUseSplit) {
            localState.arenaP2 = String(round.neutralHint.p2 || "");
            localState.arenaQ2 = String(round.neutralHint.q2 || "");
          }
          localState.arenaPrecheck = null;
          repaint();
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
              title: t("Phiếu đấu giá HỢP LỆ 100% — An toàn tiền cọc!", "Bid form is 100% VALID — Deposit safe!"),
              detail: t("Đạt đủ chuẩn: >= Giá khởi điểm, đúng bước giá, đúng bội số lô và tổng KL <= KL đã đăng ký.", "Passes all checks: >= Reserve, exact tick, exact lot multiple, and within registered qty.")
            };
          } else {
            sfx.wrong();
            localState.arenaPrecheck = {
              ok: false,
              title: t("CẢNH BÁO: Phiếu sẽ BỊ LOẠI & MẤT CỌC 10% nếu nộp ngay!", "WARNING: Form will be REJECTED & FORFEIT 10% deposit if submitted!"),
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
          const resObj = evaluateArenaSubmission(round, localState.arenaIsWhatIf);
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
          localState.arenaIsWhatIf = true;
          localState.arenaPrecheck = null;
          repaint();
          const p1El = container.querySelector("#aucArenaP1");
          if (p1El) { p1El.focus(); p1El.select(); }
          toast(t("Chế độ What-If: giữ nguyên sổ lệnh đối thủ — hãy sửa giá để thử kịch bản khác!", "What-If mode: peers locked — adjust your bid to test another price!"));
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

      // Tab 3: 10s Pre-Flight live updater (no repaint, keeps focus!)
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

      // Tab 3: Rule Radar 10-question drill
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
    resetWorksheetForProblem(PRESETS[0]);
    loadPresetIntoSolver(PRESETS[0]);
    loadArenaRound(1, false);
    localState.drillPicked = {};
    localState.tab = "workbench";
    localState.wbMode = "worksheet";
  }

  window.IB_AUCTION_STUDIO = {
    mount,
    runEngine: runAuctionEngine,
    PRESETS,
    ARENA_ROUNDS,
    TRAP_QUESTIONS,
    resetMemoryState
  };
})();
