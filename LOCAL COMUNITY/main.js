/**
 * ==========================================================================
 * CORE PORTAL CONTROLLER
 * Project Theme: Local Community Event Portal
 * ==========================================================================
 */

window.addEventListener("load", () => {
    console.log("Community Portal initialized successfully.");
    alert("📢 Resident Notice: The Local Community Event Portal is fully operational!");
});

// Define Event entity representation
class CommunityEvent {
    constructor(id, name, category, date, location, seats, fee, description, image) {
        this.id = id;
        this.name = name;
        this.category = category;
        this.date = date;
        this.location = location;
        this.seats = seats;
        this.fee = fee;
        this.description = description;
        this.image = image;
    }
}

// Add checks on seat counts to verify availability
CommunityEvent.prototype.checkAvailability = function() {
    return this.seats > 0;
};

// Global State
let allEventsList = []; // Master list array
let filteredEventsList = []; // Cloned and filtered array

// ==========================================
// Real-time Registration Tracker
// ==========================================
// Track total registrations per category
function createRegistrationTracker() {
    let registrationCounts = {}; // private state
    return function(category) {
        if (!registrationCounts[category]) {
            registrationCounts[category] = 0;
        }
        registrationCounts[category]++;
        console.log(`[Closure Tracker] Category "${category}" total registrations: ${registrationCounts[category]}`);
        return registrationCounts[category];
    };
}
const trackRegistration = createRegistrationTracker();


// ==========================================
// Asynchronous Event Data Loader
// ==========================================
const eventContainer = document.querySelector("#dynamicEventsGrid");
const spinner = document.querySelector("#eventLoadSpinner");

// Fallback JSON event list for the local community portal (handles file:// CORS locks)
function getFallbackEventData() {
    return [
        {
            "id": 1,
            "name": "Spring Park Clean-up Drive",
            "category": "Volunteering",
            "date": "2026-06-05",
            "location": "Central Green Park",
            "seats": 12,
            "fee": "$0.00 (Free)",
            "description": "Join your neighbors to plant native trees, clean up pathways, and beautify our community green spaces.",
            "image": "images/cleanup.png"
        },
        {
            "id": 2,
            "name": "Central Plaza Farmers Market",
            "category": "Shopping",
            "date": "2026-06-07",
            "location": "Central Square Plaza",
            "seats": 85,
            "fee": "$0.00 (Free Entry)",
            "description": "Browse organic fresh produce, handmade artisan crafts, and delicious local baked goods at our weekly plaza market.",
            "image": "images/market.png"
        },
        {
            "id": 3,
            "name": "Twilight Charity Concert",
            "category": "Music",
            "date": "2026-06-12",
            "location": "Park Amphitheater",
            "seats": 4,
            "fee": "$25.00 (Donation)",
            "description": "Enjoy beautiful acoustic melodies under warm fairy lights to support our local community food bank.",
            "image": "images/concert.png"
        },
        {
            "id": 4,
            "name": "Annual Fine Art Exhibition",
            "category": "Arts",
            "date": "2026-06-15",
            "location": "Civic Gallery Hall",
            "seats": 40,
            "fee": "$10.00 (Admission)",
            "description": "A week-long showcase featuring outstanding canvases, sculptures, and creative photography by talented resident artists.",
            "image": "images/exhibition.png"
        },
        {
            "id": 5,
            "name": "Youth Science & Tech Fair",
            "category": "Education",
            "date": "2026-06-20",
            "location": "Community Center Gym",
            "seats": 60,
            "fee": "$5.00 (Admission)",
            "description": "Inspiring young scientific minds presenting smart robotics, ecological science exhibits, and space models.",
            "image": "images/science.png"
        },
        {
            "id": 6,
            "name": "Fun Family Sports Festival",
            "category": "Sports",
            "date": "2026-06-25",
            "location": "Civic Sports Arena",
            "seats": 150,
            "fee": "$12.00 (Includes T-Shirt)",
            "description": "Friendly athletic competition for all ages! Relay races, soccer matches, tug-of-war, and family activities.",
            "image": "images/sports.png"
        }
    ];
}

// Async function to load events from the local events.json mock file
async function fetchCommunityEvents() {
    console.log("[Async API] Initiating fetch for events.json...");
    if (spinner) spinner.style.display = "block"; // Show loader
    
    try {
        // Simulate network latency for loading indicator
        await new Promise(resolve => setTimeout(resolve, 800));

        let data;

        // Check if we are running via file:// protocol
        if (window.location.protocol === "file:") {
            console.log("[Data Loader] Running locally. Fetching integrated event list fallback.");
            data = getFallbackEventData();
        } else {
            const response = await fetch("events.json");
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            data = await response.json();
            console.log("[Async API] Fetch success! Loaded events list:", data);
        }

        // Map source data fields to Event instances
        allEventsList = data.map(item => {
            const { id, name, category, date, location, seats, fee, description, image } = item;
            return new CommunityEvent(id, name, category, date, location, seats, fee, description, image);
        });

        filteredEventsList = [...allEventsList];
        renderEventCards(filteredEventsList);

    } catch (error) {
        console.error("[Async API] Error fetching mock data:", error);
        console.log("[Data Loader] Initializing database fallback event models.");
        
        try {
            const fallbackData = getFallbackEventData();
            allEventsList = fallbackData.map(item => {
                const { id, name, category, date, location, seats, fee, description, image } = item;
                return new CommunityEvent(id, name, category, date, location, seats, fee, description, image);
            });
            filteredEventsList = [...allEventsList];
            renderEventCards(filteredEventsList);
        } catch (innerErr) {
            if (eventContainer) {
                eventContainer.innerHTML = `<div class="col-12 text-center text-danger p-4">❌ Failed to fetch community events. Error: ${error.message}</div>`;
            }
        }
    } finally {
        if (spinner) spinner.style.display = "none"; // Hide loader
    }
}

// ==========================================
// UI Rendering & DOM Manipulation
// ==========================================
function renderEventCards(eventsToRender) {
    if (!eventContainer) return;
    eventContainer.innerHTML = "";

    if (eventsToRender.length === 0) {
        eventContainer.innerHTML = `<div class="col-12 text-center text-muted p-4">No events found matching your filter criteria.</div>`;
        return;
    }

    eventsToRender.forEach(event => {
        // Verify remaining seats and status badge
        const isAvailable = event.checkAvailability();
        const availabilityBadge = isAvailable 
            ? `<span class="badge bg-success position-absolute mt-2 ms-2 top-0 start-0">Available: ${event.seats} seats</span>`
            : `<span class="badge bg-danger position-absolute mt-2 ms-2 top-0 start-0">SOLD OUT</span>`;

        const cardCol = document.createElement("div");
        cardCol.className = "col-12 col-md-6 col-lg-4 d-flex align-items-stretch";
        
        // Setup bootstrap visual elements, border shadow rounded overlays
        cardCol.innerHTML = `
            <div class="card bg-dark text-white border-secondary mb-4 w-100 position-relative shadow rounded-3 event-card-container" style="overflow:hidden;" data-id="${event.id}">
                ${availabilityBadge}
                <div class="price-badge-overlay">${event.fee}</div>
                <img src="${event.image}" class="card-img-top img-fluid gallery-img" alt="${event.name}" title="Double click to enlarge" style="height: 180px; object-fit: cover;">
                <div class="card-body d-flex flex-column justify-content-between p-3">
                    <div>
                        <span class="badge bg-secondary mb-2 text-uppercase" style="font-size: 0.7rem;">${event.category}</span>
                        <h4 class="card-title text-white font-heading h5 mb-2">${event.name}</h4>
                        <p class="card-text" style="font-size: 0.85rem; line-height: 1.4; height: 60px; overflow:hidden;">${event.description}</p>
                    </div>
                    <div class="mt-3">
                        <div class="event-metadata mb-2">
                            <span>📍 ${event.location}</span><br>
                            <span>📅 ${event.date}</span>
                        </div>
                        <button class="btn btn-primary w-100 btn-sm register-btn" ${!isAvailable ? 'disabled' : ''}>
                            ${isAvailable ? 'Register For Event' : 'Sold Out'}
                        </button>
                    </div>
                </div>
            </div>
        `;
        eventContainer.appendChild(cardCol);
    });

    // Attach onclick event dynamically to register buttons
    attachRegisterButtonHandlers();

    // Handle gallery image expansions
    const cardImages = document.querySelectorAll(".event-card-container img");
    const lightbox = document.getElementById("galleryLightbox");
    const lightboxImg = document.getElementById("lightboxImg");
    
    cardImages.forEach(img => {
        img.addEventListener("dblclick", () => {
            console.log(`Image double clicked (ondblclick event). Source: ${img.src}`);
            if (lightboxImg && lightbox) {
                lightboxImg.src = img.src;
                lightboxImg.alt = img.alt;
                lightbox.classList.add("active");
            }
        });
    });
}


// ==========================================
// Interactive Actions & Event Handlers
// ==========================================
function attachRegisterButtonHandlers() {
    // Action listener to scroll to registration form and pre-fill details
    $(".register-btn").on("click", function(e) {
        e.preventDefault();
        const card = $(this).closest(".event-card-container");
        const eventId = parseInt(card.attr("data-id"));
        
        // Find corresponding event object
        const selectedEvent = allEventsList.find(ev => ev.id === eventId);
        
        if (selectedEvent) {
            if (selectedEvent.seats <= 0) {
                alert("📢 Notice: This event is currently sold out. Please select another event.");
                return;
            }

            // Direct to the Resident Registration Hub smoothly
            const regSection = document.getElementById("register");
            if (regSection) {
                regSection.scrollIntoView({ behavior: "smooth" });
            }

            // Pre-fill the event details in the registration form
            const regEventType = document.getElementById("regEventType");
            const regDate = document.getElementById("regDate");
            
            if (regEventType) {
                const dropdownValue = getDropdownValueForEvent(selectedEvent.name);
                regEventType.value = dropdownValue;
                
                // Trigger a change event so the fee gets updated automatically
                regEventType.dispatchEvent(new Event("change"));
            }
            
            if (regDate) {
                regDate.value = selectedEvent.date;
            }

            // Focus on the Full Name input field for instant user action
            const regName = document.getElementById("regName");
            if (regName) {
                setTimeout(() => regName.focus(), 800); // Wait for smooth scroll
            }
        }
    });
}

// Helper to map event names to form select option values
function getDropdownValueForEvent(eventName) {
    if (eventName.includes("Clean-up")) return "Community Clean-up";
    if (eventName.includes("Farmers Market")) return "Farmers Market";
    if (eventName.includes("Charity Concert") || eventName.includes("Music")) return "Charity Concert";
    if (eventName.includes("Art Exhibition") || eventName.includes("Arts")) return "Art Exhibition";
    if (eventName.includes("Science & Tech") || eventName.includes("Science")) return "Science & Tech Fair";
    if (eventName.includes("Sports") || eventName.includes("Athletics")) return "Community Sports Day";
    return "";
}


// ==========================================
// Dashboard Search & Filtering
// ==========================================

// Filter callback utility function
function filterCore(array, filterCallback) {
    const output = [];
    for (let i = 0; i < array.length; i++) {
        if (filterCallback(array[i])) {
            output.push(array[i]);
        }
    }
    return output;
}

// Category select dropdown listener
const categoryFilterSelect = document.getElementById("eventCategorySelect");
if (categoryFilterSelect) {
    categoryFilterSelect.addEventListener("change", (e) => {
        const categoryVal = e.target.value;
        console.log(`Category Filter changed to: "${categoryVal}"`);

        // Perform visual fade animations for card refiltering
        $("#dynamicEventsGrid").fadeOut(200, function() {
            if (categoryVal === "all") {
                filteredEventsList = [...allEventsList];
            } else {
                filteredEventsList = allEventsList.filter(ev => ev.category === categoryVal);
            }
            
            // Re-render
            renderEventCards(filteredEventsList);
            // Fade in
            $(this).fadeIn(200);
        });
    });
}

// Real-time text search filter
const searchBox = document.getElementById("eventSearchBox");
if (searchBox) {
    searchBox.addEventListener("keydown", (e) => {
        // Timeout to let keypress register in value
        setTimeout(() => {
            const query = searchBox.value.trim().toLowerCase();
            console.log(`Searching events matching name query: "${query}"`);

            // Filter catalog list based on query matches
            filteredEventsList = filterCore(allEventsList, (event) => {
                return event.name.toLowerCase().includes(query) || 
                       event.location.toLowerCase().includes(query) ||
                       event.description.toLowerCase().includes(query);
            });

            renderEventCards(filteredEventsList);
        }, 10);
    });
}


// ==========================================
// Form Submission & Mock API Integration
// ==========================================
const form = document.getElementById("registrationForm");
const regOutput = document.getElementById("regOutput");

if (form) {
    let isFormDirty = false;

    // Track dirty states
    form.addEventListener("input", () => {
        isFormDirty = true;
    });

    // onbeforeunload alert checks
    window.addEventListener("beforeunload", (e) => {
        if (isFormDirty) {
            const warningMessage = "You have unsaved changes in the Event Registration form. Are you sure you want to leave?";
            e.returnValue = warningMessage;
            return warningMessage;
        }
    });

    form.addEventListener("submit", (e) => {
        e.preventDefault(); // Prevent default page refresh
        
        // Capture details using form elements
        const nameField = form.elements["regName"];
        const emailField = form.elements["regEmail"];
        const dateField = form.elements["regDate"];
        const eventTypeField = form.elements["regEventType"];
        const messageField = form.elements["regMessage"];

        // Clear previous error messages
        const prevErrors = form.querySelectorAll(".inline-error-msg");
        prevErrors.forEach(err => err.remove());

        let hasError = false;

        // Custom validation logic
        const printInlineError = (field, text) => {
            const errDiv = document.createElement("div");
            errDiv.className = "inline-error-msg text-danger mt-1";
            errDiv.style.fontSize = "0.8rem";
            errDiv.textContent = `❌ ${text}`;
            field.parentNode.appendChild(errDiv);
            hasError = true;
        };

        if (!nameField.value.trim()) {
            printInlineError(nameField, "Full Name is required.");
        }
        if (!emailField.value.includes("@")) {
            printInlineError(emailField, "Enter a valid email address.");
        }
        if (!dateField.value) {
            printInlineError(dateField, "Preferred Event Date is required.");
        }
        if (!eventTypeField.value) {
            printInlineError(eventTypeField, "Please select an event option.");
        }

        if (hasError) {
            console.warn("Form validation failed. Aborting submission.");
            return;
        }

        console.log("Registration validation passed! Sending server payload...");
        if (regOutput) {
            regOutput.className = "confirm-message active";
            regOutput.style.background = "rgba(0, 242, 254, 0.05)";
            regOutput.style.borderColor = "var(--primary-hex)";
            regOutput.style.color = "var(--primary-hex)";
            regOutput.innerHTML = "🛰️ Connecting to council servers... Sending registration payload...";
            regOutput.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }

        // Prepare JSON payload
        const payload = {
            name: nameField.value,
            email: emailField.value,
            date: dateField.value,
            eventType: eventTypeField.value,
            message: messageField.value
        };

        // Post payload to simulated database endpoint via fetch API
        fetch("https://jsonplaceholder.typicode.com/posts", {
            method: "POST",
            body: JSON.stringify(payload),
            headers: {
                "Content-type": "application/json; charset=UTF-8"
            }
        })
        .then(response => {
            if (!response.ok) throw new Error("Server responded with an error");
            return response.json();
        })
        .then(responseData => {
            // Artificial delay to reflect network transmission time before showing confirmation
            setTimeout(() => {
                console.log("[AJAX Fetch Response] POST successful! Response Payload:", responseData);
                
                // Find matching event in master list and decrement seat
                const selectedValue = eventTypeField.value;
                const matchedEvent = allEventsList.find(ev => getDropdownValueForEvent(ev.name) === selectedValue);
                let categoryTotal = 0;
                let eventLocation = "Civic Hall";
                let eventName = selectedValue;
                let seatsRemaining = 0;

                if (matchedEvent) {
                    if (matchedEvent.seats > 0) {
                        matchedEvent.seats--;
                    }
                    categoryTotal = trackRegistration(matchedEvent.category);
                    eventLocation = matchedEvent.location;
                    eventName = matchedEvent.name;
                    seatsRemaining = matchedEvent.seats;
                }

                // Re-render event cards to update available seats
                renderEventCards(filteredEventsList);

                // Show success modal overlay dynamically with follow-up details
                const bootstrapModal = new bootstrap.Modal(document.getElementById('registerSuccessModal'));
                const modalDetails = document.getElementById('modalDetails');
                
                if (modalDetails) {
                    modalDetails.innerHTML = `
                        <div class="text-center mb-3">
                            <span class="display-4">🎉</span>
                        </div>
                        <p class="lead text-center">Registration Confirmed for <strong>${payload.name}</strong>!</p>
                        <hr class="border-secondary">
                        <div class="p-3 bg-black bg-gradient border border-secondary rounded-3 mb-3">
                            <p class="mb-2">📅 Event Name: <strong class="text-info">${eventName}</strong></p>
                            <p class="mb-2">📍 Location: <strong>${eventLocation}</strong></p>
                            <p class="mb-2">📆 Selected Date: <strong>${payload.date}</strong></p>
                            <p class="mb-2">✉️ Email: <strong>${payload.email}</strong></p>
                            <p class="mb-0">💼 Category Submissions: <strong>${categoryTotal} registrations</strong></p>
                        </div>
                        <div class="alert alert-success bg-transparent border-success text-success p-2 small m-0" style="font-size: 0.8rem;">
                            ℹ️ <strong>Follow-up Details:</strong> A confirmation receipt and entry pass have been generated. Please keep this browser window open or check your local storage preferences. (${seatsRemaining} seats left)
                        </div>
                    `;
                }
                bootstrapModal.show();

                if (regOutput) {
                    regOutput.className = "confirm-message active";
                    regOutput.style.background = "rgba(16, 185, 129, 0.1)";
                    regOutput.style.borderColor = "var(--success)";
                    regOutput.style.color = "#34d399";
                    regOutput.innerHTML = `
                        <strong>🎉 Registration POST Confirmed (201 Successful)!</strong><br>
                        Thank you, <strong>${payload.name}</strong>. You have registered for 
                        <strong>${eventName}</strong> on <strong>${payload.date}</strong>.<br>
                        <span style="font-size:0.8rem; opacity:0.8;">Server assigned record ID: ${responseData.id}. Delay simulation completed.</span>
                    `;
                    regOutput.scrollIntoView({ behavior: "smooth", block: "nearest" });
                }

                // Reset form states
                isFormDirty = false;
                form.reset();
                document.getElementById("feeDisplayVal").textContent = "$0.00 (Select event type)";

            }, 1200); // 1.2 second simulated delay
        })
        .catch(err => {
            console.error("[AJAX Error] Failed to submit form details:", err);
            if (regOutput) {
                regOutput.className = "confirm-message active";
                regOutput.style.background = "rgba(244, 63, 94, 0.1)";
                regOutput.style.borderColor = "var(--accent)";
                regOutput.style.color = "var(--accent)";
                regOutput.innerHTML = `❌ Network Error: Failed to transmit registration details. Error: ${err.message}`;
            }
        });
    });
}


// Listener to calculate and show event pricing automatically on select change
const regEventTypeSelect = document.getElementById("regEventType");
if (regEventTypeSelect) {
    regEventTypeSelect.addEventListener("change", (e) => {
        const selectedValue = e.target.value;
        const feeDisplayVal = document.getElementById("feeDisplayVal");
        if (!feeDisplayVal) return;

        if (!selectedValue) {
            feeDisplayVal.textContent = "$0.00 (Select event type)";
            return;
        }

        // Find the event in the master list matching the selected option
        const matchedEvent = allEventsList.find(ev => getDropdownValueForEvent(ev.name) === selectedValue);
        if (matchedEvent) {
            feeDisplayVal.textContent = `${matchedEvent.fee}`;
        } else {
            feeDisplayVal.textContent = "$0.00 (Free)";
        }
    });
}

// ==========================================
// Portal Preferences Storage
// ==========================================
const prefEventTypeSelect = document.getElementById("prefEventType");
const savedPrefText = document.getElementById("savedPrefText");
const clearPrefBtn = document.getElementById("clearPrefBtn");

function loadPreferences() {
    const localPref = localStorage.getItem("favEventCategory");
    const sessionPref = sessionStorage.getItem("sessionCategory");
    
    if (savedPrefText) {
        if (localPref) {
            savedPrefText.innerHTML = `✅ Saved Category: <strong class="text-info">${localPref}</strong>`;
            if (prefEventTypeSelect) {
                prefEventTypeSelect.value = localPref;
            }
        } else {
            savedPrefText.textContent = "No stored preference found.";
        }
    }
}

if (prefEventTypeSelect) {
    prefEventTypeSelect.addEventListener("change", (e) => {
        const val = e.target.value;
        if (val) {
            localStorage.setItem("favEventCategory", val);
            sessionStorage.setItem("sessionCategory", val);
            if (savedPrefText) {
                savedPrefText.innerHTML = `✅ Saved Category: <strong class="text-info">${val}</strong>`;
            }
            console.log(`[Preferences] Stored category: "${val}" in localStorage & sessionStorage.`);
        }
    });
}

if (clearPrefBtn) {
    clearPrefBtn.addEventListener("click", () => {
        localStorage.removeItem("favEventCategory");
        sessionStorage.removeItem("sessionCategory");
        if (prefEventTypeSelect) {
            prefEventTypeSelect.value = "";
        }
        if (savedPrefText) {
            savedPrefText.textContent = "Preferences cleared.";
        }
        console.log("[Preferences] Stored preferences cleared from memory.");
    });
}

// ==========================================
// Civic Location Geolocation Mapping
// ==========================================
const findGeoBtn = document.getElementById("findGeoBtn");
const geoPlaceholder = document.getElementById("geoPlaceholder");
const geoResult = document.getElementById("geoResult");
const latVal = document.getElementById("latVal");
const lngVal = document.getElementById("lngVal");
const geoStatusMsg = document.getElementById("geoStatusMsg");

if (findGeoBtn) {
    findGeoBtn.addEventListener("click", () => {
        console.log("[Geolocation] Requesting satellite coordinate permissions...");
        
        if (!navigator.geolocation) {
            updateGeoStatus("❌ Geolocation is not supported by your browser.", "var(--accent)");
            return;
        }

        // Show loading status
        updateGeoStatus("🛰️ Locating satellite signal... Please accept browser permissions prompt.", "var(--primary-hex)");
        if (geoPlaceholder) geoPlaceholder.textContent = "Requesting satellite coordinates...";
        if (geoResult) geoResult.style.display = "none";

        // High accuracy options
        const geoOptions = {
            enableHighAccuracy: true,
            timeout: 10000, // 10 seconds timeout limit
            maximumAge: 0   // Force clean retrieval on every request
        };

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                
                console.log(`[Geolocation] Location acquired: Lat: ${lat}, Lng: ${lng}`);

                // Update coordinate values
                if (latVal) latVal.textContent = lat.toFixed(6);
                if (lngVal) lngVal.textContent = lng.toFixed(6);

                // Toggle visibility grids
                if (geoPlaceholder) geoPlaceholder.style.display = "none";
                if (geoResult) geoResult.style.display = "flex";
                
                updateGeoStatus("✅ Satellite connection established successfully!", "var(--success)");
            },
            (error) => {
                console.error("[Geolocation Error]", error);
                
                let errorMsg = "❌ Unable to determine location coordinates.";
                switch(error.code) {
                    case error.PERMISSION_DENIED:
                        errorMsg = "❌ Location Access Denied: Please enable browser location permissions to search nearby events.";
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMsg = "❌ Satellite Error: Signal coordinates currently unavailable.";
                        break;
                    case error.TIMEOUT:
                        errorMsg = "❌ Timeout Error: Satellite lookup request timed out before capturing location.";
                        break;
                }
                
                updateGeoStatus(errorMsg, "var(--accent)");
                if (geoPlaceholder) {
                    geoPlaceholder.style.display = "block";
                    geoPlaceholder.textContent = "Coordinates unavailable.";
                }
                if (geoResult) geoResult.style.display = "none";
            },
            geoOptions
        );
    });
}

function updateGeoStatus(message, color) {
    if (geoStatusMsg) {
        geoStatusMsg.textContent = message;
        geoStatusMsg.style.color = color;
        geoStatusMsg.style.borderColor = color;
        geoStatusMsg.style.display = "block";
        geoStatusMsg.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
}

// Initialize portal loaders and retrieve settings on window ready
loadPreferences();
fetchCommunityEvents();
