
const STORAGE_KEY = "tailor_orders";

function getOrders() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

function saveOrders(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// ================= إضافة طلب =================
window.addOrder = function () {
  const order = {
    id: Date.now(),
    invoice: invoice.value,
    name1: name1.value,
    phone: phone.value,
    tailorDate: tailorDate.value,
    deliveryDate: deliveryDate.value,
    total: Number(total.value),
    notes: notes.value,
    status: "قيد التفصيل",
    date: new Date().toISOString().split("T")[0]
  };

  if (!order.name1 || !order.phone) {
    alert("الاسم ورقم الجوال مطلوبين");
    return;
  }

  const orders = getOrders();
  orders.push(order);
  saveOrders(orders);
  location.href = "index.html";
};

// ================= عرض الطلبات =================
function renderOrders(filter = "") {
  const box = document.getElementById("orders");
  if (!box) return;

  box.innerHTML = "";
  const orders = getOrders().filter(o =>
    o.name1.includes(filter) ||
    o.phone.includes(filter) ||
    String(o.invoice).includes(filter)
  );

  orders.reverse().forEach(o => {
    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `
      <h3>👤 ${o.name1}</h3>
      <p>📄 فاتورة: ${o.invoice}</p>
      <p>📞 ${o.phone}</p>
      <p>💰 ${o.total} ريال</p>
      <p>📦 الحالة: ${o.status}</p>

      <select onchange="changeStatus(${o.id}, this.value)">
        <option ${o.status==="قيد التفصيل"?"selected":""}>قيد التفصيل</option>
        <option ${o.status==="جاهز"?"selected":""}>جاهز</option>
        <option ${o.status==="مستلم"?"selected":""}>مستلم</option>
      </select>

      <br>
      <button onclick="printOrder(${o.id})">🖨️ طباعة</button>
      <button onclick="deleteOrder(${o.id})">🗑️ حذف</button>
    `;
    box.appendChild(div);
  });

  calcProfit();
}

// ================= تغيير الحالة =================
window.changeStatus = function (id, status) {
  const orders = getOrders();
  const o = orders.find(x => x.id === id);
  o.status = status;
  saveOrders(orders);
  renderOrders();
};

// ================= حذف =================
window.deleteOrder = function (id) {
  if (!confirm("تأكيد الحذف؟")) return;
  saveOrders(getOrders().filter(o => o.id !== id));
  renderOrders();
};

// ================= طباعة =================
window.printOrder = function (id) {
  const o = getOrders().find(x => x.id === id);
  const w = window.open("");
  w.document.write(`
    <body style="font-family:Arial;direction:rtl">
      <h2>فاتورة خياط</h2>
      <p>العميل: ${o.name1}</p>
      <p>الجوال: ${o.phone}</p>
      <p>الفاتورة: ${o.invoice}</p>
      <p>الإجمالي: ${o.total} ريال</p>
      <p>الحالة: ${o.status}</p>
      <script>window.print()</script>
    </body>
  `);
};

// ================= أرباح اليوم =================
function calcProfit() {
  const el = document.getElementById("profit");
  if (!el) return;

  const today = new Date().toISOString().split("T")[0];
  const sum = getOrders()
    .filter(o => o.status === "مستلم" && o.date === today)
    .reduce((a,b) => a + b.total, 0);

  el.innerHTML = `💵 أرباح اليوم: ${sum} ريال`;
}

window.addEventListener("DOMContentLoaded", () => {
  renderOrders();
  const q = document.getElementById("q");
  if (q) q.addEventListener("input", e => renderOrders(e.target.value));
});