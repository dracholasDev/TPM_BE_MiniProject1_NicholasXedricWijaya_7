// asyncSim.js : simulasi "server" memakai Promise + setTimeout.
// Di minggu depan, fungsi-fungsi ini akan diganti dengan request ke REST API / database asli.

export const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Dasar semua simulasi: tunggu sebentar, lalu (opsional) gagal.
const simulateRequest = async (ms, { failNetwork = false } = {}) => {
  await delay(ms);
  if (failNetwork) {
    // throw di dalam fungsi async = Promise ditolak (rejected),
    // dan akan ditangkap oleh try...catch di pemanggil.
    throw new Error("Koneksi ke server terputus. Coba lagi.");
  }
};

export const simulateLoadPlants = async (plants, options) => {
  await simulateRequest(1200, options);
  return plants;
};

// "Server" menolak nama tanaman yang kembar.
export const simulateSavePlant = async (plant, existingPlants, options) => {
  await simulateRequest(800, options);
  const isDuplicate = existingPlants.some(
    (item) => item.id !== plant.id && item.name.toLowerCase() === plant.name.toLowerCase()
  );
  if (isDuplicate) throw new Error(`Tanaman "${plant.name}" sudah ada di daftar.`);
  return plant;
};

// Dipakai untuk hapus dan siram (aksi cepat).
export const simulateQuickAction = (options) => simulateRequest(500, options);
