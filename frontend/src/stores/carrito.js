import { ref, computed, watch } from 'vue'

// Recuperar el carrito guardado en el navegador
const recuperarCarrito = () => {
  try {
    const guardado = localStorage.getItem('carrito')

    return guardado ? JSON.parse(guardado) : []

  } catch (error) {
    console.error('Error al recuperar el carrito:', error)
    return []
  }
}

// Estado compartido
export const carrito = ref(recuperarCarrito())

// Guardar automáticamente cada modificación
watch(
  carrito,
  (nuevoCarrito) => {
    localStorage.setItem('carrito', JSON.stringify(nuevoCarrito))
  },
  { deep: true }
)

// Cantidad total de artículos
export const cantidadCarrito = computed(() =>
  carrito.value.reduce(
    (total, producto) => total + producto.cantidad,
    0
  )
)

// Valor total de la compra
export const totalCarrito = computed(() =>
  carrito.value.reduce(
    (total, producto) =>
      total + Number(producto.precio) * producto.cantidad,
    0
  )
)

// Agregar un producto
export const agregarProducto = (producto) => {
  if (producto.stock <= 0) return

  const existente = carrito.value.find(
    item => item.id === producto.id
  )

  if (existente) {
     existente.imagen = producto.imagen

    if (existente.cantidad < producto.stock) {
      existente.cantidad++
    }
  } else {
    carrito.value.push({
      id: producto.id,
      sku: producto.sku,
      nombre: producto.nombre,
       imagen: producto.imagen,
      precio: Number(producto.precio),
      stock: producto.stock,
      cantidad: 1
    })
  }
}

// Cambiar cantidad
export const cambiarCantidad = (id, cantidad) => {
  const producto = carrito.value.find(
    item => item.id === id
  )

  if (!producto) return

  const nuevaCantidad = Math.max(
    1,
    Math.min(Number(cantidad), producto.stock)
  )

  producto.cantidad = nuevaCantidad
}

// Eliminar un producto
export const quitarProducto = (id) => {
  carrito.value = carrito.value.filter(
    producto => producto.id !== id
  )
}

// Vaciar el carrito
export const vaciarCarrito = () => {
  carrito.value = []
}
