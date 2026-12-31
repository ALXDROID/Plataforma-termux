
<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const passwordNueva = ref('')
const confirmarPassword = ref('')
const mensaje = ref('')
const error = ref('')
const cargando = ref(false)

const restablecerPassword = async () => {
    mensaje.value = ''
    error.value = ''

    const token = route.query.token

    if (!token) {
        error.value = 'El enlace de recuperación no es válido.'
        return
    }

    if (passwordNueva.value.length < 8) {
        error.value = 'La contraseña debe tener al menos 8 caracteres.'
        return
    }

    if (passwordNueva.value !== confirmarPassword.value) {
        error.value = 'Las contraseñas no coinciden.'
        return
    }

    cargando.value = true

    try {
        const respuesta = await fetch('/api/clientes/restablecer-password', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                token,
                passwordNueva: passwordNueva.value
            })
        })

        const datos = await respuesta.json()

        if (!respuesta.ok) {
            throw new Error(datos.error || 'No fue posible cambiar la contraseña.')
        }

        mensaje.value = datos.mensaje || 'Contraseña restablecida correctamente.'

        passwordNueva.value = ''
        confirmarPassword.value = ''

        setTimeout(() => {
            router.push('/login')
        }, 2500)

    } catch (err) {
        error.value = err.message
    } finally {
        cargando.value = false
    }
}
</script>

<template>
    <main class="restablecer">
        <section class="formulario">
            <h1>Restablecer contraseña</h1>

            <p>Ingresa tu nueva contraseña para recuperar el acceso.</p>

            <form @submit.prevent="restablecerPassword">

                <label>Nueva contraseña</label>
                <input
                    v-model="passwordNueva"
                    type="password"
                    placeholder="Mínimo 8 caracteres"
                    minlength="8"
                    required
                >

                <label>Confirmar contraseña</label>
                <input
                    v-model="confirmarPassword"
                    type="password"
                    placeholder="Repite tu contraseña"
                    required
                >

                <button type="submit" :disabled="cargando">
                    {{ cargando ? 'Procesando...' : 'Cambiar contraseña' }}
                </button>

            </form>

            <p v-if="mensaje" class="exito">{{ mensaje }}</p>
            <p v-if="error" class="error">{{ error }}</p>
        </section>
    </main>
</template>

<style scoped>
.restablecer {
    min-height: 75vh;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 30px 20px;
}

.formulario {
    width: 100%;
    max-width: 420px;
    padding: 30px;
    border-radius: 12px;
    background: white;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

h1 {
    margin-bottom: 10px;
}

form {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-top: 25px;
}

input {
    padding: 12px;
    border: 1px solid #ccc;
    border-radius: 6px;
    font-size: 15px;
}

button {
    padding: 13px;
    border: none;
    border-radius: 6px;
    background: #222;
    color: white;
    cursor: pointer;
    font-size: 15px;
}

button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.exito {
    color: green;
    margin-top: 18px;
}

.error {
    color: #d32f2f;
    margin-top: 18px;
}
</style>
