
<script setup>
import { ref, onMounted } from 'vue'
import { token } from '../stores/auth'

const pedidos = ref([])
const cargando = ref(true)
const error = ref('')

const formatoPrecio = (precio) =>
  new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0
  }).format(Number(precio))

const formatoFecha = (fecha) =>
  new Date(fecha).toLocaleString('es-CL')

async function cargarPedidos() {
  cargando.value = true
  error.value = ''

  try {
    const respuesta = await fetch('/api/clientes/mis-pedidos', {
      headers: {
        Authorization: `Bearer ${token.value}`
      }
    })

    const datos = await respuesta.json()

    if (!respuesta.ok) {
      throw new Error(datos.error || 'No se pudieron cargar los pedidos.')
    }

    pedidos.value = datos.pedidos

  } catch (err) {
    error.value = err.message
  } finally {
    cargando.value = false
  }
}

onMounted(cargarPedidos)
</script>

<template>
  <main class="pedidos-container">
    <h1>Mis pedidos</h1>
    <p>Consulta tus compras y su estado.</p>

    <div v-if="cargando">
      Cargando tus pedidos...
    </div>

    <div v-else-if="error" class="error">
      {{ error }}
    </div>

    <div v-else-if="pedidos.length === 0" class="vacio">
      <h2>Aún no tienes pedidos</h2>
      <p>Cuando realices una compra, aparecerá aquí.</p>
    </div>

    <section v-else class="lista-pedidos">
      <article
        v-for="pedido in pedidos"
        :key="pedido.id"
        class="pedido-card"
      >
        <div class="pedido-cabecera">
          <strong>{{ pedido.numero_pedido }}</strong>
          <span>{{ pedido.estado }}</span>
        </div>

        <p>Fecha: {{ formatoFecha(pedido.fecha_creacion) }}</p>
        <p>Pago: {{ pedido.estado_pago }}</p>

        <div class="pedido-total">
          Total: {{ formatoPrecio(pedido.total) }}
        </div>
      </article>
    </section>
  </main>
</template>

<style scoped>
.pedidos-container {
  max-width: 950px;
  margin: 40px auto;
  padding: 20px;
  color: #fff;
}

.pedidos-container > p {
  color: #aebbd0;
}

.lista-pedidos {
  display: grid;
  gap: 18px;
  margin-top: 28px;
}

.pedido-card {
  padding: 22px;
  background: #17243b;
  border: 1px solid #30415d;
  border-radius: 12px;
}

.pedido-cabecera {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.pedido-cabecera span {
  color: #8fc5ff;
  text-transform: capitalize;
}

.pedido-total {
  margin-top: 18px;
  font-size: 20px;
  font-weight: bold;
}

.vacio {
  margin-top: 30px;
  padding: 35px;
  text-align: center;
  background: #17243b;
  border-radius: 12px;
}

.error {
  color: #ff8585;
}
</style>
