import { createRouter, createWebHistory } from "vue-router";
import LoginView from "../views/LoginView.vue";
import RegisView from "../views/RegisView.vue";
import AdminDashboard from "@/views/AdminDashboard.vue";
import UserDashboard from "@/views/UserDashboard.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "login",
      component: LoginView,
    },
    {
      path: "/regis",
      name: "regis",
      component: RegisView,
    },
    {
      path: "/admin-dash",
      name: "admin-dash",
      component: AdminDashboard,
    },
    {
      path: "/user-dash",
      name: "user-dash",
      component: UserDashboard,
    },
  ],
});

export default router;
