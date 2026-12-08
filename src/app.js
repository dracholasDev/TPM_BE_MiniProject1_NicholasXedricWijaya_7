// app.js : "dirigen" aplikasi. Menghubungkan event dari user -> state -> tampilan.

import {
  addPlant, deletePlant, getPlantById, getPlants, getSeedPlants, setPlants, updatePlant, waterPlant,
} from "./data/state.js";
import { buildPlantData, filterPlants, getStats, validatePlantForm } from "./utils/helpers.js";
import { simulateLoadPlants, simulateQuickAction, simulateSavePlant } from "./utils/asyncSim.js";
import {
  clearFormErrors, fillForm, focusNameField, renderPlantList, renderStats, resetForm,
  setFormMode, setSubmitting, showFormErrors, showLoading, showMessage,
} from "./ui/render.js";

const form = document.querySelector("#plant-form");
const searchInput = document.querySelector("#search");
const statusFilter = document.querySelector("#status-filter");
const failureToggle = document.querySelector("#simulate-failure");

let editingId = null; // null = mode tambah, angka = sedang edit tanaman dengan id tsb
let isBusy = false;   // mencegah klik ganda saat proses async berjalan
const filters = { keyword: "", status: "all" };

const getNetworkOptions = () => ({ failNetwork: failureToggle.checked });

// Hitung ulang & gambar ulang seluruh tampilan dari state terbaru.
const refresh = () => {
  const allPlants = getPlants();
  renderStats(getStats(allPlants));
  renderPlantList(filterPlants(allPlants, filters), handlers, allPlants.length > 0);
};

// Pembungkus proses async: satu tempat untuk try...catch...finally.
const runTask = async (task) => {
  if (isBusy) {
    showMessage("Tunggu sebentar, proses sebelumnya belum selesai.", "info");
    return;
  }
  isBusy = true;
  try {
    await task();
  } catch (error) {
    showMessage(error.message, "error"); // error dari asyncSim ditampilkan ke user
  } finally {
    isBusy = false; // selalu dijalankan, berhasil maupun gagal
  }
};

const exitEditMode = () => {
  editingId = null;
  setFormMode(false);
  resetForm();
};

// ---------- Event handlers ----------
const handleSubmit = async (event) => {
  event.preventDefault(); // cegah halaman reload

  const values = Object.fromEntries(new FormData(form)); // { name: "...", category: "...", ... }
  const errors = validatePlantForm(values);
  if (Object.keys(errors).length > 0) {
    showFormErrors(errors);
    return;
  }
  clearFormErrors();

  const plantData = buildPlantData(values);
  const isEditing = editingId !== null;

  await runTask(async () => {
    setSubmitting(true);
    showMessage("Menyimpan data...", "info");
    try {
      await simulateSavePlant({ ...plantData, id: editingId }, getPlants(), getNetworkOptions());
      if (isEditing) updatePlant(editingId, plantData);
      else addPlant(plantData);

      showMessage(`"${plantData.name}" berhasil ${isEditing ? "diperbarui" : "ditambahkan"}.`, "success");
      exitEditMode();
      refresh();
    } finally {
      setSubmitting(false); // error dilempar ke runTask, tombol tetap dipulihkan
    }
  });
};

const handleEdit = (id) => {
  const plant = getPlantById(id);
  if (!plant) return;
  editingId = id;
  fillForm(plant);
  clearFormErrors();
  setFormMode(true);
  focusNameField();
};

const handleDelete = async (id) => {
  const plant = getPlantById(id);
  if (!plant || !window.confirm(`Hapus "${plant.name}" dari daftar?`)) return;

  await runTask(async () => {
    showMessage("Menghapus...", "info");
    await simulateQuickAction(getNetworkOptions());
    deletePlant(id);
    if (editingId === id) exitEditMode();
    refresh();
    showMessage(`"${plant.name}" dihapus.`, "success");
  });
};

const handleWater = async (id) => {
  const plant = getPlantById(id);
  if (!plant) return;

  await runTask(async () => {
    showMessage("Menyimpan penyiraman...", "info");
    await simulateQuickAction(getNetworkOptions());
    waterPlant(id);
    refresh();
    showMessage(`"${plant.name}" sudah disiram hari ini.`, "success");
  });
};

const handlers = { onEdit: handleEdit, onDelete: handleDelete, onWater: handleWater };

// ---------- Inisialisasi ----------
const init = async () => {
  resetForm();
  setFormMode(false);
  showLoading();

  try {
    const seedPlants = await simulateLoadPlants(getSeedPlants(), getNetworkOptions());
    setPlants(seedPlants);
  } catch (error) {
    showMessage(error.message, "error");
  }
  refresh();
};

form.addEventListener("submit", handleSubmit);
document.querySelector("#cancel-button").addEventListener("click", exitEditMode);
searchInput.addEventListener("input", () => { filters.keyword = searchInput.value; refresh(); });
statusFilter.addEventListener("change", () => { filters.status = statusFilter.value; refresh(); });

init();
