<script setup>
import { cantidadCarrito } from '../stores/carrito'
</script>

<template>
	<nav class="navbar">
		<RouterLink to="/" class="marca">
			PLATAFORMA<span>.</span>
		</RouterLink>

		<div class="enlaces">
			<RouterLink to="/">Inicio</RouterLink>
			<RouterLink to="/tienda">Tienda</RouterLink>
			<a href="#" @click.prevent>Aprendizaje</a>
			<a href="#" @click.prevent>Comunidad</a>
		</div>

		<RouterLink to="/carrito" class="carrito">
			<span>Carrito</span>
			<span class="contador">{{ cantidadCarrito }}</span>
		</RouterLink>
	</nav>
</template>

<style scoped>
.navbar {
	min-height: 75px;
	padding: 0 8%;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 25px;
	background: #10182b;
	border-bottom: 1px solid #293650;
	color: white;
}

.marca {
	font-size: 20px;
	font-weight: 800;
	color: white;
	text-decoration: none;
	letter-spacing: 1px;
}

.marca span {
	color: #70b8ff;
}

.enlaces {
	display: flex;
	align-items: center;
	gap: 25px;
}

.enlaces a {
	color: #aeb9ce;
	text-decoration: none;
	font-size: 14px;
}

.enlaces a:hover,
.enlaces a.router-link-active {
	color: #70b8ff;
}

.carrito {
	display: flex;
	align-items: center;
	gap: 10px;
	color: white;
	text-decoration: none;
	font-size: 14px;
}

.contador {
	min-width: 25px;
	height: 25px;
	display: grid;
	place-items: center;
	border-radius: 50%;
	background: #70b8ff;
	color: #0b1020;
	font-weight: bold;
}

@media (max-width: 700px) {
	.navbar {
		padding: 18px 5%;
		flex-wrap: wrap;
	}

	.enlaces {
		order: 3;
		width: 100%;
		justify-content: space-between;
		gap: 10px;
	}
}
</style>
