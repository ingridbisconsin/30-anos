const bootScreen = document.querySelector("#boot-screen");
const welcomeScreen = document.querySelector("#welcome-screen");
const desktop = document.querySelector("#desktop");

const windows = [...document.querySelectorAll("[data-window]")];
const openButtons = document.querySelectorAll("[data-open-window]");
const closeButtons = document.querySelectorAll("[data-close]");
const minimizeButtons = document.querySelectorAll("[data-minimize]");

const startButton = document.querySelector("#start-button");
const startMenu = document.querySelector("#start-menu");
const taskButtonsContainer = document.querySelector("#task-buttons");
const clock = document.querySelector("#clock");

const whatsappButton = document.querySelector("#whatsapp-button");
const declineButton = document.querySelector("#decline-button");
const declineMessage = document.querySelector("#decline-message");

const photoCards = document.querySelectorAll("[data-photo-index]");
const photoViewer = document.querySelector("#photo-viewer");
const viewerImage = document.querySelector("#viewer-image");
const photoCounter = document.querySelector("#photo-counter");
const previousPhotoButton = document.querySelector("#previous-photo");
const nextPhotoButton = document.querySelector("#next-photo");

const musicPlayButton = document.querySelector("#show-spotify-player");
const musicMessage = document.querySelector("#music-message");

const spotifyPlayerContainer = document.querySelector(
    "#spotify-player-container"
);

const spotifyPlayer = document.querySelector("#spotify-player");

let highestZIndex = 30;
let currentPhotoIndex = 0;
let declineAttempts = 0;

const photoSources = [
    "assets/photos/foto bebê.JPEG",
    "assets/photos/foto primeira infância.JPEG",
    "assets/photos/foto pai e mãe.JPEG",
    "assets/photos/eu estilo junior banheira de miojo.png",
    "assets/photos/rata de química.JPG",
    "assets/photos/tocando violão.jpg",
    "assets/photos/trabaiando.JPEG"
];

const declineTexts = [
    "Tem certeza?",
    "Pensa melhor...",
    "Vai ter bolo 🎂",
    "Vai ter jogo 🎲",
    "Vai ser divertido!",
    "Você nem clicou direito 😂"
];


/* INICIALIZAÇÃO */

function initializeWebsite() {
    setTimeout(() => {
        bootScreen.classList.add("is-hidden");
        welcomeScreen.setAttribute("aria-hidden", "false");
    }, 2600);

    setTimeout(() => {
        welcomeScreen.setAttribute("aria-hidden", "true");
        desktop.setAttribute("aria-hidden", "false");
    }, 4300);
}


/* GERENCIAMENTO DAS JANELAS */

function bringToFront(windowElement) {
    highestZIndex += 1;
    windowElement.style.zIndex = highestZIndex;

    document.querySelectorAll(".task-button").forEach((button) => {
        button.classList.toggle(
            "is-active",
            button.dataset.windowId === windowElement.id
        );
    });
}

function createTaskButton(windowElement) {
    const existingButton = document.querySelector(
        `.task-button[data-window-id="${windowElement.id}"]`
    );

    if (existingButton) {
        return;
    }

    const title = windowElement.querySelector(".window-titlebar h2")?.textContent
        ?? "Janela";

    const button = document.createElement("button");
    button.className = "task-button is-active";
    button.dataset.windowId = windowElement.id;
    button.textContent = title;

    button.addEventListener("click", () => {
        if (windowElement.classList.contains("is-minimized")) {
            windowElement.classList.remove("is-minimized");
            bringToFront(windowElement);
        } else if (!windowElement.hidden) {
            windowElement.classList.add("is-minimized");
            button.classList.remove("is-active");
        }
    });

    taskButtonsContainer.appendChild(button);
}

function openWindow(windowId) {
    const windowElement = document.getElementById(windowId);

    if (!windowElement) {
        return;
    }

    windowElement.hidden = false;
    windowElement.classList.remove("is-minimized");

    bringToFront(windowElement);
    createTaskButton(windowElement);

    startMenu.hidden = true;
}

function closeWindow(windowElement) {
    windowElement.hidden = true;
    windowElement.classList.remove("is-minimized");

    const taskButton = document.querySelector(
        `.task-button[data-window-id="${windowElement.id}"]`
    );

    taskButton?.remove();
}

function minimizeWindow(windowElement) {
    windowElement.classList.add("is-minimized");

    const taskButton = document.querySelector(
        `.task-button[data-window-id="${windowElement.id}"]`
    );

    taskButton?.classList.remove("is-active");
}


/* JANELAS ARRASTÁVEIS */

function makeWindowDraggable(windowElement) {
    const titlebar = windowElement.querySelector(".window-titlebar");

    if (!titlebar) {
        return;
    }

    let isDragging = false;
    let offsetX = 0;
    let offsetY = 0;

    titlebar.addEventListener("pointerdown", (event) => {
        if (window.innerWidth <= 760) {
            return;
        }

        if (event.target.closest("button")) {
            return;
        }

        isDragging = true;
        bringToFront(windowElement);

        const rect = windowElement.getBoundingClientRect();

        offsetX = event.clientX - rect.left;
        offsetY = event.clientY - rect.top;

        windowElement.classList.remove("centered-window");
        windowElement.style.transform = "none";
        windowElement.setPointerCapture(event.pointerId);
    });

    titlebar.addEventListener("pointermove", (event) => {
        if (!isDragging) {
            return;
        }

        const maximumLeft = window.innerWidth - windowElement.offsetWidth;
        const maximumTop =
            window.innerHeight -
            windowElement.offsetHeight -
            46;

        const newLeft = Math.min(
            Math.max(0, event.clientX - offsetX),
            Math.max(0, maximumLeft)
        );

        const newTop = Math.min(
            Math.max(0, event.clientY - offsetY),
            Math.max(0, maximumTop)
        );

        windowElement.style.left = `${newLeft}px`;
        windowElement.style.top = `${newTop}px`;
    });

    titlebar.addEventListener("pointerup", (event) => {
        isDragging = false;

        if (titlebar.hasPointerCapture(event.pointerId)) {
            titlebar.releasePointerCapture(event.pointerId);
        }
    });
}


/* GALERIA */

function updatePhotoViewer() {
    viewerImage.src = photoSources[currentPhotoIndex];
    photoCounter.textContent =
        `${currentPhotoIndex + 1} de ${photoSources.length}`;
}

function openPhoto(index) {
    currentPhotoIndex = index;
    updatePhotoViewer();
    openWindow("photo-viewer");
}

function showPreviousPhoto() {
    currentPhotoIndex =
        (currentPhotoIndex - 1 + photoSources.length) %
        photoSources.length;

    updatePhotoViewer();
}

function showNextPhoto() {
    currentPhotoIndex =
        (currentPhotoIndex + 1) %
        photoSources.length;

    updatePhotoViewer();
}


/* WHATSAPP */

function configureWhatsApp() {
    const number = SITE_CONFIG.whatsappNumber.replace(/\D/g, "");
    const message = encodeURIComponent(SITE_CONFIG.whatsappMessage);

    whatsappButton.href = `https://wa.me/${number}?text=${message}`;
}


/* BOTÃO "NÃO" */

function moveDeclineButton() {
    declineAttempts += 1;

    const textIndex = Math.min(
        declineAttempts - 1,
        declineTexts.length - 1
    );

    declineMessage.textContent = declineTexts[textIndex];

    if (declineAttempts >= 7) {
        declineButton.style.display = "none";
        declineMessage.textContent =
            "O botão desistiu. Agora só sobrou confirmar 😌";

        return;
    }

    const horizontalMovement =
        Math.floor(Math.random() * 180) - 90;

    const verticalMovement =
        Math.floor(Math.random() * 70) - 35;

    const rotation =
        Math.floor(Math.random() * 25) - 12;

    declineButton.style.transform =
        `translate(${horizontalMovement}px, ${verticalMovement}px)
         rotate(${rotation}deg)`;
}


/* PLAYLIST */

function handlePlaylist() {
    const spotifyUrl = SITE_CONFIG.spotifyEmbedUrl?.trim();

    if (!spotifyUrl) {
        musicMessage.textContent =
            "Adicione o link incorporado da playlist no arquivo js/config.js.";

        return;
    }

    spotifyPlayer.src = spotifyUrl;
    spotifyPlayerContainer.hidden = false;

    musicPlayButton.hidden = true;

    musicMessage.textContent =
        "Playlist carregada. Aperte o play no player do Spotify.";
}

/* RELÓGIO */

function updateClock() {
    const now = new Date();

    clock.textContent = new Intl.DateTimeFormat("pt-BR", {
        hour: "2-digit",
        minute: "2-digit"
    }).format(now);

    clock.dateTime = now.toISOString();
}


/* EVENTOS */

openButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const parentWindow = button.closest("[data-window]");

        openWindow(button.dataset.openWindow);

        if (button.hasAttribute("data-close-parent") && parentWindow) {
            closeWindow(parentWindow);
        }
    });
});

closeButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const windowElement = button.closest("[data-window]");
        closeWindow(windowElement);
    });
});

minimizeButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const windowElement = button.closest("[data-window]");
        minimizeWindow(windowElement);
    });
});

windows.forEach((windowElement) => {
    makeWindowDraggable(windowElement);

    windowElement.addEventListener("pointerdown", () => {
        bringToFront(windowElement);
    });
});

startButton.addEventListener("click", (event) => {
    event.stopPropagation();
    startMenu.hidden = !startMenu.hidden;
});

startMenu.addEventListener("click", (event) => {
    event.stopPropagation();
});

document.addEventListener("click", () => {
    startMenu.hidden = true;
});

photoCards.forEach((card) => {
    card.addEventListener("click", () => {
        openPhoto(Number(card.dataset.photoIndex));
    });
});

previousPhotoButton.addEventListener("click", showPreviousPhoto);
nextPhotoButton.addEventListener("click", showNextPhoto);

declineButton.addEventListener("mouseenter", moveDeclineButton);
declineButton.addEventListener("click", moveDeclineButton);
declineButton.addEventListener("touchstart", moveDeclineButton, {
    passive: true
});

musicPlayButton.addEventListener("click", handlePlaylist);

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        startMenu.hidden = true;
    }

    if (
        event.key === "ArrowLeft" &&
        !photoViewer.hidden
    ) {
        showPreviousPhoto();
    }

    if (
        event.key === "ArrowRight" &&
        !photoViewer.hidden
    ) {
        showNextPhoto();
    }
    musicPlayButton.addEventListener("click", handlePlaylist);
});


/* INÍCIO */

configureWhatsApp();
updateClock();
setInterval(updateClock, 1000);
initializeWebsite();
