
const chatBox = document.getElementById("chatBox");
const messages = document.getElementById("messages");
const userInput = document.getElementById("userInput");

window.googleTranslateElementInit = function() {
    new google.translate.TranslateElement({
        pageLanguage: "en",
        includedLanguages: "en,ta,ml,hi,ar,kn,ms,ur",
        autoDisplay: false
    }, "google_translate_element");
    const languageSelect = document.querySelector("#google_translate_element select");
    if (languageSelect) {
        languageSelect.setAttribute("aria-label", "Website language");
    }
};

document.getElementById("year").textContent = new Date().getFullYear();

const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    revealItems.forEach((item) => revealObserver.observe(item));
} else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
}

if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".tilt-card").forEach((card) => {
        card.addEventListener("pointermove", (event) => {
            const bounds = card.getBoundingClientRect();
            const x = (event.clientX - bounds.left) / bounds.width;
            const y = (event.clientY - bounds.top) / bounds.height;
            const rotateX = (0.5 - y) * 8;
            const rotateY = (x - 0.5) * 8;
            card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(4px)`;
        });

        card.addEventListener("pointerleave", () => {
            card.style.transform = "";
        });
    });

    const heroVisual = document.querySelector(".hero-visual");
    heroVisual.addEventListener("pointermove", (event) => {
        const bounds = heroVisual.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        heroVisual.style.setProperty("--scene-x", `${-y * 4}deg`);
        heroVisual.style.setProperty("--scene-y", `${x * 4}deg`);
    });
    heroVisual.addEventListener("pointerleave", () => {
        heroVisual.style.setProperty("--scene-x", "0deg");
        heroVisual.style.setProperty("--scene-y", "0deg");
    });
}

function toggleChat() {
    chatBox.style.display =
        chatBox.style.display === "block" ? "none" : "block";
}

async function sendMessage() {
    const message = userInput.value.trim();

    if (!message) return;

    addMessage(message, "user-message");
    userInput.value = "";

    const loading = addMessage("Abu AI is thinking...", "bot-message");

    try {
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ message })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Something went wrong");
        }

        loading.textContent = data.reply;

    } catch (error) {
        loading.textContent =
            "Sorry! AI assistant is unavailable. Please try again.";
        console.error(error);
    }

    messages.scrollTop = messages.scrollHeight;
}

function addMessage(text, className) {
    const messageDiv = document.createElement("div");
    messageDiv.className = className;
    messageDiv.textContent = text;

    messages.appendChild(messageDiv);
    messages.scrollTop = messages.scrollHeight;

    return messageDiv;
}

userInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        sendMessage();
    }
});
