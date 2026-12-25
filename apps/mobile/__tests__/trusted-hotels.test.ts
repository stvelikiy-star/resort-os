import { approvedHotelOrigins, isTrustedHotelOrigin, parseHotelAddress } from '../src/api/hotels';

describe('P0 pinned hotel API origin', () => {
  const config = 'https://hotel.example/core,https://resort.example,https://hotel.example/core,https://*.evil.example, http://bad.example,https://hotel.example:9443';
  it('only exact canonical HTTPS hosts and API prefixes are approved', () => {
    expect(approvedHotelOrigins(config)).toEqual(['https://hotel.example/core','https://resort.example']);
    expect(isTrustedHotelOrigin('https://hotel.example/core',config)).toBe(true);
    expect(isTrustedHotelOrigin('https://resort.example',config)).toBe(true);
    for (const value of ['https://hotel.example','https://hotel.example.evil.com/core','https://evil.example','http://hotel.example/core','https://hotel.example:9443/core','https://resort.example/core','https://hotel.example/core/../malicious']) {
      expect(isTrustedHotelOrigin(value,config)).toBe(false);
    }
  });
  it('rejects all live origins when the trusted registry is empty', () => {
    expect(approvedHotelOrigins('')).toEqual([]);
    expect(isTrustedHotelOrigin('https://hotel.example','')).toBe(false);
  });
  it('syntax is not proof of trust', () => {
    expect(parseHotelAddress('https://untrusted.example').ok).toBe(true);
    expect(isTrustedHotelOrigin('https://untrusted.example',config)).toBe(false);
  });
});

describe('isolated Final QA build origin', () => {
  const qaOrigin = 'https://agent-vivobook-asuslaptop-x412ua.tail2066a4.ts.net:8443/core';
  const previousVariant = process.env.EXPO_PUBLIC_MARINA_BUILD_VARIANT;

  afterEach(() => {
    if (previousVariant === undefined) delete process.env.EXPO_PUBLIC_MARINA_BUILD_VARIANT;
    else process.env.EXPO_PUBLIC_MARINA_BUILD_VARIANT = previousVariant;
  });

  it.each([undefined, 'development', 'production'])('rejects the QA port in the %s build', variant => {
    if (variant === undefined) delete process.env.EXPO_PUBLIC_MARINA_BUILD_VARIANT;
    else process.env.EXPO_PUBLIC_MARINA_BUILD_VARIANT = variant;

    expect(parseHotelAddress(qaOrigin).ok).toBe(false);
    expect(isTrustedHotelOrigin(qaOrigin, qaOrigin)).toBe(false);
    expect(approvedHotelOrigins(`https://hotel.example/core,${qaOrigin}`)).toEqual(['https://hotel.example/core']);
  });

  it('allows only the exact canonical origin in the QA build', () => {
    process.env.EXPO_PUBLIC_MARINA_BUILD_VARIANT = 'marina-final-qa';
    expect(parseHotelAddress(qaOrigin)).toEqual({ ok: true, baseUrl: qaOrigin });
    expect(isTrustedHotelOrigin(qaOrigin, '')).toBe(false);
    expect(isTrustedHotelOrigin(qaOrigin, qaOrigin)).toBe(true);

    for (const nearMatch of [
      qaOrigin.replace('https:', 'http:'),
      qaOrigin.replace(':8443', ''),
      qaOrigin.replace(':8443', ':9443'),
      qaOrigin.replace('/core', ''),
      qaOrigin.replace('/core', '/core/../core'),
      qaOrigin.replace('https://', 'https://user@'),
      qaOrigin.replace('.ts.net', '.ts.net.example.com'),
      'https://different.example:8443/core',
      qaOrigin + '?redirect=other',
      qaOrigin + '#fragment',
    ]) {
      expect(parseHotelAddress(nearMatch).ok).toBe(false);
      expect(isTrustedHotelOrigin(nearMatch, nearMatch)).toBe(false);
    }
  });
});
