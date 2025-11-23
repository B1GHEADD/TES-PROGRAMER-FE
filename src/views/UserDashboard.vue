<template>
  <div class="p-4 sm:p-8 min-h-screen bg-gray-50">
    <header
      class="bg-white shadow p-4 sm:p-6 rounded-xl mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center"
    >
      <div>
        <h1 class="text-3xl font-extrabold text-indigo-700">
          Temukan Paket Perjalanan Anda
        </h1>
        <p class="text-gray-500 mt-1">
          Pilih destinasi impian Anda dan tambahkan ke keranjang.
        </p>
      </div>

      <div class="mt-4 sm:mt-0 flex flex-wrap justify-end gap-2">
        <button
          @click="openOrdersModal"
          :disabled="!isUserLoggedIn"
          class="py-2 px-3 sm:px-4 bg-yellow-600 text-white rounded-lg shadow transition relative hover:bg-yellow-700 disabled:bg-yellow-400 disabled:cursor-not-allowed text-sm flex-grow sm:flex-grow-0"
          :title="
            isUserLoggedIn
              ? 'Lihat Riwayat Pemesanan'
              : 'Harap Login untuk melihat riwayat'
          "
        >
          <svg
            class="w-5 h-5 inline-block mr-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
            ></path>
          </svg>
          Riwayat
        </button>

        <button
          @click="openCartModal"
          class="py-2 px-3 sm:px-4 bg-indigo-600 text-white rounded-lg shadow hover:bg-indigo-700 transition relative text-sm flex-grow sm:flex-grow-0"
        >
          <svg
            class="w-5 h-5 inline-block mr-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4z"
            ></path>
          </svg>
          Keranjang ({{ cartItems.length }})
          <span
            v-if="cartItems.length > 0"
            class="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full"
            >{{ cartItems.length }}</span
          >
        </button>

        <button
          v-if="isUserLoggedIn"
          @click="handleLogout"
          class="py-2 px-3 sm:px-4 bg-red-500 text-white rounded-lg shadow hover:bg-red-600 transition text-sm flex-grow sm:flex-grow-0"
        >
          <svg
            class="w-5 h-5 inline-block mr-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
            ></path>
          </svg>
          Keluar
        </button>
      </div>
    </header>

    <div
      v-if="statusMessage"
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

    <main class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-if="dataLoading"
        class="md:col-span-2 lg:col-span-3 text-center py-12"
      >
        <div
          class="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500 mx-auto mb-3"
        ></div>
        <p class="text-gray-600">Memuat paket perjalanan...</p>
      </div>

      <div
        v-else-if="travels.length === 0"
        class="md:col-span-2 lg:col-span-3 text-center py-16 text-gray-500 border border-dashed p-6 rounded-lg bg-white"
      >
        <p class="text-lg font-medium">
          Maaf, saat ini belum ada paket perjalanan yang tersedia.
        </p>
      </div>

      <div
        v-for="travel in travels"
        :key="travel.id"
        class="bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden flex flex-col"
      >
        <div class="p-6 flex-grow">
          <h3 class="text-2xl font-bold text-gray-800 mb-4 border-b pb-2">
            🌍 {{ travel.destination }}
          </h3>
          <div class="space-y-2 text-sm text-gray-600">
            <div class="flex items-center">
              <svg
                class="w-4 h-4 text-indigo-500 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                ></path>
              </svg>
              <span
                >Berangkat: **{{ formatDate(travel.departure_date) }}** | **{{
                  travel.departure_time.substring(0, 5)
                }}**</span
              >
            </div>
            <div class="flex items-center">
              <svg
                class="w-4 h-4 text-indigo-500 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M17 20h5v-5a1 1 0 00-1-1h-4a1 1 0 00-1 1v5zM12 10a5 5 0 11-10 0 5 5 0 0110 0zM12 10v6m0 0l-3-3m3 3l3-3"
                ></path>
              </svg>
              <span
                >Kuota Tersisa:
                <span
                  :class="{
                    'text-red-500 font-bold': travel.passenger_quota <= 5,
                    'font-semibold text-base': travel.passenger_quota > 5,
                  }"
                  >{{ travel.passenger_quota }}</span
                ></span
              >
            </div>
          </div>
        </div>

        <div class="p-6 bg-gray-50 border-t flex justify-between items-center">
          <span class="text-xl sm:text-2xl font-extrabold text-green-600">
            Rp
            {{
              travel.ticket_price
                ? travel.ticket_price.toLocaleString("id-ID")
                : 0
            }}
          </span>

          <button
            @click="addToCart(travel)"
            :disabled="isItemInCart(travel.id) || travel.passenger_quota <= 0"
            :class="[
              isItemInCart(travel.id)
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700',
              travel.passenger_quota <= 0 ? '!bg-red-500' : '',
              'py-2 px-4 text-white rounded-lg shadow transition duration-150 text-sm font-medium disabled:opacity-70',
            ]"
            :title="
              travel.passenger_quota <= 0
                ? 'Kuota Habis'
                : 'Tambahkan ke Keranjang'
            "
          >
            <span v-if="travel.passenger_quota <= 0">Kuota Habis</span>
            <span v-else-if="isItemInCart(travel.id)">Sudah di Keranjang</span>
            <span v-else>+ Tambahkan ke Keranjang</span>
          </button>
        </div>
      </div>
    </main>

    <div
      v-if="isCartModalOpen"
      class="fixed inset-0 bg-gray-900 bg-opacity-70 flex items-center justify-center z-50 p-4"
      @click.self="closeCartModal"
    >
      <div
        class="bg-white p-6 sm:p-8 rounded-xl shadow-2xl w-full max-w-lg relative transition-all duration-300 transform scale-100 opacity-100 max-h-[90vh] overflow-y-auto"
      >
        <button
          @click="closeCartModal"
          class="absolute top-3 right-3 text-gray-400 hover:text-red-500 transition"
        >
          <svg
            class="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M6 18L18 6M6 6l12 12"
            ></path>
          </svg>
        </button>

        <h2 class="text-2xl font-bold mb-6 text-indigo-700 border-b pb-2">
          Keranjang Belanja Anda
        </h2>

        <div v-if="cartItems.length > 0" class="space-y-4">
          <div
            v-for="item in cartItems"
            :key="item.id"
            class="flex justify-between items-center p-3 bg-indigo-50 rounded-lg shadow-sm"
          >
            <div>
              <p class="font-semibold text-gray-800">{{ item.destination }}</p>
              <p class="text-sm text-green-600">
                Rp {{ item.ticket_price.toLocaleString("id-ID") }}
              </p>
            </div>
            <button
              @click="removeFromCart(item.id, item.destination)"
              class="text-red-500 hover:text-red-700 transition p-1"
              title="Hapus dari Keranjang"
            >
              <svg
                class="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3"
                ></path>
              </svg>
            </button>
          </div>

          <div class="pt-4 border-t mt-4">
            <div
              class="flex justify-between font-bold text-lg mb-4 text-gray-800"
            >
              <span>Total Pembayaran:</span>
              <span class="text-green-700"
                >Rp {{ calculateTotal().toLocaleString("id-ID") }}</span
              >
            </div>

            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-2"
                >Pilih Metode Pembayaran</label
              >
              <select
                v-model="selectedPaymentMethod"
                class="w-full p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="Bank_Transfer">Transfer Bank</option>
                <option value="GOPAY">GOPAY</option>
                <option value="OVO">OVO</option>
              </select>
            </div>

            <button
              @click="createOrder"
              :disabled="isProcessing"
              class="w-full py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition disabled:bg-green-400"
              title="Lanjutkan ke Pembayaran"
            >
              <span v-if="isProcessing">Memproses Order...</span>
              <span v-else>Lanjutkan Pembayaran</span>
            </button>
          </div>
        </div>

        <div v-else class="text-center py-8 text-gray-500">
          <p class="text-lg">
            Keranjang belanja Anda kosong. Mulai pilih paket!
          </p>
        </div>
      </div>
    </div>

    <div
      v-if="isOrdersModalOpen"
      class="fixed inset-0 bg-gray-900 bg-opacity-70 flex items-center justify-center z-50 p-4"
      @click.self="closeOrdersModal"
    >
      <div
        class="bg-white p-6 sm:p-8 rounded-xl shadow-2xl w-full max-w-lg relative transition-all duration-300 transform scale-100 opacity-100 max-h-[90vh] overflow-y-auto"
      >
        <button
          @click="closeOrdersModal"
          class="absolute top-3 right-3 text-gray-400 hover:text-red-500 transition"
        >
          <svg
            class="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M6 18L18 6M6 6l12 12"
            ></path>
          </svg>
        </button>

        <h2 class="text-2xl font-bold mb-6 text-yellow-700 border-b pb-2">
          Riwayat Pemesanan Anda
        </h2>

        <div v-if="ordersLoading" class="text-center py-8">
          <div
            class="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500 mx-auto mb-3"
          ></div>
          <p class="text-gray-600">Memuat riwayat...</p>
        </div>

        <div v-else-if="userOrders.length > 0" class="space-y-4">
          <div
            v-for="order in userOrders"
            :key="order.id"
            class="p-4 border-l-4 border-yellow-500 bg-yellow-50 rounded-lg shadow-sm"
          >
            <p class="font-bold text-gray-800">
              Tujuan: {{ order.destination }}
            </p>
            <p class="text-sm text-gray-600">
              Tanggal Pesan: {{ formatDate(order.order_date) }}
              <!-- 🔥🔥 PERBAIKAN DI TEMPLATE MODAL RIWAYAT 🔥🔥 -->
              <span
                v-if="order.departure_date"
                class="block mt-1 text-xs text-gray-700 font-medium"
              >
                Berangkat: {{ formatDate(order.departure_date) }}
                <!-- ✅ KODE AMAN: Pastikan string waktu ada dan panjangnya cukup sebelum dipotong -->
                <span
                  v-if="
                    order.departure_time && order.departure_time.length >= 5
                  "
                >
                  | {{ order.departure_time.substring(0, 5) }}</span
                >
              </span>
            </p>
            <p class="text-sm font-semibold text-green-700">
              Total: Rp {{ order.total_price.toLocaleString("id-ID") }}
            </p>
            <span
              class="bg-green-200 text-green-800 text-xs font-medium px-2 py-0.5 rounded-full mt-1 inline-block"
            >
              {{ order.status }}
            </span>
          </div>
        </div>

        <div v-else class="text-center py-8 text-gray-500">
          <p class="text-lg">Anda belum memiliki riwayat pemesanan.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";

// PENTING: INISIALISASI ROUTER
const router = useRouter();

// 1. STATE REAKTIF
const travels = ref([]);
const dataLoading = ref(true);
const ordersLoading = ref(false);
const statusMessage = ref("");
const isError = ref(false);
const cartItems = ref([]);
const isCartModalOpen = ref(false);
const isOrdersModalOpen = ref(false);
const userOrders = ref([]);
const userToken = ref(null);
const currentUserId = ref(null);
// State untuk metode pembayaran dan loading
const selectedPaymentMethod = ref("Bank_Transfer"); // Default
const isProcessing = ref(false);

// Computed untuk Cek Login
const isUserLoggedIn = computed(() => !!userToken.value);

// --- UTILITY ---
const formatDate = (isoDateString) => {
  const datePart = isoDateString ? isoDateString.substring(0, 10) : "";
  if (datePart) {
    const [year, month, day] = datePart.split("-");
    // Mengubah format YYYY-MM-DD menjadi DD/MM/YYYY
    return `${day}/${month}/${year}`;
  }
  return "";
};

// 2. FUNGSI AUTH DAN SESI (checkSession Disesuaikan)
const checkSession = () => {
  const token = localStorage.getItem("user_token");
  userToken.value = token;

  // ASUMSI: ID disimpan dengan kunci 'user_id'
  const user = JSON.parse(localStorage.getItem("user_id"));
  const userId = user ? user.id : null; // Cek keberadaan objek user sebelum mengambil id

  currentUserId.value = userId ? parseInt(userId) : null;

  if (token && userId) {
    axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    delete axios.defaults.headers.common["Authorization"];
    currentUserId.value = null;
  }
};

const handleLogout = () => {
  localStorage.removeItem("user_token");
  localStorage.removeItem("user_id");
  localStorage.removeItem("travel_admin_token");

  userToken.value = null;
  currentUserId.value = null;
  userOrders.value = [];
  cartItems.value = [];
  delete axios.defaults.headers.common["Authorization"];

  statusMessage.value = "Berhasil Keluar. Mengalihkan ke halaman login...";
  isError.value = false;

  setTimeout(() => {
    router.push("/");
  }, 1000);
};

// 3. FUNGSI FETCH DATA (tetap sama)
const fetchTravels = async () => {
  dataLoading.value = true;
  statusMessage.value = "";
  isError.value = false;

  try {
    const response = await axios.get("/api/travels");
    travels.value = response.data.data;
    statusMessage.value = "Daftar paket travel berhasil dimuat.";
  } catch (error) {
    console.error("Gagal mengambil data travels:", error);
    statusMessage.value =
      "❌ Gagal memuat data perjalanan. Pastikan server backend berjalan dan rute /api/travels bersifat PUBLIK.";
    isError.value = true;
  } finally {
    dataLoading.value = false;
  }
};

// 🔥 REVISI KRITIS: Fungsi fetchUserOrders disederhanakan untuk mengambil properti root dari BE
const fetchUserOrders = async () => {
  ordersLoading.value = true;
  if (!userToken.value) {
    userOrders.value = [];
    ordersLoading.value = false;
    return;
  }

  try {
    // API seharusnya sudah memfilter status 'paid' dan user_id di BE
    const response = await axios.get("/api/orders");

    // Ambil data langsung dari response.data.data (tidak perlu filter lagi di FE)
    const ordersFromApi = response.data.data;

    // 🔥🔥 Perbaikan Mapping: Ambil properti langsung yang sudah diformat oleh Controller Laravel.
    userOrders.value = ordersFromApi.map((order) => ({
      id: order.id,
      // Mengambil properti 'destination' yang sudah dibuat di root level Controller Laravel
      destination: order.destination || "Multi-Item Order",
      order_date: order.order_date,
      total_price: order.total_price,
      status: order.status,
      // 🔥🔥🔥 TAMBAHAN: Ambil Tanggal Keberangkatan dan Waktu dari BE
      departure_date: order.departure_date,
      departure_time: order.departure_time,
    }));

    ordersLoading.value = false;
    statusMessage.value = "Riwayat pemesanan berhasil dimuat.";
    isError.value = false;
    setTimeout(() => {
      statusMessage.value = "";
    }, 3000);
  } catch (error) {
    console.error("Gagal memuat orders:", error);
    ordersLoading.value = false;
    // Jika error terjadi di sini, kemungkinan masalah Model/Relasi yang belum teratasi di BE
    statusMessage.value =
      "❌ Gagal memuat riwayat pemesanan. Periksa log server untuk error Model/Relasi.";
    isError.value = true;
  }
};

// 4. FUNGSI MODAL (tetap sama)
const openCartModal = () => {
  isCartModalOpen.value = true;
  if (!isError.value) {
    statusMessage.value = "";
  }
};

const closeCartModal = () => {
  isCartModalOpen.value = false;
};

const openOrdersModal = () => {
  if (!isUserLoggedIn.value) {
    statusMessage.value =
      "Silakan Login terlebih dahulu untuk melihat riwayat pemesanan. (Token tidak ditemukan).";
    isError.value = true;
    return;
  }
  isOrdersModalOpen.value = true;
  fetchUserOrders();
  if (!isError.value) {
    statusMessage.value = "";
  }
};

const closeOrdersModal = () => {
  isOrdersModalOpen.value = false;
};

// 5. FUNGSI KERANJANG & CHECKOUT (tetap sama)

const isItemInCart = (travelId) => {
  return cartItems.value.some((item) => item.id === travelId);
};

const addToCart = (travel) => {
  if (isItemInCart(travel.id)) return;
  if (travel.passenger_quota <= 0) {
    statusMessage.value = `❌ Maaf, paket ke ${travel.destination} sudah habis kuota.`;
    isError.value = true;
    return;
  }
  cartItems.value.push(travel);
  statusMessage.value = `✅ Paket ${travel.destination} berhasil ditambahkan ke keranjang!`;
  isError.value = false;
  setTimeout(() => {
    statusMessage.value = "";
  }, 3000);
};

const removeFromCart = (travelId, destination) => {
  cartItems.value = cartItems.value.filter((item) => item.id !== travelId);
  statusMessage.value = `🗑️ Paket ${destination} berhasil dihapus dari keranjang.`;
  isError.value = false;
  setTimeout(() => {
    statusMessage.value = "";
  }, 3000);
};

const calculateTotal = () => {
  return cartItems.value.reduce((total, item) => total + item.ticket_price, 0);
};

// 5A. FUNGSI MEMBUAT ORDER/INVOICE (tetap sama)
const createOrder = async () => {
  if (cartItems.value.length === 0) {
    statusMessage.value = "Keranjang kosong.";
    isError.value = true;
    closeCartModal();
    return;
  }

  if (!isUserLoggedIn.value) {
    statusMessage.value = "❌ Harap Login sebelum melanjutkan Pembayaran!";
    isError.value = true;
    return;
  }

  isProcessing.value = true;

  const formattedCartItems = cartItems.value.map((item) => ({
    travel_id: item.id,
    quantity: 1,
  }));

  const payload = {
    cart_items: formattedCartItems,
    payment_method: selectedPaymentMethod.value, // Menggunakan pilihan user
  };

  try {
    console.log("Request POST /api/orders dengan payload:", payload);

    // PANGGIL ENDPOINT ORDER BARU
    const orderResponse = await axios.post("/api/orders", payload);

    const orderData = orderResponse.data;
    const invoiceId = orderData.invoice_id;
    const totalAmount = orderData.total;

    // Jika order berhasil dibuat, LANJUT KE PEMBAYARAN
    await processPayment(invoiceId, totalAmount);
  } catch (error) {
    handleApiError(error);
    isProcessing.value = false;
  }
};

// 5B. 🔥 REVISI: FUNGSI MEMPROSES PEMBAYARAN (POST /api/process-payment)
const processPayment = async (invoiceId, totalAmount) => {
  try {
    const paymentPayload = {
      invoice_id: invoiceId,
      payment_method: selectedPaymentMethod.value,
    };

    console.log(
      "Request POST /api/process-payment dengan payload:",
      paymentPayload
    );

    // PANGGIL ENDPOINT PEMBAYARAN
    const paymentResponse = await axios.post(
      "/api/process-payment",
      paymentPayload
    );

    // Sukses: Reset state lokal
    cartItems.value = [];
    closeCartModal();

    statusMessage.value = `🎉 Pembayaran sukses! Invoice #${invoiceId} lunas dengan total Rp ${totalAmount.toLocaleString(
      "id-ID"
    )}.`;
    isError.value = false;
    isProcessing.value = false;

    // 🔥 TAMBAHAN: MEREFRESH HALAMAN SETELAH 2 DETIK
    setTimeout(() => {
      window.location.reload();
    }, 2000);
  } catch (error) {
    handleApiError(error, "Gagal memproses pembayaran (Langkah 2).");
    isProcessing.value = false;
  }
};

// FUNGSI UTILITY BARU: Menangani Error API (tetap sama)
const handleApiError = (error, defaultMsg = "Gagal memproses. Coba lagi.") => {
  console.error("Gagal API:", error.response || error);
  let errorMessage = defaultMsg;

  if (error.response && error.response.data) {
    // Error 422 dari validasi Laravel (misalnya kuota/metode pembayaran)
    if (error.response.data.errors) {
      const serverErrors = error.response.data.errors;
      const firstErrorKey = Object.keys(serverErrors)[0];
      errorMessage = `❌ Validasi Gagal: ${serverErrors[firstErrorKey][0]}`;
    } else if (error.response.data.message) {
      errorMessage = `❌ ${error.response.data.message}`;
    } else {
      errorMessage = `❌ Error Status ${error.response.status}.`;
    }
  }

  statusMessage.value = errorMessage;
  isError.value = true;
  closeCartModal();
};

// --- INISIALISASI ---
onMounted(() => {
  checkSession();
  fetchTravels();
});
</script>
