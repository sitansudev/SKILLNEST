
function searchNotes() {

    const searchValue = document
        .getElementById("searchInput")
        .value.toLowerCase()
        .trim();

    const semesterValue = document
        .getElementById("semesterFilter")
        .value;

    const cards = document.querySelectorAll(".note-card");

    let visibleCount = 0;

    cards.forEach(function(card) {

        const cardText = card.innerText.toLowerCase();
        const cardSemester = card.dataset.semester;

        const matchesSearch = cardText.includes(searchValue);

        const matchesSemester =
            semesterValue === "all" ||
            cardSemester === semesterValue;

        if (matchesSearch && matchesSemester) {
            card.style.display = "block";
            visibleCount++;
        } else {
            card.style.display = "none";
        }

    });

    document.getElementById("noResults").style.display =
        visibleCount === 0 ? "block" : "none";
}

// Search while typing
document.getElementById("searchInput")
    .addEventListener("input", searchNotes);

// Filter when semester changes
document.getElementById("semesterFilter")
    .addEventListener("change", searchNotes);
