<template>
  <div>
    <ScrollProgress />
    <Header />
    <main>
      <slot />
    </main>
    <Footer />
    <MobileStickyCta v-if="$route.path === '/'" />
  </div>
</template>