<template>
  <q-page class="q-pa-md">
    <div class="text-h5 q-mb-xs">Directorio de empleados</div>
    <div class="text-subtitle2 text-grey-7 q-mb-md">
      Consulta y busca a los colaboradores de la organización.
    </div>

    <q-input
      v-model="search"
      filled
      clearable
      debounce="400"
      placeholder="Buscar por nombre o apellido..."
      class="q-mb-md"
      style="max-width: 420px"
    >
      <template #prepend>
        <q-icon name="search" />
      </template>
    </q-input>

    <q-table
      flat
      bordered
      :rows="rows"
      :columns="columns"
      row-key="id"
      :loading="loading"
      v-model:pagination="pagination"
      :rows-per-page-options="[10, 20, 50]"
      @request="onRequest"
    >
      <template #body-cell-image="props">
        <q-td :props="props">
          <q-avatar size="44px">
            <img :src="props.row.image" :alt="fullName(props.row)" />
          </q-avatar>
        </q-td>
      </template>

      <template #body-cell-gender="props">
        <q-td :props="props">
          <q-badge
            :color="props.row.gender === 'female' ? 'pink-5' : 'blue-5'"
            :label="genderLabel(props.row.gender)"
          />
        </q-td>
      </template>

      <template #body-cell-acciones="props">
        <q-td :props="props" class="text-center">
          <q-btn dense flat round color="primary" icon="visibility" @click="verDetalle(props.row)">
            <q-tooltip>Ver detalle</q-tooltip>
          </q-btn>
        </q-td>
      </template>

      <template #loading>
        <q-inner-loading showing color="primary" />
      </template>

      <template #no-data>
        <div class="full-width row flex-center q-py-md text-grey-7">
          <q-icon name="search_off" size="sm" class="q-mr-sm" />
          {{ emptyMessage }}
        </div>
      </template>
    </q-table>

    <user-detail-dialog v-model="detailOpen" :user="selectedUser" />
  </q-page>
</template>

<script setup>
import { ref, watch, computed, onMounted } from 'vue'
import { Notify } from 'quasar'
import { api } from 'boot/axios'
import UserDetailDialog from 'components/UserDetailDialog.vue'

const PAGE_SIZE = 10

const fullName = (row) => `${row.firstName} ${row.lastName}`
const genderLabel = (g) => (g === 'male' ? 'Masculino' : g === 'female' ? 'Femenino' : g || '—')

const columns = [
  { name: 'image', label: 'Foto', field: 'image', align: 'center' },
  { name: 'nombre', label: 'Nombre completo', field: fullName, align: 'left' },
  { name: 'age', label: 'Edad', field: 'age', align: 'center' },
  { name: 'gender', label: 'Género', field: 'gender', align: 'left' },
  { name: 'email', label: 'Correo', field: 'email', align: 'left' },
  { name: 'company', label: 'Empresa', field: (r) => r.company?.name, align: 'left' },
  { name: 'title', label: 'Cargo', field: (r) => r.company?.title, align: 'left' },
  { name: 'city', label: 'Ciudad', field: (r) => r.address?.city, align: 'left' },
  { name: 'country', label: 'País', field: (r) => r.address?.country, align: 'left' },
  { name: 'acciones', label: 'Acciones', field: 'id', align: 'center' },
]

const rows = ref([])
const loading = ref(false)
const search = ref('')
const pagination = ref({
  page: 1,
  rowsPerPage: PAGE_SIZE,
  rowsNumber: 0,
})

const emptyMessage = computed(() =>
  search.value?.trim()
    ? `No se encontraron colaboradores para «${search.value.trim()}».`
    : 'No hay colaboradores para mostrar.',
)

const detailOpen = ref(false)
const selectedUser = ref(null)
const verDetalle = (user) => {
  selectedUser.value = user
  detailOpen.value = true
}

const fetchUsers = async (page, rowsPerPage) => {
  loading.value = true
  try {
    const limit = rowsPerPage || PAGE_SIZE
    const skip = (page - 1) * limit
    const q = search.value?.trim()
    const endpoint = q ? '/users/search' : '/users'
    const params = q ? { q, limit, skip } : { limit, skip }
    const { data } = await api.get(endpoint, { params })
    rows.value = data.users ?? []
    pagination.value.page = page
    pagination.value.rowsPerPage = limit
    pagination.value.rowsNumber = data.total ?? 0
  } catch (err) {
    console.error('Error al cargar usuarios:', err)
    Notify.create({ type: 'negative', message: 'No se pudo cargar el directorio.' })
  } finally {
    loading.value = false
  }
}

const onRequest = (props) => {
  fetchUsers(props.pagination.page, props.pagination.rowsPerPage)
}

// Al cambiar el texto de búsqueda, siempre volver a la primera página.
watch(search, () => {
  fetchUsers(1, pagination.value.rowsPerPage)
})

onMounted(() => fetchUsers(pagination.value.page, pagination.value.rowsPerPage))
</script>
