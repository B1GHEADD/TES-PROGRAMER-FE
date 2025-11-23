<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-100">
    <div class="max-w-md w-full p-6 bg-white rounded-xl shadow-2xl">
      <h2 class="text-3xl font-extrabold text-gray-900 text-center mb-6">
        Login
      </h2>
      <form @submit.prevent="handleLogin" class="space-y-6">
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
              class="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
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
              class="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              placeholder="Masukkan kata sandi"
            />
          </div>
        </div>

        <div class="flex justify-end text-sm">
          <a
            href="#"
            @click.prevent="goToRegister"
            class="font-medium text-indigo-600 hover:text-indigo-500 transition duration-150"
          >
            Registrasi
          </a>
        </div>

        <div>
          <button
            type="submit"
            :disabled="isLoading"
            class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
          >
            <span v-if="!isLoading">Masuk</span>
            <span v-else>Memproses...</span>
          </button>
        </div>

        <div
          v-if="statusMessage"
          :class="[
            isSuccess ? 'text-green-600' : 'text-red-600',
            'text-sm text-center font-medium',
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
const email = ref("");
const password = ref("");
const statusMessage = ref(null);
const isSuccess = ref(false);
const isLoading = ref(false);

const handleLogin = async () => {
  statusMessage.value = null;
  isLoading.value = true;

  // Bersihkan token lama (opsional tapi baik untuk mencegah konflik)
  localStorage.removeItem("user_token");
  localStorage.removeItem("travel_admin_token");
  localStorage.removeItem("user_role");

  try {
    const response = await axios.post("/api/login", {
      email: email.value,
      password: password.value,
    });

    // Extracting token and user data from the server response
    const { access_token: token, user } = response.data;

    // Assuming 'user' object has the 'role' property
    const userRole = user ? user.role : "user";

    // 1. Logika Penyimpanan Token Berdasarkan Peran (REVISI DI SINI)
    let tokenKey;
    if (userRole === "admin") {
      // Jika Admin, simpan ke kunci Admin (untuk dashboard admin yang dilindungi)
      tokenKey = "travel_admin_token";
    } else {
      // Jika User biasa, simpan ke kunci User (untuk otorisasi pembayaran)
      tokenKey = "user_token";
    }

    localStorage.setItem(tokenKey, token);
    localStorage.setItem("user_role", userRole); // Tetap simpan role
    localStorage.setItem("user_id", JSON.stringify(user));

    // 2. Setting the Authorization header globally (menggunakan token apa pun itu)
    axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;

    isSuccess.value = true;
    statusMessage.value = "Login berhasil! Mengalihkan...";

    // Role-Based Redirection Logic
    if (userRole === "admin") {
      router.push("/admin-dash"); // Redirect Admin
    } else {
      router.push("/user-dash"); // Redirect User
    }
  } catch (err) {
    isSuccess.value = false;

    if (err.response) {
      if (err.response.status === 401) {
        statusMessage.value = "Email atau kata sandi salah.";
      } else if (err.response.data && err.response.data.message) {
        statusMessage.value = err.response.data.message;
      } else {
        statusMessage.value = "Login Gagal. Terjadi kesalahan pada server.";
        console.error("Error Response:", err.response);
      }
    } else {
      statusMessage.value =
        "Login Gagal. Cek koneksi internet Anda atau alamat API.";
      console.error("Network Error:", err);
    }
  } finally {
    isLoading.value = false;
  }
};

const goToRegister = () => {
  router.push("/regis");
};
</script>
