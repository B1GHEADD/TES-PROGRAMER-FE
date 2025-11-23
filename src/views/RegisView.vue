<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-100">
    <div class="max-w-lg w-full p-8 bg-white rounded-xl shadow-2xl">
      <h2 class="text-3xl font-extrabold text-gray-900 text-center mb-8">
        Buat Akun Baru
      </h2>
      <form @submit.prevent="handleRegister" class="space-y-6">
        <div>
          <label for="name" class="block text-sm font-medium text-gray-700">
            Nama Lengkap
          </label>
          <div class="mt-1">
            <input
              id="name"
              name="name"
              type="text"
              v-model="name"
              required
              class="appearance-none block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
              placeholder="Masukkan nama Anda"
            />
          </div>
        </div>

        <div>
          <label for="email" class="block text-sm font-medium text-gray-700">
            Alamat Email
          </label>
          <div class="mt-1">
            <input
              id="email"
              name="email"
              type="email"
              v-model="email"
              required
              class="appearance-none block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
              placeholder="anda@contoh.com"
            />
          </div>
        </div>

        <div>
          <label for="password" class="block text-sm font-medium text-gray-700">
            Kata Sandi
          </label>
          <div class="mt-1">
            <input
              id="password"
              name="password"
              type="password"
              v-model="password"
              required
              minlength="6"
              class="appearance-none block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
              placeholder="Minimal 6 karakter"
            />
          </div>
        </div>

        <!-- Link Kembali -->
        <div class="flex justify-end text-sm">
          <a
            href="#"
            @click.prevent="goBack"
            class="font-medium text-indigo-600 hover:text-indigo-500 transition duration-150"
          >
            Kembali ke Login
          </a>
        </div>

        <div>
          <button
            type="submit"
            :disabled="isLoading"
            class="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-md text-base font-semibold text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 transition duration-150"
          >
            <span v-if="!isLoading">Mendaftar</span>
            <span v-else>Memproses...</span>
          </button>
        </div>

        <!-- Status Message Display -->
        <div
          v-if="statusMessage"
          :class="[
            isSuccess
              ? 'text-green-600 border-green-200 bg-green-50'
              : 'text-red-600 border-red-200 bg-red-50',
            'p-3 mt-4 text-sm font-medium rounded-lg border text-center',
          ]"
        >
          {{ statusMessage }}
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";

const router = useRouter();

// Form state
const name = ref("");
const email = ref("");
const password = ref("");

// UI state
const isLoading = ref(false); // Added for button control
const statusMessage = ref(null);
const isSuccess = ref(false);

const handleRegister = async () => {
  statusMessage.value = null;
  isLoading.value = true;

  try {
    // === PERBAIKAN PATH KRITIS DI SINI ===
    // Menggunakan "/api/register" agar sesuai dengan route Laravel
    const response = await axios.post("/api/register", {
      name: name.value,
      email: email.value,
      password: password.value,
      // CATATAN: Pastikan server backend Anda memberikan role default 'user'
    });

    isSuccess.value = true;
    statusMessage.value =
      "Registrasi berhasil! Anda akan dialihkan ke halaman Login.";

    // Setelah berhasil, alihkan ke halaman login setelah jeda
    setTimeout(() => {
      router.push("/");
    }, 1500); // Tunggu 1.5 detik agar user sempat membaca pesan sukses
  } catch (err) {
    isSuccess.value = false;

    if (err.response) {
      // Menangani error validasi 422 (Unprocessable Entity) dari Laravel
      if (err.response.status === 422 && err.response.data.errors) {
        statusMessage.value =
          "Validasi Gagal: " +
          Object.values(err.response.data.errors).flat().join(". ");
      } else {
        // Menangani error umum (seperti CORS, 404, 500)
        statusMessage.value =
          "Registrasi Gagal. Cek koneksi atau konfigurasi CORS Anda.";
        console.error("Error Response:", err.response);
      }
    } else {
      // Menangani error jaringan atau CORS
      statusMessage.value =
        "Kesalahan Jaringan. Pastikan backend Anda berjalan dan CORS diizinkan.";
      console.error("Network Error:", err);
    }
  } finally {
    isLoading.value = false;
  }
};

const goBack = () => {
  router.push("/"); // Kembali ke halaman Login
};
</script>
