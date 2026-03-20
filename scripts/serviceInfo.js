// SAVE CHANGES
document.getElementById("saveBtn").addEventListener("click", () => {
    const name = document.getElementById("nameInput").value;
    const serviceFee = parseFloat(document.getElementById("feeInput").value);
    const minOrder = parseFloat(document.getElementById("minInput").value);

    fetch(`/services/${serviceID}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, serviceFee, minOrder })
    })
    .then(res => res.json())
    .then(() => {
        alert("Service updated!");
        location.reload();
    })
    .catch(() => alert("Error updating service"));
});

// ADD GENRE
document.getElementById("addGenreBtn").addEventListener("click", () => {
    const genre = document.getElementById("genreInput").value.trim();

    if (!genre) {
        return alert("Genre cannot be empty");
    }

    fetch(`/services/${serviceID}/genres`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ genre })
    })
    .then(res => res.json())
    .then(() => {
        alert("Genre added!");
        location.reload();
    })
    .catch(() => alert("Error adding genre"));
});

// ADD MOVIE
document.getElementById("addMovieBtn").addEventListener("click", () => {
    const genre = document.getElementById("genreSelect").value;
    const title = document.getElementById("titleInput").value;
    const description = document.getElementById("descInput").value;
    const year = document.getElementById("yearInput").value;
    const price = document.getElementById("priceInput").value;

    if (!genre || !title || !description || !year || !price) {
        return alert("All fields required");
    }

    fetch(`/services/${serviceID}/movies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ genre, title, description, year, price })
    })
    .then(res => res.json())
    .then(() => {
        alert("Movie added!");
        location.reload();
    })
    .catch(() => alert("Error adding movie"));
});

// DELETE MOVIE
document.querySelectorAll(".remove-img").forEach(img => {
    img.addEventListener("click", () => {
        const movieID = img.dataset.id;

        if (!confirm("Delete this movie?")) return;

        fetch(`/services/${serviceID}/movies/${movieID}`, {
            method: "DELETE"
        })
        .then(res => res.json())
        .then(() => {
            alert("Movie removed!");
            location.reload();
        })
        .catch(() => alert("Error deleting movie"));
    });
});