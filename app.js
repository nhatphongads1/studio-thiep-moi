/* Studio Thiệp Mời — điều khiển giao diện */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const LUU = "studio-thiep-moi-v1";

  const MAC_DINH = {
    moDau: "Trân trọng kính mời",
    noi: "Tham dự sự kiện",
    tenSK: "Workshop AI cho giáo viên",
    phu: "Soạn bài · Làm slide · Tạo video bằng AI",
    moTa: "Buổi thực hành trực tiếp cùng Thầy Phong dành cho quý thầy cô.",
    gio: "08:00 – 11:00",
    ngay: "Chủ nhật, 06/12/2026",
    diaDiem: "Trực tuyến qua Zoom",
    dienGia: [{ ten: "Thầy Phong", vaiTro: "Diễn giả chính", anh: "" }, { ten: "", vaiTro: "", anh: "" }, { ten: "", vaiTro: "", anh: "" }, { ten: "", vaiTro: "", anh: "" }],
    tieuDeLoiIch: "Những điều quý thầy cô nhận được",
    loiIch: "Soạn kế hoạch bài dạy nhanh hơn với AI\nLàm slide bài giảng đẹp trong vài phút\nTạo video minh hoạ có lời thoại tiếng Việt\nBộ câu lệnh AI mẫu dùng ngay\nThực hành trực tiếp, hỏi đáp tại chỗ\nNhóm hỗ trợ sau buổi học",
    qr: "https://zalo.me/0793576831",
    qrChu: "Quét mã để đăng ký",
    ket: "Học thật – Làm thật",
  };

  const st = { d: JSON.parse(JSON.stringify(MAC_DINH)), theme: "vang", tenKhach: "", anhKhach: null, anhDG: [null, null, null, null], zoom: 1, x: 0.5, y: 0.25 };

  // ---------- nhớ trên máy ----------
  try {
    const c = JSON.parse(localStorage.getItem(LUU) || "null");
    if (c) { Object.assign(st.d, c.d || {}); st.theme = c.theme || st.theme; }
  } catch (e) {}
  function luu() { try { localStorage.setItem(LUU, JSON.stringify({ d: st.d, theme: st.theme })); } catch (e) { bao("Bộ nhớ trình duyệt đầy — ảnh diễn giả có thể không được nhớ."); } }

  function bao(m) { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(bao.h); bao.h = setTimeout(() => t.classList.remove("show"), 2600); }

  // ---------- vẽ ----------
  let hen = 0;
  function ve() {
    cancelAnimationFrame(hen);
    hen = requestAnimationFrame(() => Thiep.veThiep($("#thiep"), { ...st.d, tenKhach: st.tenKhach }, st.theme,
      { khach: st.anhKhach, dienGia: st.anhDG }, { zoom: st.zoom, x: st.x, y: st.y }));
  }

  // ---------- màu ----------
  function datTheme(v) {
    st.theme = v; document.body.dataset.theme = v;
    document.querySelectorAll("#themeSeg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.v === v)));
  }
  document.querySelectorAll("#themeSeg button").forEach((b) => (b.onclick = () => { datTheme(b.dataset.v); luu(); ve(); }));

  // ---------- khách mời ----------
  $("#tenKhach").oninput = (e) => { st.tenKhach = e.target.value; ve(); };
  function docAnh(file, cb) {
    if (!file || !file.type.startsWith("image/")) { bao("Hãy chọn tệp ảnh (JPG, PNG, WEBP)."); return; }
    const img = new Image(); img.onload = () => cb(img); img.onerror = () => bao("Không đọc được ảnh này.");
    img.src = URL.createObjectURL(file);
  }
  function nhanKhach(file) {
    docAnh(file, (img) => {
      st.anhKhach = img; $("#upKhachText").textContent = "✓ " + (file.name || "Ảnh khách mời") + " — bấm để đổi";
      ve();
    });
  }
  $("#fileKhach").onchange = (e) => nhanKhach(e.target.files[0]);
  const dk = $("#dropKhach");
  ["dragenter", "dragover"].forEach((ev) => dk.addEventListener(ev, (e) => { e.preventDefault(); dk.classList.add("over"); }));
  ["dragleave", "drop"].forEach((ev) => dk.addEventListener(ev, (e) => { e.preventDefault(); dk.classList.remove("over"); }));
  dk.addEventListener("drop", (e) => nhanKhach(e.dataTransfer.files[0]));
  $("#btnMau").onclick = async () => {
    try { const b = await (await fetch("mau/khach-mau.jpg")).blob(); nhanKhach(new File([b], "anh-mau.jpg", { type: "image/jpeg" })); }
    catch (e) { bao("Chưa mở được ảnh mẫu."); }
    if (!st.tenKhach) { st.tenKhach = "Ngọc Lan"; $("#tenKhach").value = st.tenKhach; }
  };
  $("#zoom").oninput = (e) => { st.zoom = e.target.value / 100; $("#zoomOut").textContent = e.target.value + "%"; ve(); };
  $("#posY").oninput = (e) => { st.y = e.target.value / 100; ve(); };
  $("#posX").oninput = (e) => { st.x = e.target.value / 100; ve(); };

  // ---------- thông tin sự kiện ----------
  function doDuLieuVaoO() {
    document.querySelectorAll("[data-k]").forEach((el) => { el.value = st.d[el.dataset.k] || ""; });
    dungDienGia();
  }
  document.querySelectorAll("[data-k]").forEach((el) => (el.oninput = () => { st.d[el.dataset.k] = el.value; luu(); ve(); }));

  function thuNho(img, max = 420) {
    const sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas"); c.width = Math.round(img.naturalWidth * sc); c.height = Math.round(img.naturalHeight * sc);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", 0.85);
  }
  function napAnhDG(i) {
    const src = st.d.dienGia[i] && st.d.dienGia[i].anh;
    if (!src) { st.anhDG[i] = null; return Promise.resolve(); }
    return new Promise((ok) => { const im = new Image(); im.onload = () => { st.anhDG[i] = im; ok(); }; im.onerror = () => { st.anhDG[i] = null; ok(); }; im.src = src; });
  }
  function dungDienGia() {
    const box = $("#dsDienGia"); box.innerHTML = "";
    while (st.d.dienGia.length < 4) st.d.dienGia.push({ ten: "", vaiTro: "", anh: "" });
    st.d.dienGia.slice(0, 4).forEach((p, i) => {
      const r = document.createElement("div"); r.className = "dg";
      r.innerHTML = `<label class="dg-anh${p.anh ? " co" : ""}" title="Ảnh diễn giả ${i + 1}" style="${p.anh ? `background-image:url(${p.anh})` : ""}">+<input type="file" accept="image/*" hidden></label>
        <div class="dg-o"><input type="text" maxlength="30" placeholder="Tên diễn giả ${i + 1}" value=""><input type="text" maxlength="40" placeholder="Vai trò" value=""></div>`;
      const [oTen, oVai] = r.querySelectorAll(".dg-o input");
      oTen.value = p.ten; oVai.value = p.vaiTro;
      oTen.oninput = () => { p.ten = oTen.value; luu(); ve(); };
      oVai.oninput = () => { p.vaiTro = oVai.value; luu(); ve(); };
      r.querySelector("input[type=file]").onchange = (e) => docAnh(e.target.files[0], (img) => {
        p.anh = thuNho(img); luu(); napAnhDG(i).then(() => { dungDienGia(); ve(); });
      });
      box.appendChild(r);
    });
  }

  // ---------- lưu / mở mẫu ----------
  $("#btnLuuMau").onclick = () => {
    const b = new Blob([JSON.stringify({ d: st.d, theme: st.theme }, null, 1)], { type: "application/json" });
    taiFile(b, "mau-su-kien-thiep-moi.json"); bao("Đã lưu mẫu sự kiện ✓");
  };
  $("#fileMau").onchange = async (e) => {
    try {
      const c = JSON.parse(await e.target.files[0].text());
      st.d = Object.assign(JSON.parse(JSON.stringify(MAC_DINH)), c.d || {}); if (c.theme) datTheme(c.theme);
      await Promise.all([0, 1, 2, 3].map(napAnhDG)); doDuLieuVaoO(); luu(); ve(); bao("Đã mở mẫu sự kiện ✓");
    } catch (err) { bao("Tệp mẫu không đúng định dạng."); }
    e.target.value = "";
  };
  $("#btnMacDinh").onclick = async () => {
    if (!confirm("Đưa phần thông tin sự kiện về nội dung mẫu? Nội dung anh/chị đã nhập sẽ bị thay.")) return;
    st.d = JSON.parse(JSON.stringify(MAC_DINH)); await Promise.all([0, 1, 2, 3].map(napAnhDG)); doDuLieuVaoO(); luu(); ve();
  };

  // ---------- tải về ----------
  function tenTep(duoi) {
    const s = (st.tenKhach || "khach-moi").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D")
      .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return `thiep-moi-${s || "khach-moi"}.${duoi}`;
  }
  function taiFile(blob, ten) {
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = ten;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  function kiemTruocKhiTai() {
    if (!st.tenKhach.trim()) { bao("Bước 1: nhập tên khách mời trước nhé."); $("#tenKhach").focus(); return false; }
    if (!st.anhKhach) bao("Chưa có ảnh khách mời — thiệp sẽ để ô trống.");
    return true;
  }
  $("#btnPng").onclick = () => {
    if (!kiemTruocKhiTai()) return;
    $("#thiep").toBlob((b) => { taiFile(b, tenTep("png")); bao("Đã tải thiệp PNG ✓"); }, "image/png");
  };
  $("#btnPdf").onclick = () => {
    if (!kiemTruocKhiTai()) return;
    if (!window.jspdf) { bao("Cần mạng để tạo PDF lần đầu. Anh/chị tải bản PNG nhé."); return; }
    const pdf = new window.jspdf.jsPDF({ orientation: "p", unit: "px", format: [Thiep.W, Thiep.H], hotfixes: ["px_scaling"] });
    pdf.addImage($("#thiep").toDataURL("image/jpeg", 0.95), "JPEG", 0, 0, Thiep.W, Thiep.H);
    pdf.save(tenTep("pdf")); bao("Đã tải thiệp PDF ✓");
  };

  // ---------- khởi động ----------
  datTheme(st.theme); doDuLieuVaoO();
  if (!localStorage.getItem || !(function () { try { return localStorage.getItem(LUU); } catch (e) { return null; } })()) $("#suKien").open = true;
  ve();
  Promise.all([Thiep.napFont(), ...[0, 1, 2, 3].map(napAnhDG)]).then(ve);

  window.studio = { st, ve };
})();
