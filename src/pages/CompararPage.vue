<template>
  <q-page class="q-pa-md">
    <div class="text-h5 q-mb-xs">Comparar colaboradores</div>
    <div class="text-subtitle2 text-grey-7 q-mb-md">
      Selecciona dos colaboradores para comparar sus características.
    </div>

    <div class="row q-col-gutter-md q-mb-md">
      <q-select
        v-model="idA"
        :options="optsA"
        label="Colaborador A"
        class="col-12 col-md-6"
        filled
        clearable
        use-input
        input-debounce="0"
        emit-value
        map-options
        :loading="loadingA"
        @filter="onFilterA"
      >
        <template #prepend><q-icon name="person" /></template>
        <template #option="{ itemProps, opt }">
          <q-item v-bind="itemProps">
            <q-item-section>
              <q-item-label>{{ opt.label }}</q-item-label>
              <q-item-label caption>{{ opt.company }}</q-item-label>
            </q-item-section>
          </q-item>
        </template>
      </q-select>

      <q-select
        v-model="idB"
        :options="optsB"
        label="Colaborador B"
        class="col-12 col-md-6"
        filled
        clearable
        use-input
        input-debounce="0"
        emit-value
        map-options
        :loading="loadingB"
        @filter="onFilterB"
      >
        <template #prepend><q-icon name="person" /></template>
        <template #option="{ itemProps, opt }">
          <q-item v-bind="itemProps">
            <q-item-section>
              <q-item-label>{{ opt.label }}</q-item-label>
              <q-item-label caption>{{ opt.company }}</q-item-label>
            </q-item-section>
          </q-item>
        </template>
      </q-select>
    </div>

    <div v-if="loadingA || loadingB" class="row justify-center q-pa-xl">
      <q-spinner color="primary" size="3rem" />
    </div>

    <q-card v-else-if="userA && userB" flat bordered>
      <q-markup-table flat>
        <thead>
          <tr>
            <th class="text-left" style="width: 220px">Característica</th>
            <th class="text-center">
              <div class="column items-center q-py-sm">
                <q-avatar size="48px" class="q-mb-xs">
                  <img :src="userA.image" :alt="fullName(userA)" />
                </q-avatar>
                <div class="text-weight-bold">{{ fullName(userA) }}</div>
              </div>
            </th>
            <th class="text-center">
              <div class="column items-center q-py-sm">
                <q-avatar size="48px" class="q-mb-xs">
                  <img :src="userB.image" :alt="fullName(userB)" />
                </q-avatar>
                <div class="text-weight-bold">{{ fullName(userB) }}</div>
              </div>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in comparison" :key="row.label">
            <td class="text-left text-weight-medium">{{ row.label }}</td>
            <td class="text-center" :class="{ 'bg-amber-1': row.diff }">{{ row.a }}</td>
            <td class="text-center" :class="{ 'bg-amber-1': row.diff }">{{ row.b }}</td>
          </tr>
        </tbody>
      </q-markup-table>
    </q-card>

    <div v-else class="column items-center text-grey-7 q-pa-xl">
      <q-icon name="compare_arrows" size="40px" class="q-mb-sm" />
      <div>Selecciona dos colaboradores para ver la comparación.</div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { Notify } from 'quasar'
import { api } from 'boot/axios'
import { useUsersStore } from 'stores/users'

const store = useUsersStore()
const { allUsers } = storeToRefs(store)

const fullName = (u) => `${u.firstName} ${u.lastName}`
const genderLabel = (g) => (g === 'male' ? 'Masculino' : g === 'female' ? 'Femenino' : g || '—')

const idA = ref(null)
const idB = ref(null)
const userA = ref(null)
const userB = ref(null)
const loadingA = ref(false)
const loadingB = ref(false)

// Opciones (buscables) del dataset completo; cada lista excluye al ya elegido del otro lado.
const baseOptions = computed(() =>
  allUsers.value.map((u) => ({
    label: `${u.firstName} ${u.lastName}`,
    value: u.id,
    company: u.company?.name,
  })),
)
const optsA = ref([])
const optsB = ref([])
const buildFilter = (target, excludeIdRef) => (val, update) => {
  update(() => {
    const needle = (val || '').toLowerCase()
    target.value = baseOptions.value.filter(
      (o) => o.value !== excludeIdRef.value && (!needle || o.label.toLowerCase().includes(needle)),
    )
  })
}
const onFilterA = buildFilter(optsA, idB)
const onFilterB = buildFilter(optsB, idA)

const fetchUser = async (id) => {
  const { data } = await api.get(`/users/${id}`)
  return data
}

watch(idA, async (id) => {
  if (!id) {
    userA.value = null
    return
  }
  loadingA.value = true
  try {
    userA.value = await fetchUser(id)
  } catch (err) {
    console.error('Error al cargar colaborador A:', err)
    Notify.create({ type: 'negative', message: 'No se pudo cargar el colaborador A.' })
    userA.value = null
  } finally {
    loadingA.value = false
  }
})

watch(idB, async (id) => {
  if (!id) {
    userB.value = null
    return
  }
  loadingB.value = true
  try {
    userB.value = await fetchUser(id)
  } catch (err) {
    console.error('Error al cargar colaborador B:', err)
    Notify.create({ type: 'negative', message: 'No se pudo cargar el colaborador B.' })
    userB.value = null
  } finally {
    loadingB.value = false
  }
})

const comparison = computed(() => {
  const a = userA.value
  const b = userB.value
  if (!a || !b) return []
  const pairs = [
    ['Nombre', fullName(a), fullName(b)],
    ['Edad', a.age, b.age],
    ['Género', genderLabel(a.gender), genderLabel(b.gender)],
    ['Empresa', a.company?.name, b.company?.name],
    ['Cargo', a.company?.title, b.company?.title],
    ['Universidad', a.university, b.university],
    ['Ciudad', a.address?.city, b.address?.city],
    ['País', a.address?.country, b.address?.country],
    ['Altura', `${a.height} cm`, `${b.height} cm`],
    ['Peso', `${a.weight} kg`, `${b.weight} kg`],
    ['Grupo sanguíneo', a.bloodGroup, b.bloodGroup],
  ]
  return pairs.map(([label, va, vb]) => ({
    label,
    a: va,
    b: vb,
    diff: String(va) !== String(vb),
  }))
})

watch(
  allUsers,
  () => {
    optsA.value = baseOptions.value
    optsB.value = baseOptions.value
  },
  { immediate: true },
)

onMounted(() => store.fetchAllUsers())
</script>
