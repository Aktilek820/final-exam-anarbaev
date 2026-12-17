// Business rules only: no page code here.
const PRICE_PER_NIGHT = 3000; // som per guest
const DISCOUNT_NIGHTS = 7;
const DISCOUNT = 0.10;
const SUMMER_RATE = 1.5;

// Special rule: July and August cost 1.5 times more (by check-in date)
function isSummer(checkIn) {
  const month = Number(checkIn.split("-")[1]);
  return month === 7 || month === 8;
}

function calcPrice(nights, guests, checkIn) {
  let price = nights * PRICE_PER_NIGHT * guests;
  if (nights >= DISCOUNT_NIGHTS) price = price * (1 - DISCOUNT);
  if (isSummer(checkIn)) price = price * SUMMER_RATE;
  return Math.round(price);
}

// Returns an error text, or "" if the booking is correct
function validateBooking(b) {
  if (!b.guest.trim()) return "Enter the guest name.";
  if (!Number.isInteger(b.room) || b.room < 1 || b.room > 5) return "Room must be 1 to 5.";
  if (!b.check_in) return "Choose the check-in date.";
  if (!Number.isInteger(b.nights) || b.nights < 1) return "Nights must be a whole number, 1 or more.";
  if (!Number.isInteger(b.guests) || b.guests < 1) return "Guests must be a whole number, 1 or more.";
  return "";
}

function isRoomTaken(bookings, room, checkIn) {
  return bookings.some(b => b.room === room && b.check_in === checkIn);
}

function sortByDate(bookings) {
  return [...bookings].sort((a, b) => a.check_in.localeCompare(b.check_in) || a.room - b.room);
}

function totalIncome(bookings) {
  return bookings.reduce((sum, b) => sum + calcPrice(b.nights, b.guests, b.check_in), 0);
}
