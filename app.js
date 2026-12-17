// Paste your values here. Only the publishable (anon) key!
const SUPABASE_URL = "PASTE_PROJECT_URL";
const SUPABASE_KEY = "PASTE_PUBLISHABLE_KEY";

const $ = id => document.getElementById(id);
let db = null;
let bookings = [];

function show(el, text, type = "") {
  el.textContent = text;
  el.className = type;
}

function readForm() {
  return {
    guest: $("guest").value.trim(),
    room: Number($("room").value),
    check_in: $("check_in").value,
    nights: Number($("nights").value),
    guests: Number($("guests").value)
  };
}

function updatePreview() {
  const b = readForm();
  const ready = b.check_in && b.nights >= 1 && b.guests >= 1;
  $("preview").textContent = ready ? `Price: ${calcPrice(b.nights, b.guests, b.check_in)} som` : "";
}

function render() {
  $("list").innerHTML = "";
  for (const b of sortByDate(bookings)) {
    const li = document.createElement("li");
    li.textContent = `${b.check_in}, room ${b.room}: ${b.guest}. Nights: ${b.nights}, guests: ${b.guests}. ${calcPrice(b.nights, b.guests, b.check_in)} som`;
    $("list").append(li);
  }
  $("total").textContent = `Total income: ${totalIncome(bookings)} som`;
  show($("state"), bookings.length ? "" : "No bookings yet. Add the first one.");
}

async function load() {
  try {
    db = db || supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
    const { data, error } = await db.from("bookings").select("*");
    if (error) throw error;
    bookings = data;
    render();
    return true;
  } catch (e) {
    show($("state"), "Could not load bookings: " + e.message, "error");
    return false;
  }
}

$("form").addEventListener("input", updatePreview);

$("form").addEventListener("submit", async event => {
  event.preventDefault();
  const b = readForm();
  const problem = validateBooking(b);
  if (problem) return show($("message"), problem, "error");

  $("save").disabled = true;
  show($("message"), "Saving…");
  try {
    if (!(await load())) throw new Error("No connection to the database.");
    if (isRoomTaken(bookings, b.room, b.check_in)) {
      throw new Error("This room is already booked on this date.");
    }
    const { error } = await db.from("bookings").insert(b);
    if (error) throw new Error(error.code === "23505" ? "This room is already booked on this date." : error.message);
    $("form").reset();
    updatePreview();
    show($("message"), "Booking saved.", "success");
    await load();
  } catch (e) {
    show($("message"), e.message, "error");
  } finally {
    $("save").disabled = false;
  }
});

load();
