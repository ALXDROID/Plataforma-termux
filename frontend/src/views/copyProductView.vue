
<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { carrito, agregarProducto } from '../stores/carrito'
const route = useRoute()

const producto = ref(null)
const cargando = ref(true)
const error = ref('')

const cargarProducto = async () => {
  try {
    const respuesta = await fetch(`/api/productos/${route.params.id}`)

    if (!respuesta.ok) {
      throw new Error('Producto no encontrado')
    }

    producto.value = await respuesta.json()

  } catch (err) {
    error.value = err.message

  } finally {
    cargando.value = false
  }
}

const formatoPrecio = precio =>
  new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0
  }).format(Number(precio))

onMounted(cargarProducto)
const agregarAlCarrito = () => {
  if (!producto.value) return

  const cantidadAnterior = carrito.value.find(
    item => item.id === producto.value.id
  )?.cantidad || 0

  agregarProducto(producto.value)

  const cantidadNueva = carrito.value.find(
    item => item.id === producto.value.id
  )?.cantidad || 0

  mensaje.value = cantidadNueva > cantidadAnterior
    ? '¡Producto agregado al carrito!'
    : 'No hay más unidades disponibles.'

}
const mensaje = ref('')
</script>

<template>
  <main class="detalle">
    <p v-if="cargando">Cargando producto...</p>

    <p v-else-if="error">{{ error }}</p>

    <section v-else-if="producto" class="producto">
      <div class="imagen">
        {{ producto.sku }}
      </div>

      <div class="informacion">
        <small>{{ producto.categoria }}</small>

        <h1>{{ producto.nombre }}</h1>

        <p>{{ producto.descripcion }}</p>

        <h2>{{ formatoPrecio(producto.precio) }}</h2>

        <p>Stock disponible: {{ producto.stock }}</p>

        <button
  :disabled="producto.stock <= 0"
  @click="agregarAlCarrito"
>
  {{ producto.stock <= 0 ? 'Sin stock' : 'Agregar al carrito' }}
</button>
<p class="confirmacion" v-if="mensaje">
  {{ mensaje }}
</p>
      </div>
    </section>
  </main>
</template>

<style scoped>
.detalle {
  min-height: 100vh;
  padding: 70px 8%;
  background: #0b1020;
  color: white;
}

.producto {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 45px;
  align-items: center;
}

.imagen {
  min-height: 350px;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #263e6d, #151e32);
  border-radius: 15px;
  color: #aeb9ce;
}

.informacion small {
  color: #70b8ff;
}

.informacion h1 {
  font-size: 38px;
}

.informacion h2 {
  margin: 25px 0;
}

button {
  padding: 14px 25px;
  border: 0;
  border-radius: 7px;
  background: #70b8ff;
  color: #0b1020;
  cursor: pointer;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (max-width: 700px) {
  .producto {
    grid-template-columns: 1fr;
  }
}
.confirmacion {
  margin-top: 15px;
  color: #70b8ff;
}
</style>
