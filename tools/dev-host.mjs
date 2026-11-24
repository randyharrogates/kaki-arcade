/** Whether a host address is still assigned; local and wildcard hosts need no watch.
 * @param {string} host
 * @param {ReturnType<import('node:os').networkInterfaces>} interfaces
 * @returns {boolean}
 */
export function hostStillAssigned(host, interfaces) {
  if (['127.0.0.1', '::1', 'localhost', '0.0.0.0'].includes(host)) return true;
  return Object.values(interfaces).some(addresses => addresses?.some(address => address.address === host));
}
