const expenseForm = document.getElementById("expenseForm");

const itemNameInput = document.getElementById("itemName");

const amountInput = document.getElementById("amount");

const categoryInput = document.getElementById("category");

const transactionList = document.getElementById("transactionList");

const totalBalance = document.getElementById("totalBalance");

const chartCanvas = document.getElementById("spendingChart");

const chartEmpty = document.getElementById("chartEmpty");

const STORAGE_KEY = "expense_transactions";

// ── localStorage helpers ──────────────────────────────────────────────────────

function saveTransactions() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
        console.log("[Storage] Saved", transactions.length, "transaction(s).");
    } catch (err) {
        console.error("[Storage] Could not save to localStorage:", err);
    }
}

function loadTransactions() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        console.log("[Storage] Raw value on load:", raw);
        const parsed = raw ? JSON.parse(raw) : [];
        console.log("[Storage] Loaded", parsed.length, "transaction(s).");
        return parsed;
    } catch (err) {
        console.error("[Storage] Could not read from localStorage:", err);
        return [];
    }
}

// ── Chart ─────────────────────────────────────────────────────────────────────

const CATEGORIES = ["Food", "Transport", "Fun"];

const CHART_COLORS = {
    Food:      "#fbbf24",   // amber  — matches badge-food
    Transport: "#60a5fa",   // blue   — matches badge-transport
    Fun:       "#a78bfa",   // purple — matches badge-fun
};

let spendingChart = null;

function initChart() {

    spendingChart = new Chart(chartCanvas, {
        type: "pie",
        data: {
            labels: CATEGORIES,
            datasets: [{
                data: [0, 0, 0],
                backgroundColor: CATEGORIES.map(function(c) {
                    return CHART_COLORS[c];
                }),
                borderWidth: 2,
                borderColor: "#ffffff",
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: "bottom",
                    labels: {
                        padding: 16,
                        font: { size: 13 }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const value = context.parsed;
                            return " Rp " + value.toLocaleString("id-ID");
                        }
                    }
                }
            }
        }
    });

}

function updateChart() {

    const totals = CATEGORIES.map(function(cat) {
        return transactions
            .filter(function(t) { return t.category === cat; })
            .reduce(function(sum, t) { return sum + t.amount; }, 0);
    });

    const hasData = totals.some(function(v) { return v > 0; });

    if (hasData) {
        chartCanvas.style.display = "block";
        chartEmpty.style.display  = "none";
        spendingChart.data.datasets[0].data = totals;
        spendingChart.update();
    } else {
        chartCanvas.style.display = "none";
        chartEmpty.style.display  = "block";
    }

}

// ── Initialise ────────────────────────────────────────────────────────────────

let transactions = loadTransactions();

initChart();

renderTransactions();

// ── Form submit ───────────────────────────────────────────────────────────────

expenseForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const itemName = itemNameInput.value.trim();

    const amount = Number(amountInput.value);

    const category = categoryInput.value;

    if (
        itemName === "" ||
        amount <= 0 ||
        category === ""
    ) {
        alert("Please fill in all fields correctly.");
        return;
    }

    const transaction = {
        id: Date.now(),
        itemName: itemName,
        amount: amount,
        category: category
    };

    transactions.push(transaction);

    saveTransactions();

    renderTransactions();

    expenseForm.reset();

});

// ── Render ────────────────────────────────────────────────────────────────────

function renderTransactions() {

    transactionList.innerHTML = "";

    if (transactions.length === 0) {
        transactionList.innerHTML = `<p class="empty-state">No transactions yet.</p>`;
        updateTotalBalance();
        updateChart();
        return;
    }

    transactions.forEach(function(transaction) {

        const transactionElement = document.createElement("div");

        transactionElement.classList.add("transaction-item");

        const badgeClass = "badge-" + transaction.category.toLowerCase();

        transactionElement.innerHTML = `

            <div class="transaction-info">

                <h3>${transaction.itemName}</h3>

                <span class="category-badge ${badgeClass}">
                    ${transaction.category}
                </span>

            </div>

            <div class="transaction-right">

                <span class="transaction-amount">
                    Rp ${transaction.amount.toLocaleString("id-ID")}
                </span>

                <button
                    class="delete-btn"
                    onclick="deleteTransaction(${transaction.id})"
                >
                    Delete
                </button>

            </div>

        `;

        transactionList.appendChild(transactionElement);

    });

    updateTotalBalance();

    updateChart();

}

// ── Delete ────────────────────────────────────────────────────────────────────

function deleteTransaction(id) {

    transactions = transactions.filter(function(transaction) {

        return transaction.id !== id;

    });

    saveTransactions();

    renderTransactions();

}

// ── Balance ───────────────────────────────────────────────────────────────────

function updateTotalBalance() {

    const total = transactions.reduce(function(sum, transaction) {

        return sum + transaction.amount;

    }, 0);

    totalBalance.textContent =
        "Rp " + total.toLocaleString("id-ID");

}
