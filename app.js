/* Studio Thiệp Mời v2 — 3 bước: Diễn giả chính → Khách mời → (Sự kiện) → TẠO THIỆP */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const LUU = "studio-thiep-moi-v2";
  const TOI_DA = 4;

  const MAC_DINH = {
    moDau: "Thư mời tham dự",
    tenSK: "Workshop AI cho giáo viên",
    phu: "Soạn bài · Làm slide · Tạo video bằng AI",
    moTa: "Buổi thực hành trực tiếp dành cho quý thầy cô.",
    tieuDeKhach: "Khách mời đặc biệt",
    gio: "08:00 – 11:00",
    ngay: "Chủ nhật, 06/12/2026",
    diaDiem: "Trực tuyến qua Zoom",
    tieuDeLoiIch: "Những điều quý thầy cô nhận được",
    loiIch: "Soạn kế hoạch bài dạy nhanh hơn với AI\nLàm slide bài giảng đẹp trong vài phút\nTạo video minh hoạ có lời thoại tiếng Việt\nBộ câu lệnh AI mẫu dùng ngay\nThực hành trực tiếp, hỏi đáp tại chỗ\nNhóm hỗ trợ sau buổi học",
    qr: "https://zalo.me/0793576831",
    qrChu: "Quét mã để đăng ký",
    ket: "Học thật – Làm thật",
  };

  const st = {
    d: { ...MAC_DINH, chinh: { ten: "", vaiTro: "Diễn giả chính", anh: "" }, khach: [] },
    theme: "vang", anh: { chinh: null, khach: [] }, daTao: false,
  };

  // ---------- nhớ trên máy (try/catch: chế độ ẩn danh vẫn chạy) ----------
  try {
    const c = JSON.parse(localStorage.getItem(LUU) || "null");
    if (c && c.d) { st.d = { ...st.d, ...c.d }; st.theme = c.theme || st.theme; }
  } catch (e) {}
  function luu() {
    try { localStorage.setItem(LUU, JSON.stringify({ d: st.d, theme: st.theme })); }
    catch (e) { bao("Bộ nhớ trình duyệt đầy — ảnh có thể không được nhớ cho lần sau."); }
  }
  function bao(m) { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(bao.h); bao.h = setTimeout(() => t.classList.remove("show"), 2800); }

  // ---------- vẽ ----------
  let hen = 0;
  function ve() {
    if (!st.daTao) return;
    cancelAnimationFrame(hen);
    hen = requestAnimationFrame(() => Thiep.veThiep($("#thiep"), st.d, st.theme, st.anh, kh(st.d.chinh, 0.25)));
  }
  function doi() { luu(); ve(); }

  // ---------- ảnh: đọc + thu nhỏ để lưu ----------
  function docAnh(file) {
    return new Promise((ok, loi) => {
      if (!file || !file.type.startsWith("image/")) { bao("Hãy chọn tệp ảnh (JPG, PNG, WEBP)."); return loi(); }
      const img = new Image(); img.onload = () => ok(img); img.onerror = () => { bao("Không đọc được ảnh này."); loi(); };
      img.src = URL.createObjectURL(file);
    });
  }
  function thuNho(img, max) {
    const sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas"); c.width = Math.round(img.naturalWidth * sc); c.height = Math.round(img.naturalHeight * sc);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", 0.88);
  }
  function tuUrl(src) {
    return new Promise((ok) => { if (!src) return ok(null); const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; });
  }
  function hienAnh(o, src) { o.style.backgroundImage = src ? `url(${src})` : ""; o.classList.toggle("co", !!src); if (!src) { o.style.backgroundSize = ""; o.style.backgroundPosition = ""; } }

  // ---------- khung ảnh (phóng to, lên/xuống, trái/phải) — ô ảnh nhỏ bên trái xem trước y như trên thiệp ----------
  function kh(nguoi, yMacDinh) {
    if (!nguoi.khung) nguoi.khung = { zoom: 1, x: 0.5, y: yMacDinh };
    return nguoi.khung;
  }
  function xemKhung(o, img, k) {
    if (!img) return;
    const w = o.clientWidth || 72, h = o.clientHeight || 72;
    const sc = Math.max(w / img.naturalWidth, h / img.naturalHeight) * k.zoom;
    const bw = img.naturalWidth * sc, bh = img.naturalHeight * sc;
    o.style.backgroundSize = `${bw}px ${bh}px`;
    o.style.backgroundPosition = `${(w - bw) * k.x}px ${(h - bh) * k.y}px`;
  }
  // Gắn 3 thanh trượt vào một người; doi() lưu + vẽ lại thiệp
  function ganKhung(goc, nguoi, yMacDinh, o, layAnh) {
    const k = kh(nguoi, yMacDinh);
    const [z, yy, xx] = goc.querySelectorAll("input[type=range]"), out = goc.querySelector("output");
    const capNhat = () => { if (out) out.textContent = Math.round(k.zoom * 100) + "%"; xemKhung(o, layAnh(), k); };
    z.value = Math.round(k.zoom * 100); yy.value = Math.round(k.y * 100); xx.value = Math.round(k.x * 100);
    z.oninput = () => { k.zoom = z.value / 100; capNhat(); doi(); };
    yy.oninput = () => { k.y = yy.value / 100; capNhat(); doi(); };
    xx.oninput = () => { k.x = xx.value / 100; capNhat(); doi(); };
    const dl = goc.querySelector(".dat-lai");
    if (dl) dl.onclick = () => { Object.assign(k, { zoom: 1, x: 0.5, y: yMacDinh }); ganKhung(goc, nguoi, yMacDinh, o, layAnh); doi(); };
    capNhat();
  }
  const THANH_KHUNG = `<div class="slider"><label>Phóng to</label><input type="range" min="100" max="300" step="1"><output>100%</output></div>
    <div class="slider"><label>Lên / xuống</label><input type="range" min="0" max="100" step="1"></div>
    <div class="slider"><label>Trái / phải</label><input type="range" min="0" max="100" step="1"></div>
    <button type="button" class="link-btn dat-lai">Đặt lại khung</button>
    <p class="goi-y">Ô ảnh nhỏ bên trái hiện đúng phần sẽ lên thiệp. Phóng to rồi kéo để chọn khuôn mặt.</p>`;

  // ---------- BƯỚC 1: diễn giả chính ----------
  const oChinh = $("#oChinh");
  $("#fileChinh").onchange = async (e) => {
    try {
      const img = await docAnh(e.target.files[0]);
      st.d.chinh.anh = thuNho(img, 800); st.anh.chinh = await tuUrl(st.d.chinh.anh);
      st.d.chinh.khung = { zoom: 1, x: 0.5, y: 0.25 }; hienAnh(oChinh, st.d.chinh.anh); ganKhungChinh(); doi();
      $("#khungChinh").open = true;
    } catch (err) {}
    e.target.value = "";
  };
  $("#tenChinh").oninput = (e) => { st.d.chinh.ten = e.target.value; doi(); };
  $("#vaiChinh").oninput = (e) => { st.d.chinh.vaiTro = e.target.value; doi(); };
  $("#khungChinh").insertAdjacentHTML("beforeend", THANH_KHUNG);
  function ganKhungChinh() { ganKhung($("#khungChinh"), st.d.chinh, 0.25, oChinh, () => st.anh.chinh); }

  // ---------- BƯỚC 2: khách mời ----------
  function dungKhach() {
    const box = $("#dsKhach"); box.innerHTML = "";
    st.d.khach.forEach((p, i) => {
      const r = document.createElement("div"); r.className = "khach-dong";
      r.innerHTML = `<button type="button" class="xoa" title="Xoá khách mời này">✕</button>
        <div class="nguoi">
          <label class="anh-o" title="Bấm để chọn ảnh khách mời"><input type="file" accept="image/*" hidden><span>+ Ảnh</span></label>
          <div class="nguoi-o"><input type="text" maxlength="30" placeholder="Tên khách mời ${i + 1}"><input type="text" maxlength="40" placeholder="Vai trò / chức danh"></div>
        </div>
        <details class="mini khung-khach"${p.anh ? "" : " hidden"}><summary>Chỉnh khung ảnh</summary>${THANH_KHUNG}</details>`;
      const o = r.querySelector(".anh-o"), [oTen, oVai] = r.querySelectorAll(".nguoi-o input");
      const kk = r.querySelector(".khung-khach");
      hienAnh(o, p.anh); oTen.value = p.ten || ""; oVai.value = p.vaiTro || "";
      ganKhung(kk, p, 0.2, o, () => st.anh.khach[i]);
      oTen.oninput = () => { p.ten = oTen.value; doi(); };
      oVai.oninput = () => { p.vaiTro = oVai.value; doi(); };
      r.querySelector("input[type=file]").onchange = async (e) => {
        try {
          const img = await docAnh(e.target.files[0]);
          p.anh = thuNho(img, 500); p.khung = { zoom: 1, x: 0.5, y: 0.2 }; st.anh.khach[i] = await tuUrl(p.anh); hienAnh(o, p.anh);
          kk.hidden = false; kk.open = true; ganKhung(kk, p, 0.2, o, () => st.anh.khach[i]); doi();
        } catch (err) {}
        e.target.value = "";
      };
      r.querySelector(".xoa").onclick = () => { st.d.khach.splice(i, 1); st.anh.khach.splice(i, 1); dungKhach(); doi(); };
      box.appendChild(r);
    });
    $("#btnThem").disabled = st.d.khach.length >= TOI_DA;
    $("#btnThem").textContent = st.d.khach.length >= TOI_DA ? "Đã đủ 4 khách mời" : "+ Thêm khách mời";
  }
  $("#btnThem").onclick = () => {
    if (st.d.khach.length >= TOI_DA) return;
    st.d.khach.push({ ten: "", vaiTro: "", anh: "" }); st.anh.khach.push(null); dungKhach();
    const o = $("#dsKhach").lastElementChild.querySelector(".nguoi-o input"); if (o) o.focus();
  };

  // ---------- BƯỚC 3: sự kiện ----------
  document.querySelectorAll("[data-k]").forEach((el) => (el.oninput = () => { st.d[el.dataset.k] = el.value; doi(); }));
  function doVaoO() {
    document.querySelectorAll("[data-k]").forEach((el) => { el.value = st.d[el.dataset.k] || ""; });
    $("#tenChinh").value = st.d.chinh.ten || ""; $("#vaiChinh").value = st.d.chinh.vaiTro || "";
    hienAnh(oChinh, st.d.chinh.anh); ganKhungChinh(); dungKhach();
  }
  async function napLaiAnh() {
    st.anh.chinh = await tuUrl(st.d.chinh.anh);
    st.anh.khach = await Promise.all(st.d.khach.map((p) => tuUrl(p.anh)));
  }

  // ---------- màu ----------
  function datTheme(v) {
    st.theme = v; document.body.dataset.theme = v;
    document.querySelectorAll("#themeSeg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.v === v)));
  }
  document.querySelectorAll("#themeSeg button").forEach((b) => (b.onclick = () => { datTheme(b.dataset.v); doi(); }));

  // ---------- TẠO THIỆP ----------
  $("#btnTao").onclick = () => {
    if (!st.d.chinh.ten.trim()) { bao("Bước 1: nhập tên diễn giả chính trước nhé."); $("#tenChinh").focus(); return; }
    const thieuAnh = !st.anh.chinh || st.d.khach.some((p, i) => p.ten && !st.anh.khach[i]);
    st.daTao = true; $("#cho").hidden = true; $("#ketQua").hidden = false; ve();
    bao(thieuAnh ? "Đã tạo thiệp ✓ (còn người chưa có ảnh — bấm ô “+ Ảnh” để thêm)" : "Đã tạo thiệp ✓ Bấm Tải để lưu về máy");
    if (innerWidth < 900) setTimeout(() => $("#ketQua").scrollIntoView({ behavior: "smooth" }), 60);
  };

  // ---------- dùng thử dữ liệu mẫu ----------
  $("#btnThu").onclick = async () => {
    try {
      const b = await (await fetch("mau/khach-mau.jpg")).blob();
      const img = await docAnh(new File([b], "mau.jpg", { type: "image/jpeg" }));
      const src = thuNho(img, 800), nho = thuNho(img, 500);
      st.d.chinh = { ten: "Ngọc Lan", vaiTro: "Diễn giả chính", anh: src };
      st.d.khach = [["Minh Anh", "Chuyên gia AI"], ["Quốc Bảo", "Giáo viên Tin học"], ["Thu Trang", "Nhà sáng tạo nội dung"], ["Hoàng Nam", "Khách mời"]]
        .map(([ten, vaiTro]) => ({ ten, vaiTro, anh: nho }));
      await napLaiAnh(); doVaoO(); luu();
      $("#btnTao").click();
      bao("Đây là dữ liệu mẫu — thay ảnh và tên của bạn rồi bấm Tạo lại.");
    } catch (e) { bao("Chưa mở được ảnh mẫu."); }
  };

  // ---------- lưu / mở mẫu ----------
  function taiFile(blob, ten) {
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = ten;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  $("#btnLuuMau").onclick = () => { taiFile(new Blob([JSON.stringify({ d: st.d, theme: st.theme })], { type: "application/json" }), "mau-thiep-moi.json"); bao("Đã lưu mẫu ✓"); };
  $("#fileMau").onchange = async (e) => {
    try {
      const c = JSON.parse(await e.target.files[0].text());
      st.d = { ...MAC_DINH, chinh: { ten: "", vaiTro: "", anh: "" }, khach: [], ...(c.d || {}) };
      if (c.theme) datTheme(c.theme); await napLaiAnh(); doVaoO(); doi(); bao("Đã mở mẫu ✓");
    } catch (err) { bao("Tệp mẫu không đúng định dạng."); }
    e.target.value = "";
  };
  $("#btnMacDinh").onclick = () => {
    if (!confirm("Đưa phần thông tin sự kiện (bước 3) về nội dung mẫu?")) return;
    Object.assign(st.d, MAC_DINH); doVaoO(); doi();
  };

  // ---------- tải về ----------
  function tenTep(duoi) {
    const s = (st.d.tenSK || "thiep-moi").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return `thiep-moi-${s || "su-kien"}.${duoi}`;
  }
  $("#btnPng").onclick = () => $("#thiep").toBlob((b) => { taiFile(b, tenTep("png")); bao("Đã tải thiệp PNG ✓"); if (window.moiVaoNhom) window.moiVaoNhom(); }, "image/png");
  $("#btnPdf").onclick = () => {
    if (!window.jspdf) { bao("Cần mạng để tạo PDF lần đầu. Anh/chị tải bản PNG nhé."); return; }
    const pdf = new window.jspdf.jsPDF({ orientation: "p", unit: "px", format: [Thiep.W, Thiep.H], hotfixes: ["px_scaling"] });
    pdf.addImage($("#thiep").toDataURL("image/jpeg", 0.95), "JPEG", 0, 0, Thiep.W, Thiep.H);
    pdf.save(tenTep("pdf")); bao("Đã tải thiệp PDF ✓"); if (window.moiVaoNhom) window.moiVaoNhom();
  };

  // ---------- khởi động ----------
  datTheme(st.theme);
  napLaiAnh().then(() => { doVaoO(); });
  Thiep.napFont().then(ve);

  window.studio = { st, ve };
})();
