import React from 'react';
import { AppState, Pressable, Text } from 'react-native';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import { SessionProvider, useSession } from '../src/state/session';
import { ApiError } from '../src/api/types';
import { createHotelHttpClient } from '../src/api/http';
import type { AuthMode, AuthUser } from '../src/api/types';
import type { SharedHotelSelector } from '../src/api/sharedHotelAuth';

const PROP_A = '11111111-1111-4111-8111-111111111111';
const PROP_B = '22222222-2222-4222-8222-222222222222';
const TENANT_A = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const TENANT_B = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const HOTEL = { id: 'live-platform.example', name: 'Shared platform', city: '', baseUrl: 'https://platform.example', demo: false, accent: '#245E9A' };

const calls: string[] = [];
let mode: AuthMode = 'shared_auth_preview';
let cookie: AuthUser | null = null;
let meOverride: AuthUser | null = null;
let revoked = false;
let holdHotelA: Promise<void> | null = null;
let releaseHotelA: (() => void) | null = null;

const selected = (property: 'HOTEL_A' | 'HOTEL_B'): SharedHotelSelector =>
  ({ tenant_code: property === 'HOTEL_A' ? 'tenant_a' : 'tenant_b', property_code: property });
const identity = (property: 'HOTEL_A' | 'HOTEL_B'): AuthUser => ({
  id: 'staff-' + property, username: 'manager', display_name: 'Manager', role: 'MANAGER',
  property_code: property, property_id: property === 'HOTEL_A' ? PROP_A : PROP_B,
  tenant_id: property === 'HOTEL_A' ? TENANT_A : TENANT_B,
  module_permissions: ['PMS', 'OPS'],
});

const mockApi = {
  mode: 'LIVE' as const,
  authMode: async (): Promise<AuthMode> => { calls.push('mode'); return mode; },
  logout: async () => { calls.push('logout'); cookie = null; },
  login: async (_username: string, _password: string, selector?: SharedHotelSelector): Promise<AuthUser> => {
    calls.push('login:' + (selector?.property_code ?? 'legacy'));
    const property = selector?.property_code === 'HOTEL_B' ? 'HOTEL_B' : 'HOTEL_A';
    if (property === 'HOTEL_A' && holdHotelA) await holdHotelA;
    cookie = identity(property);
    return cookie;
  },
  me: async (): Promise<AuthUser> => {
    calls.push('me');
    if (revoked || !cookie) throw new ApiError('UNAUTHORIZED');
    return meOverride ?? cookie;
  },
};
jest.mock('../src/api/factory', () => ({ apiFor: () => mockApi, dropApi: jest.fn() }));
jest.mock('../src/api/realApi', () => ({ createRealApi: () => mockApi }));
jest.mock('../src/lib/pendingLogout', () => ({
  flushPendingCookieLogouts: jest.fn(async () => {}),
  hasUnrevokedCookieForHost: jest.fn(async () => false),
  queueCookieLogout: jest.fn(async () => {}),
}));

function Panel() {
  const { hotel, user, addHotel, signIn, signOut, leaveHotel } = useSession();
  const [error, setError] = React.useState('');
  const login = (selector?: SharedHotelSelector) => {
    setError('');
    void signIn('manager', 'synthetic-password', selector)
      .catch((e: unknown) => setError(e instanceof ApiError ? e.code : 'OTHER'));
  };
  return <>
    <Text testID="hotel-host">{hotel?.baseUrl ?? 'none'}</Text>
    <Text testID="selected-property">{user?.property_code ?? 'none'}</Text>
    <Text testID="selected-tenant">{user?.tenant_id ?? 'none'}</Text>
    <Text testID="error">{error}</Text>
    <Pressable testID="connect" onPress={() => addHotel(HOTEL)}><Text>Connect</Text></Pressable>
    <Pressable testID="login-a" onPress={() => login(selected('HOTEL_A'))}><Text>Login A</Text></Pressable>
    <Pressable testID="login-b" onPress={() => login(selected('HOTEL_B'))}><Text>Login B</Text></Pressable>
    <Pressable testID="login-missing" onPress={() => login()}><Text>Missing selector</Text></Pressable>
    <Pressable testID="logout" onPress={() => void signOut()}><Text>Logout</Text></Pressable>
    <Pressable testID="leave" onPress={leaveHotel}><Text>Switch hotel</Text></Pressable>
  </>;
}
const TRUST = process.env.EXPO_PUBLIC_MARINA_TRUSTED_API_ORIGINS;
// RN's test AppState stub does not always return an EventSubscription. Every
// mounted provider must receive a real remove() across the entire suite.
const appStateHandlers = new Set<(state: string) => void>();
let appStateSpy: jest.SpyInstance;
beforeAll(() => {
  appStateSpy = jest.spyOn(AppState, 'addEventListener').mockImplementation(((
    kind: string, handler: (state: string) => void,
  ) => {
    if (kind === 'change') appStateHandlers.add(handler);
    return { remove: () => appStateHandlers.delete(handler) };
  }) as typeof AppState.addEventListener);
});
beforeEach(() => {
  calls.length = 0;
  cookie = null;
  meOverride = null;
  revoked = false;
  holdHotelA = null;
  releaseHotelA = null;
  mode = 'shared_auth_preview';
  process.env.EXPO_PUBLIC_MARINA_TRUSTED_API_ORIGINS = 'https://platform.example';
  jest.clearAllMocks();
});
afterAll(() => {
  appStateSpy.mockRestore();
  if (TRUST === undefined) delete process.env.EXPO_PUBLIC_MARINA_TRUSTED_API_ORIGINS;
  else process.env.EXPO_PUBLIC_MARINA_TRUSTED_API_ORIGINS = TRUST;
});
const setup = async () => {
  const screen = await render(<SessionProvider initialLocale="ru"><Panel /></SessionProvider>);
  fireEvent.press(screen.getByTestId('connect'));
  await waitFor(() => expect(screen.getByTestId('hotel-host').props.children).toBe('https://platform.example'));
  return screen;
};

describe('shared multi-hotel sign-in; one trusted host, unrelated owners', () => {
  it('binds A then B to different verified tenants and clears A before switching cookie', async () => {
    const screen = await setup();
    fireEvent.press(screen.getByTestId('login-a'));
    await waitFor(() => expect(screen.getByTestId('selected-property').props.children).toBe('HOTEL_A'));
    expect(screen.getByTestId('selected-tenant').props.children).toBe(TENANT_A);
    fireEvent.press(screen.getByTestId('login-b'));
    await waitFor(() => expect(screen.getByTestId('selected-property').props.children).toBe('HOTEL_B'));
    expect(screen.getByTestId('selected-tenant').props.children).toBe(TENANT_B);
    expect(calls.filter(x => x === 'logout')).toHaveLength(2);
    expect(calls).toEqual(['mode', 'logout', 'login:HOTEL_A', 'me', 'mode', 'logout', 'login:HOTEL_B', 'me']);
  });

  it('serializes overlapping LIVE logins so a stale A cookie cannot overwrite or revoke B', async () => {
    const screen = await setup();
    holdHotelA = new Promise<void>(resolve => { releaseHotelA = resolve; });
    fireEvent.press(screen.getByTestId('login-a'));
    await waitFor(() => expect(calls).toContain('login:HOTEL_A'));

    // Two hotels share ONE Android cookie jar. The second attempt must not
    // issue a logout or new login while A's first cookie write is unresolved.
    fireEvent.press(screen.getByTestId('login-b'));
    // No nested React act scope while a sign-in promise is deliberately held.
    await Promise.resolve();
    expect(calls.filter(x => x === 'logout')).toHaveLength(1);
    expect(calls).not.toContain('login:HOTEL_B');
    expect(screen.getByTestId('selected-property').props.children).toBe('none');

    releaseHotelA?.();
    await waitFor(() => expect(screen.getByTestId('selected-property').props.children).toBe('HOTEL_B'));
    expect(screen.getByTestId('selected-tenant').props.children).toBe(TENANT_B);
    expect(calls).toEqual([
      'mode', 'logout', 'login:HOTEL_A', 'me',
      'mode', 'logout', 'login:HOTEL_B', 'me',
    ]);
  });

  it('defers native sign-out until the in-flight login can no longer install a late cookie', async () => {
    const screen = await setup();
    const { flushPendingCookieLogouts, queueCookieLogout } =
      jest.requireMock('../src/lib/pendingLogout') as {
        flushPendingCookieLogouts: jest.Mock;
        queueCookieLogout: jest.Mock;
      };
    holdHotelA = new Promise<void>(resolve => { releaseHotelA = resolve; });
    fireEvent.press(screen.getByTestId('login-a'));
    await waitFor(() => expect(calls).toContain('login:HOTEL_A'));
    const logoutsBefore = calls.filter(x => x === 'logout').length;
    queueCookieLogout.mockClear();
    // Simulate a confirmed 204 for every requested host revocation.
    flushPendingCookieLogouts.mockImplementation(async (callback: (origin: string) => Promise<void>) =>
      callback('https://platform.example'));
    try {
      fireEvent.press(screen.getByTestId('logout'));
      await waitFor(() => expect(screen.getByTestId('selected-property').props.children).toBe('none'));
      // The first network login is still in flight: no second logout or
      // destructive journal cleanup is allowed to race its Set-Cookie.
      expect(calls.filter(x => x === 'logout')).toHaveLength(logoutsBefore);
      expect(queueCookieLogout).not.toHaveBeenCalled();

      releaseHotelA?.();
      await waitFor(() => expect(calls.filter(x => x === 'logout').length).toBeGreaterThan(logoutsBefore));
      await waitFor(() => expect(cookie).toBeNull());
      expect(calls[calls.length - 1]).toBe('logout');
      expect(screen.getByTestId('selected-tenant').props.children).toBe('none');
    } finally {
      flushPendingCookieLogouts.mockImplementation(async () => {});
      releaseHotelA?.();
    }
  });

  it('requires both shared selectors before sending any password or changing cookie', async () => {
    const screen = await setup();
    fireEvent.press(screen.getByTestId('login-missing'));
    await waitFor(() => expect(screen.getByTestId('error').props.children).toBe('BAD_REQUEST'));
    expect(calls).toEqual(['mode']);
    expect(screen.getByTestId('selected-property').props.children).toBe('none');
  });

  it('rejects server /me returning a different hotel, even with valid login HTTP 200', async () => {
    const screen = await setup();
    meOverride = { ...identity('HOTEL_A'), property_id: PROP_B };
    fireEvent.press(screen.getByTestId('login-a'));
    await waitFor(() => expect(screen.getByTestId('error').props.children).toBe('UNAUTHORIZED'));
    expect(screen.getByTestId('selected-property').props.children).toBe('none');
    const { queueCookieLogout } = jest.requireMock('../src/lib/pendingLogout');
    expect(queueCookieLogout).toHaveBeenCalledWith('https://platform.example');
  });

  it('clears revoked hotel A session on foreground and permits verified fresh login', async () => {
    const screen = await setup();
    fireEvent.press(screen.getByTestId('login-a'));
    await waitFor(() => expect(screen.getByTestId('selected-property').props.children).toBe('HOTEL_A'));
    revoked = true;
    await act(async () => { for (const handler of [...appStateHandlers]) handler('active'); });
    await waitFor(() => expect(screen.getByTestId('selected-property').props.children).toBe('none'));
    revoked = false;
    fireEvent.press(screen.getByTestId('login-b'));
    await waitFor(() => expect(screen.getByTestId('selected-property').props.children).toBe('HOTEL_B'));
  });

  it('rechecks after foreground recovery overlaps a failed session check', async () => {
    const screen = await setup();
    fireEvent.press(screen.getByTestId('login-a'));
    await waitFor(() => expect(screen.getByTestId('selected-property').props.children).toBe('HOTEL_A'));

    const outage = { finish: () => {} };
    const failedRead = new Promise<AuthUser>((_resolve, reject) => {
      outage.finish = () => reject(new TypeError('Network request failed'));
    });
    const me = jest.spyOn(mockApi, 'me').mockImplementationOnce(() => failedRead);
    const foreground = () => { for (const handler of [...appStateHandlers]) handler('active'); };
    try {
      await act(async () => { foreground(); });
      expect(me).toHaveBeenCalledTimes(1);
      expect(screen.getByTestId('selected-property').props.children).toBe('HOTEL_A');

      revoked = true;
      await act(async () => { foreground(); foreground(); });
      expect(me).toHaveBeenCalledTimes(1);
      await act(async () => { outage.finish(); });

      expect(me).toHaveBeenCalledTimes(2);
      expect(screen.getByTestId('selected-property').props.children).toBe('none');
    } finally {
      me.mockRestore();
    }
  });

  it('removes hotel data before a blocked durable logout queue finishes', async () => {
    const screen = await setup();
    fireEvent.press(screen.getByTestId('login-a'));
    await waitFor(() => expect(screen.getByTestId('selected-property').props.children).toBe('HOTEL_A'));
    const queueGate = { release: () => {} };
    const blockedQueue = new Promise<void>(resolve => { queueGate.release = () => resolve(); });
    const { queueCookieLogout } = jest.requireMock('../src/lib/pendingLogout') as {
      queueCookieLogout: jest.Mock;
    };
    queueCookieLogout.mockImplementationOnce(() => blockedQueue);

    // The call is intentionally held in secure storage. Local visibility must
    // not depend on storage latency, network logout or a callback retry.
    fireEvent.press(screen.getByTestId('logout'));
    await waitFor(() => expect(screen.getByTestId('selected-property').props.children).toBe('none'));
    expect(screen.getByTestId('selected-tenant').props.children).toBe('none');
    expect(queueCookieLogout).toHaveBeenCalledWith('https://platform.example');
    queueGate.release();
  });

  it('revokes the shared-host cookie when leaving hotel A without signing into another', async () => {
    const screen = await setup();
    fireEvent.press(screen.getByTestId('login-a'));
    await waitFor(() => expect(screen.getByTestId('selected-property').props.children).toBe('HOTEL_A'));
    const { queueCookieLogout, flushPendingCookieLogouts } =
      jest.requireMock('../src/lib/pendingLogout') as {
        queueCookieLogout: jest.Mock;
        flushPendingCookieLogouts: jest.Mock;
      };
    flushPendingCookieLogouts.mockImplementation(async (logout: (origin: string) => Promise<void>) =>
      logout('https://platform.example'));
    try {
      fireEvent.press(screen.getByTestId('leave'));
      await waitFor(() => expect(screen.getByTestId('hotel-host').props.children).toBe('none'));
      expect(screen.getByTestId('selected-property').props.children).toBe('none');
      await waitFor(() => expect(queueCookieLogout).toHaveBeenCalledWith('https://platform.example'));
      await waitFor(() => expect(cookie).toBeNull());
      expect(calls[calls.length - 1]).toBe('logout');
    } finally {
      flushPendingCookieLogouts.mockImplementation(async () => {});
    }
  });

  it('waits for a late A login cookie before revoking it on hotel switch', async () => {
    const screen = await setup();
    holdHotelA = new Promise<void>(resolve => { releaseHotelA = resolve; });
    fireEvent.press(screen.getByTestId('login-a'));
    await waitFor(() => expect(calls).toContain('login:HOTEL_A'));
    const priorLogouts = calls.filter(value => value === 'logout').length;
    const { flushPendingCookieLogouts } =
      jest.requireMock('../src/lib/pendingLogout') as { flushPendingCookieLogouts: jest.Mock };
    flushPendingCookieLogouts.mockImplementation(async (logout: (origin: string) => Promise<void>) =>
      logout('https://platform.example'));
    try {
      fireEvent.press(screen.getByTestId('leave'));
      await waitFor(() => expect(screen.getByTestId('hotel-host').props.children).toBe('none'));
      // No premature remote logout while Set-Cookie from A is unresolved.
      expect(calls.filter(value => value === 'logout')).toHaveLength(priorLogouts);
      expect(screen.getByTestId('selected-property').props.children).toBe('none');
      releaseHotelA?.();
      await waitFor(() => expect(calls.filter(value => value === 'logout').length).toBeGreaterThan(priorLogouts));
      await waitFor(() => expect(cookie).toBeNull());
      expect(calls[calls.length - 1]).toBe('logout');
    } finally {
      releaseHotelA?.();
      flushPendingCookieLogouts.mockImplementation(async () => {});
    }
  });

  it('automatically clears current hotel UI after a protected LIVE HTTP 401', async () => {
    const screen = await setup();
    fireEvent.press(screen.getByTestId('login-a'));
    await waitFor(() => expect(screen.getByTestId('selected-property').props.children).toBe('HOTEL_A'));
    const transport = jest.fn(async () => ({
      ok: false, status: 401, redirected: false, json: async () => ({ detail: 'private' }),
    } as Response));
    const http = createHotelHttpClient('https://platform.example', transport as unknown as typeof fetch);
    await expect(http.request('GET', '/api/v1/ops/tasks')).rejects.toMatchObject({ code: 'UNAUTHORIZED' });
    await waitFor(() => expect(screen.getByTestId('selected-property').props.children).toBe('none'));
    expect(screen.getByTestId('selected-tenant').props.children).toBe('none');
    expect(transport).toHaveBeenCalledTimes(1);
  });

  it('does NOT sign out verified B when an old A read returns late 401 on same host', async () => {
    const screen = await setup();
    fireEvent.press(screen.getByTestId('login-a'));
    await waitFor(() => expect(screen.getByTestId('selected-property').props.children).toBe('HOTEL_A'));
    const gate = { finish: (_response: Response) => {} };
    const transport = jest.fn(() => new Promise<Response>(resolve => { gate.finish = resolve; }));
    const http = createHotelHttpClient('https://platform.example', transport as unknown as typeof fetch);
    const pending = http.request('GET', '/api/v1/ops/tasks');
    fireEvent.press(screen.getByTestId('login-b'));
    await waitFor(() => expect(screen.getByTestId('selected-property').props.children).toBe('HOTEL_B'));
    gate.finish({ status: 401, ok: false, redirected: false } as Response);
    await expect(pending).rejects.toMatchObject({ code: 'UNAUTHORIZED' });
    expect(screen.getByTestId('selected-property').props.children).toBe('HOTEL_B');
    expect(screen.getByTestId('selected-tenant').props.children).toBe(TENANT_B);
  });

  it('does not expose an earlier hotel after leaving the shared connection', async () => {
    const screen = await setup();
    fireEvent.press(screen.getByTestId('login-a'));
    await waitFor(() => expect(screen.getByTestId('selected-property').props.children).toBe('HOTEL_A'));
    fireEvent.press(screen.getByTestId('leave'));
    await waitFor(() => expect(screen.getByTestId('hotel-host').props.children).toBe('none'));
    expect(screen.getByTestId('selected-property').props.children).toBe('none');
  });
});
