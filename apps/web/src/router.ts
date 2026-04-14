import { createRouter, createWebHistory } from "vue-router";
import CreateDisputeView from "./views/CreateDisputeView.vue";
import DisputeDetailView from "./views/DisputeDetailView.vue";
import HomeView from "./views/HomeView.vue";
import SetupView from "./views/SetupView.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: HomeView },
    { path: "/setup", component: SetupView },
    { path: "/create", component: CreateDisputeView },
    { path: "/disputes/:id", component: DisputeDetailView }
  ]
});
