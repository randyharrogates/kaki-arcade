import type { NetworkInterfaceInfo } from 'node:os';
import { expect, it } from 'vitest';
import { hostStillAssigned } from './dev-host.mjs';

const interfaces: Record<string, NetworkInterfaceInfo[] | undefined> = {
  en0: [
    { address: '192.168.50.12', family: 'IPv4', internal: false, netmask: '255.255.255.0', mac: '00:11:22:33:44:55', cidr: '192.168.50.12/24' },
    { address: '2001:db8::12', family: 'IPv6', internal: false, netmask: 'ffff:ffff:ffff:ffff::', mac: '00:11:22:33:44:55', cidr: '2001:db8::12/64', scopeid: 0 },
  ],
  missing: undefined,
};

it.each(['127.0.0.1', '::1', 'localhost', '0.0.0.0'])('%s always counts as assigned', host => {
  expect(hostStillAssigned(host, {})).toBe(true);
});

it.each(['192.168.50.12', '2001:db8::12'])('finds assigned address %s', host => {
  expect(hostStillAssigned(host, interfaces)).toBe(true);
});

it.each(['192.168.0.8', '2001:db8::8'])('rejects absent address %s', host => {
  expect(hostStillAssigned(host, interfaces)).toBe(false);
  expect(hostStillAssigned(host, {})).toBe(false);
});
