
<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  carrito,
  totalCarrito,
  cantidadCarrito,
  vaciarCarrito
} from '../stores/carrito'

const router = useRouter()

const enviando = ref(false)
const error = ref('')
const pedido = ref(null)

const cliente = ref({
  nombre: '',
  email: '',
  telefono: ''
})

const entrega = ref({
  direccion: '',
  comuna: '',
  ciudad: '',
  region: '',
  codigo_postal: '',
  notas: ''
})

const formatoPrecio = precio =>
  new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0
  }).format(Number(precio))

const confirmarPedido = async () => {
  error.value = ''

  if (carrito.value.length === 0) {
    error.value = 'Tu carrito está vacío.'
    return
  }

  if (!cliente.value.nombre.trim() || !cliente.value.email.trim()) {
    error.value = 'Completa tu nombre y correo electrónico.'
    return
  }

  enviando.value = true

  try {
    const respuesta = await fetch('/api/pedidos', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        cliente: cliente.value,
        entrega: entrega.value,
        items: carrito.value.map(producto => ({
          producto_id: producto.id,
          cantidad: producto.cantidad
        }))
      })
    })

    const resultado = await respuesta.json()

    if (!respuesta.ok) {
      throw new Error(
        resultado.error || 'No fue posible registrar el pedido.'
      )
    }

    pedido.value = resultado.pedido

    // Vaciar el carrito solamente después de confirmar el registro
    vaciarCarrito()

  } catch (err) {
    error.value = err.message

  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <main class="checkout">

    <template v-if="pedido">
      <section class="exito">
        <div class="icono-exito">✓</div>

        <span>PLATAFORMA / PEDIDO REGISTRADO</span>

        <h1>¡Gracias por tu compra!</h1>

        <p>Tu pedido fue registrado correctamente.</p>

        <div class="numero-pedido">
          <small>Número de pedido</small>
          <strong>{{ pedido.numero }}</strong>
        </div>

        <div class="datos-pedido">
          <p>
            Estado:
            <strong>{{ pedido.estado }}</strong>
          </p>

          <p>
            Estado del pago:
            <strong>{{ pedido.estado_pago }}</strong>
          </p>

          <p>
            Total:
            <strong>{{ formatoPrecio(pedido.total) }}</strong>
          </p>
        </div>

        <RouterLink to="/tienda" class="boton">
          Volver a la tienda
        </RouterLink>
      </section>
    </template>

    <template v-else>
      <header>
        <span>PLATAFORMA / FINALIZAR COMPRA</span>
        <h1>Completa tu pedido.</h1>
        <p>Necesitamos algunos datos para registrar tu compra.</p>
      </header>

      <div v-if="carrito.length" class="contenido">

        <form class="formulario" @submit.prevent="confirmarPedido">

          <section class="bloque">
            <h2>Datos del comprador</h2>

            <label for="nombre">Nombre completo *</label>
            <input
              id="nombre"
              v-model="cliente.nombre"
              type="text"
              maxlength="150"
              autocomplete="name"
              required
            />

            <label for="email">Correo electrónico *</label>
            <input
              id="email"
              v-model="cliente.email"
              type="email"
              maxlength="180"
              autocomplete="email"
              required
            />

            <label for="telefono">Teléfono</label>
            <input
              id="telefono"
              v-model="cliente.telefono"
              type="tel"
              maxlength="30"
              autocomplete="tel"
            />
          </section>

          <section class="bloque">
            <h2>Datos de entrega</h2>

            <label for="direccion">Dirección</label>
            <input
              id="direccion"
              v-model="entrega.direccion"
              type="text"
              autocomplete="street-address"
            />

            <div class="dos-columnas">
              <div>
                <label for="comuna">Comuna</label>
                <input
                  id="comuna"
                  v-model="entrega.comuna"
                  type="text"
                />
              </div>

              <div>
                <label for="ciudad">Ciudad</label>
                <input
                  id="ciudad"
                  v-model="entrega.ciudad"
                  type="text"
                />
              </div>
            </div>

            <label for="region">Región</label>
            <input
              id="region"
              v-model="entrega.region"
              type="text"
            />

            <label for="notas">Indicaciones adicionales</label>
            <textarea
              id="notas"
              v-model="entrega.notas"
              rows="3"
            ></textarea>
          </section>

          <p v-if="error" class="error">
            {{ error }}
          </p>

          <button
            class="boton confirmar"
            type="submit"
            :disabled="enviando || carrito.length === 0"
          >
            {{ enviando ? 'Registrando pedido...' : 'Confirmar pedido' }}
          </button>

        </form>

        <aside class="resumen">
          <h2>Resumen de compra</h2>

          <article
            v-for="producto in carrito"
            :key="producto.id"
            class="producto"
          >
            <img
              v-if="producto.imagen"
              :src="producto.imagen"
              :alt="producto.nombre"
            />

            <div class="producto-info">
              <strong>{{ producto.nombre }}</strong>
              <small>{{ producto.cantidad }} unidad(es)</small>
            </div>

            <strong>
              {{ formatoPrecio(producto.precio * producto.cantidad) }}
            </strong>
          </article>

          <div class="total">
            <span>Productos</span>
            <strong>{{ cantidadCarrito }}</strong>
          </div>

          <div class="total final">
            <span>Total</span>
            <strong>{{ formatoPrecio(totalCarrito) }}</strong>
          </div>

          <p class="aviso">
            El pedido se registrará pendiente de pago.
          </p>
        </aside>

      </div>

      <section v-else class="vacio">
        <h2>No tienes productos en el carrito.</h2>
        <RouterLink to="/tienda">Volver a la tienda</RouterLink>
      </section>
    </template>

  </main>
</template>

<style scoped>
.checkout {
  min-height: 100vh;
  padding: 65px 8%;
  background: #0b1020;
  color: white;
}

header span,
.exito > span {
  color: #70b8ff;
  font-size: 11px;
  letter-spacing: 2px;
}

header h1,
.exito h1 {
  font-size: 40px;
  margin-bottom: 10px;
}

header p,
.exito > p {
  color: #aeb9ce;
}

.contenido {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 35px;
  margin-top: 40px;
  align-items: start;
}

.formulario,
.resumen {
  display: grid;
  gap: 20px;
}

.bloque,
.resumen {
  padding: 25px;
  background: #151e32;
  border: 1px solid #293650;
  border-radius: 12px;
}

.bloque h2,
.resumen h2 {
  margin-top: 0;
  margin-bottom: 22px;
}

.bloque label {
  display: block;
  margin: 15px 0 7px;
  color: #b4bfd2;
  font-size: 14px;
}

.bloque input,
.bloque textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 12px;
  border: 1px solid #344565;
  border-radius: 7px;
  background: #0b1020;
  color: white;
  font: inherit;
}

.bloque input:focus,
.bloque textarea:focus {
  outline: 1px solid #70b8ff;
  border-color: #70b8ff;
}

.dos-columnas {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}

.producto {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 0;
  border-bottom: 1px solid #293650;
}

.producto img {
  width: 65px;
  height: 65px;
  object-fit: contain;
  border-radius: 7px;
  background: #263e6d;
}

.producto-info {
  flex: 1;
  display: grid;
  gap: 5px;
}

.producto-info small {
  color: #aeb9ce;
}

.producto > strong {
  white-space: nowrap;
}

.total {
  display: flex;
  justify-content: space-between;
  margin-top: 15px;
}

.final {
  padding-top: 20px;
  border-top: 1px solid #344565;
  font-size: 21px;
}

.final strong {
  color: #70b8ff;
}

.aviso {
  color: #aeb9ce;
  font-size: 13px;
}

.boton {
  display: inline-block;
  padding: 15px 25px;
  border: 0;
  border-radius: 8px;
  background: #70b8ff;
  color: #0b1020;
  text-align: center;
  text-decoration: none;
  font-weight: bold;
  cursor: pointer;
}

.boton:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.error {
  color: #ff8585;
  background: #351e2a;
  padding: 12px;
  border-radius: 7px;
}

.exito {
  max-width: 650px;
  margin: 50px auto;
  padding: 40px;
  text-align: center;
  background: #151e32;
  border: 1px solid #293650;
  border-radius: 15px;
}

.icono-exito {
  width: 65px;
  height: 65px;
  margin: 0 auto 25px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #70b8ff;
  color: #0b1020;
  font-size: 35px;
}

.numero-pedido {
  margin: 30px 0;
  padding: 20px;
  background: #0b1020;
  border-radius: 10px;
  display: grid;
  gap: 10px;
}

.numero-pedido small {
  color: #aeb9ce;
}

.numero-pedido strong {
  color: #70b8ff;
  font-size: 22px;
}

.datos-pedido {
  margin-bottom: 30px;
  text-align: left;
}

.datos-pedido p {
  display: flex;
  justify-content: space-between;
  gap: 15px;
}

.vacio {
  margin-top: 50px;
  color: #aeb9ce;
}

.vacio a {
  color: #70b8ff;
}

@media (max-width: 800px) {
  .checkout {
    padding: 35px 6%;
  }

  .contenido {
    grid-template-columns: 1fr;
  }

  header h1,
  .exito h1 {
    font-size: 31px;
  }
}

@media (max-width: 480px) {
  .dos-columnas {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .exito {
    padding: 25px 18px;
  }
}
</style>
