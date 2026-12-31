<script setup>
import { ref, onMounted } from 'vue'
import { token, cliente as sesionCliente } from '../stores/auth'

const cliente = ref(null)
const cargando = ref(true)
const editando = ref(false)
const guardando = ref(false)
const error = ref('')
const mensaje = ref('')

const formulario = ref({
    nombre: '',
    email: '',
    telefono: ''
})

async function cargarPerfil() {
    cargando.value = true
    error.value = ''

    try {
        const respuesta = await fetch('/api/clientes/perfil', {
            headers: {
                Authorization: `Bearer ${token.value}`
            }
        })

        const datos = await respuesta.json()

        if (!respuesta.ok) {
            throw new Error(datos.error || 'No fue posible cargar el perfil.')
        }

        cliente.value = datos.cliente
        formulario.value = {
            nombre: datos.cliente.nombre,
            email: datos.cliente.email,
            telefono: datos.cliente.telefono || ''
        }

    } catch (err) {
        error.value = err.message

    } finally {
        cargando.value = false
    }
}

function editarPerfil() {
    mensaje.value = ''
    error.value = ''

    formulario.value = {
        nombre: cliente.value.nombre,
        email: cliente.value.email,
        telefono: cliente.value.telefono || ''
    }

    editando.value = true
}

function cancelarEdicion() {
    editando.value = false
    mensaje.value = ''
    error.value = ''
}

async function guardarCambios() {
    guardando.value = true
    error.value = ''
    mensaje.value = ''

    try {
        const respuesta = await fetch('/api/clientes/perfil', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token.value}`
            },
            body: JSON.stringify(formulario.value)
        })

        const datos = await respuesta.json()

        if (!respuesta.ok) {
            throw new Error(datos.error || 'No fue posible actualizar el perfil.')
        }

        cliente.value = datos.cliente

        formulario.value = {
            nombre: datos.cliente.nombre,
            email: datos.cliente.email,
            telefono: datos.cliente.telefono || ''
        }

        // Mantener actualizados los datos visibles en el Navbar
        sesionCliente.value = {
            ...sesionCliente.value,
            nombre: datos.cliente.nombre,
            email: datos.cliente.email,
            telefono: datos.cliente.telefono
        }

        localStorage.setItem('cliente', JSON.stringify(sesionCliente.value))

        editando.value = false
        mensaje.value = datos.mensaje

    } catch (err) {
        error.value = err.message

    } finally {
        guardando.value = false
    }
}

onMounted(cargarPerfil)
</script>

<template>
    <main class="perfil">
        <h1>Mi perfil</h1>
        <p class="subtitulo">Administra la información de tu cuenta.</p>

        <p v-if="cargando">Cargando perfil...</p>

        <section v-else-if="cliente" class="tarjeta">

            <div class="avatar">
                {{ cliente.nombre.charAt(0).toUpperCase() }}
            </div>

            <template v-if="!editando">
                <div class="dato">
                    <label>Nombre</label>
                    <strong>{{ cliente.nombre }}</strong>
                </div>

                <div class="dato">
                    <label>Correo electrónico</label>
                    <strong>{{ cliente.email }}</strong>
                </div>

                <div class="dato">
                    <label>Teléfono</label>
                    <strong>{{ cliente.telefono || 'No registrado' }}</strong>
                </div>

                <div class="dato">
                    <label>Fecha de registro</label>
                    <strong>
                        {{ new Date(cliente.fecha_creacion).toLocaleDateString('es-CL') }}
                    </strong>
                </div>

                <button class="boton principal" @click="editarPerfil">
                    Editar perfil
                </button>
            </template>

            <form v-else @submit.prevent="guardarCambios">
                <div class="campo">
                    <label>Nombre</label>
                    <input v-model="formulario.nombre" type="text" maxlength="150" required>
                </div>

                <div class="campo">
                    <label>Correo electrónico</label>
                    <input v-model="formulario.email" type="email" maxlength="180" required>
                </div>

                <div class="campo">
                    <label>Teléfono</label>
                    <input v-model="formulario.telefono" type="tel" maxlength="30">
                </div>

                <div class="acciones">
                    <button class="boton principal" type="submit" :disabled="guardando">
                        {{ guardando ? 'Guardando...' : 'Guardar cambios' }}
                    </button>

                    <button class="boton secundario" type="button"
                        @click="cancelarEdicion" :disabled="guardando">
                        Cancelar
                    </button>
                </div>
            </form>

            <p v-if="mensaje" class="exito">{{ mensaje }}</p>
            <p v-if="error" class="error">{{ error }}</p>
        </section>

        <p v-else-if="error" class="error">{{ error }}</p>
    </main>
</template>

<style scoped>
.perfil {
    max-width: 800px;
    margin: 50px auto;
    padding: 25px;
    color: #e5e7eb;
}

h1 {
    font-size: 32px;
    margin-bottom: 8px;
}

.subtitulo {
    color: #94a3b8;
    margin-bottom: 30px;
}

.tarjeta {
    background: #172033;
    border: 1px solid #29364d;
    border-radius: 14px;
    padding: 30px;
}

.avatar {
    width: 65px;
    height: 65px;
    border-radius: 50%;
    background: #2563eb;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28px;
    font-weight: bold;
    margin-bottom: 25px;
}

.dato, .campo {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 16px 0;
}

.dato {
    border-bottom: 1px solid #29364d;
}

label {
    color: #94a3b8;
    font-size: 13px;
}

strong {
    font-size: 16px;
    overflow-wrap: anywhere;
}

input {
    background: #0f172a;
    border: 1px solid #334155;
    border-radius: 8px;
    color: white;
    padding: 12px;
    font-size: 15px;
    width: 100%;
    box-sizing: border-box;
}

.acciones {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 20px;
}

.boton {
    border: none;
    border-radius: 8px;
    padding: 12px 20px;
    cursor: pointer;
    font-weight: bold;
}

.boton:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.principal {
    background: #2563eb;
    color: white;
    margin-top: 20px;
}

.secundario {
    background: #334155;
    color: white;
}

.exito {
    color: #4ade80;
    margin-top: 20px;
}

.error {
    color: #f87171;
    margin-top: 20px;
}
</style>
