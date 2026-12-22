
let balance = 50000;
let transactions = [];
let fraudAlerts = [];

const form = document.getElementById("transactionForm");

function detectFraud(amount, location) {
    let reasons = [];

    // Large transaction detection
    if (amount >= 25000) {
        reasons.push("High value transaction");
    }

    // Suspicious location detection (demo rule)
    if (location.toLowerCase() === "unknown") {
        reasons.push("Unknown transaction location");
    }

    return reasons;
}

function updateDashboard() {
    let income = 0;
    let expense = 0;

    transactions.forEach(t => {
        if (t.type === "income" && !t.fraud) {
            income += t.amount;
        }

        if (t.type === "expense" && !t.fraud) {
            expense += t.amount;
        }
    });

    document.getElementById("balance").textContent =
        "₹" + balance.toLocaleString("en-IN");

    document.getElementById("income").textContent =
        "₹" + income.toLocaleString("en-IN");

    document.getElementById("expense").textContent =
        "₹" + expense.toLocaleString("en-IN");

    document.getElementById("fraudCount").textContent =
        fraudAlerts.length;
}

function displayTransactions(data = transactions) {
    const list = document.getElementById("transactionList");

    list.innerHTML = "";

    data.forEach(t => {
        const row = document.createElement("tr");

        const values = [
            t.name,
            "₹" + t.amount.toLocaleString("en-IN"),
            t.type,
            t.location,
            t.fraud ? "⚠ Suspicious" : "✓ Safe"
        ];

        values.forEach((value, index) => {
            const cell = document.createElement("td");
            cell.textContent = value;

            if (index === 4) {
                cell.className = t.fraud ? "suspicious" : "safe";
            }

            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () => {
            deleteTransaction(t.id);
        });

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);

        list.appendChild(row);
    });
}

function displayFraudAlerts() {
    const container = document.getElementById("fraudAlerts");

    container.innerHTML = "";

    if (fraudAlerts.length === 0) {
        container.textContent =
            "No suspicious transactions detected.";
        return;
    }

    fraudAlerts.forEach(alert => {
        const div = document.createElement("div");
        div.className = "alert";

        div.textContent =
            "🚨 " + alert.name + " - ₹" +
            alert.amount.toLocaleString("en-IN") +
            " | " + alert.reason.join(", ");

        container.appendChild(div);
    });
}

form.addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const amount = Number(document.getElementById("amount").value);
    const type = document.getElementById("type").value;
    const location = document.getElementById("location").value.trim();

    if (!name || !location || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter valid transaction details.");
        return;
    }

    const reasons = detectFraud(amount, location);
    const fraud = reasons.length > 0;

    if (!fraud && type === "expense" && amount > balance) {
        alert("Insufficient balance!");
        return;
    }

    if (!fraud) {
        if (type === "income") {
            balance += amount;
        } else {
            balance -= amount;
        }
    }

    const transaction = {
        id: Date.now(),
        name,
        amount,
        type,
        location,
        fraud
    };

    transactions.unshift(transaction);

    if (fraud) {
        fraudAlerts.unshift({
            id: transaction.id,
            name,
            amount,
            reason: reasons
        });

        alert("Warning! Suspicious transaction detected.");
    } else {
        alert("Transaction added successfully!");
    }

    updateDashboard();
    displayTransactions();
    displayFraudAlerts();

    form.reset();
});

function deleteTransaction(id) {
    const transaction = transactions.find(t => t.id === id);

    if (!transaction) return;

    if (!transaction.fraud) {
        if (transaction.type === "income") {
            balance -= transaction.amount;
        } else {
            balance += transaction.amount;
        }
    }

    transactions = transactions.filter(t => t.id !== id);
    fraudAlerts = fraudAlerts.filter(a => a.id !== id);

    updateDashboard();
    displayTransactions();
    displayFraudAlerts();
}

document.getElementById("search").addEventListener("input", function() {
    const keyword = this.value.toLowerCase();

    const filtered = transactions.filter(t =>
        t.name.toLowerCase().includes(keyword) ||
        t.location.toLowerCase().includes(keyword) ||
        t.type.toLowerCase().includes(keyword)
    );

    displayTransactions(filtered);
});

updateDashboard();
displayTransactions();
displayFraudAlerts();
