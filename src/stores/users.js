import { defineStore, acceptHMRUpdate } from 'pinia'
import { api } from 'boot/axios'

// Store central del directorio.
// Guarda la lista completa de usuarios para reutilizarla en el dashboard (P5),
// los filtros client-side (P7) y la comparacion (P8) sin re-consumir la API.
export const useUsersStore = defineStore('users', {
  state: () => ({
    allUsers: [],
    loadingAll: false,
    loadedAll: false,
  }),

  actions: {
    // Se implementa en las preguntas que la requieran (P5/P7/P8).
    async fetchAllUsers() {
      if (this.loadedAll) return this.allUsers
      this.loadingAll = true
      try {
        const { data } = await api.get('/users', { params: { limit: 0 } })
        this.allUsers = Array.isArray(data?.users) ? data.users : []
        this.loadedAll = true
      } finally {
        this.loadingAll = false
      }
      return this.allUsers
    },
  },
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useUsersStore, import.meta.hot))
}
