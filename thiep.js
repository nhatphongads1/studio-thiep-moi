/* Vẽ thiệp mời lên canvas 1200x1800 (tỉ lệ 2:3).
   Nguyên tắc dàn trang (Skill Poster sản phẩm): đường mắt Mặt khách → Tên khách → Sự kiện,
   tỉ lệ màu nền/phụ/nhấn, thứ bậc chữ rõ, chữ không đè nhau, chỉ in chữ người dùng nhập. */
(function (g) {
  "use strict";
  const W = 1200, H = 1800, LE = 80;

  const THEME = {
    vang: {
      nen: ["#2A1D0A", "#0B0805", "#030202"], khung: "#C99A3E", khungMo: "rgba(201,154,62,.35)",
      nhan: ["#FFF3C4", "#F2C94C", "#B8862B", "#F9E08B"], chu: "#F5EBD3", mo: "#B9A57E",
      the: ["#5A4316", "#C99A3E", "#2B200C"], vongAnh: ["#FFF3C4", "#C99A3E", "#7A5A1C"],
      qrNen: "#FFFFFF", qrMa: "#000000", phatSang: "rgba(242,201,76,.28)", oTick: "#E9B949", tick: "#1A1206",
      kim: { quang: "rgba(242,190,70,.55)", khoi: "#4A3008", vien: "#3A2606", sang: "#FFF8DC",
        loi: [[0, "#FFF7D1"], [0.3, "#F9DC7C"], [0.48, "#E3B04A"], [0.52, "#B9842A"], [0.75, "#F2CD6B"], [1, "#9C6A1C"]] },
      hat: "rgba(242,201,76,A)", denSan: "rgba(255,214,120,.16)", tongAnh: "rgba(214,160,60,.45)",
    },
    xanh: {
      nen: ["#FFFFFF", "#EEF4FF", "#DCE8FF"], khung: "#1E5BD8", khungMo: "rgba(30,91,216,.25)",
      nhan: ["#3B7BFF", "#1E5BD8", "#0F3A99", "#2F6CF0"], chu: "#0F1B33", mo: "#4A5B7A",
      the: ["#BFD4FF", "#3B7BFF", "#0F3A99"], vongAnh: ["#8FB6FF", "#1E5BD8", "#0F3A99"],
      qrNen: "#FFFFFF", qrMa: "#0F1B33", phatSang: "rgba(59,123,255,.22)", oTick: "#1E5BD8", tick: "#FFFFFF",
      kim: { quang: "rgba(59,123,255,.35)", khoi: "#0A2A6E", vien: "#08245E", sang: "#A9C6FF",
        loi: [[0, "#CFE0FF"], [0.3, "#6FA0FF"], [0.48, "#2F6CF0"], [0.52, "#1748B8"], [0.75, "#3B7BFF"], [1, "#0F3A99"]] },
      hat: "rgba(59,123,255,A)", denSan: "rgba(120,170,255,.18)", tongAnh: "rgba(80,140,255,.30)",
    },
  };

  const F_TEN = "Montserrat", F_SK = "Oswald";

  function font(w, s, fam) { return `${w} ${s}px "${fam}", "Segoe UI", Arial, sans-serif`; }
  function spacing(ctx, px) { if ("letterSpacing" in ctx) ctx.letterSpacing = px + "px"; }

  function vuaChu(ctx, text, maxW, size, min, w, fam, ls = 0) {
    for (let s = size; s >= min; s -= 2) {
      ctx.font = font(w, s, fam); spacing(ctx, ls);
      if (ctx.measureText(text).width <= maxW) return s;
    }
    return min;
  }

  function nhanDoc(ctx, y0, y1, stops) {
    const gr = ctx.createLinearGradient(0, y0, 0, y1);
    stops.forEach((c, i) => gr.addColorStop(i / (stops.length - 1), c));
    return gr;
  }

  function bo(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function phuAnh(ctx, img, x, y, w, h, zoom = 1, px = 0.5, py = 0.3) {
    const sc = Math.max(w / img.naturalWidth, h / img.naturalHeight) * zoom;
    const nw = img.naturalWidth * sc, nh = img.naturalHeight * sc;
    ctx.drawImage(img, x + (w - nw) * px, y + (h - nh) * py, nw, nh);
  }

  function xuongDong(ctx, text, maxW, maxDong) {
    const tu = text.split(/\s+/).filter(Boolean), dong = []; let cur = "";
    for (const t of tu) {
      const thu = cur ? cur + " " + t : t;
      if (ctx.measureText(thu).width > maxW && cur) { dong.push(cur); cur = t; } else cur = thu;
    }
    if (cur) dong.push(cur);
    if (dong.length > maxDong) {
      const giu = dong.slice(0, maxDong); let cuoi = giu[maxDong - 1];
      while (ctx.measureText(cuoi + "…").width > maxW && cuoi.includes(" ")) cuoi = cuoi.slice(0, cuoi.lastIndexOf(" "));
      giu[maxDong - 1] = cuoi + "…"; return giu;
    }
    return dong;
  }

  function chuGiua(ctx, text, y, fill) { ctx.fillStyle = fill; ctx.textAlign = "center"; ctx.fillText(text, W / 2, y); }

  // Chữ ánh kim nổi khối: quầng sáng → bóng đổ khối → viền tối → lõi kim loại → vệt sáng mảnh
  function chuKimLoai(ctx, text, y, size, t) {
    ctx.textAlign = "center";
    const k = t.kim;
    ctx.save();
    ctx.shadowColor = k.quang; ctx.shadowBlur = size * 0.45;
    ctx.fillStyle = k.khoi; ctx.fillText(text, W / 2, y + size * 0.06);
    ctx.restore();
    ctx.lineJoin = "round"; ctx.lineWidth = Math.max(3, size * 0.07); ctx.strokeStyle = k.vien;
    ctx.strokeText(text, W / 2, y + size * 0.02);
    // vệt sáng mép trên: tô chữ màu sáng lệch lên một chút, lõi phủ lên (không dùng strokeText vì lộ nét chéo bên trong chữ)
    ctx.save(); ctx.globalAlpha = 0.7; ctx.fillStyle = k.sang;
    ctx.fillText(text, W / 2, y - Math.max(1.5, size * 0.018)); ctx.restore();
    const gr = ctx.createLinearGradient(0, y - size * 0.82, 0, y + size * 0.05);
    k.loi.forEach(([p, c]) => gr.addColorStop(p, c));
    ctx.fillStyle = gr; ctx.fillText(text, W / 2, y);
  }

  // Biểu tượng nhỏ: đồng hồ / lịch / ghim địa điểm
  function bieuTuong(ctx, loai, x, y, s, mau) {
    ctx.save(); ctx.strokeStyle = mau; ctx.fillStyle = mau; ctx.lineWidth = s * 0.11; ctx.lineCap = "round"; ctx.lineJoin = "round";
    const c = s / 2;
    if (loai === "gio") {
      ctx.beginPath(); ctx.arc(x + c, y + c, c * 0.85, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + c, y + c); ctx.lineTo(x + c, y + c * 0.45); ctx.moveTo(x + c, y + c); ctx.lineTo(x + c * 1.4, y + c * 1.2); ctx.stroke();
    } else if (loai === "ngay") {
      bo(ctx, x + s * 0.08, y + s * 0.18, s * 0.84, s * 0.74, s * 0.12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + s * 0.08, y + s * 0.4); ctx.lineTo(x + s * 0.92, y + s * 0.4);
      ctx.moveTo(x + s * 0.3, y + s * 0.08); ctx.lineTo(x + s * 0.3, y + s * 0.26); ctx.moveTo(x + s * 0.7, y + s * 0.08); ctx.lineTo(x + s * 0.7, y + s * 0.26); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(x + c, y + s * 0.38, s * 0.3, Math.PI, 0); ctx.lineTo(x + c, y + s * 0.95); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.beginPath(); ctx.arc(x + c, y + s * 0.38, s * 0.11, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // Dòng có biểu tượng, căn giữa: [[loai, chu], ...]
  function dongBieuTuong(ctx, muc, y, size, w, t, fam) {
    const s = size, cach = 16, gap = 44;
    ctx.font = font(w, size, fam);
    const rong = muc.map(([, c]) => s + cach + ctx.measureText(c).width);
    let tong = rong.reduce((a, b) => a + b, 0) + gap * (muc.length - 1);
    let x = (W - tong) / 2;
    muc.forEach(([loai, chu], i) => {
      bieuTuong(ctx, loai, x, y - s * 0.86, s, t.nhan[1]);
      ctx.textAlign = "left"; ctx.fillStyle = t.chu; ctx.fillText(chu, x + s + cach, y);
      x += rong[i] + gap;
    });
    return tong;
  }

  // Hạt sáng cố định (không ngẫu nhiên giữa các lần vẽ)
  function dotSang(ctx, t) {
    let h = 7;
    const rnd = () => ((h = (h * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 46; i++) {
      const x = 60 + rnd() * (W - 120), y = 60 + rnd() * 760, r = 2 + rnd() * 9, a = 0.05 + rnd() * 0.16;
      const g2 = ctx.createRadialGradient(x, y, 0, x, y, r * 2.2);
      g2.addColorStop(0, t.hat.replace("A", a.toFixed(2))); g2.addColorStop(1, t.hat.replace("A", "0"));
      ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, Math.PI * 2); ctx.fill();
    }
  }

  function gachHaiBen(ctx, y, rongChu, mau) {
    ctx.strokeStyle = mau; ctx.lineWidth = 2;
    const x1 = W / 2 - rongChu / 2 - 24, x2 = W / 2 + rongChu / 2 + 24;
    ctx.beginPath(); ctx.moveTo(x1 - 90, y); ctx.lineTo(x1, y); ctx.moveTo(x2, y); ctx.lineTo(x2 + 90, y); ctx.stroke();
    [x1 - 96, x2 + 96].forEach((x) => { ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fillStyle = mau; ctx.fill(); });
  }

  function veQR(ctx, text, x, y, size, t) {
    ctx.fillStyle = t.qrNen; bo(ctx, x, y, size, size, 18); ctx.fill();
    if (!text || typeof g.qrcode !== "function") {
      ctx.fillStyle = t.mo; ctx.font = font(600, 20, F_TEN); ctx.textAlign = "center";
      ctx.fillText(text ? "Chưa tải được mã QR" : "Chưa có link QR", x + size / 2, y + size / 2);
      return;
    }
    const qr = g.qrcode(0, "M"); qr.addData(text); qr.make();
    const n = qr.getModuleCount(), pad = 18, o = (size - pad * 2) / n;
    ctx.fillStyle = t.qrMa;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++)
      if (qr.isDark(r, c)) ctx.fillRect(Math.floor(x + pad + c * o), Math.floor(y + pad + r * o), Math.ceil(o), Math.ceil(o));
  }

  /** d: dữ liệu sự kiện, d.chinh = diễn giả chính, d.khach[] = khách mời; anh: {chinh, khach[]}; khung: {zoom,x,y} cho ảnh chính */
  function veThiep(canvas, d, tenTheme, anh, khung) {
    const t = THEME[tenTheme] || THEME.vang;
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d");
    ctx.textBaseline = "alphabetic";

    // ---- nền + khung ----
    const nen = ctx.createRadialGradient(W / 2, 360, 40, W / 2, 700, 1200);
    t.nen.forEach((c, i) => nen.addColorStop(i / (t.nen.length - 1), c));
    ctx.fillStyle = nen; ctx.fillRect(0, 0, W, H);
    // đèn sân khấu chiếu từ trên xuống + hạt sáng
    const den = ctx.createRadialGradient(W / 2, -120, 20, W / 2, 200, 760);
    den.addColorStop(0, t.denSan); den.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = den; ctx.fillRect(0, 0, W, 980);
    dotSang(ctx, t);
    ctx.strokeStyle = t.khung; ctx.lineWidth = 3; bo(ctx, 34, 34, W - 68, H - 68, 26); ctx.stroke();
    ctx.strokeStyle = t.khungMo; ctx.lineWidth = 1.5; bo(ctx, 48, 48, W - 96, H - 96, 20); ctx.stroke();

    // ---- dòng mở đầu ----
    let y = 128;
    if (d.moDau) {
      ctx.font = font(700, 26, F_TEN); spacing(ctx, 8);
      const r = ctx.measureText(d.moDau.toUpperCase()).width;
      chuGiua(ctx, d.moDau.toUpperCase(), y, t.nhan[1]);
      spacing(ctx, 0); gachHaiBen(ctx, y - 9, r, t.khung);
    }

    // ---- ảnh diễn giả chính (tâm điểm 1) ----
    const chinh = d.chinh || {};
    const cx = W / 2, cy = 338, R = 160;
    const sang = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.9);
    sang.addColorStop(0, t.phatSang); sang.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sang; ctx.fillRect(cx - R * 2, cy - R * 2, R * 4, R * 4);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
    if (anh.chinh) phuAnh(ctx, anh.chinh, cx - R, cy - R, R * 2, R * 2, khung.zoom, khung.x, khung.y);
    else {
      ctx.fillStyle = t.khungMo; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
      ctx.fillStyle = t.mo; ctx.font = font(600, 24, F_TEN); ctx.textAlign = "center"; ctx.fillText("Ảnh diễn giả chính", cx, cy + 8);
    }
    ctx.restore();
    ctx.save(); ctx.shadowColor = t.kim.quang; ctx.shadowBlur = 34;
    ctx.lineWidth = 7; ctx.strokeStyle = nhanDoc(ctx, cy - R, cy + R, t.vongAnh);
    ctx.beginPath(); ctx.arc(cx, cy, R + 4, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    ctx.lineWidth = 1.5; ctx.strokeStyle = t.kim.sang; ctx.globalAlpha = 0.6;
    ctx.beginPath(); ctx.arc(cx, cy, R + 13, -Math.PI * 0.85, -Math.PI * 0.15); ctx.stroke(); ctx.globalAlpha = 1;

    // ---- tên diễn giả chính (tâm điểm 2) + vai trò ----
    y = 598;
    const ten = (chinh.ten || "Tên diễn giả").toUpperCase();
    const sTen = vuaChu(ctx, ten, W - 2 * LE - 40, 92, 50, 900, F_TEN, 1);
    ctx.font = font(900, sTen, F_TEN); spacing(ctx, 1);
    chuKimLoai(ctx, ten, y, sTen, t);
    spacing(ctx, 0);

    // ---- vai trò + tên sự kiện (tâm điểm 3) ----
    // Khoảng cách tính theo cỡ chữ: chừa chỗ cho dấu dưới (Ậ, Ộ) và dấu trên (Ấ, Ế) để không đè nhau
    y += Math.round(sTen * 0.2) + 40;
    if (chinh.vaiTro) {
      const sV = vuaChu(ctx, chinh.vaiTro.toUpperCase(), W - 2 * LE - 80, 24, 16, 600, F_TEN, 6);
      ctx.font = font(600, sV, F_TEN); spacing(ctx, 6); chuGiua(ctx, chinh.vaiTro.toUpperCase(), y, t.mo); spacing(ctx, 0);
    }
    if (d.tenSK) {
      const sk = d.tenSK.toUpperCase();
      const s = vuaChu(ctx, sk, W - 2 * LE, 100, 56, 700, F_SK, 2);
      y += 24 + Math.round(s * 1.0);
      ctx.font = font(700, s, F_SK); spacing(ctx, 2);
      chuKimLoai(ctx, sk, y, s, t); spacing(ctx, 0);
    } else y += 40;
    if (d.phu) {
      y += 50;
      const s = vuaChu(ctx, d.phu.toUpperCase(), W - 2 * LE, 26, 18, 700, F_TEN, 4);
      ctx.font = font(700, s, F_TEN); spacing(ctx, 4); chuGiua(ctx, d.phu.toUpperCase(), y, t.chu); spacing(ctx, 0);
    }
    if (d.moTa) {
      ctx.font = font(500, 22, F_TEN);
      xuongDong(ctx, d.moTa, W - 2 * LE - 120, 2).forEach((l) => { y += 34; chuGiua(ctx, l, y, t.mo); });
    }

    // ---- khách mời (hàng dưới) ----
    const dsK = (d.khach || []).map((p, i) => ({ ...p, i })).filter((x) => x && x.ten);
    if (dsK.length) {
      y += 18;
      if (d.tieuDeKhach) {
        y += 26; ctx.font = font(800, 22, F_TEN); spacing(ctx, 6);
        const k = d.tieuDeKhach.toUpperCase(), r = ctx.measureText(k).width;
        chuGiua(ctx, k, y, t.nhan[1]); spacing(ctx, 0); gachHaiBen(ctx, y - 8, r, t.khung);
        y += 20;
      }
      const dg = dsK;
      const gap = 20, n = dg.length, cw = Math.min(250, (W - 2 * LE - gap * (n - 1)) / n), ch = 296;
      let x = (W - (cw * n + gap * (n - 1))) / 2;
      dg.forEach((p, i) => {
        ctx.save(); bo(ctx, x, y, cw, ch, 18); ctx.clip();
        ctx.fillStyle = nhanDoc(ctx, y, y + ch, t.the); ctx.fillRect(x, y, cw, ch);
        const img = (anh.khach || [])[p.i];
        if (img) {
          const k = p.khung || {}; phuAnh(ctx, img, x, y, cw, ch, k.zoom || 1, k.x ?? 0.5, k.y ?? 0.2);
          // phủ tông màu chung cho cả hàng diễn giả (đồng bộ như ảnh studio)
          ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = t.tongAnh; ctx.fillRect(x, y, cw, ch);
          ctx.globalCompositeOperation = "source-over";
        } else {
          ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.font = font(800, 64, F_TEN); ctx.textAlign = "center";
          ctx.fillText(p.ten.trim().split(/\s+/).pop().charAt(0).toUpperCase(), x + cw / 2, y + ch / 2 - 10);
        }
        const toi = ctx.createLinearGradient(0, y + ch * 0.55, 0, y + ch);
        toi.addColorStop(0, "rgba(0,0,0,0)"); toi.addColorStop(1, "rgba(0,0,0,.82)");
        ctx.fillStyle = toi; ctx.fillRect(x, y, cw, ch);
        ctx.restore();
        ctx.strokeStyle = t.khung; ctx.lineWidth = 2; bo(ctx, x, y, cw, ch, 18); ctx.stroke();
        ctx.textAlign = "center";
        const sN = vuaChu(ctx, p.ten, cw - 20, 24, 15, 800, F_TEN);
        ctx.font = font(800, sN, F_TEN); ctx.fillStyle = "#FFFFFF"; ctx.fillText(p.ten, x + cw / 2, y + ch - (p.vaiTro ? 44 : 22));
        if (p.vaiTro) {
          const sV = vuaChu(ctx, p.vaiTro, cw - 20, 16, 12, 600, F_TEN);
          ctx.font = font(600, sV, F_TEN); ctx.fillStyle = t === THEME.vang ? "#F2C94C" : "#BFD4FF";
          ctx.fillText(p.vaiTro, x + cw / 2, y + ch - 18);
        }
        x += cw + gap;
      });
      y += ch;
    }

    // ---- thời gian, địa điểm ----
    const muc1 = [];
    if (d.gio) muc1.push(["gio", d.gio]);
    if (d.ngay) muc1.push(["ngay", d.ngay]);
    if (muc1.length) {
      y += 50; let s = 26;
      for (; s > 16; s -= 2) { ctx.font = font(700, s, F_TEN); const r = muc1.reduce((a, [, c]) => a + s + 16 + ctx.measureText(c).width, 0) + 44 * (muc1.length - 1); if (r <= W - 2 * LE) break; }
      dongBieuTuong(ctx, muc1, y, s, 700, t, F_TEN);
    }
    if (d.diaDiem) {
      y += 44; let s = 22;
      for (; s > 14; s -= 2) { ctx.font = font(500, s, F_TEN); if (s + 16 + ctx.measureText(d.diaDiem).width <= W - 2 * LE) break; }
      const luu = t.chu; t.chu = t.mo; dongBieuTuong(ctx, [["dia", d.diaDiem]], y, s, 500, t, F_TEN); t.chu = luu;
    }

    // ---- lợi ích + QR ----
    const li = (d.loiIch || "").split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 6);
    const coQR = !!d.qr;
    const qrS = 250, chanTren = H - 130;
    let yKhoi = Math.max(y + 54, 1330);
    const cotTraiW = coQR ? W - 2 * LE - qrS - 50 : W - 2 * LE;
    if (li.length || d.tieuDeLoiIch) {
      let yy = yKhoi;
      if (d.tieuDeLoiIch) {
        ctx.textAlign = "left"; ctx.font = font(800, 26, F_TEN); spacing(ctx, 3);
        ctx.fillStyle = t.nhan[1]; ctx.fillText(d.tieuDeLoiIch.toUpperCase(), LE + 10, yy + 26); spacing(ctx, 0);
        yy += 52;
      }
      const buoc = Math.min(48, (chanTren - yy) / Math.max(1, li.length));
      li.forEach((dong, i) => {
        const o = 32;
        ctx.save(); ctx.shadowColor = t.kim.quang; ctx.shadowBlur = 10;
        ctx.fillStyle = nhanDoc(ctx, yy, yy + o, [t.kim.loi[1][1], t.kim.loi[3][1]]); bo(ctx, LE + 10, yy - 2, o, o, 7); ctx.fill(); ctx.restore();
        ctx.fillStyle = t.tick; ctx.font = font(800, 18, F_TEN); ctx.textAlign = "center";
        ctx.fillText(String(i + 1), LE + 10 + o / 2, yy + 21);
        ctx.textAlign = "left";
        const s = vuaChu(ctx, dong, cotTraiW - 56, 22, 16, 600, F_TEN);
        ctx.font = font(600, s, F_TEN); ctx.fillStyle = t.chu;
        let chu = dong; while (ctx.measureText(chu).width > cotTraiW - 56 && chu.length > 4) chu = chu.slice(0, -2);
        ctx.fillText(chu === dong ? chu : chu + "…", LE + 56, yy + 23);
        yy += buoc;
      });
    }
    if (coQR) {
      const qx = W - LE - qrS - 6, qy = yKhoi + 6;
      ctx.shadowColor = t.phatSang; ctx.shadowBlur = 24; veQR(ctx, d.qr, qx, qy, qrS, t); ctx.shadowBlur = 0;
      if (d.qrChu) {
        ctx.textAlign = "center"; const s = vuaChu(ctx, d.qrChu, qrS + 40, 18, 13, 600, F_TEN);
        ctx.font = font(600, s, F_TEN); ctx.fillStyle = t.mo; ctx.fillText(d.qrChu, qx + qrS / 2, qy + qrS + 30);
      }
    }

    // ---- câu kết ----
    if (d.ket) {
      const k = d.ket.toUpperCase(); const yk = H - 82;
      const s = vuaChu(ctx, k, W - 2 * LE - 260, 30, 18, 700, F_SK, 6);
      ctx.font = font(700, s, F_SK); spacing(ctx, 6);
      const r = ctx.measureText(k).width; chuGiua(ctx, k, yk, t.nhan[1]); spacing(ctx, 0);
      gachHaiBen(ctx, yk - s / 3, r, t.khung);
    }
  }

  async function napFont() {
    try {
      await Promise.all([
        document.fonts.load(font(900, 80, F_TEN)), document.fonts.load(font(700, 40, F_TEN)),
        document.fonts.load(font(600, 20, F_TEN)), document.fonts.load(font(500, 20, F_TEN)),
        document.fonts.load(font(800, 20, F_TEN)), document.fonts.load(font(700, 80, F_SK)),
      ]);
    } catch (e) { /* không mạng: dùng font hệ thống */ }
  }

  g.Thiep = { W, H, veThiep, napFont, THEME };
})(window);
