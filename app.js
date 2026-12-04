/* Encore concert ticket booking prototype
   Data is fictional. Records are stored only in this browser using localStorage. */
(() => {
  "use strict";
  const STORAGE_KEY = "encore_bookings_v1";
  const events = [
    {id:"ev-101",title:"Counting Stars",artist:"Various Artists",genre:"Pop",date:"2027-12-19",venue:"Skyline Arena, Manila",prices:{General:1250,VIP:3200,Premium:2100},tag:"ELECTRIC POP"},
    {id:"ev-102",title:"Indie Afterglow",artist:"The Sunday Club",genre:"Indie",date:"2027-01-09",venue:"The Foundry, Makati",prices:{General:850,VIP:2200,Premium:1450},tag:"INDIE SESSION"},
    {id:"ev-103",title:"Rock the City",artist:"Midnight Avenue",genre:"Rock",date:"2027-01-23",venue:"Central Grounds, Quezon City",prices:{General:990,VIP:2600,Premium:1750},tag:"LOUD & LIVE"},
    {id:"ev-104",title:"Soul in Motion",artist:"Luna & The Waves",genre:"R&B",date:"2027-02-06",venue:"Harbor Hall, Pasay",prices:{General:1100,VIP:2800,Premium:1900},tag:"RHYTHM / SOUL"},
    {id:"ev-105",title:"OPM: Homegrown",artist:"Local Legends",genre:"OPM",date:"2027-02-20",venue:"Open Air Park, Manila",prices:{General:700,VIP:1800,Premium:1250},tag:"PINOY MUSIC"},
    {id:"ev-106",title:"Dream Pop Live",artist:"Velvet Sky",genre:"Pop",date:"2027-03-06",venue:"Moonlight Pavilion, Taguig",prices:{General:950,VIP:2400,Premium:1600},tag:"DREAM / POP"}
  ];
  const $ = id => document.getElementById(id);
  const money = amount => "₱" + Number(amount).toLocaleString("en-PH",{minimumFractionDigits:2,maximumFractionDigits:2});
  const dateText = date => new Date(date+"T00:00:00").toLocaleDateString("en-PH",{month:"short",day:"numeric",year:"numeric"});
  let bookings = loadBookings();

  function loadBookings(){
    try { const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]"); return Array.isArray(saved)?saved:[]; }
    catch(error){ console.warn("Saved booking data was unreadable; starting with an empty list.",error); return []; }
  }
  function saveBookings(){
    try { localStorage.setItem(STORAGE_KEY,JSON.stringify(bookings)); return true; }
    catch(error){ showToast("Could not save. Browser storage may be full or disabled."); console.error(error); return false; }
  }
  function getEvent(id){return events.find(event=>event.id===id);}
  function getPrice(event,type){return event && event.prices[type] ? event.prices[type] : 0;}
  function totalFor(event,type,qty){return getPrice(event,type)*qty;}

  function renderEvents(){
    const search=$("eventSearch").value.trim().toLowerCase(), genre=$("genreFilter").value;
    const visible=events.filter(e=>(!genre||e.genre===genre)&&(`${e.title} ${e.artist} ${e.venue}`.toLowerCase().includes(search)));
    $("eventGrid").innerHTML=visible.length?visible.map(e=>`
      <article class="event-card"><div class="event-art"><span>${e.tag}</span></div><div class="event-content">
      <div class="event-meta"><span>${e.genre.toUpperCase()}</span><span>${dateText(e.date)}</span></div><h3>${escapeHTML(e.title)}</h3><p class="event-venue">${escapeHTML(e.artist)} · ${escapeHTML(e.venue)}</p>
      <div class="event-bottom"><div class="event-price">TICKETS FROM<strong>${money(e.prices.General)}</strong></div><button class="small-button" data-book="${e.id}">Book now ↗</button></div></div></article>`).join(""):`<div class="empty-state">No concerts match your search. Try another artist or genre.</div>`;
  }
  function renderEventOptions(){
    $("eventSelect").innerHTML='<option value="">Select a concert</option>'+events.map(e=>`<option value="${e.id}">${escapeHTML(e.title)} — ${dateText(e.date)}</option>`).join("");
  }
  function updatePrice(){
    const event=getEvent($("eventSelect").value),qty=Number($("quantity").value),type=$("ticketType").value;
    $("totalPrice").textContent=event&&Number.isInteger(qty)&&qty>=1&&qty<=6?money(totalFor(event,type,qty)):money(0);
  }
  function renderRecords(){
    const query=$("recordSearch").value.trim().toLowerCase(),status=$("statusFilter").value;
    const filtered=bookings.filter(b=>(!status||b.status===status)&&(`${b.reference} ${b.name} ${b.eventTitle} ${b.email}`.toLowerCase().includes(query)));
    $("recordCount").textContent=`${filtered.length} booking${filtered.length===1?"":"s"}`;
    $("recordsList").innerHTML=filtered.length?filtered.slice().sort((a,b)=>b.createdAt-a.createdAt).map(b=>`
      <article class="record-card"><div class="record-title"><strong>${escapeHTML(b.eventTitle)}</strong><small>${escapeHTML(b.reference)} · ${dateText(b.eventDate)}</small></div>
      <div class="record-detail"><span>${escapeHTML(b.name)}</span><small>${escapeHTML(b.email)}</small></div>
      <div class="record-detail"><span>${b.quantity} × ${escapeHTML(b.ticketType)} · ${money(b.total)}</span><small><span class="status ${b.status==="Cancelled"?"cancelled":""}">${b.status}</span></small></div>
      <div class="record-actions"><button data-view="${b.id}">Details</button>${b.status==="Confirmed"?`<button data-cancel="${b.id}">Cancel</button>`:""}<button data-delete="${b.id}">Delete</button></div></article>`).join(""):`<div class="empty-state">${bookings.length?"No records found for this search or filter.":"Your bookings will appear here after confirmation."}</div>`;
  }
  function escapeHTML(value){return String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));}
  function showMessage(text,error=false){$("formMessage").textContent=text;$("formMessage").className="message"+(error?" error":"");}
  function showToast(text){const toast=$("toast");toast.textContent=text;toast.classList.add("show");clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove("show"),2600);}
  function createReference(){return "ENC-"+Date.now().toString().slice(-7)+"-"+Math.floor(100+Math.random()*900);}
  function submitBooking(event){
    event.preventDefault();
    const eventId=$("eventSelect").value,concert=getEvent(eventId),type=$("ticketType").value,qty=Number($("quantity").value),name=$("customerName").value.trim(),email=$("customerEmail").value.trim();
    if(!concert){showMessage("Please select a valid concert.",true);return;}
    if(concert.date<new Date().toISOString().slice(0,10)){showMessage("This concert date has passed. Choose another event.",true);return;}
    if(!Number.isInteger(qty)||qty<1||qty>6){showMessage("Ticket quantity must be a whole number from 1 to 6.",true);return;}
    if(!concert.prices[type]){showMessage("Please select a valid ticket type.",true);return;}
    if(name.length<2){showMessage("Please enter a name with at least 2 characters.",true);return;}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){showMessage("Please enter a valid email address.",true);return;}
    const booking={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),reference:createReference(),eventId,eventTitle:concert.title,eventDate:concert.date,venue:concert.venue,ticketType:type,quantity:qty,name,email,total:totalFor(concert,type,qty),status:"Confirmed",createdAt:Date.now()};
    bookings.push(booking);
    if(!saveBookings()){bookings.pop();return;}
    $("bookingForm").reset();$("quantity").value=1;updatePrice();showMessage(`Booking confirmed! Reference: ${booking.reference}`);renderRecords();showToast("Your demo booking is saved.");$("records").scrollIntoView({behavior:"smooth"});
  }
  function bookingDetails(id){
    const b=bookings.find(item=>item.id===id);if(!b)return;
    alert(`BOOKING CONFIRMATION\\n\\nReference: ${b.reference}\\nConcert: ${b.eventTitle}\\nDate: ${dateText(b.eventDate)}\\nVenue: ${b.venue}\\nName: ${b.name}\\nTicket: ${b.quantity} × ${b.ticketType}\\nTotal: ${money(b.total)}\\nStatus: ${b.status}\\n\\nDemo only — no payment was taken.`);
  }
  function cancelBooking(id){
    const b=bookings.find(item=>item.id===id);if(!b||b.status!=="Confirmed")return;
    if(!confirm(`Cancel booking ${b.reference}?`))return;
    b.status="Cancelled";if(saveBookings()){renderRecords();showToast("Booking cancelled.");}
  }
  function deleteBooking(id){
    const b=bookings.find(item=>item.id===id);if(!b)return;
    if(!confirm(`Permanently delete record ${b.reference}?`))return;
    const previous=bookings;bookings=bookings.filter(item=>item.id!==id);
    if(saveBookings()){renderRecords();showToast("Record deleted.");}else bookings=previous;
  }

  $("eventGrid").addEventListener("click",e=>{const btn=e.target.closest("[data-book]");if(btn){ $("eventSelect").value=btn.dataset.book;updatePrice();$("booking").scrollIntoView({behavior:"smooth"});}});
  $("recordsList").addEventListener("click",e=>{const t=e.target;if(t.dataset.view)bookingDetails(t.dataset.view);if(t.dataset.cancel)cancelBooking(t.dataset.cancel);if(t.dataset.delete)deleteBooking(t.dataset.delete);});
  ["eventSearch","genreFilter"].forEach(id=>$(id).addEventListener(id==="eventSearch"?"input":"change",renderEvents));
  ["eventSelect","ticketType","quantity"].forEach(id=>$(id).addEventListener("input",updatePrice));
  ["recordSearch","statusFilter"].forEach(id=>$(id).addEventListener(id==="recordSearch"?"input":"change",renderRecords));
  $("bookingForm").addEventListener("submit",submitBooking);
  $("menuToggle").addEventListener("click",()=>$("topbar")?.classList.toggle("open"));
  const nav=document.querySelector(".topbar nav");$("menuToggle").addEventListener("click",()=>nav.classList.toggle("open"));nav.addEventListener("click",()=>nav.classList.remove("open"));
  renderEvents();renderEventOptions();renderRecords();updatePrice();
})();