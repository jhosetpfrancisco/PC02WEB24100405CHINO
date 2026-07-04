<template>
  <q-layout view="hHh lpR fFf">
    <q-header elevated>
      <q-toolbar>
        <q-icon name="corporate_fare" size="28px" class="q-mr-sm" />
        <q-toolbar-title> Directorio Corporativo </q-toolbar-title>
        <div class="text-caption">PC02 · 24100405 · Chino</div>
      </q-toolbar>

      <q-tabs align="left" no-caps>
        <q-route-tab to="/" exact icon="groups" label="Directorio" />
        <q-route-tab to="/dashboard" icon="insights" label="Dashboard" />
        <q-route-tab to="/comparar" icon="compare_arrows" label="Comparar" />
      </q-tabs>
    </q-header>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup></script>
