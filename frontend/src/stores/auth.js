import { ref, computed } from 'vue'

const token = ref(localStorage.getItem('token') || '')

const clienteGuardado = localStorage.getItem('cliente')
const cliente = ref(
  clienteGuardado ? JSON.parse(clienteGuardado) : null
)

const estaAutenticado = computed(() => Boolean(token.value))

function guardarSesion(datos) {
  token.value = datos.token
  cliente.value = datos.cliente

  localStorage.setItem('token', datos.token)
  localStorage.setItem('cliente', JSON.stringify(datos.cliente))
}

function cerrarSesion() {
  token.value = ''
  cliente.value = null

  localStorage.removeItem('token')
  localStorage.removeItem('cliente')
}

export {
  token,
  cliente,
  estaAutenticado,
  guardarSesion,
  cerrarSesion
}
