const input = document.querySelector("input");
const imgcon = document.getElementById("imagecontainer");
const loader = document.getElementById("loader");

input.addEventListener("focus", () => {
    input.value = "";      
    imgcon.innerHTML = ""; 
});

async function Anime() {
    const value = input.value.trim();
    if (!value) {
        alert("Bruh... type something first 😅");
        return;
    }

    imgcon.innerHTML = "";
    loader.style.display = "block"; 

    try {
        const res = await fetch(`https://api.jikan.moe/v4/anime?q=${value}`);
        const data = await res.json();
        const firstanime = data.data.find(anime => anime.type === "TV") || data.data[0];

        loader.style.display = "none"; 

        if (!firstanime) {
            alert("Even Goku can’t find this one 😵");
            return;
        }

        // Anime Card
        const card = document.createElement("div");
        card.classList.add("anime-card");

        // Title
        const name = document.createElement("div");
        name.textContent = firstanime.title;
        name.classList.add("anime-title");
        card.appendChild(name);

        // Image
        const contentWrapper = document.createElement("div");
        contentWrapper.classList.add("content-wrapper");

        // Image + Trailer
        const img = document.createElement("img");
        img.src = firstanime.images.webp.image_url;
        img.alt = firstanime.title;
        img.classList.add("anime-poster");

        if (firstanime.trailer && firstanime.trailer.url) {
            const trailerLink = document.createElement("a");
            trailerLink.href = firstanime.trailer.url.startsWith("https://www.youtube.com") 
                ? firstanime.trailer.url 
                : (firstanime.trailer.embed_url || firstanime.trailer.url);
            trailerLink.target = "_blank";
            trailerLink.appendChild(img);
            contentWrapper.appendChild(trailerLink);
        } else {
            img.style.cursor = "pointer";
            img.addEventListener("click", () => {
                alert("🎥 Trailer not available... maybe it's still in production 😅");
            });
            contentWrapper.appendChild(img);
        }

        // (Genres, Status, Episodes, Score, Studio, Synopsis, Characters)
        const infoContainer = document.createElement("div");
        infoContainer.classList.add("info-container");

        const genres = document.createElement("div");
        genres.textContent = "Genres: " + (firstanime.genres.map(g => g.name).join(", ") || "-");
        infoContainer.appendChild(genres);

        const status = document.createElement("div");
        status.textContent = "Status: " + (firstanime.status || "-");
        infoContainer.appendChild(status);

        const epscount = document.createElement("div");
        epscount.textContent = "Total Episodes: " + (firstanime.episodes || "-");
        infoContainer.appendChild(epscount);

        const score = document.createElement("div");
        score.textContent = "MAL Score: " + (firstanime.score || "-");
        infoContainer.appendChild(score);

        const studios = document.createElement("div");
        studios.textContent = "Studio: " + (firstanime.studios.map(s => s.name).join(", ") || "-");
        infoContainer.appendChild(studios);

        if (firstanime.synopsis) {
            const syn = document.createElement("div");
            const maxLength = 350;
            syn.textContent = firstanime.synopsis.length > maxLength
                ? firstanime.synopsis.slice(0, maxLength) + "..."
                : firstanime.synopsis;
            syn.classList.add("synopsis");
            infoContainer.appendChild(syn);
        }

        // Main Characters
        const charRes = await fetch(`https://api.jikan.moe/v4/anime/${firstanime.mal_id}/characters`);
        const charData = await charRes.json();
        const characters = charData.data;

        if (characters && characters.length > 0) {
            const charSection = document.createElement("div");
            charSection.classList.add("characters-section");

            const heading = document.createElement("h3");
            heading.textContent = "Main Characters";
            charSection.appendChild(heading);

            const charList = document.createElement("div");
            charList.classList.add("character-list");

            characters.slice(0, 5).forEach(ch => {
                const charCard = document.createElement("div");
                charCard.classList.add("character-card");

                const charImg = document.createElement("img");
                charImg.src = ch.character.images.webp.image_url;
                charImg.alt = ch.character.name;
                charCard.appendChild(charImg);

                const charName = document.createElement("div");
                charName.textContent = ch.character.name;
                charCard.appendChild(charName);

                charList.appendChild(charCard);
            });

            charSection.appendChild(charList);
            infoContainer.appendChild(charSection);
        }

        contentWrapper.appendChild(infoContainer);
        card.appendChild(contentWrapper);
        imgcon.appendChild(card);

    } catch (error) {
        loader.style.display = "none";
        alert("Anime Not Found");
        console.error(error);
    }
}
