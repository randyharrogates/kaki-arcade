/** PLAT-034 (D-461): keep each lazy route's CSS preload attached to its own import.
 * A conditional import expression can be folded into one preload using only
 * the last branch's dependencies by the production bundler.
 */
async function hostRoute() {
  const route = await import('./host-route');
  return route.HostLobby;
}
async function landingRoute() {
  const route = await import('./landing-route');
  return route.Landing;
}
export function loadShellRoute(host: boolean) {
  return host ? hostRoute() : landingRoute();
}
