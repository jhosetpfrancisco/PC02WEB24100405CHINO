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

    <!-- Filtros combinados (client-side, sin re-consumir la API) -->
    <q-card flat bordered class="q-pa-md q-mb-md">
      <div class="row items-center q-mb-sm">
        <q-icon name="filter_alt" color="primary" class="q-mr-sm" />
        <span class="text-weight-medium">Filtros</span>
        <q-space />
        <q-btn
          v-if="filtersActive"
          flat
          dense
          no-caps
          color="primary"
          icon="clear"
          label="Limpiar filtros"
          @click="clearFilters"
        />
      </div>

      <div class="row q-col-gutter-sm">
        <q-select
          v-model="filters.gender"
          :options="genderOptions"
          label="Género"
          class="col-12 col-sm-6 col-md"
          dense
          filled
          clearable
          emit-value
          map-options
        />
        <q-input
          v-model.number="filters.minAge"
          type="number"
          label="Edad mín."
          class="col-6 col-md"
          dense
          filled
          clearable
          min="0"
        />
        <q-input
          v-model.number="filters.maxAge"
          type="number"
          label="Edad máx."
          class="col-6 col-md"
          dense
          filled
          clearable
          min="0"
        />
        <q-select
          v-model="filters.company"
          :options="companyOpts"
          label="Empresa"
          class="col-12 col-sm-6 col-md"
          dense
          filled
          clearable
          use-input
          input-debounce="0"
          @filter="onCompanyFilter"
        />
        <q-select
          v-model="filters.city"
          :options="cityOpts"
          label="Ciudad"
          class="col-12 col-sm-6 col-md"
          dense
          filled
          clearable
          use-input
          input-debounce="0"
          @filter="onCityFilter"
        />
        <q-select
          v-model="filters.country"
          :options="countryOpts"
          label="País"
          class="col-12 col-sm-6 col-md"
          dense
          filled
          clearable
          use-input
          input-debounce="0"
          @filter="onCountryFilter"
        />
      </div>
    </q-card>

    <q-table
      flat
      bordered
      :rows="displayRows"
      :columns="columns"
      row-key="id"
      :loading="tableLoading"
      v-model:pagination="pagination"
      :rows-per-page-options="[10, 20, 50]"
      @request="onRequest"
    >
      <template #top-left>
        <q-badge v-if="filtersActive" color="primary" outline class="q-pa-sm">
          Filtrando {{ clientRows.length }} de {{ allUsers.length }} (local)
        </q-badge>
      </template>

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
import { ref, reactive, watch, computed, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { Notify } from 'quasar'
import { api } from 'boot/axios'
import { useUsersStore } from 'stores/users'
import UserDetailDialog from 'components/UserDetailDialog.vue'

const PAGE_SIZE = 10

const store = useUsersStore()
const { allUsers, loadingAll } = storeToRefs(store)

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

// --- Estado de datos (modo server: página del API) ---
const rows = ref([])
const loading = ref(false)
const search = ref('')
const pagination = ref({
  page: 1,
  rowsPerPage: PAGE_SIZE,
  rowsNumber: 0,
})

// --- Filtros (P7, client-side) ---
const genderOptions = [
  { label: 'Masculino', value: 'male' },
  { label: 'Femenino', value: 'female' },
]
const filters = reactive({
  gender: null,
  minAge: null,
  maxAge: null,
  company: null,
  city: null,
  country: null,
})

const hasVal = (v) => v !== null && v !== undefined && v !== ''
const filtersActive = computed(
  () =>
    hasVal(filters.gender) ||
    hasVal(filters.minAge) ||
    hasVal(filters.maxAge) ||
    hasVal(filters.company) ||
    hasVal(filters.city) ||
    hasVal(filters.country),
)

// Opciones de los selects (searchable) derivadas del dataset completo.
const distinctSorted = (getter) =>
  [...new Set(allUsers.value.map(getter).filter(Boolean))].sort((a, b) =>
    String(a).localeCompare(String(b)),
  )
const companyOpts = ref([])
const cityOpts = ref([])
const countryOpts = ref([])
const resetOptionCaches = () => {
  companyOpts.value = distinctSorted((u) => u.company?.name)
  cityOpts.value = distinctSorted((u) => u.address?.city)
  countryOpts.value = distinctSorted((u) => u.address?.country)
}
const makeFilterHandler = (getter, target) => (val, update) => {
  update(() => {
    const needle = (val || '').toLowerCase()
    const full = distinctSorted(getter)
    target.value = needle ? full.filter((o) => o.toLowerCase().includes(needle)) : full
  })
}
const onCompanyFilter = makeFilterHandler((u) => u.company?.name, companyOpts)
const onCityFilter = makeFilterHandler((u) => u.address?.city, cityOpts)
const onCountryFilter = makeFilterHandler((u) => u.address?.country, countryOpts)

// Dataset filtrado en cliente (búsqueda + filtros combinados).
const clientRows = computed(() => {
  let list = allUsers.value
  const q = search.value?.trim().toLowerCase()
  if (q) list = list.filter((u) => `${u.firstName} ${u.lastName}`.toLowerCase().includes(q))
  if (hasVal(filters.gender)) list = list.filter((u) => u.gender === filters.gender)
  if (hasVal(filters.minAge)) list = list.filter((u) => u.age >= Number(filters.minAge))
  if (hasVal(filters.maxAge)) list = list.filter((u) => u.age <= Number(filters.maxAge))
  if (hasVal(filters.company)) list = list.filter((u) => u.company?.name === filters.company)
  if (hasVal(filters.city)) list = list.filter((u) => u.address?.city === filters.city)
  if (hasVal(filters.country)) list = list.filter((u) => u.address?.country === filters.country)
  return list
})

// Página visible: en modo filtros, se corta el dataset local; si no, la página del API.
const displayRows = computed(() => {
  if (!filtersActive.value) return rows.value
  const rpp = pagination.value.rowsPerPage
  const start = (pagination.value.page - 1) * rpp
  return clientRows.value.slice(start, start + rpp)
})

const tableLoading = computed(() => loading.value || (filtersActive.value && loadingAll.value))

const emptyMessage = computed(() =>
  search.value?.trim() || filtersActive.value
    ? 'No se encontraron colaboradores con los criterios seleccionados.'
    : 'No hay colaboradores para mostrar.',
)

// --- Detalle ---
const detailOpen = ref(false)
const selectedUser = ref(null)
const verDetalle = (user) => {
  selectedUser.value = user
  detailOpen.value = true
}

// --- Carga desde el API (modo server) ---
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
  pagination.value.page = props.pagination.page
  pagination.value.rowsPerPage = props.pagination.rowsPerPage
  if (filtersActive.value) {
    pagination.value.rowsNumber = clientRows.value.length
  } else {
    fetchUsers(props.pagination.page, props.pagination.rowsPerPage)
  }
}

const clearFilters = () => {
  filters.gender = null
  filters.minAge = null
  filters.maxAge = null
  filters.company = null
  filters.city = null
  filters.country = null
}

// La búsqueda siempre reinicia a la primera página; en modo server consulta el API.
watch(search, () => {
  pagination.value.page = 1
  if (!filtersActive.value) fetchUsers(1, pagination.value.rowsPerPage)
})

// Al activar/desactivar el modo filtros.
watch(filtersActive, (active) => {
  pagination.value.page = 1
  if (active) {
    pagination.value.rowsNumber = clientRows.value.length
  } else {
    fetchUsers(1, pagination.value.rowsPerPage)
  }
})

// Cambios de filtros dentro del modo local: reiniciar página y recalcular total.
watch(
  filters,
  () => {
    if (filtersActive.value) pagination.value.page = 1
  },
  { deep: true },
)
watch(clientRows, () => {
  if (filtersActive.value) pagination.value.rowsNumber = clientRows.value.length
})

// Cargar opciones de filtros cuando llegue el dataset completo.
watch(allUsers, resetOptionCaches)

onMounted(() => {
  fetchUsers(pagination.value.page, pagination.value.rowsPerPage)
  store.fetchAllUsers() // dataset completo para filtros (una sola vez, cacheado)
})
</script>
