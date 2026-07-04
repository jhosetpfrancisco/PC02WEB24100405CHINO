<template>
  <q-dialog v-model="model">
    <q-card style="width: 680px; max-width: 94vw">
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

      <q-tabs
        v-model="tab"
        align="left"
        active-color="primary"
        indicator-color="primary"
        narrow-indicator
      >
        <q-tab name="detalle" icon="badge" label="Detalle" no-caps />
        <q-tab name="compras" icon="shopping_cart" label="Compras" no-caps />
      </q-tabs>

      <q-separator />

      <q-tab-panels v-model="tab" animated>
        <!-- Detalle -->
        <q-tab-panel name="detalle" class="scroll" style="max-height: 60vh">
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
        </q-tab-panel>

        <!-- Compras -->
        <q-tab-panel name="compras" class="scroll" style="max-height: 60vh">
          <div v-if="loadingCarts" class="row justify-center q-pa-lg">
            <q-spinner color="primary" size="2.5rem" />
          </div>

          <div v-else-if="!carts.length" class="text-center text-grey-7 q-pa-lg">
            <q-icon name="remove_shopping_cart" size="32px" class="q-mb-sm" />
            <div>Este colaborador no tiene compras registradas.</div>
          </div>

          <template v-else>
            <div v-for="cart in carts" :key="cart.id" class="q-mb-md">
              <div class="text-caption text-grey-7 q-mb-xs">
                Carrito #{{ cart.id }} · {{ cart.totalProducts }} productos ·
                {{ cart.totalQuantity }} unidades
              </div>
              <q-markup-table flat bordered dense>
                <thead>
                  <tr>
                    <th class="text-left">Producto</th>
                    <th class="text-center">Cantidad</th>
                    <th class="text-right">Precio unitario</th>
                    <th class="text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="p in cart.products" :key="p.id">
                    <td class="text-left">
                      <div class="row items-center no-wrap q-gutter-sm">
                        <q-avatar rounded size="36px">
                          <img :src="p.thumbnail" :alt="p.title" />
                        </q-avatar>
                        <span>{{ p.title }}</span>
                      </div>
                    </td>
                    <td class="text-center">{{ p.quantity }}</td>
                    <td class="text-right">{{ money(p.price) }}</td>
                    <td class="text-right">{{ money(p.total) }}</td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr>
                    <td colspan="3" class="text-right text-weight-medium">Total general</td>
                    <td class="text-right text-weight-bold text-primary">{{ money(cart.total) }}</td>
                  </tr>
                </tfoot>
              </q-markup-table>
            </div>
          </template>
        </q-tab-panel>
      </q-tab-panels>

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

const tab = ref('detalle')

const detail = ref(null)
const loadingDetail = ref(false)

const carts = ref([])
const loadingCarts = ref(false)

// Encabezado: usa el detalle ya cargado o los datos de la fila mientras carga.
const head = computed(() => detail.value ?? props.user)
const fullName = computed(() => (head.value ? `${head.value.firstName} ${head.value.lastName}` : ''))
const genderLabel = (g) => (g === 'male' ? 'Masculino' : g === 'female' ? 'Femenino' : g || '')
const money = (n) =>
  `$ ${Number(n ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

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

const loadCarts = async (id) => {
  loadingCarts.value = true
  carts.value = []
  try {
    const { data } = await api.get(`/users/${id}/carts`)
    carts.value = Array.isArray(data?.carts) ? data.carts : []
  } catch (err) {
    console.error('Error al cargar compras:', err)
    Notify.create({ type: 'negative', message: 'No se pudieron cargar las compras.' })
  } finally {
    loadingCarts.value = false
  }
}

watch(model, (open) => {
  if (open && props.user?.id != null) {
    tab.value = 'detalle'
    loadDetail(props.user.id)
    loadCarts(props.user.id)
  } else if (!open) {
    detail.value = null
    carts.value = []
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
