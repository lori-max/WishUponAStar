
const SUPABASE_URL = "https://hfgbgzrxpqliajpejogl.supabase.co";
const SUPABASE_KEY = "sb_publishable_-agZzmZhri6IlACH9jBZgA_cIHkByDq";


const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

/* ==========================================
   ELEMENTS
========================================== */

const openEnvelopeButton = document.getElementById("openEnvelope");
const closeEnvelopeButton = document.getElementById("closeEnvelope");
const finishButton = document.getElementById("finishButton");

const modal = document.getElementById("letterModal");
const letterPaper = document.getElementById("letterPaper");

const wishForm = document.getElementById("wishForm");
const visitorName = document.getElementById("visitorName");
const wishInput = document.getElementById("wish");

const successMessage = document.getElementById("successMessage");

const envelopePile = document.getElementById("envelopePile");
const letterCount = document.getElementById("letterCount");


/* ==========================================
   OPEN AND CLOSE LETTER
========================================== */

function openLetter() {
    if (!modal) return;

    modal.classList.add("active");
}

function closeLetter() {
    if (!modal) return;

    modal.classList.remove("active");

    setTimeout(() => {
        resetLetterForm();
    }, 500);
}

function resetLetterForm() {
    if (letterPaper) {
        letterPaper.classList.remove("hidden");
    }

    if (successMessage) {
        successMessage.classList.remove("active");
    }

    if (wishForm) {
        wishForm.style.display = "flex";
    }
}

if (openEnvelopeButton) {
    openEnvelopeButton.addEventListener("click", openLetter);
}

if (closeEnvelopeButton) {
    closeEnvelopeButton.addEventListener("click", closeLetter);
}

if (finishButton) {
    finishButton.addEventListener("click", closeLetter);
}

if (modal) {
    modal.addEventListener("click", (event) => {
        if (event.target === modal) {
            closeLetter();
        }
    });
}

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeLetter();
    }
});


/* ==========================================
   CREATE DECORATIVE ENVELOPES
========================================== */

function createEnvelope(index) {
    const envelope = document.createElement("div");

    envelope.className = "mini-envelope";

    const positions = [
        { x: 0, y: 0, rotate: -8 },
        { x: 20, y: -8, rotate: 7 },
        { x: 38, y: 5, rotate: -4 },
        { x: 12, y: -22, rotate: 11 },
        { x: 48, y: -18, rotate: -10 },
        { x: 30, y: -32, rotate: 5 },
        { x: 60, y: -5, rotate: -6 },
        { x: 5, y: -40, rotate: 8 }
    ];

    const position = positions[index % positions.length];

    envelope.style.left = `${position.x}px`;
    envelope.style.top = `${position.y}px`;
    envelope.style.transform = `rotate(${position.rotate}deg)`;

    const flap = document.createElement("div");
    flap.className = "mini-envelope-flap";

    const seal = document.createElement("div");
    seal.className = "mini-envelope-seal";
    seal.textContent = "✧";

    envelope.appendChild(flap);
    envelope.appendChild(seal);

    return envelope;
}


/* ==========================================
   UPDATE ENVELOPE COLLECTION
========================================== */

async function updateLetterCollection() {
    if (!envelopePile || !letterCount) return;

    const { data, error } = await supabaseClient.rpc(
        "get_letter_count"
    );

    if (error) {
        console.error("Could not load letter count:", error.message);
        return;
    }

    const count = Number(data) || 0;

    // Показываем общее количество всех писем
    letterCount.textContent = count;

    // Очищаем старые конверты на экране
    envelopePile.innerHTML = "";

    // Максимум 5 конвертов на столе
    const visibleEnvelopes = Math.min(count, 5);

    for (let i = 0; i < visibleEnvelopes; i++) {
        envelopePile.appendChild(createEnvelope(i));
    }
}


/* ==========================================
   SEND WISH
========================================== */

if (wishForm) {
    wishForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const name = visitorName.value.trim();
        const message = wishInput.value.trim();

        if (!name || !message) {
            alert("Пожалуйста, заполни оба поля.");
            return;
        }

        if (name.length > 40 || message.length > 1500) {
            alert("Имя или сообщение слишком длинное.");
            return;
        }

        const submitButton = wishForm.querySelector(
            'button[type="submit"]'
        );

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "ОТПРАВКА...";
        }

        const { error } = await supabaseClient
            .from("letters")
            .insert({
                author_name: name,
                message: message
            });

        if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = "ЗАПЕЧАТАТЬ ПИСЬМО";
        }

        if (error) {
            console.error("Error sending letter:", error.message);
            alert("Не удалось отправить письмо. Попробуй ещё раз.");
            return;
        }

        wishForm.reset();

        if (letterPaper) {
            letterPaper.classList.add("hidden");
        }

        if (successMessage) {
            successMessage.classList.add("active");
        }

        await updateLetterCollection();
    });
}


/* ==========================================
   SNOW EFFECT
========================================== */

function createSnowflake() {
    const snowContainer = document.querySelector(".snow");

    if (!snowContainer) return;

    const snowflake = document.createElement("span");

    snowflake.className = "snowflake";

    snowflake.style.left = `${Math.random() * 100}%`;
    snowflake.style.animationDuration = `${5 + Math.random() * 8}s`;
    snowflake.style.opacity = `${0.2 + Math.random() * 0.6}`;
    snowflake.style.width = `${2 + Math.random() * 3}px`;
    snowflake.style.height = snowflake.style.width;

    snowContainer.appendChild(snowflake);

    setTimeout(() => {
        snowflake.remove();
    }, 14000);
}

setInterval(createSnowflake, 450);


/* ==========================================
   INITIALIZATION
========================================== */

updateLetterCollection();

setInterval(updateLetterCollection, 30000);
