<template>
  <q-dialog v-model="model">
    <q-card style="width: 640px; max-width: 92vw">
      <q-card-section class="row items-center no-wrap q-gutter-md">
        <q-avatar size="72px">
          <img v-if="head?.image" :src="head.image" :alt="fullName" />
        </q-avatar>
        <div class="col">
          <div class="text-h6">{{ fullName }}</div>
          <div class="text-subtitle2 text-grey-7">
            {{ head?.company?.title }} · {{ head?.company?.name }}
          </div>
        </div>
        <q-btn flat round dense icon="close" v-close-popup />
      </q-card-section>

      <q-separator />

      <q-card-section class="scroll" style="max-height: 62vh">
        <div v-if="loadingDetail" class="row justify-center q-pa-lg">
          <q-spinner color="primary" size="2.5rem" />
        </div>

        <template v-else-if="detail">
          <div v-for="section in sections" :key="section.title" class="q-mb-md">
            <div class="row items-center text-primary text-weight-medium q-mb-xs">
              <q-icon :name="section.icon" size="20px" class="q-mr-sm" />
              {{ section.title }}
            </div>
            <q-list dense bordered class="rounded-borders">
              <q-item v-for="row in section.rows" :key="row.label">
                <q-item-section class="text-grey-8" style="max-width: 180px">
                  {{ row.label }}
                </q-item-section>
                <q-item-section class="text-right">{{ row.value }}</q-item-section>
              </q-item>
            </q-list>
          </div>
        </template>
      </q-card-section>

      <q-separator />

      <q-card-actions align="right">
        <q-btn flat label="Cerrar" color="primary" v-close-popup />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { Notify } from 'quasar'
import { api } from 'boot/axios'

const model = defineModel({ type: Boolean, default: false })
const props = defineProps({ user: { type: Object, default: null } })

const detail = ref(null)
const loadingDetail = ref(false)

// Encabezado: usa el detalle ya cargado o los datos de la fila mientras carga.
const head = computed(() => detail.value ?? props.user)
const fullName = computed(() => (head.value ? `${head.value.firstName} ${head.value.lastName}` : ''))
const genderLabel = (g) => (g === 'male' ? 'Masculino' : g === 'female' ? 'Femenino' : g || '')

const loadDetail = async (id) => {
  loadingDetail.value = true
  detail.value = null
  try {
    const { data } = await api.get(`/users/${id}`)
    detail.value = data
  } catch (err) {
    console.error('Error al cargar detalle:', err)
    Notify.create({ type: 'negative', message: 'No se pudo cargar el detalle del colaborador.' })
  } finally {
    loadingDetail.value = false
  }
}

watch(model, (open) => {
  if (open && props.user?.id != null) {
    loadDetail(props.user.id)
  } else if (!open) {
    detail.value = null
  }
})

// Solo se muestran filas con valor.
const buildRows = (pairs) =>
  pairs
    .filter(([, value]) => value !== null && value !== undefined && value !== '')
    .map(([label, value]) => ({ label, value }))

const sections = computed(() => {
  const u = detail.value
  if (!u) return []
  return [
    {
      icon: 'person',
      title: 'Datos personales',
      rows: buildRows([
        ['Nombre completo', `${u.firstName} ${u.lastName}`],
        ['Nombre de soltera', u.maidenName],
        ['Edad', u.age],
        ['Género', genderLabel(u.gender)],
        ['Correo', u.email],
        ['Teléfono', u.phone],
        ['Fecha de nacimiento', u.birthDate],
        ['Usuario', u.username],
        ['Rol', u.role],
      ]),
    },
    {
      icon: 'work',
      title: 'Información laboral',
      rows: buildRows([
        ['Empresa', u.company?.name],
        ['Cargo', u.company?.title],
        ['Departamento', u.company?.department],
        [
          'Dirección de la empresa',
          u.company?.address
            ? `${u.company.address.address}, ${u.company.address.city}, ${u.company.address.country}`
            : null,
        ],
      ]),
    },
    {
      icon: 'place',
      title: 'Dirección',
      rows: buildRows([
        ['Dirección', u.address?.address],
        ['Ciudad', u.address?.city],
        ['Estado', u.address ? `${u.address.state} (${u.address.stateCode})` : null],
        ['Código postal', u.address?.postalCode],
        ['País', u.address?.country],
      ]),
    },
    {
      icon: 'school',
      title: 'Universidad',
      rows: buildRows([['Universidad', u.university]]),
    },
    {
      icon: 'account_balance',
      title: 'Banco',
      rows: buildRows([
        ['Tipo de tarjeta', u.bank?.cardType],
        ['Número de tarjeta', u.bank?.cardNumber],
        ['Expira', u.bank?.cardExpire],
        ['Moneda', u.bank?.currency],
        ['IBAN', u.bank?.iban],
      ]),
    },
    {
      icon: 'straighten',
      title: 'Información física',
      rows: buildRows([
        ['Altura', u.height != null ? `${u.height} cm` : null],
        ['Peso', u.weight != null ? `${u.weight} kg` : null],
        ['Color de ojos', u.eyeColor],
        ['Cabello', u.hair ? `${u.hair.color} (${u.hair.type})` : null],
        ['Grupo sanguíneo', u.bloodGroup],
      ]),
    },
    {
      icon: 'currency_bitcoin',
      title: 'Criptomonedas',
      rows: buildRows([
        ['Moneda', u.crypto?.coin],
        ['Red', u.crypto?.network],
        ['Wallet', u.crypto?.wallet],
      ]),
    },
  ]
})
</script>
