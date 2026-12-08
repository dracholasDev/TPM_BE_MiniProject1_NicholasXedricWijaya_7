// helpers.js : fungsi-fungsi "murni" (input -> output, tanpa menyentuh DOM atau state).

const MS_PER_DAY = 1000 * 60 * 60 * 24;

// ---------- Tanggal ----------
export const getToday = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};

// Date -> "2026-12-06" (format yang dipakai <input type="date">)
export const toDateString = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

// "2026-12-06" -> Date (pakai destructuring array)
export const parseDateString = (dateString) => {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day);
};

export const addDays = (date, days) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

export const formatDate = (dateString) =>
  parseDateString(dateString).toLocaleDateString("id-ID", {
    day: "numeric", month: "short", year: "numeric",
  });

// ---------- Logika jadwal siram ----------
// Menghitung kapan tanaman harus disiram lagi dan berapa hari lagi.
export const getWateringInfo = ({ lastWatered, wateringInterval }) => {
  const nextDate = addDays(parseDateString(lastWatered), wateringInterval);
  const daysLeft = Math.round((nextDate - getToday()) / MS_PER_DAY);
  return { nextDate: toDateString(nextDate), daysLeft, needsWater: daysLeft <= 0 };
};

export const describeDaysLeft = (daysLeft) => {
  if (daysLeft < 0) return `Telat ${Math.abs(daysLeft)} hari`;
  if (daysLeft === 0) return "Siram hari ini";
  return `${daysLeft} hari lagi`;
};

// Persentase "isi air" untuk meter di kartu (0-100)
export const getWaterLevel = (daysLeft, interval) =>
  Math.max(0, Math.min(100, Math.round((daysLeft / interval) * 100)));

// ---------- Form ----------
// Mengubah nilai mentah form (semua string) jadi data yang rapi.
export const buildPlantData = ({ name, category, location, wateringInterval, lastWatered, notes }) => ({
  name: name.trim(),
  category,
  location,
  wateringInterval: Number(wateringInterval),
  lastWatered,
  notes: notes.trim(),
});

// Mengembalikan object error, contoh: { name: "Nama wajib diisi." }. Kosong = valid.
export const validatePlantForm = ({ name, category, location, wateringInterval, lastWatered, notes }) => {
  const errors = {};
  const trimmedName = name.trim();

  if (!trimmedName) errors.name = "Nama tanaman wajib diisi.";
  else if (trimmedName.length < 2) errors.name = "Nama minimal 2 karakter.";
  else if (trimmedName.length > 40) errors.name = "Nama maksimal 40 karakter.";

  if (!category) errors.category = "Pilih kategori tanaman.";
  if (!location) errors.location = "Pilih lokasi tanaman.";

  const interval = Number(wateringInterval);
  if (wateringInterval === "") errors.wateringInterval = "Isi jarak hari penyiraman.";
  else if (!Number.isInteger(interval) || interval < 1 || interval > 60) {
    errors.wateringInterval = "Isi bilangan bulat antara 1 sampai 60.";
  }

  if (!lastWatered) errors.lastWatered = "Pilih tanggal terakhir disiram.";
  else if (parseDateString(lastWatered) > getToday()) {
    errors.lastWatered = "Tanggal tidak boleh di masa depan.";
  }

  if (notes.length > 120) errors.notes = "Catatan maksimal 120 karakter.";
  return errors;
};

// ---------- Filter & statistik ----------
export const filterPlants = (plants, { keyword, status }) =>
  plants.filter((plant) => {
    const matchName = plant.name.toLowerCase().includes(keyword.trim().toLowerCase());
    const { needsWater } = getWateringInfo(plant);
    const matchStatus =
      status === "all" || (status === "needs-water" ? needsWater : !needsWater);
    return matchName && matchStatus;
  });

export const getStats = (plants) => {
  const needWater = plants.filter((plant) => getWateringInfo(plant).needsWater).length;
  return { total: plants.length, needWater, healthy: plants.length - needWater };
};
