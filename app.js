"use strict";

const EVENTS = [
  {
    id: "evt-001",
    artist: "Luna Vire",
    title: "Midnight Echoes Tour",
    genre: "Pop",
    venue: "Araneta Coliseum",
    city: "Quezon City",
    date: "2026-03-14",
    time: "20:00",
    basePrice: 2500,
    imageHue: 330
  },
  {
    id: "evt-002",
    artist: "The Static Waves",
    title: "Neon Horizon Live",
    genre: "Rock",
    venue: "Smart Araneta",
    city: "Quezon City",
    date: "2026-04-02",
    time: "19:30",
    basePrice: 1800,
    imageHue: 280
  },
  {
    id: "evt-003",
    artist: "Kai & The Drift",
    title: "Indie Nights",
    genre: "Indie",
    venue: "70s Bistro",
    city: "Makati",
    date: "2026-02-28",
    time: "21:00",
    basePrice: 950,
    imageHue: 200
  },
  {
    id: "evt-004",
    artist: "Soulframe",
    title: "Velvet Sessions",
    genre: "R&B",
    venue: "New Frontier Theater",
    city: "Quezon City",
    date: "2026-05-10",
    time: "20:00",
    basePrice: 2200,
    imageHue: 15
  },
  {
    id: "evt-005",
    artist: "Ben&Ben",
    title: "Pagsibol Anniversary",
    genre: "OPM",
    venue: "MOA Arena",
    city: "Pasay",
    date: "2026-06-21",
    time: "19:00",
    basePrice: 3200,
    imageHue: 145
  },
  {
    id: "evt-006",
    artist: "DJ Pulse",
    title: "Electric Afterdark",
    genre: "Electronic",
    venue: "Circolo",
    city: "Makati",
    date: "2026-03-28",
    time: "22:00",
    basePrice: 1500,
    imageHue: 190
  },
  {
    id: "evt-007",
    artist: "Rhyme Collective",
    title: "Cypher Season",
    genre: "Hip-Hop",
    venue: "The Theater at Solaire",
    city: "Parañaque",
    date: "2026-04-18",
    time: "20:30",
    basePrice: 2000,
    imageHue: 45
  },
  {
    id: "evt-008",
    artist: "Aurora Lane",
    title: "Starlight Ballads",
    genre: "Pop",
    venue: "Samsung Hall",
    city: "Taguig",
    date: "2026-07-05",
    time: "19:30",
    basePrice: 2800,
    imageHue: 310
  },
  {
    id: "evt-009",
    artist: "Redline",
    title: "Volume Up Tour",
    genre: "Rock",
    venue: "UP Town Center Amphitheater",
    city: "Quezon City",
    date: "2026-05-30",
    time: "18:00",
    basePrice: 1200,
    imageHue: 0
  },
  {
    id: "evt-010",
    artist: "Sarah Geronimo",
    title: "One Night with Sarah",
    genre: "OPM",
    venue: "Smart Araneta Coliseum",
    city: "Quezon City",
    date: "2026-08-15",
    time: "20:00",
    basePrice: 4500,
    imageHue: 350
  }
];

const TICKET_TIERS = {
  General: {
    label: "General Admission",
    multiplier: 1,
    benefits: "Standard seating or standing area with access to the main concert floor."
  },
  VIP: {
    label: "VIP",
    multiplier: 1.85,
    benefits: "Priority entry, VIP lounge access, and exclusive merchandise discount."
  },
  Premium: {
    label: "Premium",
    multiplier: 2.4,
    benefits: "Premium seating, meet and greet option, and complimentary drink voucher."
  },
  Balcony: {
    label: "Balcony",
    multiplier: 0.75,
    benefits: "Elevated seating, comfortable viewing area, and affordable ticket price."
  }
};

const SERVICE_FEE_RATE = 0.05;
const STORAGE_KEY = "melodia_bookings_v1";
const MAX_TICKETS = 8;

const pesoFormatter = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

function formatPHP(amount) {
  const value = Number(amount);

  if (!Number.isFinite(value)) {
    return pesoFormatter.format(0);
  }

  return pesoFormatter.format(value);
}

function formatDate(iso) {
  if (!iso) {
    return "Date unavailable";
  }

  const date = new Date(iso + "T12:00:00");

  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }

  return date.toLocaleDateString("en-PH", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

function formatTime(time) {
  if (!time || !/^\d{2}:\d{2}$/.test(time)) {
    return "Time unavailable";
  }

  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date();

  date.setHours(hours, minutes, 0, 0);

  return date.toLocaleTimeString("en-PH", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  });
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };

    return entities[character];
  });
}

function generateRef() {
  const createPart = () => {
    return Math.random()
      .toString(36)
      .substring(2, 6)
      .toUpperCase();
  };

  return `MLD-${createPart()}-${createPart()}`;
}

function calcTotal(basePrice, tier, quantity) {
  const ticket = TICKET_TIERS[tier];
  const multiplier = ticket ? ticket.multiplier : 1;
  const subtotal = Number(basePrice) * multiplier * Number(quantity);
  const serviceFee = subtotal * SERVICE_FEE_RATE;
  const total = subtotal + serviceFee;

  return Math.round(total * 100) / 100;
}

function getBookings() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) {
      return [];
    }

    const bookings = JSON.parse(stored);

    return Array.isArray(bookings) ? bookings : [];
  } catch (error) {
    console.error("Unable to load bookings:", error);
    return [];
  }
}

function saveBookings(bookings) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(bookings)
    );

    return true;
  } catch (error) {
    console.error("Unable to save bookings:", error);

    showToast(
      "Unable to save your booking. Please check your browser storage."
    );

    return false;
  }
}

const eventGrid = document.getElementById("eventGrid");
const eventsEmpty = document.getElementById("eventsEmpty");

const eventSearch = document.getElementById("eventSearch");
const genreFilter = document.getElementById("genreFilter");
const cityFilter = document.getElementById("cityFilter");

const eventSelect = document.getElementById("eventSelect");
const ticketType = document.getElementById("ticketType");
const quantity = document.getElementById("quantity");

const totalPrice = document.getElementById("totalPrice");
const ticketBenefits = document.getElementById("ticketBenefits");

const bookingForm = document.getElementById("bookingForm");
const formMessage = document.getElementById("formMessage");

const recordsList = document.getElementById("recordsList");
const recordsEmpty = document.getElementById("recordsEmpty");

const recordSearch = document.getElementById("recordSearch");
const statusFilter = document.getElementById("statusFilter");
const recordCount = document.getElementById("recordCount");

const toastEl = document.getElementById("toast");

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

const statEvents = document.getElementById("statEvents");

function populateCityFilter() {
  const cities = [
    ...new Set(EVENTS.map(event => event.city))
  ].sort();

  cities.forEach(city => {
    const option = document.createElement("option");

    option.value = city;
    option.textContent = city;

    cityFilter.appendChild(option);
  });
}

function populateEventSelect() {
  eventSelect.innerHTML = `
    <option value="">Choose a concert</option>
  `;

  const sortedEvents = [...EVENTS].sort((a, b) => {
    return a.date.localeCompare(b.date);
  });

  sortedEvents.forEach(event => {
    const option = document.createElement("option");

    option.value = event.id;
    option.textContent =
      `${event.artist} - ${formatDate(event.date)}`;

    eventSelect.appendChild(option);
  });
}

function renderEvents() {
  const query = eventSearch.value.toLowerCase().trim();
  const selectedGenre = genreFilter.value;
  const selectedCity = cityFilter.value;

  const filteredEvents = EVENTS.filter(event => {
    const matchesSearch =
      !query ||
      event.artist.toLowerCase().includes(query) ||
      event.title.toLowerCase().includes(query) ||
      event.venue.toLowerCase().includes(query) ||
      event.city.toLowerCase().includes(query);

    const matchesGenre =
      !selectedGenre ||
      event.genre === selectedGenre;

    const matchesCity =
      !selectedCity ||
      event.city === selectedCity;

    return matchesSearch && matchesGenre && matchesCity;
  });

  eventGrid.innerHTML = "";
  eventsEmpty.hidden = filteredEvents.length > 0;

  filteredEvents.forEach(event => {
    const card = document.createElement("article");

    card.className = "event-card";

    card.innerHTML = `
      <div
        class="event-card-visual"
        style="--event-hue: ${Number(event.imageHue) || 260};"
      >
        <span class="visual-note">M</span>
      </div>

      <div class="event-card-body">
        <h3>${escapeHTML(event.artist)}</h3>

        <div class="event-meta">
          <span>
            <span class="meta-label">DATE</span>
            ${escapeHTML(formatDate(event.date))}
            ·
            ${escapeHTML(formatTime(event.time))}
          </span>

          <span>
            <span class="meta-label">VENUE</span>
            ${escapeHTML(event.venue)},
            ${escapeHTML(event.city)}
          </span>
        </div>

        <div class="event-card-actions">
          <button
            class="button button-primary"
            type="button"
            data-book="${escapeHTML(event.id)}"
          >
            Book Tickets
            <span class="button-arrow">↗</span>
          </button>
        </div>
      </div>
    `;

    eventGrid.appendChild(card);
  });
}

eventGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-book]");

  if (!button) {
    return;
  }

  const eventId = button.dataset.book;

  const selectedEvent = EVENTS.find(item => {
    return item.id === eventId;
  });

  if (!selectedEvent) {
    showToast("Concert not found.");
    return;
  }

  eventSelect.value = selectedEvent.id;

  updatePrice();
  updateBenefits();

  document.getElementById("booking").scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
});

function getValidQuantity() {
  let value = Number.parseInt(quantity.value, 10);

  if (!Number.isFinite(value)) {
    value = 1;
  }

  value = Math.max(1, Math.min(MAX_TICKETS, value));

  return value;
}

function updatePrice() {
  const selectedId = eventSelect.value;

  const selectedEvent = EVENTS.find(event => {
    return event.id === selectedId;
  });

  if (!selectedEvent) {
    totalPrice.textContent = formatPHP(0);
    return;
  }

  const selectedTier = ticketType.value;
  const validQuantity = getValidQuantity();

  const total = calcTotal(
    selectedEvent.basePrice,
    selectedTier,
    validQuantity
  );

  totalPrice.textContent = formatPHP(total);
}

function updateBenefits() {
  const selectedTier = ticketType.value;
  const tierInformation = TICKET_TIERS[selectedTier];

  if (!tierInformation) {
    ticketBenefits.innerHTML = "";
    return;
  }

  ticketBenefits.innerHTML = `
    <strong>
      ${escapeHTML(tierInformation.label)}
    </strong>

    <span>
      - ${escapeHTML(tierInformation.benefits)}
    </span>
  `;
}

let formMessageTimer;

function showFormMessage(message, type) {
  clearTimeout(formMessageTimer);

  formMessage.textContent = message;
  formMessage.className = `message show ${type}`;

  formMessageTimer = setTimeout(() => {
    formMessage.classList.remove("show");
  }, 6000);
}

function validateBooking(name, email, quantityValue) {
  if (name.length < 2) {
    showFormMessage(
      "Please enter a valid full name.",
      "error"
    );

    return false;
  }

  if (name.length > 70) {
    showFormMessage(
      "Your name is too long.",
      "error"
    );

    return false;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    showFormMessage(
      "Please enter a valid email address.",
      "error"
    );

    return false;
  }

  if (
    !Number.isInteger(quantityValue) ||
    quantityValue < 1 ||
    quantityValue > MAX_TICKETS
  ) {
    showFormMessage(
      "Quantity must be between 1 and 8 tickets.",
      "error"
    );

    return false;
  }

  return true;
}

bookingForm.addEventListener("submit", event => {
  event.preventDefault();

  const selectedId = eventSelect.value;

  const selectedEvent = EVENTS.find(item => {
    return item.id === selectedId;
  });

  const name = document
    .getElementById("customerName")
    .value
    .trim();

  const email = document
    .getElementById("customerEmail")
    .value
    .trim();

  const phone = document
    .getElementById("customerPhone")
    .value
    .trim();

  const selectedTier = ticketType.value;

  const ticketQuantity = Number.parseInt(
    quantity.value,
    10
  );

  if (!selectedEvent) {
    showFormMessage(
      "Please select a concert.",
      "error"
    );

    eventSelect.focus();
    return;
  }

  if (!TICKET_TIERS[selectedTier]) {
    showFormMessage(
      "Please select a valid ticket category.",
      "error"
    );

    return;
  }

  if (
    !validateBooking(
      name,
      email,
      ticketQuantity
    )
  ) {
    return;
  }

  const total = calcTotal(
    selectedEvent.basePrice,
    selectedTier,
    ticketQuantity
  );

  const booking = {
    ref: generateRef(),
    eventId: selectedEvent.id,
    artist: selectedEvent.artist,
    title: selectedEvent.title,
    genre: selectedEvent.genre,
    venue: selectedEvent.venue,
    city: selectedEvent.city,
    date: selectedEvent.date,
    time: selectedEvent.time,
    tier: selectedTier,
    quantity: ticketQuantity,
    name: name,
    email: email,
    phone: phone,
    total: total,
    status: "Confirmed",
    createdAt: new Date().toISOString()
  };

  const bookings = getBookings();

  bookings.unshift(booking);

  const saved = saveBookings(bookings);

  if (!saved) {
    return;
  }

  showFormMessage(
    `Your booking has been confirmed! Reference: ${booking.ref}`,
    "success"
  );

  showToast(
    `Booking confirmed for ${selectedEvent.artist}. Reference: ${booking.ref}`
  );

  bookingForm.reset();
  quantity.value = 1;

  updatePrice();
  updateBenefits();
  renderRecords();

  formMessage.scrollIntoView({
    behavior: "smooth",
    block: "nearest"
  });
});

function renderRecords() {
  const query = recordSearch.value.toLowerCase().trim();
  const selectedStatus = statusFilter.value;

  let bookings = getBookings();

  bookings = bookings.filter(booking => {
    const reference = String(booking.ref || "");
    const name = String(booking.name || "");
    const artist = String(booking.artist || "");
    const email = String(booking.email || "");

    const matchesSearch =
      !query ||
      reference.toLowerCase().includes(query) ||
      name.toLowerCase().includes(query) ||
      artist.toLowerCase().includes(query) ||
      email.toLowerCase().includes(query);

    const matchesStatus =
      !selectedStatus ||
      booking.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  recordsList.innerHTML = "";

  recordsEmpty.style.display =
    bookings.length === 0 ? "block" : "none";

  recordCount.textContent =
    `${bookings.length} booking${bookings.length !== 1 ? "s" : ""}`;

  bookings.forEach(booking => {
    const card = document.createElement("article");

    card.className = "record-card";

    const cancelled = booking.status === "Cancelled";

    const recordTitle = booking.title
      ? `
        <span class="record-title">
          · ${escapeHTML(booking.title)}
        </span>
      `
      : "";

    card.innerHTML = `
      <div class="record-main">
        <h4>
          ${escapeHTML(booking.artist)}
          ${recordTitle}
        </h4>

        <div class="record-details">
          <span>
            Date: ${escapeHTML(formatDate(booking.date))}
          </span>

          <span>
            Time: ${escapeHTML(formatTime(booking.time))}
          </span>

          <span>
            Venue: ${escapeHTML(booking.venue)}
          </span>

          <span>
            Ticket: ${escapeHTML(booking.tier)}
            × ${Number(booking.quantity) || 0}
          </span>

          <span>
            Customer: ${escapeHTML(booking.name)}
          </span>

          <span>
            Email: ${escapeHTML(booking.email)}
          </span>
        </div>

        <div class="record-ref">
          Reference: ${escapeHTML(booking.ref)}
        </div>
      </div>

      <div class="record-actions">
        <span class="record-status ${cancelled ? "cancelled" : ""}">
          ${escapeHTML(booking.status)}
        </span>

        <div class="record-total">
          ${formatPHP(booking.total)}
        </div>

        ${
          !cancelled
            ? `
              <button
                class="button button-sm button-danger"
                type="button"
                data-cancel="${escapeHTML(booking.ref)}"
              >
                Cancel booking
              </button>
            `
            : ""
        }
      </div>
    `;

    recordsList.appendChild(card);
  });
}

recordsList.addEventListener("click", event => {
  const button = event.target.closest("[data-cancel]");

  if (!button) {
    return;
  }

  const reference = button.dataset.cancel;

  const confirmed = window.confirm(
    `Are you sure you want to cancel booking ${reference}?`
  );

  if (!confirmed) {
    return;
  }

  const bookings = getBookings();

  const bookingIndex = bookings.findIndex(item => {
    return item.ref === reference;
  });

  if (bookingIndex === -1) {
    showToast("Booking record could not be found.");
    return;
  }

  if (bookings[bookingIndex].status === "Cancelled") {
    showToast("This booking has already been cancelled.");
    return;
  }

  bookings[bookingIndex].status = "Cancelled";

  const saved = saveBookings(bookings);

  if (!saved) {
    return;
  }

  showToast(
    `Booking ${reference} has been cancelled.`
  );

  renderRecords();
});

let toastTimer;

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 3500);
}

function closeMobileMenu() {
  mainNav.classList.remove("open");

  menuToggle.setAttribute(
    "aria-expanded",
    "false"
  );
}

menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");

  menuToggle.setAttribute(
    "aria-expanded",
    String(isOpen)
  );
});

mainNav.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", closeMobileMenu);
});

document.addEventListener("click", event => {
  const clickedInsideMenu = mainNav.contains(event.target);
  const clickedToggle = menuToggle.contains(event.target);

  if (!clickedInsideMenu && !clickedToggle) {
    closeMobileMenu();
  }
});

eventSearch.addEventListener("input", renderEvents);
genreFilter.addEventListener("change", renderEvents);
cityFilter.addEventListener("change", renderEvents);

recordSearch.addEventListener("input", renderRecords);
statusFilter.addEventListener("change", renderRecords);

eventSelect.addEventListener("change", updatePrice);

ticketType.addEventListener("change", () => {
  updatePrice();
  updateBenefits();
});

quantity.addEventListener("input", updatePrice);

quantity.addEventListener("change", () => {
  quantity.value = getValidQuantity();
  updatePrice();
});

window.addEventListener("storage", event => {
  if (event.key === STORAGE_KEY) {
    renderRecords();
    showToast("Booking records have been updated.");
  }
});

function initializeApp() {
  populateCityFilter();
  populateEventSelect();
  renderEvents();
  updatePrice();
  updateBenefits();
  renderRecords();

  statEvents.textContent = EVENTS.length;

  console.log("Melodia application initialized.");
}

initializeApp();
