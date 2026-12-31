
<script setup>
import { cantidadCarrito } from '../stores/carrito'
import {
  cliente,
  estaAutenticado,
  cerrarSesion
} from '../stores/auth'
import { useRouter } from 'vue-router'

const router = useRouter()

function salir() {
  cerrarSesion()
  router.push('/')
}
</script>

<template>
  <nav class="navbar">
    <RouterLink to="/" class="marca">
      PLATAFORMA<span>.</span>
    </RouterLink>

    <div class="enlaces">
      <RouterLink to="/">Inicio</RouterLink>
      <RouterLink to="/tienda">Tienda</RouterLink>
      <a href="#" @click.prevent>Aprendizaje</a>
      <a href="#" @click.prevent>Comunidad</a>
    </div>

    <div class="acciones">
      <RouterLink to="/carrito" class="carrito">
        <span>Carrito</span>
        <span class="contador">{{ cantidadCarrito }}</span>
      </RouterLink>

      <template v-if="estaAutenticado">
        <!-- <RouterLink to="/mis-pedidos" class="cuenta">
          {{ cliente?.nombre || 'Mi cuenta' }}
        </RouterLink> -->
<RouterLink to="/perfil" class="cuenta">
    {{ cliente?.nombre || 'Mi perfil' }}
</RouterLink>
        <button class="salir" @click="salir">
          Salir
        </button>
      </template>

      <RouterLink
        v-else
        to="/login"
        class="login"
      >
        Iniciar sesión
      </RouterLink>
    </div>
  </nav>
</template>

<style scoped>
.navbar {
  min-height: 75px;
  padding: 0 8%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 25px;
  background: #10182b;
  border-bottom: 1px solid #293650;
  color: white;
}

.marca {
  font-size: 20px;
  font-weight: 800;
  color: white;
  text-decoration: none;
  letter-spacing: 1px;
  white-space: nowrap;
}

.marca span {
  color: #70b8ff;
}

.enlaces,
.acciones {
  display: flex;
  align-items: center;
  gap: 20px;
}

.enlaces a,
.cuenta,
.login {
  color: #aeb9ce;
  text-decoration: none;
  font-size: 14px;
}

.enlaces a:hover,
.enlaces a.router-link-active,
.cuenta:hover,
.login:hover {
  color: #70b8ff;
}

.carrito {
  display: flex;
  align-items: center;
  gap: 10px;
  color: white;
  text-decoration: none;
  font-size: 14px;
}

.contador {
  min-width: 25px;
  height: 25px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #70b8ff;
  color: #0b1020;
  font-weight: bold;
}

.salir {
  padding: 9px 14px;
  border: 1px solid #40516b;
  border-radius: 7px;
  background: transparent;
  color: white;
  cursor: pointer;
}

.salir:hover {
  background: #263750;
}

.login {
  padding: 10px 15px;
  border-radius: 7px;
  background: #2878f0;
  color: white;
}

@media (max-width: 850px) {
  .navbar {
    padding: 18px 5%;
    flex-wrap: wrap;
  }

  .enlaces {
    order: 3;
    width: 100%;
    justify-content: space-between;
    gap: 10px;
  }

  .acciones {
    gap: 12px;
  }
}

@media (max-width: 500px) {
  .acciones {
    flex-wrap: wrap;
    justify-content: flex-end;
  }

  .cuenta {
    max-width: 100px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
