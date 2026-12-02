export default defineNuxtRouteMiddleware((to) => {
  const moved = movedTo(to.path)
  if (moved) return navigateTo({ path: moved, query: to.query }, { replace: true, redirectCode: 301 })
  if (isHidden(to.path)) return navigateTo('/stories', { replace: true })
  if (isGone(to.path)) return navigateTo('/', { replace: true })
})
