<script setup lang="ts">
// Αρχική: the Plegma framed on the best stories of the latest week, with the hero over it. The large search is in the page, the one of the top bar waits (hero).
// Under the hero «Η επικαιρότητα»: the calendar and the story of the picked day, with the Plegma between them showing that day (components/HomeToday.vue).
definePageMeta({ plegma: true, hero: true })
const { t } = useI18n()
// Under it «Μεθοδολογία»: the three steps from the collection to the check, as cards beside animations of the dots (components/home/HomeMethod.vue).
// The stage reads these as soon as the page is hydrated: they start now, beside the scripts, so the web does not wait for the scripts to ask for them.
// home.json is not in the list: the prerendered page carries it, and a preload nobody reads is a console warning.
// Between the hero and «Η επικαιρότητα»: the banner that asks a visitor who is not signed in to create an account (components/home/HomeGate.vue).
useHead({ title: () => t('home.title'), link: ['stories', 'plegma'].map(key => ({ rel: 'preload', as: 'fetch', crossorigin: 'anonymous', href: `/data/${key}.json` })) })
</script>

<template>
  <HomeHero />
  <HomeGate />
  <ClientOnly>
    <HomeToday />
    <div class="home-today-more"><a class="home-hero-more" href="#home-method">{{ t('home.method.title') }}<AppIcon name="chevron-down" class="icon icon-sm" /></a></div>
  </ClientOnly>
  <HomeMethod />
</template>
