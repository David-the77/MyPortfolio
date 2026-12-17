// js/main.js
import { projects } from './projects.js';

// ==========================================
// 1. GREETING AND YEAR
// ==========================================
const greetingEl = document.getElementById("greeting");
const yearEl = document.getElementById("current-year");

const hour = new Date().getHours();
let greetingText = "Good evening, I'm";
if (hour < 12) greetingText = "Good morning, I'm";
else if (hour < 18) greetingText = "Good afternoon, I'm";

if (greetingEl) greetingEl.textContent = greetingText;
if (yearEl) yearEl.textContent = new Date().getFullYear();


// ==========================================
// 2. MOBILE MENU
// ==========================================
const menuBtn = document.getElementById("menu-btn");
const mobileMenu = document.getElementById("mobile-menu");

if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", () => {
        const isExpanded = menuBtn.getAttribute("aria-expanded") === "true";
        menuBtn.setAttribute("aria-expanded", String(!isExpanded));
        mobileMenu.classList.toggle("hidden");
    });

    // Close menu when a link is clicked
    mobileMenu.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            mobileMenu.classList.add("hidden");
            menuBtn.setAttribute("aria-expanded", "false");
        });
    });
}


// ==========================================
// 3. DARK MODE (Your code + Rubric Requirements)
// ==========================================
const themeToggle = document.getElementById("theme-toggle");

if (!(themeToggle instanceof HTMLButtonElement)) {
    throw new Error('Expected a button with id "theme-toggle".');
}

// Helper functions for localStorage (wrapped in try/catch as requested)
function getStoredTheme() {
    try { return localStorage.getItem("theme"); } 
    catch { return null; }
}
function setStoredTheme(theme) {
    try { localStorage.setItem("theme", theme); } 
    catch { /* Storage might be blocked, ignore */ }
}

// Check system preference or saved theme on first load
const storedTheme = getStoredTheme();
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

if (storedTheme === "dark" || (!storedTheme && prefersDark)) {
    document.documentElement.classList.add("dark");
}

function updateThemeToggle() {
    const isDarkMode = document.documentElement.classList.contains("dark");
    themeToggle.textContent = isDarkMode ? "Light Mode" : "Dark Mode";
    themeToggle.setAttribute("aria-pressed", String(isDarkMode));
}

updateThemeToggle();

themeToggle.addEventListener("click", () => {
    document.documentElement.classList.toggle("dark");
    const isDarkMode = document.documentElement.classList.contains("dark");
    setStoredTheme(isDarkMode ? "dark" : "light"); // Save choice
    updateThemeToggle();
});


// ==========================================
// 4 & 5. PROJECTS & FILTER
// ==========================================
const projectsGrid = document.getElementById("projects-grid");
const projectFilters = document.getElementById("project-filters");
const projectCount = document.getElementById("project-count");

// Function to build a single card using DOM methods (textContent for safety)
function createCard(project) {
    const article = document.createElement("article");
    article.className = "bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition hover:-translate-y-1 hover:shadow-lg flex flex-col";

    // Gradient Image Area
    const imgDiv = document.createElement("div");
    imgDiv.className = `h-48 bg-gradient-to-br ${project.color} flex items-center justify-center`;
    const initial = document.createElement("span");
    initial.className = "text-white text-4xl font-bold opacity-50";
    initial.textContent = project.title.charAt(0);
    imgDiv.appendChild(initial);
    article.appendChild(imgDiv);

    // Content Area
    const contentDiv = document.createElement("div");
    contentDiv.className = "p-6 flex flex-col flex-grow";

    const title = document.createElement("h3");
    title.className = "text-xl font-bold text-slate-900 dark:text-white mb-2";
    title.textContent = project.title;

    const desc = document.createElement("p");
    desc.className = "text-slate-600 dark:text-slate-300 text-sm mb-4 flex-grow";
    desc.textContent = project.description;

    const tagsDiv = document.createElement("div");
    tagsDiv.className = "flex flex-wrap gap-2 mb-4";
    project.tags.forEach(tag => {
        const span = document.createElement("span");
        span.className = "text-xs font-semibold px-2 py-1 rounded-full bg-brand-50 text-brand-700 dark:bg-slate-700 dark:text-brand-500";
        span.textContent = tag;
        tagsDiv.appendChild(span);
    });

    const linksDiv = document.createElement("div");
    linksDiv.className = "flex gap-4 mt-auto border-t border-slate-100 dark:border-slate-700 pt-4";

    const liveLink = document.createElement("a");
    liveLink.href = project.live;
    liveLink.className = "text-sm font-semibold text-brand-600 dark:text-brand-500 hover:underline";
    liveLink.textContent = "Live Demo";

    const codeLink = document.createElement("a");
    codeLink.href = project.code;
    codeLink.className = "text-sm font-semibold text-brand-600 dark:text-brand-500 hover:underline";
    codeLink.textContent = "Source Code";

    linksDiv.append(liveLink, codeLink);
    contentDiv.append(title, desc, tagsDiv, linksDiv);
    article.appendChild(contentDiv);

    return article;
}

// Render projects to the grid
function renderProjects(filteredProjects) {
    projectsGrid.innerHTML = ""; // Clear existing cards
    filteredProjects.forEach(p => projectsGrid.appendChild(createCard(p)));
    projectCount.textContent = `Showing ${filteredProjects.length} of ${projects.length} projects`;
}

// Build filter buttons dynamically from data
function buildFilters() {
    const allTags = projects.flatMap(p => p.tags);
    const uniqueTags = ["All", ...new Set(allTags)];

    projectFilters.innerHTML = ""; // Clear static HTML buttons
    
    uniqueTags.forEach(tag => {
        const btn = document.createElement("button");
        btn.textContent = tag;
        btn.dataset.tag = tag;
        btn.className = "px-4 py-2 rounded-full text-sm font-medium border transition";

        btn.addEventListener("click", () => {
            const filtered = tag === "All" ? projects : projects.filter(p => p.tags.includes(tag));
            renderProjects(filtered);
            updateActiveFilter(btn);
        });

        projectFilters.appendChild(btn);
    });

    // Set 'All' as active initially
    const allBtn = projectFilters.querySelector('[data-tag="All"]');
    updateActiveFilter(allBtn);
    renderProjects(projects);
}

// Update styling for active/inactive filter buttons
function updateActiveFilter(activeBtn) {
    projectFilters.querySelectorAll("button").forEach(btn => {
        const isActive = btn === activeBtn;
        btn.setAttribute("aria-pressed", String(isActive));
        
        if (isActive) {
            btn.className = "px-4 py-2 rounded-full text-sm font-semibold bg-brand-600 text-white border border-brand-600 dark:bg-brand-500 dark:border-brand-500 transition";
        } else {
            btn.className = "px-4 py-2 rounded-full text-sm font-medium border border-slate-200 text-slate-600 hover:bg-brand-50 hover:text-brand-600 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-brand-500 transition";
        }
    });
}

buildFilters();


// ==========================================
// 6. CONTACT FORM
// ==========================================
const form = document.getElementById("contact-form");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const messageInput = document.getElementById("message");
const charCount = document.getElementById("char-count");
const submitBtn = document.getElementById("submit-btn");
const formMessage = document.getElementById("form-message");

// Live character counter
messageInput.addEventListener("input", () => {
    charCount.textContent = messageInput.value.length;
});

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Reset custom validity
    nameInput.setCustomValidity("");
    emailInput.setCustomValidity("");
    messageInput.setCustomValidity("");

    // Custom Validation Rules
    const nameVal = nameInput.value.trim();
    if (nameVal.length < 2 || nameVal.length > 30 || !/^[a-zA-Z\s]+$/.test(nameVal)) {
        nameInput.setCustomValidity("Name must be 2 to 30 letters");
    }
    
    if (!emailInput.validity.valid) {
        emailInput.setCustomValidity("Enter an email like you@example.com");
    }
    
    if (messageInput.value.trim().length < 10) {
        messageInput.setCustomValidity("Message must be at least 10 characters");
    }

    // Check if form is valid
    if (!form.checkValidity()) {
        const invalidField = [nameInput, emailInput, messageInput].find(el => !el.validity.valid);
        formMessage.textContent = invalidField.validationMessage;
        formMessage.className = "text-sm text-center text-red-600 dark:text-red-400 mt-4";
        return;
    }

    // Hide previous messages
    formMessage.textContent = "";
    formMessage.className = "text-sm text-center hidden";

    // Submitting state
    submitBtn.disabled = true;
    submitBtn.textContent = "Sending...";

    try {
        const response = await fetch("https://jsonplaceholder.typicode.com/posts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: nameVal,
                message: messageInput.value.trim(),
                userId: 1
            })
        });

        if (!response.ok) throw new Error("Network response was not ok");

        const data = await response.json();
        
        // Success message (using textContent for safety)
        formMessage.textContent = `Thanks, ${nameVal}! Your message was sent (reference #${data.id}).`;
        formMessage.className = "text-sm text-center text-green-600 dark:text-green-400 mt-4";
        
        form.reset();
        charCount.textContent = "0";
        
    } catch (error) {
        // Failure message
        formMessage.textContent = "Sorry, something went wrong. Please try again.";
        formMessage.className = "text-sm text-center text-red-600 dark:text-red-400 mt-4";
    } finally {
        // Always re-enable button
        submitBtn.disabled = false;
        submitBtn.textContent = "Send message";
    }
});


// ==========================================
// 7. BACK TO TOP
// ==========================================
const topBtn = document.getElementById("back-to-top");

window.addEventListener("scroll", () => {
    if (window.scrollY > 300) {
        topBtn.classList.remove("hidden");
    } else {
        topBtn.classList.add("hidden");
    }
});

topBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
});