
const subjectSearch = document.getElementById("subjectSearch");

subjectSearch.addEventListener("input", function() {

    const searchValue = this.value.toLowerCase().trim();

    const subjectCards = document.querySelectorAll(".subject-card");

    let visibleCount = 0;

    subjectCards.forEach(function(card) {

        const subjectName = card.innerText.toLowerCase();

        if (subjectName.includes(searchValue)) {
            card.style.display = "block";
            visibleCount++;
        } else {
            card.style.display = "none";
        }

    });

    document.getElementById("noSubjects").style.display =
        visibleCount === 0 ? "block" : "none";

});
