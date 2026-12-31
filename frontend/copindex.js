import { createRouter, createWebHistory } from 'vue-router'

import HomeView from '../views/HomeView.vue'
import StoreView from '../views/StoreView.vue'
import ProductView from '../views/ProductView.vue'
import CartView from '../views/CartView.vue'


const routes = [
  {
    path: '/',
    name: 'inicio',
    component: HomeView
  },
  {
    path: '/tienda',
    name: 'tienda',
    component: StoreView
  },
  {
  path: '/tienda/:id',
  name: 'producto',
  component: ProductView
},
{
  path: '/carrito',
  name: 'carrito',
  component: CartView
}
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
