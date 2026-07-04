import { defineBoot } from '#q-app/wrappers'
import axios from 'axios'

// Cliente HTTP centralizado para el caso "Directorio Corporativo".
// API base unica del examen: https://dummyjson.com
const api = axios.create({ baseURL: 'https://dummyjson.com' })

export default defineBoot(({ app }) => {
  // Disponible como this.$axios / this.$api dentro de los componentes.
  app.config.globalProperties.$axios = axios
  app.config.globalProperties.$api = api
})

export { api, axios }
