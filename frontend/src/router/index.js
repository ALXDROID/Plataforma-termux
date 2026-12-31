import { createRouter, createWebHistory } from 'vue-router'
import CheckoutView from '../views/CheckoutView.vue'
import HomeView from '../views/HomeView.vue'
import StoreView from '../views/StoreView.vue'
import ProductView from '../views/ProductView.vue'
import CartView from '../views/CartView.vue'
import LoginView from '../views/LoginView.vue'
import RegistroView from '../views/RegistroView.vue'
import MisPedidosView from '../views/MisPedidosView.vue'
import { estaAutenticado } from '../stores/auth'
import RestablecerPasswordView from '../views/RestablecerPasswordView.vue'
import RecuperarPasswordView from '../views/RecuperarPasswordView.vue'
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
},
{
  path: '/checkout',
  name: 'checkout',
  component: CheckoutView
},
{
  path: '/login',
  name: 'login',
  component: LoginView
},
{
  path: '/registro',
  name: 'registro',
  component: RegistroView
},
{
  path: '/mis-pedidos',
  name: 'mis-pedidos',
  component: MisPedidosView
},
{
  path: '/mis-pedidos',
  name: 'mis-pedidos',
  component: MisPedidosView,
  meta: { requiereAuth: true }
},
{
    path: '/perfil',
    name: 'perfil',
    component: () => import('../views/PerfilView.vue'),
    meta: { requiereAuth: true }
},
{
    path: '/restablecer-password',
    name: 'RestablecerPassword',
    component: RestablecerPasswordView
},
{
    path: '/recuperar-password',
    name: 'RecuperarPassword',
    component: RecuperarPasswordView
}
]

/* const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router */
const router = createRouter({
  history: createWebHistory(),
  routes
})

// Protección de rutas privadas
router.beforeEach((to, from, next) => {

  if (to.meta.requiereAuth && !estaAutenticado.value) {
    return next('/login')
  }

  next()
})

export default router