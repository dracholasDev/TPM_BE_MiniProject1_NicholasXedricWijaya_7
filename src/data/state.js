// state.js : satu-satunya tempat data tanaman disimpan (in-memory) dan diubah.
// File ini TIDAK tahu apa-apa tentang DOM / tampilan.

import { addDays, getToday, toDateString } from "../utils/helpers.js";

let plants = [];
let nextId = 1;

// Data contoh. Tanggal dibuat relatif terhadap hari ini supaya demo selalu relevan.
export const getSeedPlants = () => {
  const daysAgo = (n) => toDateString(addDays(getToday(), -n));
  return [
    { name: "Monstera", category: "Tanaman hias daun", location: "Dalam ruangan", wateringInterval: 7, lastWatered: daysAgo(9), notes: "Suka cahaya tidak langsung." },
    { name: "Lidah buaya", category: "Sukulen", location: "Balkon", wateringInterval: 10, lastWatered: daysAgo(3), notes: "" },
    { name: "Kemangi", category: "Herbal", location: "Balkon", wateringInterval: 2, lastWatered: daysAgo(2), notes: "Petik daun tiap minggu." },
    { name: "Mawar merah", category: "Bunga", location: "Halaman", wateringInterval: 3, lastWatered: daysAgo(1), notes: "" },
  ];
};

// Mengisi state dengan daftar tanaman, sekaligus memberi id unik pada tiap item.
export const setPlants = (list) => {
  plants = list.map((plant) => ({ ...plant, id: nextId++ }));
};

// Mengembalikan salinan supaya kode luar tidak bisa mengubah array asli secara tidak sengaja.
export const getPlants = () => [...plants];

export const getPlantById = (id) => plants.find((plant) => plant.id === id);

// CREATE
export const addPlant = (data) => {
  const plant = { id: nextId++, ...data };
  plants.push(plant);
  return plant;
};

// UPDATE: findIndex untuk mencari posisi, lalu ganti item dengan spread operator.
export const updatePlant = (id, changes) => {
  const index = plants.findIndex((plant) => plant.id === id);
  if (index === -1) return null;
  plants[index] = { ...plants[index], ...changes };
  return plants[index];
};

// DELETE: filter membuat array baru tanpa item yang dihapus.
export const deletePlant = (id) => {
  plants = plants.filter((plant) => plant.id !== id);
};

export const waterPlant = (id) => updatePlant(id, { lastWatered: toDateString(getToday()) });
