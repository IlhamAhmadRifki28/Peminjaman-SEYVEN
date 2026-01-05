let masterItems = JSON.parse(localStorage.getItem('masterItems')) || [];
let loanData = JSON.parse(localStorage.getItem('loanData')) || [];

function openTab(evt, tabName) {
    const contents = document.getElementsByClassName("tab-content");
    for (let c of contents) c.classList.remove("active");
    const btns = document.getElementsByClassName("tab-btn");
    for (let b of btns) b.classList.remove("active");
    document.getElementById(tabName).classList.add("active");
    evt.currentTarget.classList.add("active");
}

function sync() {
    localStorage.setItem('masterItems', JSON.stringify(masterItems));
    localStorage.setItem('loanData', JSON.stringify(loanData));
    renderAll();
}

function getDeadlineStatus(deadlineStr) {
    const today = new Date(); today.setHours(0,0,0,0);
    const deadline = new Date(deadlineStr); deadline.setHours(0,0,0,0);
    if (deadline < today) return { label: '🔴 TERLAMBAT', class: 'bg-danger' };
    if (deadline.getTime() === today.getTime()) return { label: '🟡 DEADLINE HARI INI', class: 'bg-warning' };
    return { label: '🟢 DALAM PINJAMAN', class: 'bg-safe' };
}

function exportToCSV() {
    if (loanData.length === 0) return alert("Belum ada data!");
    let csv = "No Pinjam,Peminjam,Barang,Qty,Tgl Pinjam,Deadline\n";
    loanData.forEach(r => csv += `${r.loanNumber},${r.borrower},${r.item},${r.qty},${r.date},${r.returnDate}\n`);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'Laporan_Pinjam_2026.csv'; a.click();
}

// MASTER BARANG
document.getElementById('itemForm').onsubmit = (e) => {
    e.preventDefault();
    const name = document.getElementById('itemName').value.trim();
    const index = document.getElementById('editItemIndex').value;
    const duplicate = masterItems.some((it, i) => (index==="" || i!=index) && it.toLowerCase() === name.toLowerCase());
    
    if (duplicate) return alert("Barang sudah terdaftar!");
    if (index === "") masterItems.push(name);
    else { masterItems[index] = name; document.getElementById('editItemIndex').value = ""; }
    
    document.getElementById('itemForm').reset();
    document.getElementById('submitItemBtn').innerText = "Simpan Barang";
    sync();
};

function deleteMasterItem(i) { if(confirm("Hapus barang?")) { masterItems.splice(i, 1); sync(); } }
function editMasterItem(i) { 
    document.getElementById('itemName').value = masterItems[i]; 
    document.getElementById('editItemIndex').value = i;
    document.getElementById('submitItemBtn').innerText = "Update Barang";
}

// PEMINJAMAN
function openLoanModal(index = null) {
    const select = document.getElementById('itemSelect');
    if(masterItems.length === 0) return alert("Isi Master Barang terlebih dahulu!");
    select.innerHTML = masterItems.map(it => `<option value="${it}">${it}</option>`).join('');
    
    if (index !== null) {
        const d = loanData[index];
        document.getElementById('editLoanIndex').value = index;
        document.getElementById('loanNumber').value = d.loanNumber;
        document.getElementById('borrowerName').value = d.borrower;
        document.getElementById('itemSelect').value = d.item;
        document.getElementById('itemQty').value = d.qty;
        document.getElementById('returnDate').value = d.returnDate;
        document.getElementById('modalTitle').innerText = "Update Transaksi";
    } else {
        document.getElementById('loanForm').reset();
        document.getElementById('editLoanIndex').value = "";
        document.getElementById('modalTitle').innerText = "Tambah Peminjaman";
    }
    document.getElementById('loanModal').style.display = "block";
}

function closeModal() { document.getElementById('loanModal').style.display = "none"; }

document.getElementById('loanForm').onsubmit = (e) => {
    e.preventDefault();
    const idx = document.getElementById('editLoanIndex').value;
    const data = {
        loanNumber: document.getElementById('loanNumber').value,
        borrower: document.getElementById('borrowerName').value,
        item: document.getElementById('itemSelect').value,
        qty: document.getElementById('itemQty').value,
        returnDate: document.getElementById('returnDate').value,
        date: idx === "" ? new Date().toLocaleDateString('en-CA') : loanData[idx].date
    };
    if (idx === "") loanData.push(data); else loanData[idx] = data;
    closeModal(); sync();
};

function deleteLoan(i) { if(confirm("Hapus data peminjaman?")) { loanData.splice(i, 1); sync(); } }

function renderAll() {
    // Render Admin
    const inv = document.getElementById('inventoryBody');
    inv.innerHTML = masterItems.map((it, i) => `
        <tr>
            <td><strong>${it}</strong></td>
            <td class="text-center">
                <button class="btn-edit" onclick="editMasterItem(${i})">Edit</button>
                <button class="btn-delete" onclick="deleteMasterItem(${i})">Hapus</button>
            </td>
        </tr>`).join('');

    // Render Loans
    const lb = document.getElementById('loanBody');
    lb.innerHTML = loanData.map((l, i) => {
        const s = getDeadlineStatus(l.returnDate);
        return `
        <tr>
            <td class="no-pinjam">${l.loanNumber}</td>
            <td><strong>${l.borrower}</strong></td>
            <td>${l.item} <span class="qty-tag">x${l.qty}</span></td>
            <td>${l.date}</td>
            <td>
                ${l.returnDate}<br>
                <span class="status-badge ${s.class}">${s.label}</span>
            </td>
            <td class="text-center">
                <button class="btn-edit" onclick="openLoanModal(${i})">Edit</button>
                <button class="btn-delete" onclick="deleteLoan(${i})">Hapus</button>
            </td>
        </tr>`;
    }).join('');
}

renderAll();