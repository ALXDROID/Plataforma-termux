
<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { carrito, agregarProducto } from '../stores/carrito'

const route = useRoute()

const producto = ref(null)
const cargando = ref(true)
const error = ref('')
const mensaje = ref('')
const cantidad = ref(1)

// Consultar producto desde Express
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

// Calcular unidades que todavía se pueden agregar
const unidadesDisponibles = computed(() => {
  if (!producto.value) return 0

  const existente = carrito.value.find(
    item => item.id === producto.value.id
  )

  return Math.max(
    0,
    producto.value.stock - (existente?.cantidad || 0)
  )
})

// Ajustar cantidad seleccionada
const ajustarCantidad = () => {
  const maximo = unidadesDisponibles.value

  cantidad.value = Math.max(
    1,
    Math.min(Number(cantidad.value) || 1, maximo || 1)
  )
}

// Formatear precios chilenos
const formatoPrecio = precio =>
  new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0
  }).format(Number(precio))

// Agregar cantidad seleccionada al carrito
const agregarAlCarrito = () => {
  if (!producto.value || unidadesDisponibles.value <= 0) {
    mensaje.value = 'No hay más unidades disponibles.'
    return
  }

  const cantidadAgregar = Math.min(
    cantidad.value,
    unidadesDisponibles.value
  )

  for (let i = 0; i < cantidadAgregar; i++) {
    agregarProducto(producto.value)
  }

  mensaje.value = cantidadAgregar === 1
    ? '¡Producto agregado al carrito!'
    : `¡${cantidadAgregar} unidades agregadas al carrito!`

  cantidad.value = 1
}

onMounted(cargarProducto)
</script>

<template>
  <main class="detalle">

    <p v-if="cargando">Cargando producto...</p>

    <div v-else-if="error" class="mensaje-error">
      {{ error }}
    </div>

    <section v-else-if="producto" class="producto">

      <div class="imagen">
        <img
          v-if="producto.imagen"
          :src="producto.imagen"
          :alt="producto.nombre"
        />

        <span v-else>{{ producto.sku }}</span>
      </div>

      <div class="informacion">

        <small>{{ producto.categoria }}</small>

        <p class="sku">Código: {{ producto.sku }}</p>

        <h1>{{ producto.nombre }}</h1>

        <p class="descripcion">
          {{ producto.descripcion }}
        </p>

        <h2>{{ formatoPrecio(producto.precio) }}</h2>

        <p class="stock">
          Stock disponible: {{ producto.stock }} unidades
        </p>

        <p class="disponibilidad">
          Disponibles para agregar: {{ unidadesDisponibles }}
        </p>

        <div class="selector">
          <label for="cantidad">Cantidad:</label>

          <input
            id="cantidad"
            type="number"
            min="1"
            :max="unidadesDisponibles"
            v-model.number="cantidad"
            @change="ajustarCantidad"
            :disabled="unidadesDisponibles <= 0"
          />
        </div>

        <button
          class="boton-carrito"
          :disabled="unidadesDisponibles <= 0"
          @click="agregarAlCarrito"
        >
          {{
            unidadesDisponibles <= 0
              ? 'Sin unidades disponibles'
              : 'Agregar al carrito'
          }}
        </button>

        <p v-if="mensaje" class="confirmacion">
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
  gap: 55px;
  align-items: center;
  max-width: 1200px;
  margin: auto;
}

.imagen {
  height: 480px;
  overflow: hidden;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #263e6d, #151e32);
  border-radius: 18px;
  color: #aeb9ce;
}

.imagen img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.informacion small {
  color: #70b8ff;
  text-transform: uppercase;
  letter-spacing: 2px;
}

.sku {
  color: #8996ad;
  font-size: 13px;
  margin-top: 18px;
}

.informacion h1 {
  font-size: 38px;
  margin: 12px 0;
}

.descripcion {
  color: #b4bfd2;
  line-height: 1.7;
  margin-top: 20px;
}

.informacion h2 {
  font-size: 32px;
  color: #70b8ff;
  margin: 25px 0;
}

.stock,
.disponibilidad {
  color: #b4bfd2;
  margin-bottom: 10px;
}

.selector {
  display: flex;
  align-items: center;
  gap: 15px;
  margin: 25px 0;
}

.selector input {
  width: 85px;
  padding: 10px;
  border: 1px solid #344565;
  border-radius: 7px;
  background: #151e32;
  color: white;
  font-size: 16px;
}

.boton-carrito {
  padding: 15px 28px;
  border: 0;
  border-radius: 8px;
  background: #70b8ff;
  color: #0b1020;
  font-weight: bold;
  cursor: pointer;
}

.boton-carrito:hover:not(:disabled) {
  background: #9acfff;
}

.boton-carrito:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.confirmacion {
  margin-top: 18px;
  color: #70b8ff;
}

.mensaje-error {
  color: #ff8585;
}

@media (max-width: 700px) {
  .detalle {
    padding: 35px 6%;
  }

  .producto {
    grid-template-columns: 1fr;
    gap: 30px;
  }

  .imagen {
    height: 320px;
  }

  .informacion h1 {
    font-size: 30px;
  }
}
</style>

