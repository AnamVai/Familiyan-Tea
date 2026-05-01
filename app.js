const firebaseConfig = {
    apiKey: "AIzaSyBY8PekPc_ZzRusXx_AxEox6skrF2SNAro",
    authDomain: "familiyantea.firebaseapp.com",
    databaseURL: "https://familiyantea-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "familiyantea",
    storageBucket: "familiyantea.firebasestorage.app",
    messagingSenderId: "392184287230",
    appId: "1:392184287230:web:a830df56d734328a3d7aaf"
};

firebase.initializeApp(firebaseConfig);
const database = firebase.database();

document.addEventListener("DOMContentLoaded", () => {
    
    // ==========================================
    // 🔒 সিকিউরিটি এবং লগইন/লগআউট লজিক
    // ==========================================
    
    // যদি লগইন করা না থাকে এবং ইউজার ইনডেক্স পেজে না থাকে, তবে জোর করে লগইন পেজে পাঠানো
    if (!window.location.href.includes("index.html") && sessionStorage.getItem("isLoggedIn") !== "true") {
        window.location.href = "index.html";
    }

    // লগইন ফর্ম সাবমিট
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const email = document.getElementById("email").value;
            const password = document.getElementById("password").value;
            const errorMessage = document.getElementById("errorMessage");

            if (email === "admin@example.com" && password === "123456") {
                sessionStorage.setItem("isLoggedIn", "true"); // সেশনে ডাটা সেভ
                window.location.href = "dashboard.html";
            } else {
                errorMessage.innerText = "ইমেইল বা পাসওয়ার্ড ভুল!";
                errorMessage.style.display = "block";
            }
        });
    }

    // লগআউট বাটন
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
            sessionStorage.removeItem("isLoggedIn"); // সেশন থেকে লগইন ডাটা মুছে ফেলা
            window.location.href = "index.html";
        });
    }

    // ==========================================
    // 🛠️ মডাল, হিসাব এবং অন্যান্য আগের লজিক
    // ==========================================

    const stockInModal = document.getElementById("stockInModal");
    const stockOutModal = document.getElementById("stockOutModal");
    const paymentModal = document.getElementById("paymentModal");
    const customerModal = document.getElementById("customerModal");
    const expenseModal = document.getElementById("expenseModal");

    document.querySelector(".stock-in")?.addEventListener("click", () => stockInModal.style.display = "flex");
    document.querySelector("#stockInModal .close-btn")?.addEventListener("click", () => stockInModal.style.display = "none");

    document.querySelector(".stock-out")?.addEventListener("click", () => stockOutModal.style.display = "flex");
    document.querySelector(".stock-out-close")?.addEventListener("click", () => stockOutModal.style.display = "none");

    document.querySelector(".payment")?.addEventListener("click", () => paymentModal.style.display = "flex");
    document.querySelector(".payment-close")?.addEventListener("click", () => paymentModal.style.display = "none");

    document.getElementById("addCustomerBtn")?.addEventListener("click", () => { if(customerModal) customerModal.style.display = "flex"; });
    document.querySelector(".customer-close")?.addEventListener("click", () => { if(customerModal) customerModal.style.display = "none"; });

    document.querySelector(".expense-btn")?.addEventListener("click", () => { if(expenseModal) expenseModal.style.display = "flex"; });
    document.querySelector(".expense-close")?.addEventListener("click", () => { if(expenseModal) expenseModal.style.display = "none"; });

    window.addEventListener("click", (event) => {
        if (event.target === stockInModal) stockInModal.style.display = "none";
        if (event.target === stockOutModal) stockOutModal.style.display = "none";
        if (event.target === paymentModal) paymentModal.style.display = "none";
        if (event.target === customerModal) customerModal.style.display = "none";
        if (event.target === expenseModal) expenseModal.style.display = "none";
    });

    const outQtyInput = document.getElementById("outQty");
    const unitPriceInput = document.getElementById("unitPrice");
    const totalBillDisplay = document.getElementById("totalBillDisplay");

    function calculateTotal() {
        const qty = parseFloat(outQtyInput?.value) || 0;
        const price = parseFloat(unitPriceInput?.value) || 0;
        if(totalBillDisplay) totalBillDisplay.innerText = `৳ ${qty * price}`;
    }

    outQtyInput?.addEventListener("input", calculateTotal);
    unitPriceInput?.addEventListener("input", calculateTotal);

    // --- ডাটাবেসে ডাটা সেভ করা ---
    
    document.getElementById("customerForm")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("custName").value;
        const phone = document.getElementById("custPhone").value;
        database.ref('customers').push({ name: name, phone: phone, date: new Date().toLocaleString() })
        .then(() => { alert("✅ নতুন কাস্টমার সেভ হয়েছে!"); if(customerModal) customerModal.style.display = "none"; e.target.reset(); });
    });

    document.getElementById("stockInForm")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const product = document.getElementById("productSelect").value;
        const qty = document.getElementById("qty").value;
        database.ref('transactions/stock_in').push({ productType: product, quantity: qty, date: new Date().toLocaleString() })
        .then(() => { alert("✅ স্টক আপডেট হয়েছে!"); stockInModal.style.display = "none"; e.target.reset(); });
    });

    document.getElementById("stockOutForm")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const customer = document.getElementById("customerSelect").value;
        const product = document.getElementById("outProductSelect").value;
        const qty = document.getElementById("outQty").value;
        const price = document.getElementById("unitPrice").value;
        database.ref('transactions/stock_out').push({ customerId: customer, productType: product, quantity: qty, unitPrice: price, totalBill: qty * price, date: new Date().toLocaleString() })
        .then(() => { alert("✅ ডেলিভারি সেভ হয়েছে!"); stockOutModal.style.display = "none"; e.target.reset(); if(totalBillDisplay) totalBillDisplay.innerText = "৳ ০"; });
    });

    document.getElementById("paymentForm")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const customer = document.getElementById("payCustomerSelect").value;
        const amount = document.getElementById("payAmount").value;
        database.ref('transactions/payments').push({ customerId: customer, amount: amount, date: new Date().toLocaleString() })
        .then(() => { alert("✅ পেমেন্ট রিসিভ হয়েছে!"); paymentModal.style.display = "none"; e.target.reset(); });
    });

    document.getElementById("expenseForm")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const details = document.getElementById("expenseDetails").value;
        const amount = document.getElementById("expenseAmount").value;
        database.ref('transactions/expenses').push({ details: details, amount: amount, date: new Date().toLocaleString() })
        .then(() => { alert("✅ খরচ যোগ করা হয়েছে!"); if(expenseModal) expenseModal.style.display = "none"; e.target.reset(); });
    });

    // --- ড্রপডাউনে লাইভ কাস্টমার আনা ---
    database.ref('customers').on('value', (custSnapshot) => {
        const customersData = custSnapshot.val() || {};
        const customerSelect = document.getElementById("customerSelect");
        const payCustomerSelect = document.getElementById("payCustomerSelect");
        
        let optionsHTML = '<option value="">-- কাস্টমার সিলেক্ট করুন --</option>';
        Object.entries(customersData).forEach(([id, info]) => { optionsHTML += `<option value="${id}">${info.name}</option>`; });
        
        if (customerSelect) customerSelect.innerHTML = optionsHTML;
        if (payCustomerSelect) payCustomerSelect.innerHTML = optionsHTML;
    });

    // --- ড্যাশবোর্ড কার্ড এবং কাস্টমার লিস্ট আপডেট ---
    database.ref().on('value', (snapshot) => {
        const data = snapshot.val() || {};
        const customersData = data.customers || {};
        const transactionsData = data.transactions || {};
        
        const stockOuts = transactionsData.stock_out || {};
        const payments = transactionsData.payments || {};
        const stockIns = transactionsData.stock_in || {};
        const expenses = transactionsData.expenses || {};

        const customerListContainer = document.getElementById("customerList");
        if (customerListContainer) {
            customerListContainer.innerHTML = "";
            if (Object.keys(customersData).length === 0) {
                customerListContainer.innerHTML = "<p style='text-align:center; color:gray;'>কোনো কাস্টমার নেই। 'নতুন কাস্টমার' বাটনে ক্লিক করে যোগ করুন।</p>";
            } else {
                for (const [custId, customerInfo] of Object.entries(customersData)) {
                    let totalBought = 0; let totalPaid = 0;
                    Object.values(stockOuts).forEach(item => { if (item.customerId === custId) totalBought += parseFloat(item.totalBill) || 0; });
                    Object.values(payments).forEach(item => { if (item.customerId === custId) totalPaid += parseFloat(item.amount) || 0; });
                    let due = totalBought - totalPaid; if (due < 0) due = 0;

                    const card = `
                        <div style="background: white; padding: 15px; border-radius: 10px; box-shadow: 0 2px 5px rgba(0,0,0,0.1); display: flex; justify-content: space-between; align-items: center;">
                            <div>
                                <h3 style="margin-bottom: 5px; color: #1f2937;">👤 ${customerInfo.name}</h3>
                                <p style="font-size: 13px; color: #4b5563;">মোবাইল: ${customerInfo.phone}</p>
                                <p style="font-size: 13px; color: #4b5563;">মোট মাল নিয়েছে: ৳ ${totalBought}</p>
                                <p style="font-size: 13px; color: #4b5563;">মোট জমা দিয়েছে: ৳ ${totalPaid}</p>
                            </div>
                            <div style="text-align: right;">
                                <p style="font-size: 12px; font-weight: bold; color: ${due > 0 ? '#b91c1c' : '#16a34a'};">বর্তমান বকেয়া</p>
                                <h2 style="color: ${due > 0 ? '#b91c1c' : '#16a34a'}; margin-top: 5px;">৳ ${due}</h2>
                            </div>
                        </div>
                    `;
                    customerListContainer.innerHTML += card;
                }
            }
        }

        const totalSalesDisplay = document.getElementById("totalSalesDisplay");
        if (totalSalesDisplay) {
            let totalSales = 0, totalPayments = 0, totalExpenses = 0;
            let mudiStockIn = 0, mudiStockOut = 0, teaStockIn = 0, teaStockOut = 0;

            Object.values(stockOuts).forEach(item => { totalSales += parseFloat(item.totalBill) || 0; let qty = parseFloat(item.quantity) || 0; if(item.productType === 'mudi') mudiStockOut += qty; if(item.productType === 'tea') teaStockOut += qty; });
            Object.values(payments).forEach(item => totalPayments += parseFloat(item.amount) || 0);
            Object.values(stockIns).forEach(item => { let qty = parseFloat(item.quantity) || 0; if(item.productType === 'mudi') mudiStockIn += qty; if(item.productType === 'tea') teaStockIn += qty; });
            Object.values(expenses).forEach(item => totalExpenses += parseFloat(item.amount) || 0);

            let currentDue = totalSales - totalPayments; if (currentDue < 0) currentDue = 0;

            document.getElementById("totalSalesDisplay").innerText = `৳ ${totalSales}`;
            document.getElementById("totalPaymentDisplay").innerText = `৳ ${totalPayments}`;
            document.getElementById("totalDueDisplay").innerText = `৳ ${currentDue}`;
            document.getElementById("totalExpenseDisplay").innerText = `৳ ${totalExpenses}`;

            const stockMudi = document.getElementById("stock-mudi");
            if(stockMudi) {
                let mudiCurrentStock = mudiStockIn - mudiStockOut;
                stockMudi.innerText = `${mudiCurrentStock} কেজি`;
                document.getElementById("alert-mudi").style.backgroundColor = mudiCurrentStock <= 10 ? "#fee2e2" : "#dcfce7";
            }
            const stockTea = document.getElementById("stock-tea");
            if(stockTea) {
                let teaCurrentStock = teaStockIn - teaStockOut;
                stockTea.innerText = `${teaCurrentStock} কেজি`;
                document.getElementById("alert-tea").style.backgroundColor = teaCurrentStock <= 10 ? "#fee2e2" : "#dcfce7";
            }
        }
    });

    const tableBody = document.getElementById("recentTransactionTable");
    if(tableBody) {
        database.ref('transactions/stock_out').limitToLast(5).on('value', (snapshot) => {
            const data = snapshot.val();
            if (data) {
                tableBody.innerHTML = ""; 
                Object.values(data).reverse().forEach(item => {
                    const row = `<tr style="border-bottom: 1px solid #f3f4f6;"><td style="padding: 10px; font-size: 12px;">${item.date.split(',')[0]}</td><td style="padding: 10px; color: #b91c1c;">ডেলিভারি</td><td style="padding: 10px; font-weight: bold;">৳ ${item.totalBill}</td></tr>`;
                    tableBody.innerHTML += row;
                });
            }
        });
    }
});