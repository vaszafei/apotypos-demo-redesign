<script setup lang="ts">
// The banner between the hero and «Η επικαιρότητα»: it asks a visitor who is not signed in to create an account to see the analyses (the pages behind SignInGate.vue).
// The page is prerendered signed out; html[data-signed-in] (assets/css/ssr.css) takes the banner away for a signed-in visitor before the first paint.
const { t } = useI18n()
const session = useSessionStore()
const auth = useAuthDrawer()
</script>

<template>
  <section v-if="!session.signedIn" class="home-gate" aria-labelledby="home-gate-title">
    <div class="home-gate-in">
      <div class="home-gate-copy">
        <h2 id="home-gate-title" class="home-gate-title">{{ t('home.gate.title') }}</h2>
        <p class="home-gate-text">{{ t('home.gate.text') }}</p>
      </div>
      <div class="home-gate-actions">
        <button type="button" class="button home-gate-register" @click="auth.open('register')">{{ t('shell.register') }}</button>
        <p class="home-gate-login">{{ t('home.gate.login') }} <button type="button" class="home-gate-link" @click="auth.open('login')">{{ t('shell.login') }}</button></p>
      </div>
    </div>
  </section>
</template>
