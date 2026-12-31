
<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const nombre = ref('')
const email = ref('')
const telefono = ref('')
const password = ref('')
const confirmarPassword = ref('')

const cargando = ref(false)
const error = ref('')
const mensaje = ref('')

async function registrarCliente() {
  error.value = ''
  mensaje.value = ''

  if (
    !nombre.value.trim() ||
    !email.value.trim() ||
    !password.value
  ) {
    error.value = 'Completa todos los campos obligatorios.'
    return
  }

  if (password.value.length < 8) {
    error.value = 'La contraseña debe tener al menos 8 caracteres.'
    return
  }

  if (password.value !== confirmarPassword.value) {
    error.value = 'Las contraseñas no coinciden.'
    return
  }

  cargando.value = true

  try {
    const respuesta = await fetch('/api/clientes/registro', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        nombre: nombre.value.trim(),
        email: email.value.trim(),
        telefono: telefono.value.trim(),
        password: password.value
      })
    })

    const datos = await respuesta.json()

    if (!respuesta.ok) {
      throw new Error(
        datos.error || 'No fue posible crear la cuenta.'
      )
    }

    mensaje.value = '¡Cuenta creada correctamente!'

    setTimeout(() => {
      router.push({
        path: '/login',
        query: { email: email.value.trim() }
      })
    }, 1200)

  } catch (err) {
    error.value = err.message || 'Error de conexión con el servidor.'
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <main class="registro-container">
    <section class="registro-card">
      <h1>Crear una cuenta</h1>
      <p>Únete a nuestra plataforma.</p>

      <form @submit.prevent="registrarCliente">
        <label for="nombre">Nombre completo</label>
        <input
          id="nombre"
          v-model="nombre"
          type="text"
          autocomplete="name"
          placeholder="Tu nombre"
          required
        >

        <label for="email">Correo electrónico</label>
        <input
          id="email"
          v-model="email"
          type="email"
          autocomplete="email"
          placeholder="tu@correo.cl"
          required
        >

        <label for="telefono">Teléfono</label>
        <input
          id="telefono"
          v-model="telefono"
          type="tel"
          autocomplete="tel"
          placeholder="912345678"
        >

        <label for="password">Contraseña</label>
        <input
          id="password"
          v-model="password"
          type="password"
          autocomplete="new-password"
          placeholder="Mínimo 8 caracteres"
          required
        >

        <label for="confirmar">Confirmar contraseña</label>
        <input
          id="confirmar"
          v-model="confirmarPassword"
          type="password"
          autocomplete="new-password"
          placeholder="Repite tu contraseña"
          required
        >

        <p v-if="error" class="error">{{ error }}</p>
        <p v-if="mensaje" class="mensaje">{{ mensaje }}</p>

        <button type="submit" :disabled="cargando">
          {{ cargando ? 'Creando cuenta...' : 'Crear mi cuenta' }}
        </button>
      </form>

      <p class="acceso">
        ¿Ya tienes cuenta?
        <RouterLink to="/login">Inicia sesión</RouterLink>
      </p>
    </section>
  </main>
</template>

<style scoped>
.registro-container {
  min-height: 80vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 35px 16px;
}

.registro-card {
  width: 100%;
  max-width: 460px;
  padding: 32px;
  border-radius: 16px;
  background: #17243b;
  color: white;
  box-shadow: 0 10px 35px rgba(0, 0, 0, 0.25);
}

.registro-card h1 {
  margin: 0 0 8px;
  font-size: 28px;
}

.registro-card > p {
  color: #b8c5d9;
}

.registro-card form {
  display: flex;
  flex-direction: column;
  gap: 11px;
  margin-top: 25px;
}

.registro-card label {
  font-size: 14px;
  font-weight: 600;
}

.registro-card input {
  padding: 13px;
  border: 1px solid #40516b;
  border-radius: 8px;
  background: #0e192b;
  color: white;
  font-size: 15px;
}

.registro-card button {
  margin-top: 12px;
  padding: 14px;
  border: none;
  border-radius: 8px;
  background: #2878f0;
  color: white;
  font-weight: bold;
  cursor: pointer;
}

.registro-card button:disabled {
  opacity: 0.6;
  cursor: wait;
}

.error {
  color: #ff8585 !important;
  font-size: 14px;
}

.mensaje {
  color: #7ee0a1 !important;
  font-size: 14px;
}

.acceso {
  margin-top: 22px;
  font-size: 14px;
  text-align: center;
}

.acceso a {
  color: #70b8ff;
  text-decoration: none;
}
</style>
