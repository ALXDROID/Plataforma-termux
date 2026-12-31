
<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const email = ref('')
const mensaje = ref('')
const error = ref('')
const cargando = ref(false)

const solicitarRecuperacion = async () => {
    mensaje.value = ''
    error.value = ''

    cargando.value = true

    try {
        const respuesta = await fetch('/api/clientes/solicitar-recuperacion', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: email.value.trim()
            })
        })

        const datos = await respuesta.json()

        if (!respuesta.ok) {
            throw new Error(datos.error || 'No fue posible procesar la solicitud.')
        }

        mensaje.value = datos.mensaje

    } catch (err) {
        error.value = err.message
    } finally {
        cargando.value = false
    }
}
</script>

<template>
    <main class="recuperar">
        <section class="formulario">
            <h1>Recuperar contraseña</h1>

            <p>
                Ingresa tu correo electrónico y te enviaremos
                instrucciones para recuperar tu contraseña.
            </p>

            <form @submit.prevent="solicitarRecuperacion">
                <label>Correo electrónico</label>

                <input
                    v-model="email"
                    type="email"
                    placeholder="tu@correo.com"
                    autocomplete="email"
                    required
                >

                <button type="submit" :disabled="cargando">
                    {{ cargando ? 'Enviando...' : 'Enviar instrucciones' }}
                </button>
            </form>

            <p v-if="mensaje" class="exito">
                {{ mensaje }}
            </p>

            <p v-if="error" class="error">
                {{ error }}
            </p>

            <button
                type="button"
                class="volver"
                @click="router.push('/login')"
            >
                Volver al inicio de sesión
            </button>
        </section>
    </main>
</template>

<style scoped>
.recuperar {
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
    margin-bottom: 12px;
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

.volver {
    width: 100%;
    margin-top: 18px;
    background: transparent;
    color: #333;
    border: 1px solid #ccc;
}
</style>
