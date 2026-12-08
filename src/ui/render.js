// render.js : semua urusan tampilan (DOM). Tidak menyimpan atau mengubah data.
// Keamanan: teks dari user SELALU dimasukkan lewat textContent (bukan innerHTML),
// sehingga kode berbahaya seperti <script> hanya tampil sebagai teks biasa (anti DOM-based XSS).

import {
  describeDaysLeft, formatDate, getToday, getWaterLevel, getWateringInfo, toDateString,
} from "../utils/helpers.js";

const $ = (selector) => document.querySelector(selector);

const elements = {
  list: $("#plant-list"),
  form: $("#plant-form"),
  formTitle: $("#form-title"),
  submitButton: $("#submit-button"),
  cancelButton: $("#cancel-button"),
  message: $("#message"),
  statTotal: $("#stat-total"),
  statLate: $("#stat-late"),
  statOk: $("#stat-ok"),
};

const FIELDS = ["name", "category", "location", "wateringInterval", "lastWatered", "notes"];
let submitLabel = "Simpan tanaman";
let messageTimer;

// Pembantu kecil untuk membuat elemen: createElement + className + textContent
const createEl = (tag, className, text) => {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
};

const createButton = (label, className, ariaLabel, onClick) => {
  const button = createEl("button", `btn ${className}`, label);
  button.type = "button";
  button.setAttribute("aria-label", ariaLabel);
  button.addEventListener("click", onClick);
  return button;
};

// ---------- Statistik ----------
export const renderStats = ({ total, needWater, healthy }) => {
  elements.statTotal.textContent = total;
  elements.statLate.textContent = needWater;
  elements.statOk.textContent = healthy;
};

// ---------- Daftar tanaman ----------
const createPlantCard = (plant, { onEdit, onDelete, onWater }) => {
  const { id, name, category, location, wateringInterval, notes } = plant;
  const { nextDate, daysLeft } = getWateringInfo(plant);
  const statusClass = daysLeft < 0 ? "late" : daysLeft === 0 ? "today" : "ok";

  const card = createEl("li", "plant-card");

  const head = createEl("div", "plant-card__head");
  head.append(createEl("h3", "", name), createEl("span", `status status--${statusClass}`, describeDaysLeft(daysLeft)));

  const meta = createEl("p", "plant-card__meta", `${category} di ${location.toLowerCase()}`);
  const schedule = createEl("p", "", `Disiram tiap ${wateringInterval} hari. Siram berikutnya ${formatDate(nextDate)}.`);

  const meter = createEl("div", "meter");
  meter.setAttribute("aria-hidden", "true");
  const fill = createEl("div", "meter__fill");
  fill.style.width = `${getWaterLevel(daysLeft, wateringInterval)}%`;
  meter.append(fill);

  card.append(head, meta, schedule, meter);
  if (notes) card.append(createEl("p", "plant-card__notes", notes));

  const actions = createEl("div", "plant-card__actions");
  actions.append(
    createButton("Siram sekarang", "btn--water", `Siram ${name} sekarang`, () => onWater(id)),
    createButton("Edit", "", `Edit ${name}`, () => onEdit(id)),
    createButton("Hapus", "btn--danger", `Hapus ${name}`, () => onDelete(id))
  );
  card.append(actions);
  return card;
};

export const renderPlantList = (plants, handlers, hasAnyPlant) => {
  elements.list.replaceChildren(); // kosongkan daftar tanpa innerHTML

  if (plants.length === 0) {
    const text = hasAnyPlant
      ? "Tidak ada tanaman yang cocok dengan pencarianmu."
      : "Belum ada tanaman. Isi formulir untuk menambah tanaman pertamamu.";
    elements.list.append(createEl("li", "empty", text));
    return;
  }

  const cards = plants.map((plant) => createPlantCard(plant, handlers));
  elements.list.append(...cards);
};

export const showLoading = () => {
  elements.list.replaceChildren(createEl("li", "empty", "Memuat data tanaman..."));
};

// ---------- Pesan ----------
export const showMessage = (text, type = "info") => {
  elements.message.hidden = false;
  elements.message.className = `message message--${type}`;
  elements.message.textContent = text;
  clearTimeout(messageTimer);
  if (type !== "info") {
    messageTimer = setTimeout(() => { elements.message.hidden = true; }, 4000);
  }
};

// ---------- Form ----------
export const showFormErrors = (errors) => {
  FIELDS.forEach((field) => {
    const message = errors[field] || "";
    $(`#error-${field}`).textContent = message;
    elements.form.elements[field].setAttribute("aria-invalid", message ? "true" : "false");
  });
  const firstInvalid = FIELDS.find((field) => errors[field]);
  if (firstInvalid) elements.form.elements[firstInvalid].focus();
};

export const clearFormErrors = () => showFormErrors({});

export const resetForm = () => {
  elements.form.reset();
  const today = toDateString(getToday());
  elements.form.elements.lastWatered.value = today;
  elements.form.elements.lastWatered.max = today;
  clearFormErrors();
};

export const fillForm = (plant) => {
  FIELDS.forEach((field) => { elements.form.elements[field].value = plant[field]; });
};

export const setFormMode = (isEditing) => {
  elements.formTitle.textContent = isEditing ? "Ubah tanaman" : "Tambah tanaman";
  submitLabel = isEditing ? "Simpan perubahan" : "Simpan tanaman";
  elements.submitButton.textContent = submitLabel;
  elements.cancelButton.hidden = !isEditing;
};

export const setSubmitting = (isSubmitting) => {
  elements.submitButton.disabled = isSubmitting;
  elements.submitButton.textContent = isSubmitting ? "Menyimpan..." : submitLabel;
};

export const focusNameField = () => {
  elements.form.scrollIntoView({ behavior: "smooth", block: "start" });
  elements.form.elements.name.focus();
};
