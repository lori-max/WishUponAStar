
// ==========================================
// SUPABASE CONFIGURATION
// ==========================================

const SUPABASE_URL = "https://hfgbgzrxpqliajpejogl.supabase.co";
const SUPABASE_KEY = "sb_publishable_-agZzmZhri6IlACH9jBZgA_cIHkByDq";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// ==========================================
// ELEMENTS
// ==========================================

const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("adminEmail");
const passwordInput = document.getElementById("adminPassword");

const loginMessage = document.getElementById("loginMessage");
const archiveSection = document.getElementById("archiveSection");
const lettersContainer = document.getElementById("lettersContainer");

const logoutButton = document.getElementById("logoutButton");

// ==========================================
// MESSAGE HELPER
// ==========================================

function showMessage(message) {
    if (loginMessage) {
        loginMessage.textContent = message;
    }
}

// ==========================================
// LOGIN
// ==========================================

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = emailInput.value.trim();
        const password = passwordInput.value;

        showMessage("Logging in...");

        const { error } = await supabaseClient.auth.signInWithPassword({
            email,
            password
        });

        if (error) {
            showMessage("Incorrect email or password.");
            console.error(error.message);
            return;
        }

        await loadArchive();
    });
}

// ==========================================
// LOAD ARCHIVE
// ==========================================

async function loadArchive() {
    showMessage("Checking archive access...");

    const { data: isOpen, error: accessError } =
        await supabaseClient.rpc("archive_is_open");

    if (accessError) {
        showMessage("Could not verify archive access.");
        console.error(accessError.message);
        return;
    }

    if (!isOpen) {
        showMessage("The archive will open on January 1, 2027.");
        return;
    }

    showMessage("");

    if (loginForm) {
        loginForm.style.display = "none";
    }

    if (archiveSection) {
        archiveSection.style.display = "block";
    }

    await loadLetters();
}

// ==========================================
// LOAD LETTERS FROM DATABASE
// ==========================================

async function loadLetters() {
    if (!lettersContainer) return;

    lettersContainer.innerHTML = "<p>Loading letters...</p>";

    const { data: letters, error } = await supabaseClient
        .from("letters")
        .select("id, author_name, message, created_at")
        .order("created_at", { ascending: false });

    if (error) {
        lettersContainer.innerHTML =
            "<p>Could not load letters. Please try again.</p>";

        console.error(error.message);
        return;
    }

    if (!letters || letters.length === 0) {
        lettersContainer.innerHTML = "<p>No letters yet.</p>";
        return;
    }

    lettersContainer.innerHTML = "";

    letters.forEach((letter) => {
        const card = document.createElement("article");
        card.className = "archive-letter";

        const name = document.createElement("h3");
        name.textContent = letter.author_name;

        const message = document.createElement("p");
        message.textContent = letter.message;

        const date = document.createElement("small");
        date.textContent = new Date(letter.created_at).toLocaleString();

        card.appendChild(name);
        card.appendChild(message);
        card.appendChild(date);

        lettersContainer.appendChild(card);
    });
}

// ==========================================
// LOGOUT
// ==========================================

if (logoutButton) {
    logoutButton.addEventListener("click", async () => {
        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            console.error("Logout error:", error.message);
            return;
        }

        window.location.reload();
    });
}

// ==========================================
// CHECK EXISTING SESSION
// ==========================================

async function checkSession() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        console.error(error.message);
        return;
    }

    if (data.session) {
        await loadArchive();
    }
}

checkSession();
