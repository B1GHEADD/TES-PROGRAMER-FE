<template>
  <div class="p-4 sm:p-6 min-h-screen bg-gray-50">
    <!-- Status Message Global -->
    <div
      v-if="statusMessage && !isModalOpen"
      :class="[
        isError
          ? 'bg-red-100 border-red-400 text-red-700'
          : 'bg-green-100 border-green-400 text-green-700',
        'border-l-4 p-4 rounded-lg mb-4 font-medium',
      ]"
      role="alert"
    >
      <p>{{ statusMessage }}</p>
    </div>

    <!-- Header & Logout Button -->
    <header
      class="bg-white shadow p-4 rounded-lg mb-6 flex flex-col sm:flex-row justify-between sm:items-center"
    >
      <div class="mb-3 sm:mb-0">
        <h1 class="text-2xl sm:text-3xl font-bold text-gray-800">
          Admin Travel Dashboard
        </h1>
        <p class="text-sm text-gray-600">Kelola Jadwal Perjalanan</p>
      </div>

      <!-- Tombol Aksi Admin -->
      <div class="flex space-x-2 w-full sm:w-auto mt-2 sm:mt-0 justify-end">
        <!-- TOMBOL LAPORAN PEMESANAN BARU -->
        <button
          @click="fetchReport"
          :disabled="reportLoading"
          class="py-2 px-4 bg-purple-600 text-white rounded-lg shadow hover:bg-purple-700 transition duration-150 w-full sm:w-auto disabled:opacity-50"
          title="Lihat Laporan Penjualan Seluruh User"
        >
          <span v-if="reportLoading">Memuat Laporan...</span>
          <span v-else>Laporan Penjualan</span>
        </button>
        <!-- Tombol Keluar (Logout) -->
        <button
          @click="logout"
          class="py-2 px-4 bg-red-500 text-white rounded-lg shadow hover:bg-red-600 transition duration-150 w-full sm:w-auto"
        >
          Keluar (Logout)
        </button>
      </div>
    </header>

    <!-- 🔥 SEKSI LAPORAN PEMESANAN (BARU) -->
    <section
      v-if="reportData.length > 0"
      class="mb-6 p-4 sm:p-6 bg-white shadow-xl rounded-xl"
    >
      <h2
        class="text-xl sm:text-2xl font-bold text-purple-700 mb-4 border-b pb-2"
      >
        Laporan Pemesanan Seluruh User ({{ reportData.length }} Invoices Paid)
      </h2>

      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th
                class="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                User ID
              </th>
              <th
                class="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Destinasi
              </th>
              <th
                class="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Qty
              </th>
              <th
                class="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Harga Satuan
              </th>
              <th
                class="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Total Item
              </th>
              <th
                class="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Tgl. Beli
              </th>
              <th
                class="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Tgl. Berangkat
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <template v-for="(invoice, index) in reportData" :key="invoice.id">
              <!-- Detail Item dari Invoice Detail (TAMPIL HANYA DETAIL ITEM) -->
              <tr
                v-for="(item, itemIndex) in invoice.items"
                :key="itemIndex"
                class="border-b border-gray-100 hover:bg-purple-50 transition"
              >
                <!-- 🔥 BARIS INI KINI MENAMPILKAN ID USER 🔥 -->
                <td class="px-3 py-2 whitespace-nowrap text-xs text-gray-600">
                  {{ invoice.user_id.substring(0, 8) }}...
                </td>

                <!-- Menggunakan properti item yang dikirim dari Controller -->
                <td
                  class="px-3 py-2 whitespace-nowrap text-sm text-gray-800 font-medium"
                >
                  {{ item.destination }}
                </td>
                <td class="px-3 py-2 whitespace-nowrap text-sm text-gray-800">
                  {{ item.quantity }}
                </td>
                <td class="px-3 py-2 whitespace-nowrap text-sm text-gray-800">
                  Rp {{ item.unit_price.toLocaleString("id-ID") }}
                </td>
                <td
                  class="px-3 py-2 whitespace-nowrap text-sm text-green-700 font-semibold"
                >
                  Rp
                  {{
                    (item.unit_price * item.quantity).toLocaleString("id-ID")
                  }}
                </td>
                <td class="px-3 py-2 whitespace-nowrap text-xs text-gray-500">
                  {{ formatDate(invoice.created_at) }}
                </td>
                <td class="px-3 py-2 whitespace-nowrap text-sm text-gray-800">
                  {{ formatDate(item.departure_date) }} |
                  {{ item.departure_time.substring(0, 5) }}
                </td>
              </tr>
              <!-- 🔥🔥 BARIS TOTAL INVOICE DIHAPUS DARI SINI 🔥🔥 -->
            </template>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Konten Utama: Daftar Perjalanan (CRUD) -->
    <main class="bg-white p-4 sm:p-6 rounded-lg shadow">
      <h2 class="text-lg sm:text-xl font-semibold mb-4 text-gray-700">
        Daftar Perjalanan ({{ travels.length }})
      </h2>

      <div v-if="dataLoading" class="text-center py-10 text-gray-500">
        Memuat data...
      </div>

      <div
        v-else-if="travels.length === 0"
        class="text-center py-10 text-gray-500 border border-dashed p-6 rounded-lg"
      >
        <p>
          Tidak ada data perjalanan. Tekan tombol **+** di pojok kanan bawah
          untuk menambahkan.
        </p>
      </div>

      <div v-else class="space-y-4">
        <div
          v-for="travel in travels"
          :key="travel.id"
          class="py-4 px-4 bg-white border border-gray-200 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center hover:shadow-lg transition duration-150"
        >
          <div class="flex-grow w-full sm:w-auto mb-3 sm:mb-0">
            <p class="text-lg font-bold text-indigo-600">
              {{ travel.destination }}
            </p>
            <p class="text-sm text-gray-500">
              {{ formatDate(travel.departure_date) }} ({{
                travel.departure_time.substring(0, 5)
              }}) | Kuota:
              {{ travel.passenger_quota }}
            </p>
            <span class="text-xl font-bold text-green-600 block mt-1">
              Rp
              {{
                travel.ticket_price
                  ? travel.ticket_price.toLocaleString("id-ID")
                  : 0
              }}
            </span>
          </div>

          <div class="flex space-x-2 w-full sm:w-auto mt-2 sm:mt-0">
            <button
              @click="openEditModal(travel)"
              class="py-1 px-3 bg-yellow-500 text-white text-sm rounded-lg hover:bg-yellow-600 transition w-1/2 sm:w-auto"
              title="Edit Paket"
            >
              Edit
            </button>
            <button
              @click="deleteTravel(travel.id, travel.destination)"
              class="py-1 px-3 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600 transition w-1/2 sm:w-auto"
              title="Hapus Paket"
            >
              Hapus
            </button>
          </div>
        </div>
      </div>
    </main>

    <button
      @click="openModal(false)"
      class="fixed bottom-6 right-6 w-14 h-14 bg-blue-600 text-white rounded-full shadow-xl hover:bg-blue-700 transition-all duration-300 transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-blue-300 z-50 group"
      title="Tambah Paket Baru"
    >
      <svg
        class="w-full h-full p-3 group-hover:rotate-45 transition duration-300"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M12 4v16m8-8H4"
        ></path>
      </svg>
    </button>

    <!-- Modal Tambah/Edit -->
    <div
      v-if="isModalOpen"
      class="fixed inset-0 bg-gray-900 bg-opacity-70 flex items-center justify-center z-50 p-4"
      @click.self="closeModal"
    >
      <div
        class="bg-white p-6 sm:p-8 rounded-xl shadow-2xl w-full max-w-lg relative transition-all duration-300 transform scale-100 opacity-100 max-h-[90vh] overflow-y-auto"
      >
        <button
          @click="closeModal"
          class="absolute top-3 right-3 text-gray-400 hover:text-red-500 transition"
        >
          <svg
            class="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M6 18L18 6M6 6l12 12"
            ></path>
          </svg>
        </button>

        <h2 class="text-2xl font-bold mb-6 text-gray-800 border-b pb-2">
          {{ isEditMode ? "Edit Paket Perjalanan" : "Tambah Perjalanan Baru" }}
        </h2>

        <form @submit.prevent="submitForm" class="space-y-4">
          <div>
            <label
              for="destination"
              class="block text-sm font-medium text-gray-700"
              >Destinasi:</label
            >
            <input
              type="text"
              id="destination"
              v-model="formData.destination"
              required
              class="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2 border focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                for="departure_date"
                class="block text-sm font-medium text-gray-700"
                >Tanggal Keberangkatan:</label
              >
              <input
                type="date"
                id="departure_date"
                v-model="formData.departure_date"
                required
                class="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2 border focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label
                for="departure_time"
                class="block text-sm font-medium text-gray-700"
                >Waktu Keberangkatan:</label
              >
              <input
                type="time"
                id="departure_time"
                v-model="formData.departure_time"
                required
                class="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2 border focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                for="passenger_quota"
                class="block text-sm font-medium text-gray-700"
                >Kuota Penumpang:</label
              >
              <input
                type="number"
                id="passenger_quota"
                v-model.number="formData.passenger_quota"
                min="1"
                required
                class="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2 border focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label
                for="ticket_price"
                class="block text-sm font-medium text-gray-700"
                >Harga Tiket (Rp):</label
              >
              <input
                type="number"
                id="ticket_price"
                v-model.number="formData.ticket_price"
                min="1000"
                required
                class="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2 border focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          <div
            v-if="modalStatusMessage"
            :class="[
              modalIsError
                ? 'text-red-600 bg-red-50'
                : 'text-green-600 bg-green-50',
              'text-sm p-2 rounded',
            ]"
          >
            {{ modalStatusMessage }}
          </div>

          <div class="pt-4">
            <button
              type="submit"
              :disabled="isSubmitting"
              :class="[
                isEditMode
                  ? 'bg-blue-600 hover:bg-blue-700'
                  : 'bg-green-600 hover:bg-green-700',
                'w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 transition duration-150 ease-in-out disabled:opacity-50',
              ]"
            >
              <span v-if="!isSubmitting">
                {{ isEditMode ? "Simpan Perubahan" : "Simpan Perjalanan" }}
              </span>
              <span v-else>Menyimpan...</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";

const router = useRouter();

// 1. STATE REAKTIF
const isModalOpen = ref(false);
const isEditMode = ref(false);
const currentEditingId = ref(null);
const travels = ref([]);
const statusMessage = ref("");
const modalStatusMessage = ref("");
const isError = ref(false);
const modalIsError = ref(false);
const isSubmitting = ref(false);
const dataLoading = ref(true);

// NEW STATE FOR REPORT
const reportData = ref([]);
const reportLoading = ref(false);

// Data Form (Digunakan untuk Tambah dan Edit)
const formData = reactive({
  destination: "",
  departure_date: "",
  departure_time: "",
  passenger_quota: null,
  ticket_price: null,
});

// --- INISIALISASI & OTENTIKASI (TIDAK BERUBAH) ---
onMounted(() => {
  const token = localStorage.getItem("travel_admin_token");
  const userRole = localStorage.getItem("user_role");

  if (!token || userRole !== "admin") {
    statusMessage.value = "Akses ditolak. Anda harus login sebagai Admin.";
    router.push("/");
    return;
  }
  axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  fetchTravels();
});

// --- UTILITY ---
const formatDate = (isoDateString) => {
  // Hanya mengambil bagian YYYY-MM-DD
  const datePart = isoDateString ? isoDateString.substring(0, 10) : "";
  if (datePart) {
    const [year, month, day] = datePart.split("-");
    // Mengubah format YYYY-MM-DD menjadi DD/MM/YYYY
    return `${day}/${month}/${year}`;
  }
  return "";
};

// 2. FUNGSI UTAMA

// Buka modal dengan mode dinamis (isEdit = true/false)
const openModal = (isEdit = false) => {
  isEditMode.value = isEdit;
  if (!isEdit) {
    // Jika mode Tambah, reset form dan ID
    resetForm();
    currentEditingId.value = null;
  }
  isModalOpen.value = true;
};

const closeModal = () => {
  isModalOpen.value = false;
  modalStatusMessage.value = "";
  modalIsError.value = false;
  resetForm();
  currentEditingId.value = null;
};

const resetForm = () => {
  formData.destination = "";
  formData.departure_date = "";
  formData.departure_time = "";
  formData.passenger_quota = null;
  formData.ticket_price = null;
  modalStatusMessage.value = "";
  modalIsError.value = false;
};

const fetchTravels = async () => {
  dataLoading.value = true;
  statusMessage.value = "";
  isError.value = false;

  try {
    const response = await axios.get("/api/travels");
    travels.value = response.data.data;
    statusMessage.value = "Data berhasil dimuat.";
  } catch (error) {
    console.error("Gagal mengambil data travels:", error);
    statusMessage.value =
      "Gagal memuat data perjalanan. Cek token atau CORS BE.";
    isError.value = true;
  } finally {
    dataLoading.value = false;
  }
};

const addTravelPackage = async () => {
  modalStatusMessage.value = "";
  modalIsError.value = false;
  isSubmitting.value = true;

  try {
    const payload = {
      destination: formData.destination,
      departure_date: formData.departure_date,
      departure_time: formData.departure_time + ":00",
      passenger_quota: formData.passenger_quota,
      ticket_price: formData.ticket_price,
    };

    const response = await axios.post("/api/travels", payload);

    statusMessage.value = `✅ Paket ${response.data.data.destination} berhasil ditambahkan!`;
    isError.value = false;

    // Pastikan list diperbarui dengan data baru
    fetchTravels();

    resetForm();
    closeModal();
  } catch (error) {
    handleApiError(error);
  } finally {
    isSubmitting.value = false;
  }
};

// 3. FUNGSI UNTUK EDIT DAN DELETE (CRUD)

// FUNGSI BARU: Mengisi form dengan data paket yang akan diedit
const openEditModal = (travel) => {
  currentEditingId.value = travel.id;

  // Mengisi formData dengan data paket
  formData.destination = travel.destination;
  // Memastikan format tanggal YYYY-MM-DD
  formData.departure_date = travel.departure_date.substring(0, 10);
  // Memastikan format waktu H:i
  formData.departure_time = travel.departure_time.substring(0, 5);
  formData.passenger_quota = travel.passenger_quota;
  formData.ticket_price = travel.ticket_price;

  openModal(true); // Buka modal dalam mode Edit
};

// FUNGSI BARU: Mengirim permintaan PATCH untuk UPDATE
const updateTravelPackage = async () => {
  modalStatusMessage.value = "";
  modalIsError.value = false;
  isSubmitting.value = true;

  try {
    const payload = {
      destination: formData.destination,
      departure_date: formData.departure_date,
      departure_time: formData.departure_time + ":00",
      passenger_quota: formData.passenger_quota,
      ticket_price: formData.ticket_price,
    };

    // Panggilan API PATCH ke /api/travels/{id}
    const response = await axios.patch(
      `/api/travels/${currentEditingId.value}`,
      payload
    );

    statusMessage.value = `✅ Paket ${response.data.data.destination} berhasil diperbarui!`;
    isError.value = false;

    // Refresh list data
    fetchTravels();

    closeModal();
  } catch (error) {
    handleApiError(error);
  } finally {
    isSubmitting.value = false;
  }
};

// FUNGSI BARU: Mengirim permintaan DELETE
const deleteTravel = async (id, destination) => {
  // Mengganti konfirmasi default dengan modal khusus di aplikasi nyata
  // NOTE: confirm() tidak digunakan dalam konteks imersif, menggunakan logic if/return
  if (
    !confirm(
      `Apakah Anda yakin ingin menghapus paket perjalanan ke ${destination}?`
    )
  ) {
    return;
  }

  statusMessage.value = "";
  isError.value = false;

  try {
    await axios.delete(`/api/travels/${id}`);
    statusMessage.value = `✅ Paket ${destination} berhasil dihapus!`;
    isError.value = false;

    // Hapus dari array secara reaktif tanpa refresh penuh
    travels.value = travels.value.filter((t) => t.id !== id);
  } catch (error) {
    console.error("Gagal menghapus paket:", error);
    statusMessage.value = `❌ Gagal menghapus paket. Cek log server.`;
    isError.value = true;
  }
};

// FUNGSI UTAMA SUBMIT: Mengarahkan ke Add atau Update
const submitForm = () => {
  if (isEditMode.value) {
    updateTravelPackage();
  } else {
    addTravelPackage();
  }
};

// FUNGSI BANTUAN UNTUK HANDLING ERROR API (Diambil dari logika sebelumnya)
const handleApiError = (error) => {
  modalIsError.value = true;

  if (error.response) {
    if (error.response.status === 401 || error.response.status === 403) {
      modalStatusMessage.value =
        "❌ Akses Ditolak: Token tidak valid/kedaluwarsa. Mengalihkan...";
      setTimeout(() => router.push("/"), 1500);
    } else if (error.response.status === 422) {
      const errors = error.response.data.errors;
      const firstError = Object.values(errors).flat()[0];
      modalStatusMessage.value = `❌ Validasi Gagal: ${firstError}`;
      console.error("Detail Validasi:", errors);
    } else {
      modalStatusMessage.value = `❌ Error Server ${error.response.status}: Cek log Laravel Anda.`;
    }
  } else {
    modalStatusMessage.value =
      "❌ Koneksi Gagal. Pastikan server Laravel berjalan dan CORS diizinkan.";
    console.error("Network Error/CORS:", error);
  }
};

const logout = () => {
  localStorage.removeItem("travel_admin_token");
  localStorage.removeItem("user_role");
  axios.defaults.headers.common["Authorization"] = "";
  router.push("/");
};

// 4. FUNGSI LAPORAN PENJUALAN BARU
const fetchReport = async () => {
  reportLoading.value = true;
  reportData.value = []; // Clear previous report

  if (!isError.value) {
    statusMessage.value = "";
  }

  try {
    // ASUMSI: Rute /api/orders/report sudah dikonfigurasi di BE
    const response = await axios.get("/api/orders/report");

    // Data yang dikembalikan sudah dimuat dengan relasi (user, details, travel)
    reportData.value = response.data.data;
    statusMessage.value = `✅ Laporan berhasil dimuat. Total ${reportData.value.length} invoice PAID.`;
    isError.value = false;
  } catch (error) {
    console.error("Gagal memuat laporan:", error.response || error);
    let msg =
      "❌ Gagal memuat laporan. Pastikan rute '/api/orders/report' ada dan Anda terotentikasi sebagai Admin.";
    if (error.response && error.response.status === 403) {
      msg = "❌ Akses ditolak. Harap periksa token Admin.";
    }
    statusMessage.value = msg;
    isError.value = true;
    reportData.value = [];
  } finally {
    reportLoading.value = false;
  }
};
</script>
