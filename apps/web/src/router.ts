import { createRouter, createWebHistory } from "vue-router";
import CreateDisputeView from "./views/CreateDisputeView.vue";
import DisputeDetailView from "./views/DisputeDetailView.vue";
import HomeView from "./views/HomeView.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: HomeView },
    { path: "/create", component: CreateDisputeView },
    { path: "/disputes/:id", component: DisputeDetailView }
  ]
});
