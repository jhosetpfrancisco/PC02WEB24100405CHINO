<template>
  <q-page class="q-pa-md">
    <div class="text-h5 q-mb-xs">Dashboard</div>
    <div class="text-subtitle2 text-grey-7 q-mb-md">
      Indicadores generales del directorio corporativo.
    </div>

    <div v-if="showSpinner" class="row justify-center q-pa-xl">
      <q-spinner color="primary" size="3rem" />
    </div>

    <div v-else-if="loadError" class="column items-center q-pa-xl text-grey-7">
      <q-icon name="error_outline" size="40px" class="q-mb-sm" />
      <div class="q-mb-md">No se pudieron cargar los indicadores.</div>
      <q-btn color="primary" label="Reintentar" unelevated @click="load" />
    </div>

    <template v-else>
      <!-- Fila 1: stats destacados + dona de género -->
      <div class="row q-col-gutter-md">
        <div class="col-12 col-sm-6 col-md-3">
          <q-card flat bordered class="full-height">
            <q-card-section class="column items-center text-center q-py-lg">
              <q-avatar color="primary" text-color="white" icon="groups" size="56px" />
              <div class="text-h3 text-weight-bold q-mt-sm">{{ stats.total }}</div>
              <div class="text-subtitle2 text-grey-7">Total de usuarios</div>
            </q-card-section>
          </q-card>
        </div>

        <div class="col-12 col-sm-6 col-md-3">
          <q-card flat bordered class="full-height">
            <q-card-section class="column items-center text-center q-py-md">
              <q-circular-progress
                show-value
                :value="stats.femalePct"
                size="112px"
                :thickness="0.2"
                color="pink-5"
                track-color="blue-6"
                class="q-my-sm"
              >
                <div class="column items-center">
                  <div class="text-h6 text-weight-bold">{{ stats.total }}</div>
                  <div class="text-caption text-grey-7">total</div>
                </div>
              </q-circular-progress>
              <div class="row q-gutter-md q-mt-xs">
                <div class="row items-center no-wrap">
                  <q-icon name="male" color="blue-6" size="18px" class="q-mr-xs" />
                  <span class="text-weight-medium">{{ stats.hombres }}</span>
                  <span class="text-grey-7 q-ml-xs">Hombres</span>
                </div>
                <div class="row items-center no-wrap">
                  <q-icon name="female" color="pink-5" size="18px" class="q-mr-xs" />
                  <span class="text-weight-medium">{{ stats.mujeres }}</span>
                  <span class="text-grey-7 q-ml-xs">Mujeres</span>
                </div>
              </div>
            </q-card-section>
          </q-card>
        </div>

        <div class="col-12 col-sm-6 col-md-3">
          <q-card flat bordered class="full-height">
            <q-card-section class="column items-center text-center q-py-lg">
              <q-avatar color="deep-purple-5" text-color="white" icon="cake" size="56px" />
              <div class="text-h3 text-weight-bold q-mt-sm">{{ stats.promedio }}</div>
              <div class="text-subtitle2 text-grey-7">Promedio de edad (años)</div>
            </q-card-section>
          </q-card>
        </div>

        <div class="col-12 col-sm-6 col-md-3">
          <q-card flat bordered class="full-height">
            <q-card-section class="q-py-md">
              <div class="row items-center q-mb-md">
                <q-avatar color="teal-6" text-color="white" icon="apartment" size="40px" />
                <div class="q-ml-sm">
                  <div class="text-h5 text-weight-bold">{{ stats.empresas }}</div>
                  <div class="text-caption text-grey-7">Empresas distintas</div>
                </div>
              </div>
              <div class="row items-center">
                <q-avatar color="orange-7" text-color="white" icon="location_city" size="40px" />
                <div class="q-ml-sm">
                  <div class="text-h5 text-weight-bold">{{ stats.ciudades }}</div>
                  <div class="text-caption text-grey-7">Ciudades distintas</div>
                </div>
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <!-- Fila 2: rankings -->
      <div class="row q-col-gutter-md q-mt-xs">
        <div class="col-12 col-md-6">
          <q-card flat bordered>
            <q-card-section>
              <div class="row items-center text-teal-8 text-weight-medium q-mb-md">
                <q-icon name="apartment" size="20px" class="q-mr-sm" />
                Top empresas por colaboradores
              </div>
              <div v-for="(e, i) in topEmpresas" :key="e.label" class="q-mb-sm">
                <div class="row items-center justify-between no-wrap q-mb-xs">
                  <div class="ellipsis q-mr-sm">{{ i + 1 }}. {{ e.label }}</div>
                  <div class="text-weight-medium">{{ e.count }}</div>
                </div>
                <q-linear-progress
                  :value="e.count / maxEmpresa"
                  color="teal-6"
                  track-color="grey-3"
                  rounded
                  size="6px"
                />
              </div>
            </q-card-section>
          </q-card>
        </div>

        <div class="col-12 col-md-6">
          <q-card flat bordered>
            <q-card-section>
              <div class="row items-center text-orange-9 text-weight-medium q-mb-md">
                <q-icon name="location_city" size="20px" class="q-mr-sm" />
                Top ciudades por colaboradores
              </div>
              <div v-for="(c, i) in topCiudades" :key="c.label" class="q-mb-sm">
                <div class="row items-center justify-between no-wrap q-mb-xs">
                  <div class="ellipsis q-mr-sm">{{ i + 1 }}. {{ c.label }}</div>
                  <div class="text-weight-medium">{{ c.count }}</div>
                </div>
                <q-linear-progress
                  :value="c.count / maxCiudad"
                  color="orange-7"
                  track-color="grey-3"
                  rounded
                  size="6px"
                />
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>
    </template>
  </q-page>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { Notify } from 'quasar'
import { useUsersStore } from 'stores/users'

const store = useUsersStore()
const { allUsers, loadingAll } = storeToRefs(store)

const loadError = ref(false)
const showSpinner = computed(() => loadingAll.value || (!allUsers.value.length && !loadError.value))

const stats = computed(() => {
  const u = allUsers.value
  const total = u.length
  const hombres = u.filter((x) => x.gender === 'male').length
  const mujeres = u.filter((x) => x.gender === 'female').length
  const promedio = total ? u.reduce((s, x) => s + (x.age || 0), 0) / total : 0
  const empresas = new Set(u.map((x) => x.company?.name).filter(Boolean)).size
  const ciudades = new Set(u.map((x) => x.address?.city).filter(Boolean)).size
  return {
    total,
    hombres,
    mujeres,
    promedio: promedio.toFixed(1),
    femalePct: total ? (mujeres / total) * 100 : 0,
    empresas,
    ciudades,
  }
})

const topEntries = (getter, n = 5) => {
  const map = new Map()
  for (const item of allUsers.value) {
    const key = getter(item)
    if (!key) continue
    map.set(key, (map.get(key) || 0) + 1)
  }
  return [...map.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([label, count]) => ({ label, count }))
}

const topEmpresas = computed(() => topEntries((x) => x.company?.name))
const topCiudades = computed(() => topEntries((x) => x.address?.city))
const maxEmpresa = computed(() => topEmpresas.value[0]?.count || 1)
const maxCiudad = computed(() => topCiudades.value[0]?.count || 1)

const load = async () => {
  loadError.value = false
  try {
    await store.fetchAllUsers()
  } catch (err) {
    console.error('Error al cargar el dashboard:', err)
    loadError.value = true
    Notify.create({ type: 'negative', message: 'No se pudieron cargar los indicadores.' })
  }
}

onMounted(load)
</script>
