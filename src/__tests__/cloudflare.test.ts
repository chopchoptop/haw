import { success } from '../cloudflare/common.js';
import { handle_error } from '../cloudflare/error.js';
import { check_hex, check_integer } from '../cloudflare/validates.js';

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

test('handle_error does not expose internal exception messages', async () => {
    const handler = handle_error<object>(async () => {
        throw new Error('internal secret');
    });

    const response = await handler(new Request('https://example.com/private'), {}, {} as never);
    const body = (await response.json()) as { message: string };

    expect(body.message).toBe('System error');
    expect(body.message).not.toContain('internal secret');
});
