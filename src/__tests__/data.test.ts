import { jest } from '@jest/globals';
import { assureHttp } from '../common/http.js';
import { isEmail } from '../common/email.js';
import { send_lark_notice } from '../common/lark.js';
import { same } from '../common/same.js';
import { array2string } from '../data/arrays.js';
import { formatDateTime, sinceNowByMills } from '../data/dates.js';
import { array2hex, hex2array } from '../data/hex.js';
import { exponentNumber, isValidNumber, thousandComma, thousandCommaOnlyInteger } from '../data/numbers.js';
import { mapVariant, throwsVariantError, unwrapVariant2, unwrapVariant2Map } from '../data/variants.js';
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

test('formats signed decimal strings without grouping the sign', () => {
    expect(thousandComma('-123')).toBe('-123');
    expect(thousandComma('-123456.123456')).toBe('-123,456.123,456');
    expect(thousandCommaOnlyInteger('-123456.123456')).toBe('-123,456.123456');
    expect(exponentNumber('-1.5', -2)).toBe('-0.015');
    expect(exponentNumber('0.000', 2)).toBe('0');
});

test('validates numbers and decimal precision', () => {
    expect(isValidNumber('0')).toBe(true);
    expect(isValidNumber('1.', 2)).toBe(true);
    expect(isValidNumber('1.234', 2)).toBe(false);
    expect(() => isValidNumber('1.5', 1.5)).toThrow();
    expect(() => exponentNumber('abc', 0)).toThrow();
    expect(() => exponentNumber('1e3', 2)).toThrow();
});

test('compares special values and cyclic structures by their contents', () => {
    expect(same(NaN, NaN)).toBe(true);
    expect(same(0, -0)).toBe(false);
    expect(same(Symbol('a'), Symbol('a'))).toBe(false);
    expect(same(new Date(0), new Date(1_000))).toBe(false);
    expect(same(new Map([[1, 2]]), new Map([[3, 4]]))).toBe(false);
    expect(same(new Set([1, 2]), new Set([2, 1]))).toBe(true);
    expect(same(new Set([1]), new Set([2]))).toBe(false);
    expect(same(new Uint16Array([1]), new Uint16Array([2]))).toBe(false);
    type Item = { value: number; self?: Item };
    const left: Item = { value: 1 };
    const right: Item = { value: 1 };
    left.self = left;
    right.self = right;
    expect(same(left, right)).toBe(true);
    right.value = 2;
    expect(same(left, right)).toBe(false);
});

test('reports future dates separately from past dates', () => {
    const now = jest.spyOn(Date, 'now').mockReturnValue(0);
    try {
        expect(sinceNowByMills(60_000)).toBe('in 1 minute');
        expect(sinceNowByMills(-3_600_000)).toBe('1 hour ago');
    } finally {
        now.mockRestore();
    }
});

test('decodes UTF-8 bytes through the standard web API', () => {
    const bytes = new TextEncoder().encode('\ufeff你好');
    const buffer = globalThis.Buffer;
    globalThis.Buffer = undefined as unknown as typeof Buffer;
    let result: string;
    try {
        result = array2string(bytes.buffer);
    } finally {
        globalThis.Buffer = buffer;
    }
    expect(result).toBe('你好');
});

test('rejects invalid bytes when encoding hex', () => {
    expect(() => array2hex([256, -1, 1.5])).toThrow();
});

test('validates email labels and adds an HTTP scheme where needed', () => {
    expect(isEmail('a+b@gmail.com')).toBe(true);
    expect(isEmail('a@b.photography')).toBe(true);
    expect(isEmail('.@..cn')).toBe(false);
    expect(assureHttp('httpbin.org')).toBe('https://httpbin.org');
    expect(assureHttp('HTTP://example.com')).toBe('HTTP://example.com');
    expect(assureHttp('')).toBe('');
});

test('serializes variant payloads in error messages', () => {
    expect(() => throwsVariantError({ Rejected: { amount: 1n } })).toThrow('Rejected: {"amount":"1"}');
});

test('maps variants by the selected key through the generic and legacy entry points', () => {
    const asText = (value: bigint) => value.toString();
    const asLength = (value: string) => value.length;
    expect(mapVariant({ Text: 'hello' }, ['Amount', asText], ['Text', asLength])).toBe(5);
    expect(unwrapVariant2({ Amount: 2n }, ['Amount', asText], ['Text', asLength])).toEqual({ Amount: '2' });
    expect(unwrapVariant2Map({ Amount: 2n }, ['Amount', asText], ['Text', String])).toBe('2');
});

test('rejects HTTP and application failures from Lark', async () => {
    const fetch = jest.spyOn(globalThis, 'fetch');
    try {
        fetch.mockResolvedValueOnce(new Response(null, { status: 503 }));
        await expect(send_lark_notice('https://example.com', 'notice')).rejects.toThrow('503');
        fetch.mockResolvedValueOnce(Response.json({ code: 1 }));
        await expect(send_lark_notice('https://example.com', 'notice')).rejects.toThrow('1');
        fetch.mockResolvedValueOnce(Response.json({ code: 0 }));
        await expect(send_lark_notice('https://example.com', 'notice')).resolves.toBeUndefined();
        expect(fetch.mock.calls[0]?.[1]?.signal).toBeInstanceOf(AbortSignal);
    } finally {
        fetch.mockRestore();
    }
});
