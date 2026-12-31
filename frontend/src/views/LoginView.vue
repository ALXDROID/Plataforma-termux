
<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { guardarSesion } from '../stores/auth'

const router = useRouter()
const route = useRoute()

const email = ref(route.query.email || '')
// const email = ref('')
const password = ref('')
const cargando = ref(false)
const error = ref('')

async function iniciarSesion() {
  error.value = ''

  if (!email.value.trim() || !password.value) {
    error.value = 'Ingresa tu correo y contraseña.'
    return
  }

  cargando.value = true

  try {
    const respuesta = await fetch('/api/clientes/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: email.value.trim(),
        password: password.value
      })
    })

    const datos = await respuesta.json()

    if (!respuesta.ok) {
      throw new Error(datos.error || 'No fue posible iniciar sesión.')
    }

    guardarSesion({
      token: datos.token,
      cliente: datos.cliente
    })

    router.push('/mis-pedidos')

  } catch (err) {
    error.value = err.message || 'Error de conexión con el servidor.'
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <main class="login-container">
    <section class="login-card">
      <h1>Bienvenido</h1>
      <p>Inicia sesión en tu cuenta</p>

      <form @submit.prevent="iniciarSesion">
        <label for="email">Correo electrónico</label>
        <input
          id="email"
          v-model="email"
          type="email"
          placeholder="tu@correo.cl"
          autocomplete="email"
          required
        >

        <label for="password">Contraseña</label>
        <input
          id="password"
          v-model="password"
          type="password"
          placeholder="Tu contraseña"
          autocomplete="current-password"
          required
        >

        <p v-if="error" class="error">
          {{ error }}
        </p>

        <button type="submit" :disabled="cargando">
          {{ cargando ? 'Ingresando...' : 'Iniciar sesión' }}
        </button>
        <RouterLink to="/recuperar-password" class="recuperar-link">
    ¿Olvidaste tu contraseña?
</RouterLink>
      </form>
      <p class="registro-link">
  ¿Todavía no tienes cuenta?
  <RouterLink to="/registro">Regístrate aquí</RouterLink>
</p>
    </section>
  </main>
</template>

<style scoped>
.login-container {
  min-height: 75vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 30px 16px;
}

.login-card {
  width: 100%;
  max-width: 420px;
  padding: 32px;
  border-radius: 16px;
  background: #17243b;
  color: white;
  box-shadow: 0 10px 35px rgba(0, 0, 0, 0.25);
}

.login-card h1 {
  margin: 0 0 8px;
  font-size: 28px;
}

.login-card p {
  color: #b8c5d9;
}

.login-card form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 25px;
}

.login-card label {
  font-size: 14px;
  font-weight: 600;
}

.login-card input {
  padding: 13px;
  border: 1px solid #40516b;
  border-radius: 8px;
  background: #0e192b;
  color: white;
  font-size: 15px;
}

.login-card button {
  margin-top: 12px;
  padding: 14px;
  border: none;
  border-radius: 8px;
  background: #2878f0;
  color: white;
  font-weight: bold;
  cursor: pointer;
}

.login-card button:disabled {
  opacity: 0.6;
  cursor: wait;
}

.login-card .error {
  color: #ff8585;
  font-size: 14px;
}
.registro-link {
  margin-top: 22px;
  text-align: center;
  color: #b8c5d9;
  font-size: 14px;
}

.registro-link a {
  color: #70b8ff;
  text-decoration: none;
}

.registro-link a:hover {
  text-decoration: underline;
}
.recuperar-link {
    display: block;
    margin-top: 15px;
    text-align: center;
    color: #333;
    text-decoration: none;
    font-size: 14px;
}

.recuperar-link:hover {
    text-decoration: underline;
}
</style>
