
const topicSearch = document.getElementById("topicSearch");

topicSearch.addEventListener("input", function() {

    const searchValue = this.value.toLowerCase().trim();

    const topicCards = document.querySelectorAll(".topic-card");

    let visibleCount = 0;

    topicCards.forEach(function(card) {

        const topicName = card.innerText.toLowerCase();

        if (topicName.includes(searchValue)) {
            card.style.display = "block";
            visibleCount++;
        } else {
            card.style.display = "none";
        }

    });

    document.getElementById("noTopics").style.display =
        visibleCount === 0 ? "block" : "none";

});
