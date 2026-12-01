import { failed, success } from '../cloudflare/common.js';
import { handle_error } from '../cloudflare/error.js';
import {
    check_account_hex,
    check_bigint,
    check_hex,
    check_integer,
    check_subaccount,
} from '../cloudflare/validates.js';

test('cloudflare response helpers use the runtime Response global', async () => {
    const response = success('123');

    expect(response).toBeInstanceOf(Response);
    await expect(response.json()).resolves.toMatchObject({ code: 0, data: '123' });
});

test.each(['12abc', '1.5', '-1', '9007199254740992'])('check_integer rejects invalid input %s', (value) => {
    expect(check_integer(value)).toHaveProperty('err');
});

test('check_integer accepts non-negative safe integers', () => {
    expect(check_integer('0012')).toEqual({ id: 12 });
    expect(check_integer('0')).toEqual({ id: 0 });
});

test('check_hex rejects non-hexadecimal text', () => {
    expect(check_hex('zz')).toHaveProperty('err');
    expect(check_hex('00ff')).toEqual({ array: [0, 255] });
});

test('failed accepts an optional HTTP status and keeps the error body', async () => {
    expect(failed(123, 'invalid').status).toBe(200);
    const response = failed(123, 'invalid', 400);
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({
        code: 123,
        message: 'invalid',
        created: expect.any(String),
    });
});

test('validators accept null parameters and return parsed bigints', () => {
    expect(check_hex(new URLSearchParams().get('hex'))).toEqual({});
    expect(check_subaccount(new URLSearchParams().get('subaccount'))).toEqual({});
    expect(check_bigint('42949672960000000000')).toEqual({ value: 42949672960000000000n });
    expect(check_bigint('0')).toEqual({ value: 0n });
    expect(check_bigint('000')).toHaveProperty('err');
});

test('check_account_hex verifies the ICP account checksum', () => {
    expect(check_account_hex('1c7a48ba6a562aa9eaa2481a9049cdf0433b9738c992d698c31d8abf89cadc79')).toEqual({});
    expect(check_account_hex('0'.repeat(64))).toHaveProperty('err');
});

test('handle_error does not expose internal exception messages', async () => {
    const handler = handle_error<object>(async () => {
        throw new Error('internal secret');
    });

    const response = await handler(new Request('https://example.com/private'), {}, {} as never);
    const body = (await response.json()) as { message: string };

    expect(body.message).toBe('System error');
    expect(body.message).not.toContain('internal secret');
});
