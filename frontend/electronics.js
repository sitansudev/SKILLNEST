
const searchInput = document.getElementById("subjectSearch");
const subjectCards = document.querySelectorAll(".subject-card");
const noSubjects = document.getElementById("noSubjects");

searchInput.addEventListener("input", function () {

    const searchValue = searchInput.value.toLowerCase();
    let visibleCount = 0;

    subjectCards.forEach(function (card) {

        const subjectName = card.innerText.toLowerCase();

        if (subjectName.includes(searchValue)) {
            card.style.display = "block";
            visibleCount++;
        } else {
            card.style.display = "none";
        }

    });

    if (visibleCount === 0) {
        noSubjects.style.display = "block";
    } else {
        noSubjects.style.display = "none";
    }

});
