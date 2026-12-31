<script setup>
import {
	carrito,
	cantidadCarrito,
	totalCarrito,
	cambiarCantidad,
	quitarProducto,
	vaciarCarrito
} from '../stores/carrito'

const formatoPrecio = precio =>
	new Intl.NumberFormat('es-CL', {
		style: 'currency',
		currency: 'CLP',
		maximumFractionDigits: 0
	}).format(Number(precio))
</script>

<template>
	<main class="carrito">
		<header>
			<span>PLATAFORMA / COMPRA</span>
			<h1>Tu carrito.</h1>
			<p>{{ cantidadCarrito }} artículos en tu compra.</p>
		</header>

		<section v-if="carrito.length" class="contenido">
			<div class="lista">
				<article
					v-for="producto in carrito"
					:key="producto.id"
					class="producto"
				>
					<!-- <div class="imagen">
						{{ producto.sku }}
					</div> -->
<div class="imagen">
  <img
    v-if="producto.imagen"
    :src="producto.imagen"
    :alt="producto.nombre"
  />

  <span v-else>{{ producto.sku }}</span>
</div>
					<div class="informacion">
						<h2>{{ producto.nombre }}</h2>
						<p>{{ formatoPrecio(producto.precio) }}</p>

						<div class="controles">
							<button
								@click="cambiarCantidad(producto.id, producto.cantidad - 1)"
							>
								−
							</button>

							<strong>{{ producto.cantidad }}</strong>

							<button
								:disabled="producto.cantidad >= producto.stock"
								@click="cambiarCantidad(producto.id, producto.cantidad + 1)"
							>
								+
							</button>
						</div>

						<button
							class="eliminar"
							@click="quitarProducto(producto.id)"
						>
							Eliminar
						</button>
					</div>

					<strong class="subtotal">
						{{ formatoPrecio(producto.precio * producto.cantidad) }}
					</strong>
				</article>
			</div>

			<aside class="resumen">
				<h2>Resumen de compra</h2>

				<p>
					Productos:
					<strong>{{ cantidadCarrito }}</strong>
				</p>

				<div class="total">
					<span>Total</span>
					<strong>{{ formatoPrecio(totalCarrito) }}</strong>
				</div>

				<button class="vaciar" @click="vaciarCarrito">
					Vaciar carrito
				</button>
<RouterLink to="/checkout" class="comprar">
  Continuar compra
</RouterLink>
				<!-- <button class="comprar">
					Continuar compra
				</button> -->
			</aside>
		</section>

		<section v-else class="vacio">
			<h2>Tu carrito está vacío.</h2>
			<p>Explora nuestra tienda y encuentra algo interesante.</p>
			<router-link to="/tienda">Ir a la tienda</router-link>
		</section>
	</main>
</template>

<style scoped>
.carrito {
	min-height: 100vh;
	padding: 65px 8%;
	background: #0b1020;
	color: white;
}

header span {
	color: #70b8ff;
	font-size: 11px;
	letter-spacing: 2px;
}

header h1 {
	font-size: 45px;
}

header p {
	color: #aeb9ce;
}

.contenido {
	display: grid;
	grid-template-columns: 2fr 1fr;
	gap: 35px;
	margin-top: 45px;
}

.producto {
	display: flex;
	align-items: center;
	gap: 20px;
	padding: 20px;
	margin-bottom: 15px;
	background: #151e32;
	border: 1px solid #293650;
	border-radius: 12px;
}

/* .imagen {
	width: 100px;
	height: 100px;
	display: grid;
	place-items: center;
	background: #263e6d;
	color: #aeb9ce;
	font-size: 11px;
} */
.imagen {
  width: 100px;
  height: 100px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  overflow: hidden;
  background: #263e6d;
  color: #aeb9ce;
  font-size: 11px;
  border-radius: 8px;
}

.imagen img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.informacion {
	flex: 1;
}

.informacion h2 {
	font-size: 17px;
}

.informacion p {
	color: #aeb9ce;
}

.controles {
	display: flex;
	align-items: center;
	gap: 15px;
}

.controles button {
	width: 30px;
	height: 30px;
	cursor: pointer;
}

.controles button:disabled {
	opacity: 0.4;
	cursor: not-allowed;
}

.eliminar {
	margin-top: 12px;
	color: #ff8585;
	background: transparent;
	border: 0;
	cursor: pointer;
}

.subtotal {
	white-space: nowrap;
}

.resumen {
	padding: 25px;
	height: fit-content;
	background: #151e32;
	border: 1px solid #293650;
	border-radius: 12px;
}

.resumen h2 {
	margin-top: 0;
}

.resumen p,
.total {
	display: flex;
	justify-content: space-between;
}

.total {
	padding: 20px 0;
	margin-top: 20px;
	border-top: 1px solid #293650;
	font-size: 20px;
}

.comprar,
.vaciar {
	width: 100%;
	padding: 13px;
	margin-top: 12px;
	border-radius: 6px;
	cursor: pointer;
}

.comprar {
  display: block;
  box-sizing: border-box;
  text-align: center;
  text-decoration: none;
  font-weight: bold;
	color: #0b1020;
	background: #70b8ff;
	border: 0;
}

.vaciar {
	color: white;
	background: transparent;
	border: 1px solid #293650;
}

.vacio {
	margin-top: 60px;
	color: #aeb9ce;
}

.vacio a {
	display: inline-block;
	margin-top: 15px;
	color: #70b8ff;
}

@media (max-width: 750px) {
	.contenido {
		grid-template-columns: 1fr;
	}

	.producto {
		flex-wrap: wrap;
	}
}
</style>
