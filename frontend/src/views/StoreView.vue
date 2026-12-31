<script setup>
import { ref, onMounted } from 'vue'

const categorias = [
  'Todos',
  'Tecnología',
  'Educación',
  'Colección'
]

const categoriaActiva = ref('Todos')

const productos = ref([])

const cargando = ref(true)
const error = ref('')

// Consultar productos desde Express
const cargarProductos = async () => {
  cargando.value = true
  error.value = ''

  try {
    const respuesta = await fetch('/api/productos')

    if (!respuesta.ok) {
      throw new Error('No se pudieron obtener los productos')
    }

    productos.value = await respuesta.json()

  } catch (err) {
    console.error('Error:', err)
    error.value = 'No fue posible cargar el catálogo.'

  } finally {
    cargando.value = false
  }
}

// Filtrar productos por categoría
const productosFiltrados = () => {
  if (categoriaActiva.value === 'Todos') {
    return productos.value
  }

  return productos.value.filter(
    producto => producto.categoria === categoriaActiva.value
  )
}

// Formatear precios chilenos
const formatoPrecio = precio =>
  new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0
  }).format(Number(precio))

// Cargar productos al entrar a la tienda
onMounted(cargarProductos)
</script>


<template>
  <main class="tienda">
    <header class="cabecera">
      <span>PLATAFORMA / CATÁLOGO</span>
      <h1>Explora nuestra tienda.</h1>
      <p>Descubre productos, herramientas y nuevas posibilidades.</p>
    </header>

    <nav class="categorias">
      <button
        v-for="categoria in categorias"
        :key="categoria"
        :class="{ activa: categoriaActiva === categoria }"
        @click="categoriaActiva = categoria"
      >
        {{ categoria }}
      </button>
    </nav>

    <p v-if="cargando" class="mensaje">
      Cargando productos...
    </p>

    <div v-else-if="error" class="mensaje">
      <p>{{ error }}</p>
      <button class="comprar" @click="cargarProductos">
        Intentar nuevamente
      </button>
    </div>

    <template v-else>
      <section v-if="productosFiltrados().length" class="productos">
        <article
          v-for="producto in productosFiltrados()"
          :key="producto.id"
          class="producto"
        >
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
            <h2>{{ producto.nombre }}</h2>
            <p>{{ producto.descripcion }}</p>

            <strong>{{ formatoPrecio(producto.precio) }}</strong>

            <p>Stock disponible: {{ producto.stock }}</p>

            <button
  class="comprar"
  @click="$router.push(`/tienda/${producto.id}`)"
>
  Ver producto
</button>
          </div>
        </article>
      </section>

      <p v-else class="mensaje">
        No hay productos disponibles en esta categoría.
      </p>
    </template>
  </main>
</template>


<style scoped>
.tienda {
  min-height: 100vh;
  padding: 65px 8%;
  background: #0b1020;
  color: white;
}

.cabecera span {
  color: #70b8ff;
  font-size: 11px;
  letter-spacing: 2px;
}

.cabecera h1 {
  font-size: clamp(36px, 5vw, 55px);
  margin-bottom: 12px;
}

.cabecera p {
  color: #aeb9ce;
}

.categorias {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin: 45px 0 30px;
}

.categorias button {
  padding: 11px 20px;
  color: #c4cce0;
  background: #151e32;
  border: 1px solid #293650;
  border-radius: 25px;
  cursor: pointer;
}

.categorias button.activa {
  color: #0b1020;
  background: #70b8ff;
  border-color: #70b8ff;
}

.productos {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 25px;
}

.producto {
  overflow: hidden;
  background: #151e32;
  border: 1px solid #293650;
  border-radius: 12px;
}
.imagen {
  height: 190px;
  overflow: hidden;
  display: grid;
  place-items: center;
  background: #17243a;
}

.imagen img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* .imagen {
  height: 190px;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #263e6d, #151e32);
  color: #aeb9ce;
  font-size: 12px;
  letter-spacing: 2px;
} */

.informacion {
  padding: 22px;
  
}

.informacion small {
  color: #70b8ff;
}

.informacion h2 {
  font-size: 19px;
}

.informacion strong {
  display: block;
  margin: 20px 0;
  font-size: 20px;
}

.comprar {
  width: 100%;
  padding: 12px;
  color: #0b1020;
  background: #70b8ff;
  border: 0;
  border-radius: 6px;
  cursor: pointer;
}
.mensaje {
  color: #aeb9ce;
  padding: 25px 0;
}
</style>
