const DB = {
  users: "parkify_users",
  session: "parkify_session",
  bookings: "parkify_bookings",
  parking: "parkify_parking"
};

function read(key, fallback = []) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function write(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
function currentUser() { return read(DB.session, null); }
function showToast(title, detail = "") {
  let stack = document.querySelector(".toast-stack");
  if (!stack) {
    stack = document.createElement("div");
    stack.className = "toast-stack";
    stack.setAttribute("aria-live", "polite");
    document.body.appendChild(stack);
  }
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<span class="toast-icon">✓</span><span><strong></strong><small></small></span>`;
  toast.querySelector("strong").textContent = title;
  toast.querySelector("small").textContent = detail;
  stack.appendChild(toast);
  window.setTimeout(() => {
    toast.classList.add("out");
    window.setTimeout(() => toast.remove(), 350);
  }, 3400);
}
function setMessage(id, text, type = "") {
  const el = document.getElementById(id);
  if (el) {
    el.textContent = text;
    el.className = "notice" + (type ? " " + type : "");
    el.classList.remove("hidden");
  }
  if (type === "success") showToast("Tasdiqlandi", text);
}
function go(path) { window.location.href = path; }
function requireLogin() {
  if (!currentUser()) { go("login.html"); return false; }
  return true;
}
function logout() {
  localStorage.removeItem(DB.session);
  go("index.html");
}
function seedData() {
  const version = "verified-tashkent-parking-v2";
  if (localStorage.getItem("parkify_parking_version") !== version) {
    write(DB.parking, [
      {id:1,name:"Tashkent City Mall Parking",address:"7 Botir Zokirov Street, Tashkent, Uzbekistan",placeId:"ChIJ0f9xUwCLrjgR9CDkaia6RqE",price:0,capacity:null,free:null,rating:"4.3",type:"Mall parking",source:"Google Maps place listing"},
      {id:2,name:"Humo Arena Parking Garage",address:"8742+V6R, Tashkent, Uzbekistan",placeId:"ChIJf5fOGRqLrjgRUKTFuPbmwJ4",price:0,capacity:null,free:null,rating:"4.6",type:"Arena parking",source:"Google Maps place listing"},
      {id:3,name:"Toshkent xalqaro aeroporti avtoturargohi",address:"7778+H52, Tashkent, Uzbekistan",placeId:"ChIJvTMfHgBhrjgRCHZFAeL1iqs",price:0,capacity:null,free:null,rating:"4.3",type:"Airport parking",source:"Google Maps place listing"},
      {id:4,name:"TAS Parking Lot",address:"Sodiqjon Tolipov Ko'chasi, Tashkent, Uzbekistan",placeId:"ChIJLcMF1x9grjgRBAWb_QxZ5-s",price:0,capacity:null,free:null,rating:"4.4",type:"Airport-area parking",source:"Google Maps place listing"},
      {id:5,name:"Ecobozor Parking Lot",address:"Mirzo Ulugbek Avenue 120, Tashkent, Uzbekistan",placeId:"ChIJZ9k4KWP1rjgRxQz3qp5LcDs",price:0,capacity:null,free:null,rating:"4.6",type:"Market parking",source:"Google Maps place listing"},
      {id:6,name:"Abu Sahiy Parking",address:"65V8+9V9, Tashkent, Uzbekistan",placeId:"ChIJ_8p-vnRirjgRB-IusidmF70",price:0,capacity:null,free:null,rating:"4.5",type:"Market parking",source:"Google Maps place listing"}
    ]);
    localStorage.setItem("parkify_parking_version", version);
  }
}
seedData();

function initCommon() {
  const user = currentUser();
  document.querySelectorAll("[data-user-name]").forEach(el => el.textContent = user?.name || "Mehmon");
  document.querySelectorAll("[data-auth-link]").forEach(el => {
    if (user) { el.textContent = "Profil"; el.href = "profile.html"; }
  });
  document.querySelectorAll("[data-logout]").forEach(el => el.addEventListener("click", logout));
}
initCommon();

// Responsive, geometry-based overhead parking animation.
function initParkingAnimation() {
  const scene = document.querySelector(".parking-live-scene");
  const floor = scene?.querySelector(".scene-floor");
  const car = scene?.querySelector(".scene-car");
  const road = scene?.querySelector(".scene-road");
  const bay = scene?.querySelector(".scene-slot.active") || scene?.querySelector(".scene-slot.s2");
  if (!scene || !floor || !car || !road || !bay || typeof car.animate !== "function") return;

  let activeAnimation = null;
  let resizeTimer = null;
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)");

  const start = () => {
    activeAnimation?.cancel();
    const floorRect = floor.getBoundingClientRect();
    const roadRect = road.getBoundingClientRect();
    const bayRect = bay.getBoundingClientRect();
    if (!floorRect.width || !floorRect.height || !bayRect.width || !bayRect.height) return;

    // Fit the car's rotated bounding box inside the actual bay with a safe margin.
    const carWidth = Math.max(18, Math.min(36, bayRect.width * 0.8 * 48 / 88, bayRect.height * 0.8));
    car.style.width = `${carWidth}px`;
    const laneX = ((roadRect.left + roadRect.width / 2) - floorRect.left) / floorRect.width * 100;
    const bayX = ((bayRect.left + bayRect.width / 2) - floorRect.left) / floorRect.width * 100;
    const bayY = ((bayRect.top + bayRect.height / 2) - floorRect.top) / floorRect.height * 100;
    const turn1X = laneX + (bayX - laneX) * 0.28;
    const turn2X = laneX + (bayX - laneX) * 0.68;

    const frame = (offset, x, y, angle, opacity = 1) => ({
      offset, left: `${x}%`, top: `${y}%`,
      transform: `translate(-50%, -50%) rotate(${angle}deg)`, opacity
    });
    if (reducedMotion?.matches) {
      car.style.left = `${bayX}%`;
      car.style.top = `${bayY}%`;
      car.style.transform = "translate(-50%, -50%) rotate(90deg)";
      car.style.opacity = "1";
      return;
    }

    car.style.left = `${laneX}%`;
    car.style.top = "115%";
    car.style.opacity = "0";
    const frames = [
      frame(0, laneX, 115, 0, 0),
      frame(.06, laneX, 105, 0, 1),
      frame(.25, laneX, bayY, 0, 1),
      frame(.31, turn1X, bayY - 1.5, 20, 1),
      frame(.37, turn2X, bayY, 62, 1),
      frame(.43, bayX, bayY, 90, 1),
      frame(.63, bayX, bayY, 90, 1), // 2.0 seconds parked in a 10-second cycle.
      frame(.70, turn2X, bayY, 62, 1),
      frame(.77, turn1X, bayY - 1.5, 20, 1),
      frame(.83, laneX, bayY, 0, 1),
      frame(.97, laneX, -20, 0, 1),
      frame(1, laneX, -20, 0, 0)
    ];
    activeAnimation = car.animate(frames, {
      duration: 10000,
      iterations: Infinity,
      easing: "linear",
      fill: "both"
    });
  };

  start();
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(start, 160);
  }, { passive: true });
  reducedMotion?.addEventListener?.("change", start);
}

// Consistent, keyboard-accessible mobile navigation on pages with a primary nav.
function initMobileNavigation() {
  document.querySelectorAll(".mobile-nav-toggle").forEach(button => {
    const nav = button.closest(".nav");
    if (!nav) return;
    button.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("nav-open");
      button.setAttribute("aria-expanded", String(isOpen));
      button.setAttribute("aria-label", isOpen ? "Navigatsiyani yopish" : "Navigatsiyani ochish");
      button.textContent = isOpen ? "×" : "☰";
    });
    nav.querySelectorAll(".navlinks a").forEach(link => link.addEventListener("click", () => {
      nav.classList.remove("nav-open");
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-label", "Navigatsiyani ochish");
      button.textContent = "☰";
    }));
  });
}

initParkingAnimation();
initMobileNavigation();

// Registration: local-only. Do not use real passwords.
const registerForm = document.getElementById("registerForm");
if (registerForm) {
  const roleRadios = document.querySelectorAll('input[name="role"]');
  const syncRoleFields = () => {
    const isAdmin = document.querySelector('input[name="role"]:checked')?.value === "admin";
    document.getElementById("parkingNameField")?.classList.toggle("hidden", !isAdmin);
    document.getElementById("parkingAddressField")?.classList.toggle("hidden", !isAdmin);
  };
  roleRadios.forEach(r => r.addEventListener("change", syncRoleFields));
  syncRoleFields();
  registerForm.addEventListener("submit", e => {
    e.preventDefault();
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const role = document.querySelector('input[name="role"]:checked')?.value || "user";
    const parkingName = document.getElementById("parkingName")?.value.trim() || "";
    const parkingAddress = document.getElementById("parkingAddress")?.value.trim() || "";
    if (password.length < 4) return setMessage("message", "Parol kamida 4 ta belgidan iborat bo‘lsin.", "error");
    if (role === "admin" && (!parkingName || !parkingAddress)) return setMessage("message", "Parking nomi va manzilini kiriting.", "error");
    const users = read(DB.users);
    if (users.some(u => u.email === email)) return setMessage("message", "Bu email bilan akkaunt mavjud. Kirish sahifasidan foydalaning.", "error");
    const user = {id:Date.now(),name,email,password,role,parkingName,parkingAddress,createdAt:new Date().toLocaleDateString("uz-UZ")};
    users.push(user); write(DB.users, users);
    if (role === "admin") {
      const parks = read(DB.parking);
      parks.push({id:Date.now()+1,name:parkingName,address:parkingAddress,placeId:"",price:0,capacity:0,free:0,rating:"—",type:"Admin parkingi",ownerId:user.id,custom:true});
      write(DB.parking, parks);
    }
    write(DB.session, {id:user.id,name,email,role,parkingName,parkingAddress});
    setMessage("message", "Akkaunt yaratildi. Shaxsiy kabinetingiz ochilmoqda...", "success");
    sessionStorage.setItem("parkify_welcome", "1");
    setTimeout(() => go(role === "admin" ? "admin.html" : "profile.html"), 700);
  });
}
// Login. Super admin access details are shown on the page.
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", e => {
    e.preventDefault();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    if (email === "admin@parkify.uz" && password === "parkify123") {
      write(DB.session, {id:"super",name:"Super Admin",email,role:"superadmin"});
      setMessage("message", "Super Admin sifatida kirdingiz.", "success");
      setTimeout(() => go("superadmin.html"), 600);
      return;
    }
    const user = read(DB.users).find(u => u.email === email && u.password === password);
    if (!user) return setMessage("message", "Email yoki parol noto‘g‘ri. Avval akkaunt yarating.", "error");
    write(DB.session, {id:user.id,name:user.name,email:user.email,role:user.role,parkingName:user.parkingName});
    setMessage("message", "Xush kelibsiz! Akkauntingizga kirdingiz.", "success");
    sessionStorage.setItem("parkify_welcome", "1");
    setTimeout(() => go(user.role === "admin" ? "admin.html" : "profile.html"), 600);
  });
}

// Parking catalogue — real Google Maps place IDs; no hand-drawn substitute map.
const parkingGrid = document.getElementById("parkingGrid");
if (parkingGrid) {
  const search = document.getElementById("parkingSearch");
  const render = () => {
    const q = (search?.value || "").toLowerCase().trim();
    const data = read(DB.parking).filter(p => (p.name + " " + p.address + " " + (p.type || "")).toLowerCase().includes(q));
    parkingGrid.innerHTML = data.map(p => {
      const hasMapPlace = Boolean(p.placeId);
      const mapSrc = hasMapPlace ? `https://www.google.com/maps?q=place_id:${encodeURIComponent(p.placeId)}&output=embed` : "";
      const mapLink = hasMapPlace
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name)}&query_place_id=${encodeURIComponent(p.placeId)}`
        : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name + ", " + p.address)}`;
      return `<article class="card parking-card">
        <div class="parking-map-frame">
          ${hasMapPlace ? `<iframe title="Google Maps: ${p.name}" src="${mapSrc}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>` : `<div class="map-fallback">Xarita joyi kiritilmagan</div>`}
          <span class="map-source-label">GOOGLE MAPS · PLACE PIN</span>
        </div>
        <div class="parking-body">
          <span class="tag">${p.type || "Parking"}</span>
          <h3 style="margin-top:12px">${p.name}</h3>
          <p>${p.address}</p>
          <div class="parking-meta"><span>★ ${p.rating || "—"} · xarita ro‘yxati</span><span>Tarif: joyida tekshiring</span></div>
          <div class="parking-note">Xaritadagi pin real joy listingiga bog‘langan. Bo‘sh joylar va joriy narxlar PARKIFY’ga jonli ulanmagan.</div>
          <div class="parking-actions">
            <a class="btn primary" href="booking.html?id=${p.id}">Bron qilish</a>
            <a class="btn" target="_blank" rel="noopener" href="${mapLink}">Google Maps ↗</a>
          </div>
        </div></article>`;
    }).join("") || '<div class="empty">Bu so‘rov bo‘yicha parking topilmadi.</div>';
  };
  search?.addEventListener("input", render);
  render();
}
// Booking — creates a local reservation only.
const bookingForm = document.getElementById("bookingForm");
if (bookingForm) {
  const params = new URLSearchParams(location.search);
  const id = Number(params.get("id")) || 1;
  const selected = read(DB.parking).find(x => x.id === id);
  if (!selected) {
    setMessage("bookingMessage", "Parking topilmadi. Parkinglar sahifasidan qayta tanlang.", "error");
    bookingForm.querySelector("button")?.setAttribute("disabled", "disabled");
  } else {
    document.getElementById("chosenParking").textContent = selected.name;
    document.getElementById("chosenAddress").textContent = selected.address;
    document.getElementById("chosenPrice").textContent = "Narx: parking joyida aniqlanadi.";
    const dateInput = document.getElementById("date");
    if (dateInput) dateInput.min = new Date().toISOString().slice(0,10);
    bookingForm.addEventListener("submit", e => {
      e.preventDefault();
      if (!requireLogin()) return;
      const date = document.getElementById("date").value;
      const time = document.getElementById("time").value;
      const hours = Number(document.getElementById("hours").value);
      if (!date || !time || !hours) return setMessage("bookingMessage", "Sana, vaqt va davomiylikni tanlang.", "error");
      if (date < new Date().toISOString().slice(0,10)) return setMessage("bookingMessage", "O‘tgan sanaga bron qilib bo‘lmaydi.", "error");
      const user = currentUser();
      const bookings = read(DB.bookings);
      bookings.push({id:Date.now(),userId:user.id,userName:user.name,parkingId:selected.id,parkingName:selected.name,address:selected.address,date,time,hours,total:null,status:"Tasdiqlandi",createdAt:new Date().toISOString()});
      write(DB.bookings, bookings);
      setMessage("bookingMessage", "Bron ma’lumoti saqlandi. Bu parking joyi haqiqiy band qilinganini anglatmaydi.", "success");
      bookingForm.reset();
    });
  }
}
// Profile
const profileBox = document.getElementById("profileBox");
if (profileBox) {
  if (!requireLogin()) {}
  else {
    const u = currentUser();
    document.getElementById("profileName").textContent = u.name;
    document.getElementById("profileEmail").textContent = u.email;
    document.getElementById("profileRole").textContent = u.role === "admin" ? "Parking Admin" : u.role === "superadmin" ? "Super Admin" : "Foydalanuvchi";
    const bookings = read(DB.bookings).filter(b => String(b.userId) === String(u.id));
    document.getElementById("bookingCount").textContent = bookings.length;
    document.getElementById("bookingHistory").innerHTML = bookings.length ? bookings.map(b=>`
      <tr><td>${b.parkingName}</td><td>${b.date}</td><td>${b.time}</td><td>${b.hours} soat</td><td>${b.total == null ? "—" : b.total.toLocaleString("uz-UZ")+" so‘m"}</td><td><span class="tag good">${b.status}</span></td></tr>`).join("") : '<tr><td colspan="6" class="empty">Hozircha bronlaringiz yo‘q.</td></tr>';
  }
}

// Parking admin panel
const adminBox = document.getElementById("adminBox");
if (adminBox) {
  const u = currentUser();
  if (!u || !["admin","superadmin"].includes(u.role)) {
    setMessage("adminMessage","Bu sahifa Parking Admin uchun. Avval Parking Admin akkauntini yarating.","error");
    document.getElementById("adminContent")?.classList.add("hidden");
  } else {
    const owned = read(DB.parking).filter(p => u.role === "superadmin" || p.ownerId === u.id || p.name === u.parkingName);
    document.getElementById("adminWelcome").textContent = u.role === "superadmin" ? "Barcha parkinglar" : (u.parkingName || "Sizning parkingingiz");
    document.getElementById("adminParkingRows").innerHTML = owned.map(p=>`
      <tr><td>${p.name}</td><td>${p.address}</td><td>${p.free ?? "—"} / ${p.capacity ?? "—"}</td><td>${p.price ? p.price.toLocaleString("uz-UZ")+" so‘m" : "Joyida aniqlanadi"}</td><td><span class="tag good">Faol</span></td></tr>`).join("") || '<tr><td colspan="5">Hozircha parking topilmadi. Mavjud parkinglar bilan tanishing.</td></tr>';
    document.getElementById("adminBookingRows").innerHTML = read(DB.bookings).filter(b=>owned.some(p=>p.id===b.parkingId)).map(b=>`
      <tr><td>${b.userName}</td><td>${b.parkingName}</td><td>${b.date} ${b.time}</td><td>${b.total == null ? "—" : b.total.toLocaleString("uz-UZ")+" so‘m"}</td><td>${b.status}</td></tr>`).join("") || '<tr><td colspan="5">Bronlar hali mavjud emas.</td></tr>';
  }
}

// Super admin panel
const superBox = document.getElementById("superBox");
if (superBox) {
  const u = currentUser();
  if (!u || u.role !== "superadmin") {
    setMessage("superMessage","Super Admin kirishi talab qilinadi. Login: admin@parkify.uz / Parol: parkify123","error");
    document.getElementById("superContent")?.classList.add("hidden");
  } else {
    const users = read(DB.users), parks = read(DB.parking), bookings = read(DB.bookings);
    document.getElementById("totalUsers").textContent = users.length;
    document.getElementById("totalParks").textContent = parks.length;
    document.getElementById("totalBookings").textContent = bookings.length;
    document.getElementById("userRows").innerHTML = users.map(x=>`<tr><td>${x.name}</td><td>${x.email}</td><td>${x.role==="admin"?"Parking Admin":"Foydalanuvchi"}</td><td>${x.createdAt}</td></tr>`).join("") || '<tr><td colspan="4">Hozircha foydalanuvchilar yo‘q.</td></tr>';
    document.getElementById("allBookingRows").innerHTML = bookings.map(b=>`<tr><td>${b.userName}</td><td>${b.parkingName}</td><td>${b.date} ${b.time}</td><td>${b.total == null ? "—" : b.total.toLocaleString("uz-UZ")+" so‘m"}</td></tr>`).join("") || '<tr><td colspan="4">Bronlar yo‘q.</td></tr>';
  }
}

// Full-city map: all built-in PARKIFY parking locations have real map coordinates.
const parkifyMapElement = document.getElementById("parkifyMap");
if (parkifyMapElement) {
  const parkingCoordinates = {
    1: [41.3166875, 69.2525625], // Tashkent City Mall Parking
    2: [41.3071875, 69.2505625], // Humo Arena Parking Garage
    3: [41.2639375, 69.2654375], // Tashkent International Airport parking
    4: [41.2658125, 69.2663125], // TAS Parking Lot
    5: [41.35333, 69.35113],       // Ecobozor area, Mirzo Ulugbek Avenue
    6: [41.2434375, 69.1671875]  // Abu Sahiy Parking
  };
  const parks = read(DB.parking);
  const list = document.getElementById("mapParkingList");
  const count = document.getElementById("mapCount");
  if (typeof L === "undefined") {
    parkifyMapElement.innerHTML = '<div class="map-load-error">Xarita yuklanmadi. Internet aloqasini tekshirib, sahifani qayta oching.</div>';
  } else {
    const map = L.map(parkifyMapElement, { scrollWheelZoom: true }).setView([41.2995, 69.2401], 11);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
    }).addTo(map);
    const bounds = [];
    let mappedCount = 0;
    parks.forEach((park, index) => {
      const coords = (Number.isFinite(Number(park.lat)) && Number.isFinite(Number(park.lng)) && park.lat !== undefined && park.lng !== undefined)
        ? [Number(park.lat), Number(park.lng)]
        : parkingCoordinates[park.id];
      const item = document.createElement("button");
      item.type = "button";
      item.className = "map-parking-item";
      const title = document.createElement("strong");
      title.textContent = park.name;
      const address = document.createElement("span");
      address.textContent = park.address;
      item.append(title, address);
      if (coords) {
        mappedCount++;
        const icon = L.divIcon({
          className: "",
          html: `<div class="parkify-leaflet-pin"><span>P</span></div>`,
          iconSize: [30, 36],
          iconAnchor: [15, 34],
          popupAnchor: [0, -32]
        });
        const marker = L.marker(coords, { icon }).addTo(map);
        const popup = document.createElement("div");
        const popupTitle = document.createElement("strong");
        popupTitle.textContent = park.name;
        const popupAddress = document.createElement("div");
        popupAddress.textContent = park.address;
        const directions = document.createElement("a");
        directions.href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(park.name + ", " + park.address)}`;
        directions.target = "_blank";
        directions.rel = "noopener";
        directions.textContent = "Yo‘nalishni ochish ↗";
        popup.append(popupTitle, popupAddress, directions);
        marker.bindPopup(popup);
        item.addEventListener("click", () => {
          map.setView(coords, 16, { animate: true });
          marker.openPopup();
        });
        bounds.push(coords);
      } else {
        const mapLink = document.createElement("a");
        mapLink.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(park.name + ", " + park.address)}`;
        mapLink.target = "_blank";
        mapLink.rel = "noopener";
        mapLink.className = "map-unlocated-link";
        mapLink.textContent = "Xaritada qidirish ↗";
        item.append(mapLink);
      }
      list?.append(item);
    });
    if (bounds.length > 1) map.fitBounds(bounds, { padding: [35, 35], maxZoom: 11 });
    else if (bounds.length === 1) map.setView(bounds[0], 14);
    if (count) count.textContent = `${mappedCount} / ${parks.length} parking xaritada`;
    window.setTimeout(() => map.invalidateSize(), 120);
  }
}

// Subtle reveal-on-scroll for landing page sections
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && revealItems.length) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, {threshold: 0.12});
  revealItems.forEach(item => revealObserver.observe(item));
} else {
  revealItems.forEach(item => item.classList.add("visible"));
}

// Greeting toast when returning to the profile after a successful sign-in
if (sessionStorage.getItem("parkify_welcome")) {
  sessionStorage.removeItem("parkify_welcome");
  showToast("Xush kelibsiz!", "PARKIFY akkauntingizga muvaffaqiyatli kirdingiz.");
}
