import { getCrc32 } from '@icp-sdk/core/principal';
import { sha224 } from '@noble/hashes/sha2.js';
import { string2array } from '../data/arrays.js';
import { array2hex, hex2array } from '../data/hex.js';
import { string2principal } from '../data/principal.js';

// 通过 Principal 计算 account
export const principal2account = (principal: string, subaccount?: number | number[]): string => {
    return array2hex(principal2account_array(principal, subaccount));
};

// 通过 Principal 计算 account
export const principal2account_array = (principal: string, subaccount?: number | number[]): number[] => {
    if (typeof subaccount === 'number') {
        if (!Number.isInteger(subaccount) || subaccount < 0 || subaccount > 0xffffffff) {
            throw new Error(`Invalid subaccount: ${subaccount}`);
        }
        subaccount = [
            (subaccount >> 24) & 0xff,
            (subaccount >> 16) & 0xff,
            (subaccount >> 8) & 0xff,
            subaccount & 0xff,
        ];
    }
    if (subaccount === undefined) subaccount = [];
    if (subaccount.length > 32 || [...subaccount].some((byte) => !Number.isInteger(byte) || byte < 0 || byte > 255)) {
        throw new Error(`Invalid subaccount: ${subaccount}`);
    }

    const buffer: number[] = [
        ...string2array('\x0Aaccount-id'),
        ...string2principal(principal).toUint8Array(),
        ...new Uint8Array(32 - subaccount.length),
        ...subaccount,
    ];

    const hash = sha224(new Uint8Array(buffer));
    const checksum = getCrc32(hash);

    const result = [
        (checksum >> 24) & 0xff,
        (checksum >> 16) & 0xff,
        (checksum >> 8) & 0xff,
        (checksum >> 0) & 0xff,
        ...hash,
    ];

    return result;
};

// 判断是否有效的 account
export const isAccountHex = (text: string | null | undefined): boolean => !!text && /^[0-9a-f]{64}$/i.test(text);

/** 校验 ICP 账户标识的十六进制格式和 CRC32。 */
export const isAccountHexStrict = (text: string | null | undefined): boolean => {
    if (!text || !isAccountHex(text)) return false;
    const bytes = Uint8Array.from(hex2array(text));
    const checksum = new DataView(bytes.buffer).getUint32(0);
    return checksum === getCrc32(bytes.subarray(4));
};
