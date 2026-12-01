import { formatDateTime } from '../data/dates.js';
import { hex2array } from '../data/hex.js';
import { isAccountHex, principal2account } from '../ic/account.js';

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

test('derives the ICP account for a nonzero subaccount', () => {
    const account = 'c13f7b279d23f27741a7c355b9e291a10ef9afe4e347f14993406804eb36bde9';
    expect(principal2account('2vxsx-fae', 42)).toBe(account);
    expect(principal2account('2vxsx-fae', [42])).toBe(account);
});
