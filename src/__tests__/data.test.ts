import { formatDateTime } from '../data/dates.js';
import { hex2array } from '../data/hex.js';
import { isAccountHex } from '../ic/account.js';

test('formats an ISO date in UTC', () => {
    expect(formatDateTime(1713014167961)).toBe('2024-04-13T13:16:07.961Z');
});

test('parses hexadecimal text', () => {
    expect(hex2array('00ff')).toEqual([0, 255]);
    expect(hex2array('0X00FF')).toEqual([0, 255]);
});

test.each(['zz', '0x0g', 'abc'])("rejects invalid hexadecimal text '%s'", (value) => {
    expect(() => hex2array(value)).toThrow('Invalid hex text');
});

test('account validation rejects non-hexadecimal text', () => {
    expect(isAccountHex('z'.repeat(64))).toBe(false);
});
