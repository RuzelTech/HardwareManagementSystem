function showAlert(message, type = "success") {
    document.getElementById("alertBox").innerHTML = `
        <div class="alert alert-${type} alert-dismissible fade show">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
}

function addHardware() {
    const hardware = {
        assetId: document.getElementById("assetId").value.trim(),
        name: document.getElementById("name").value.trim(),
        category: document.getElementById("category").value.trim(),
        quantity: Number(document.getElementById("quantity").value)
    };

    fetch("/api/inventory/add", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(hardware)
    })
    .then(res => res.text())
    .then(data => {
        if (data.includes("already exists")) {
            showAlert(data, "warning");
            return;
        }

        showAlert("Hardware added successfully");
        loadBuckets();
    });
}

function searchHardwareModal() {
    const id = document.getElementById("navSearchId").value.trim();
    const modalBody = document.getElementById("modalSearchResult");

    modalBody.innerHTML = "Searching...";

    const modal = new bootstrap.Modal(document.getElementById("searchModal"));
    modal.show();

    fetch("/api/inventory/search/" + encodeURIComponent(id))
    .then(res => res.text())
    .then(text => {
        if (!text || text === "null") {
            modalBody.innerHTML = `<div class="alert alert-warning">Hardware not found.</div>`;
            return;
        }

        const data = JSON.parse(text);

        modalBody.innerHTML = `
            <h5>${data.assetId}</h5>
            <p><strong>Name:</strong> ${data.name}</p>
            <p><strong>Category:</strong> ${data.category}</p>
            <p><strong>Quantity:</strong> ${data.quantity}</p>
        `;
    });
}

function loadBuckets() {
    fetch("/api/inventory/buckets")
    .then(res => res.json())
    .then(data => {
        let html = "";

        data.forEach((bucket, index) => {
            const collision = bucket.length > 1;

            html += `
                <div class="col-md-6">
                    <div class="bucket-card ${collision ? "bucket-collision" : ""}">
                        <div class="d-flex justify-content-between">
                            <strong>Bucket ${index}</strong>
                            ${collision ? '<span class="badge bg-danger">Collision</span>' : ''}
                        </div>
            `;

            if (bucket.length === 0) {
                html += `<p class="text-muted mt-2 mb-0">Empty</p>`;
            } else {
                bucket.forEach(item => {
                    html += `
                        <div class="item-box">
                            <strong>${item.assetId}</strong><br>
                            ${item.name}<br>
                            <small>${item.category} • Qty: ${item.quantity}</small>
                        </div>
                    `;
                });
            }

            html += `</div></div>`;
        });

        document.getElementById("buckets").innerHTML = html;
    });
}

document.getElementById("navSearchId").addEventListener("keydown", function(e) {
    if (e.key === "Enter") {
        searchHardwareModal();
    }
});

loadBuckets();