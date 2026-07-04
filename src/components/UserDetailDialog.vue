<template>
  <q-dialog v-model="model">
    <q-card style="min-width: 360px; max-width: 92vw; width: 480px">
      <q-card-section class="row items-center no-wrap q-gutter-md">
        <q-avatar size="72px">
          <img v-if="user?.image" :src="user.image" :alt="fullName" />
        </q-avatar>
        <div class="col">
          <div class="text-h6">{{ fullName }}</div>
          <div class="text-subtitle2 text-grey-7">
            {{ user?.company?.title }} · {{ user?.company?.name }}
          </div>
        </div>
        <q-btn flat round dense icon="close" v-close-popup />
      </q-card-section>

      <q-separator />

      <q-list>
        <q-item>
          <q-item-section avatar><q-icon name="mail" color="primary" /></q-item-section>
          <q-item-section>{{ user?.email }}</q-item-section>
        </q-item>
        <q-item>
          <q-item-section avatar><q-icon name="call" color="primary" /></q-item-section>
          <q-item-section>{{ user?.phone }}</q-item-section>
        </q-item>
        <q-item>
          <q-item-section avatar><q-icon name="place" color="primary" /></q-item-section>
          <q-item-section>{{ user?.address?.city }}, {{ user?.address?.country }}</q-item-section>
        </q-item>
        <q-item>
          <q-item-section avatar><q-icon name="badge" color="primary" /></q-item-section>
          <q-item-section>{{ user?.age }} años · {{ genderLabel }}</q-item-section>
        </q-item>
      </q-list>

      <q-card-actions align="right">
        <q-btn flat label="Cerrar" color="primary" v-close-popup />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed } from 'vue'

const model = defineModel({ type: Boolean, default: false })
const props = defineProps({ user: { type: Object, default: null } })

const fullName = computed(() => (props.user ? `${props.user.firstName} ${props.user.lastName}` : ''))
const genderLabel = computed(() => {
  const g = props.user?.gender
  return g === 'male' ? 'Masculino' : g === 'female' ? 'Femenino' : g || ''
})
</script>
