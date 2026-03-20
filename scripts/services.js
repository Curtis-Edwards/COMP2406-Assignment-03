const addBtn = document.getElementById("addServiceBtn");
const input = document.getElementById("serviceName");

// ADD SERVICE
addBtn.addEventListener("click", () => {
    const name = input.value.trim();

    if (!name) {
        alert("Service name cannot be blank");
        return;
    }

    fetch("/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            alert("Service added!");
            location.reload();
        } else {
            alert("Failed to add service");
        }
    });
});

// DELETE SERVICE
document.querySelectorAll(".remove-img").forEach(img => {
    img.addEventListener("click", () => {
        const id = img.dataset.id;

        if (!confirm("Are you sure you want to delete this service?")) return;

        fetch(`/services/${id}`, {
            method: "DELETE"
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                alert("Service deleted!");
                location.reload();
            } else {
                alert("Delete failed");
            }
        });
    });
});