// ========== MENU MOON CAFFE ==========
const menuItems = [
  { id: 1, nama: "Kopi Latte", harga: 25000, tersedia: true, gambar: "img/latte.jpg" },
  { id: 2, nama: "Cappuccino", harga: 23000, tersedia: true, gambar: "img/cappuccino.jpg" },
  { id: 3, nama: "Espresso", harga: 20000, tersedia: true, gambar: "img/espresso.jpg" },
  { id: 4, nama: "Americano", harga: 22000, tersedia: true, gambar: "img/americano.jpg" },
  { id: 5, nama: "Matcha Latte", harga: 27000, tersedia: true, gambar: "img/matcha.jpg" },
  { id: 6, nama: "Mocha", harga: 26000, tersedia: true, gambar: "img/mocha.jpg" },
  { id: 7, nama: "Caramel Macchiato", harga: 29000, tersedia: true, gambar: "img/caramel.jpg" },
  { id: 8, nama: "Vanilla Latte", harga: 27000, tersedia: true, gambar: "img/vanilla.jpg" },
  { id: 9, nama: "Hazelnut Coffee", harga: 28000, tersedia: true, gambar: "img/hazelnut.jpg" },
  { id: 10, nama: "Croissant", harga: 18000, tersedia: true, gambar: "img/croissant.jpg" },
  { id: 11, nama: "Donut", harga: 15000, tersedia: true, gambar: "img/donut.jpg" },
  { id: 12, nama: "Brownies", harga: 20000, tersedia: true, gambar: "img/brownies.jpg" },
  { id: 13, nama: "Cheesecake", harga: 25000, tersedia: true, gambar: "img/cheesecake.jpg" },
  { id: 14, nama: "Iced Tea", harga: 12000, tersedia: true, gambar: "img/icedtea.jpg" },
  { id: 15, nama: "Lemonade", harga: 15000, tersedia: true, gambar: "img/lemonade.jpg" },
];

// ========== UTILITAS DASAR ==========
function loadOrders() {
  return JSON.parse(localStorage.getItem("orders")) || [];
}
function saveOrders(orders) {
  localStorage.setItem("orders", JSON.stringify(orders));
}
function loadStok() {
  return JSON.parse(localStorage.getItem("stok")) || menuItems;
}
function saveStok(stok) {
  localStorage.setItem("stok", JSON.stringify(stok));
}

// ========== HALAMAN CUSTOMER ==========
function initCustomer() {
  localStorage.removeItem("cart"); // 🔄 bersihkan keranjang lama
  let stok = loadStok();
  const menuDiv = document.getElementById("menu");
  let cart = [];

  // ======== TAMPILKAN MENU ========
  menuDiv.innerHTML = "";

  stok.forEach(item => {
    const aktif = item.tersedia;
    menuDiv.innerHTML += `
    <div class="menu-item" style="opacity:${aktif ? 1 : 0.5}; margin-bottom:20px; border:1px solid #ccc; border-radius:10px; padding:10px; text-align:center;">
      <img src="${item.gambar}" alt="${item.nama}" style="width:120px; height:120px; object-fit:cover; border-radius:10px; margin-bottom:10px;">
      <h3>${item.nama}</h3>
      <p>Harga: Rp ${item.harga.toLocaleString()}</p>
      <p>Status: ${aktif ? "Tersedia ✅" : "Tidak Tersedia ❌"}</p>
      <input id="note-${item.id}" type="text" placeholder="Catatan (opsional)" ${!aktif ? "disabled" : ""}>
      <button ${!aktif ? 'disabled style="background:#ccc;cursor:not-allowed;"' : ""} onclick="addToCart(${item.id})">
        Tambah
      </button>
    </div>
  `;
  });

  // ======== TAMBAH KE KERANJANG ========
  window.addToCart = function (id) {
    const item = stok.find(i => i.id === id);
    if (!item || !item.tersedia) return alert("Menu ini sedang tidak tersedia.");
    const note = document.getElementById(`note-${id}`).value.trim();
    const exist = cart.find(c => c.id === id);

    if (exist) {
      exist.qty++;
      if (note && !exist.note.includes(note)) exist.note += `, ${note}`;
    } else {
      cart.push({ ...item, qty: 1, note });
    }
    renderCart();
  };

  // ======== TOMBOL TAMBAH & KURANG ========
  window.tambahQty = function (id) {
    const item = cart.find(c => c.id === id);
    if (item) item.qty++;
    renderCart();
  };

  window.kurangQty = function (id) {
    const item = cart.find(c => c.id === id);
    if (!item) return;
    if (item.qty > 1) item.qty--;
    else cart = cart.filter(c => c.id !== id);
    renderCart();
  };

  // ======== RESET KERANJANG ========
  document.getElementById("resetCart").addEventListener("click", () => {
    cart = [];
    renderCart();
  });

  // ======== RENDER KERANJANG ========
  function renderCart() {
    const ul = document.getElementById("cart-items");
    ul.innerHTML = "";
    let total = 0;

    cart.forEach(c => {
      total += c.harga * c.qty;
      ul.innerHTML += `
        <li>
          ${c.nama} - Rp ${c.harga.toLocaleString()} x ${c.qty}
          ${c.note ? `<br><em>Catatan: ${c.note}</em>` : ""}
          <br><b>Subtotal: Rp ${(c.harga * c.qty).toLocaleString()}</b><br>
          <button onclick="kurangQty(${c.id})">-</button>
          <button onclick="tambahQty(${c.id})">+</button>
        </li>`;
    });

    document.getElementById("total").innerText = total.toLocaleString();
  }

  // ======== PEMBAYARAN QRIS ========
  document.getElementById("pay").addEventListener("click", () => {
    const nama = document.getElementById("namaPelanggan").value.trim();
    const meja = document.getElementById("nomorMeja").value.trim();

    if (!nama || !meja) {
      return alert("⚠️ Harap isi nama dan nomor meja terlebih dahulu!");
    }

    if (cart.length === 0) return alert("Keranjang masih kosong!");

    const total = cart.reduce((sum, item) => sum + (item.harga * item.qty), 0);
    const kode = "KAFE-" + Math.floor(10000 + Math.random() * 90000);

    // Simpan pesanan baru
    const newOrder = {
      kode,
      namaPelanggan: nama,
      nomorMeja: meja,
      items: cart,
      total,
      status: "MENUNGGU DIBAYAR",
      waktu: new Date().toISOString(),
    };
    const orders = loadOrders();
    orders.push(newOrder);
    saveOrders(orders);

    // ✅ QRIS otomatis dari total pesanan
    const qrisData = `QRIS|KAFE|KODE=${kode}|TOTAL=${total}`;
    const qrURL = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(qrisData)}`;

    // ✅ Tampilkan QRIS full screen
    const payment = document.getElementById("payment");
    document.getElementById("kode").innerText = kode;
    document.getElementById("qr").innerHTML = `
    <img id="qrisImage" src="${qrURL}" width="250" alt="QRIS">
    <p style="color:black;">Scan QRIS untuk pembayaran</p>
    <p style="color:black;"><b style="color:black;">Total:</b> Rp ${total.toLocaleString()}</p>
    <button onclick="downloadQR('${qrURL}', '${kode}')" class="btn btn-outline-primary mt-2">⬇️ Download QR</button>
    <button onclick="selesaiBayar('${kode}')" class="btn btn-success mt-3">✅ Selesai Bayar</button>`;

    Object.assign(payment.style, {
      display: "flex",
      position: "fixed",
      top: "0",
      left: "0",
      width: "100%",
      height: "100%",
      background: "rgba(255,255,255,0.97)",
      zIndex: "999",
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "column"
    });
  });

  // ======== FUNGSI DOWNLOAD QRIS ========
  window.downloadQR = function (url, kode) {

    // Download tanpa membuka tab baru
    fetch(url)
      .then(response => response.blob())
      .then(blob => {
        const blobUrl = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = `${kode}-QRIS.png`;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(blobUrl);
      })
      .catch(err => console.error("QR Download Error:", err));
  };
  // window.downloadQR = function (url, kode) {
  //   const link = document.createElement("a");
  //   link.href = url;
  //   link.download = `${kode}-QRIS.png`;
  //   document.body.appendChild(link);
  //   link.click();
  //   document.body.removeChild(link);

  // };

  // ======== SELESAI BAYAR ========
  window.selesaiBayar = function (kode) {
    let orders = loadOrders();
    const idx = orders.findIndex(o => o.kode === kode);
    if (idx !== -1) {
      orders[idx].status = "DIBAYAR";
      saveOrders(orders);

      localStorage.setItem("lastOrder", JSON.stringify(orders[idx]));
      alert("✅ Pembayaran diterima! Struk pesanan akan ditampilkan.");
      window.open("receipt.html", "_blank");
    }
  };
}
// ========== HALAMAN DAPUR ==========
function initDapur() {
  const div = document.getElementById("orders");

  function render() {
    const orders = loadOrders().filter(o =>
      o.status === "DIBAYAR" || o.status === "DIPROSES"
    );
    div.innerHTML = "";

    if (orders.length === 0) {
      div.innerHTML = "<p class='text-center mt-4'>☕ Belum ada pesanan.</p>";
      return;
    }

    // Tampilkan dalam grid/flex
    div.classList.add("dapur-grid");
    orders.forEach(o => {
      div.innerHTML += `
        <div class="order-card shadow-sm">
          <div class="order-header">
            <h4>${o.kode}</h4>
            <p><b>Nama:</b> ${o.namaPelanggan || "-"}<br>
            <b>Meja:</b> ${o.nomorMeja || "-"}</p>
            <span class="badge bg-${o.status === "DIBAYAR" ? "warning" : "info"}">
              ${o.status}
            </span>
          </div>
          <ul class="list-unstyled mt-2 mb-2" style="color:white">
            ${o.items.map(i => `
              <li>
                <b>${i.nama} x ${i.qty}</b> ${i.note ? `<br><em>(${i.note})</em>` : ""}
              </li>
            `).join("")}
          </ul>
          <hr>
          <p><b>Total:</b> Rp ${o.total.toLocaleString()}</p>
          <button class="btn btn-success w-100" onclick="proses('${o.kode}')">
            ✅ Selesai Masak
          </button>
        </div>
      `;
    });
  }

  window.proses = function (kode) {
    const orders = loadOrders();
    const idx = orders.findIndex(o => o.kode === kode);
    if (idx !== -1) {
      orders[idx].status = "SELESAI DIMASAK";
      saveOrders(orders);
      render();
    }
  };

  render();
  setInterval(render, 3000);
}

// ========== HALAMAN ADMIN ==========
function initAdmin() {
  const divOrders = document.getElementById("orders");
  const stokDiv = document.getElementById("stok");
  const updateTime = document.getElementById("updateTime");

  function renderOrders() {
    const orders = loadOrders();
    divOrders.innerHTML = "";
    if (orders.length === 0) {
      divOrders.innerHTML = "<p>Belum ada pesanan.</p>";
      return;
    }
    orders.slice().reverse().forEach(o => {
      divOrders.innerHTML += `
        <div class="order-card">
          <h4>${o.kode}</h4>
          <p><b>Status:</b> ${o.status}</p>
          <p><b>Total:</b> Rp ${o.total.toLocaleString()}</p>
          <p><b>Waktu:</b> ${new Date(o.waktu).toLocaleString()}</p>
        </div>`;
    });
  }

  function renderStok() {
    const stok = loadStok();
    const stokDiv = document.getElementById("stok");
    stokDiv.innerHTML = "";

    stok.forEach(s => {
      stokDiv.innerHTML += `
      <div class="stok-item">
        <span>${s.nama}</span>
        <div>
          <select id="stokStatus-${s.id}" class="form-select form-select-sm">
            <option value="1" ${s.tersedia ? "selected" : ""}>Tersedia</option>
            <option value="0" ${!s.tersedia ? "selected" : ""}>Tidak Tersedia</option>
          </select>
          <button class="btn btn-sm btn-primary" onclick="ubahStatus(${s.id})">Simpan</button>
        </div>
      </div>`;
    });
  }

  window.ubahStatus = function (id) {
    const stok = loadStok();
    const idx = stok.findIndex(s => s.id === id);
    if (idx !== -1) {
      const val = document.getElementById(`stokStatus-${id}`).value;
      stok[idx].tersedia = val === "1"; // ✅ perbaikan utama di sini
      saveStok(stok);

      // 🔄 Langsung render ulang tanpa alert
      renderStok();
    }
  };

  function renderAll() {
    renderOrders();
    renderStok();
    const now = new Date();
    updateTime.innerText = "Terakhir diperbarui: " + now.toLocaleTimeString();
  }

  renderAll();
  setInterval(renderAll, 5000);
}


// ========== LAPORAN RIWAYAT PENJUALAN ==========
function updateFilterInputs() {
  const type = document.getElementById("filterType").value;
  document.getElementById("filterDate").style.display = type === "tanggal" ? "block" : "none";
  document.getElementById("filterMonth").style.display = type === "bulan" ? "block" : "none";
  document.getElementById("filterYear").style.display = type === "tahun" ? "block" : "none";
  generateLaporan();
}

function generateLaporan() {
  const orders = loadOrders().filter(o => o.status === "DIBAYAR" || o.status === "SELESAI DIMASAK");
  const type = document.getElementById("filterType").value;
  const tbody = document.getElementById("laporanBody");
  const totalEl = document.getElementById("totalPendapatan");
  tbody.innerHTML = "";
  let total = 0;

  if (type === "tanggal") {
    const tglValue = document.getElementById("filterDate").value;
    if (!tglValue) return;
    const filtered = orders.filter(o => o.waktu.startsWith(tglValue));
    filtered.forEach(o => {
      tbody.innerHTML += `
        <tr>
          <td>${o.waktu.split("T")[0]}</td>
          <td>${o.kode}</td>
          <td>${o.items.map(i => i.nama).join(", ")}</td>
          <td>Rp ${o.total.toLocaleString()}</td>
        </tr>
      `;
      total += o.total;
    });

  } else if (type === "bulan") {
    const bulanValue = document.getElementById("filterMonth").value;
    if (!bulanValue) return;
    const [year, month] = bulanValue.split("-");
    const filtered = orders.filter(o => {
      const tgl = new Date(o.waktu);
      return tgl.getFullYear() == year && (tgl.getMonth() + 1) == parseInt(month);
    });
    filtered.forEach(o => {
      tbody.innerHTML += `
        <tr>
          <td>${o.waktu.split("T")[0]}</td>
          <td>${o.kode}</td>
          <td>${o.items.map(i => i.nama).join(", ")}</td>
          <td>Rp ${o.total.toLocaleString()}</td>
        </tr>
      `;
      total += o.total;
    });

  } else if (type === "tahun") {
    const year = document.getElementById("filterYear").value;
    const laporanTahunan = {};
    orders.forEach(o => {
      const tgl = new Date(o.waktu);
      if (tgl.getFullYear() == year) {
        const bulan = tgl.getMonth() + 1;
        laporanTahunan[bulan] = (laporanTahunan[bulan] || 0) + o.total;
      }
    });

    Object.keys(laporanTahunan).forEach(bulan => {
      tbody.innerHTML += `
        <tr>
          <td>${bulanNama(parseInt(bulan))} ${year}</td>
          <td>-</td>
          <td>-</td>
          <td>Rp ${laporanTahunan[bulan].toLocaleString()}</td>
        </tr>
      `;
      total += laporanTahunan[bulan];
    });
  }

  totalEl.innerText = total.toLocaleString();
}

// Helper nama bulan
function bulanNama(bulan) {
  const nama = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  return nama[bulan - 1];
}

function logout() {
  // hapus semua sesi login
  sessionStorage.removeItem("loggedInUser");
  sessionStorage.removeItem("role");

  // redirect ke halaman login
  window.location.href = "login.html"; // halaman login kamu
}

