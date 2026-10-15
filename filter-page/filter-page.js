// Essentials Hub Filter Page
// CMSC 447 - Principles of Software Engineering
// Section 6 Team 5

// Get today's date
const today = new Date();
today.setHours(0,0,0,0);
let currentYear = today.getFullYear(); // get the year
let currentMonth = today.getMonth(); // get the month

let start = null;
let end = null;
let hovering = null;
let isOpen = false;

// Get information from the HTML
const chartTrigger = document.getElementById("chart-button");
const calendarTrigger = document.getElementById("date-range-button");
const chartOption = document.getElementById("chart-option");
const dateRangeOption = document.getElementById("date-range-option");
const calendar = document.getElementById("calendar");
const monthFirst = document.getElementById("month-name-1");
const monthSecond = document.getElementById("month-name-2");
const daysFirst = document.getElementById("days-1");
const daysSecond = document.getElementById("days-2");

// Opens the calendar dropdown
function open() {
    isOpen = true;
    calendar.classList.add("open");
    dateRangeOption.classList.add("open");
    calendarTrigger.classList.add("open");
}

// Closes the calendar dropdown
function close() {
    isOpen = false;
    calendar.classList.remove("open");
    dateRangeOption.classList.remove("open");
    calendarTrigger.classList.remove("open");
    hovering = null;
}

calendarTrigger.addEventListener("click", ()=>{isOpen ? close() : open()});