// Get HTML elements using DOM
const authPage = document.getElementById("authPage");
const dashboard = document.getElementById("dashboard");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const showRegister = document.getElementById("showRegister");
const showLogin = document.getElementById("showLogin");

const patientKey = "patientProfile";
const appointmentKey = "patientAppointments";

// Get saved patient information
function getPatient() {
    return JSON.parse(localStorage.getItem(patientKey));
}

// Switch between login and registration
showRegister.addEventListener("click", function(event) {
    event.preventDefault();

    loginForm.classList.add("hidden");
    registerForm.classList.remove("hidden");
});

showLogin.addEventListener("click", function(event) {
    event.preventDefault();

    registerForm.classList.add("hidden");
    loginForm.classList.remove("hidden");
});

// Patient registration
registerForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("patientName").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const phone = document.getElementById("patientPhone").value;
    const password = document.getElementById("registerPassword").value;
    const confirmPassword =
        document.getElementById("confirmPassword").value;

    const message = document.getElementById("registerMessage");

    if (password !== confirmPassword) {
        message.textContent = "Passwords do not match!";
        return;
    }

    const patient = {
        name: name,
        email: email,
        phone: phone
    };

    // Save profile information in browser storage
    localStorage.setItem(patientKey, JSON.stringify(patient));

    // Demo login session
    sessionStorage.setItem("currentPatientEmail", email);

    message.textContent = "Registration successful!";

    displayDashboard(patient);
});

// Patient login
loginForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const message = document.getElementById("loginMessage");

    const patient = getPatient();

    if (patient && patient.email === email) {
        sessionStorage.setItem("currentPatientEmail", email);
        displayDashboard(patient);
    } else {
        message.textContent =
            "Patient not found. Please register first.";
    }
});

// Display dashboard
function displayDashboard(patient) {
    authPage.classList.add("hidden");
    dashboard.classList.remove("hidden");

    document.getElementById("welcomeName").textContent = patient.name;
    document.getElementById("profileName").textContent = patient.name;
    document.getElementById("profileEmail").textContent = patient.email;
    document.getElementById("profilePhone").textContent = patient.phone;

    showPage("home");
    displayAppointments();
}

// Navigation between pages
function showPage(pageId) {
    const pages = document.querySelectorAll(".page");
    const navButtons = document.querySelectorAll(".nav-btn");

    pages.forEach(function(page) {
        page.classList.add("hidden");
    });

    navButtons.forEach(function(button) {
        button.classList.remove("active");
    });

    document.getElementById(pageId).classList.remove("hidden");

    const selectedButton =
        document.querySelector(`[data-page="${pageId}"]`);

    if (selectedButton) {
        selectedButton.classList.add("active");
    }
}

// Navigation button events
document.querySelectorAll(".nav-btn").forEach(function(button) {
    button.addEventListener("click", function() {
        showPage(button.dataset.page);
    });
});

// Dashboard shortcut buttons
document.querySelectorAll("[data-go]").forEach(function(button) {
    button.addEventListener("click", function() {
        showPage(button.dataset.go);
    });
});

// Set minimum appointment date to today
const dateInput = document.getElementById("appointmentDate");
const today = new Date();

const localToday = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
].join("-");

dateInput.min = localToday;

// Book appointment
const appointmentForm =
    document.getElementById("appointmentForm");

appointmentForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const doctor = document.getElementById("doctor").value;
    const date = dateInput.value;
    const time = document.getElementById("appointmentTime").value;

    const message =
        document.getElementById("appointmentMessage");

    if (date < localToday) {
        message.textContent = "Please select a future date.";
        return;
    }

    const appointment = {
        doctor: doctor,
        date: date,
        time: time
    };

    // Get existing appointments
    const appointments = JSON.parse(
        localStorage.getItem(appointmentKey) || "[]"
    );

    appointments.push(appointment);

    // Save appointment information
    localStorage.setItem(
        appointmentKey,
        JSON.stringify(appointments)
    );

    message.textContent = "Appointment booked successfully!";

    appointmentForm.reset();
    dateInput.min = localToday;

    displayAppointments();
});

// Display appointment list
function displayAppointments() {
    const appointmentList =
        document.getElementById("appointmentList");

    const appointments = JSON.parse(
        localStorage.getItem(appointmentKey) || "[]"
    );

    appointmentList.replaceChildren();

    if (appointments.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "No appointments booked yet.";
        appointmentList.appendChild(emptyMessage);
        return;
    }

    appointments.forEach(function(appointment, index) {
        const item = document.createElement("article");
        item.className = "appointment-item";

        const details = document.createElement("p");
        details.textContent =
            "Appointment " + (index + 1) +
            " | " + appointment.doctor +
            " | Date: " + appointment.date +
            " | Time: " + appointment.time;

        item.appendChild(details);
        appointmentList.appendChild(item);
    });
}

// Fetch API demonstration
const loadDoctorBtn =
    document.getElementById("loadDoctorBtn");

loadDoctorBtn.addEventListener("click", async function() {
    const doctorData = document.getElementById("doctorData");

    doctorData.textContent = "Loading sample data...";

    try {
        const response = await fetch(
            "https://jsonplaceholder.typicode.com/users/1"
        );

        if (!response.ok) {
            throw new Error("Unable to load data");
        }

        const data = await response.json();

        doctorData.textContent =
            "Sample provider: " + data.name +
            " | Email: " + data.email;

    } catch (error) {
        doctorData.textContent =
            "Could not load sample data. Check your internet connection.";
    }
});

// Logout
document.getElementById("logoutBtn").addEventListener("click", function() {
    sessionStorage.removeItem("currentPatientEmail");

    dashboard.classList.add("hidden");
    authPage.classList.remove("hidden");

    loginForm.reset();
    registerForm.reset();

    loginForm.classList.remove("hidden");
    registerForm.classList.add("hidden");
});

// Restore demo session after page refresh
const savedEmail = sessionStorage.getItem("currentPatientEmail");
const savedPatient = getPatient();

if (savedPatient && savedEmail === savedPatient.email) {
    displayDashboard(savedPatient);
}