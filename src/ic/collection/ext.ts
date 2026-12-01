import { Principal } from '@icp-sdk/core/principal';
import { principal2string, string2principal } from '../../data/principal.js';

// ext 标准计算 id 需要的常量
const TDS = [10, 116, 105, 100]; //b"\x0Atid"
const MAX_TOKEN_INDEX = 0xffffffff;

const validate_token_index = (token_index: number): void => {
    if (!Number.isInteger(token_index) || token_index < 0 || token_index > MAX_TOKEN_INDEX) {
        throw new Error(`token index must be an unsigned 32-bit integer: ${token_index}`);
    }
};

const uint32_from_bytes = (value: Uint8Array): number =>
    new DataView(value.buffer, value.byteOffset, value.byteLength).getUint32(0);

// 计算 token_identifier
export const parse_token_identifier = (collection: string, token_index: number): string => {
    validate_token_index(token_index);
    const buffer: number[] = [
        ...TDS,
        ...string2principal(collection).toUint8Array(),
        (token_index >>> 24) & 0xff,
        (token_index >>> 16) & 0xff,
        (token_index >>> 8) & 0xff,
        token_index & 0xff,
    ];

    return principal2string(Principal.fromUint8Array(new Uint8Array(buffer)));
};

// 计算 token_index, 检查 collection 是否正确
export const parse_token_index_with_checking = (collection: string, token_identifier: string): number => {
    const buffer = string2principal(token_identifier).toUint8Array();

    if (buffer.length != 18)
        throw new Error(`can not parse token index by token identifier 1: ${collection} | ${token_identifier}`);

    if (buffer[0] != TDS[0] || buffer[1] != TDS[1] || buffer[2] != TDS[2] || buffer[3] != TDS[3]) {
        throw new Error(`can not parse token index by token identifier 2: ${collection} | ${token_identifier}`);
    }

    const inner_collection = principal2string(Principal.fromUint8Array(buffer.subarray(4, buffer.length - 4)));
    if (inner_collection !== collection) {
        throw new Error(`can not parse token index by token identifier 3: ${collection} | ${token_identifier}`);
    }

    const index = buffer.subarray(buffer.length - 4, buffer.length);

    return uint32_from_bytes(index);
};

// 计算 token_index
export const parse_token_index = (token_identifier: string): number => {
    const buffer = string2principal(token_identifier).toUint8Array();

    if (buffer.length != 18) throw new Error(`can not parse token index by token identifier 1: ${token_identifier}`);

    if (buffer[0] != TDS[0] || buffer[1] != TDS[1] || buffer[2] != TDS[2] || buffer[3] != TDS[3]) {
        throw new Error(`can not parse token index by token identifier 2: ${token_identifier}`);
    }

    const inner_collection = principal2string(Principal.fromUint8Array(buffer.subarray(4, buffer.length - 4)));
    if (inner_collection.length !== 27) {
        throw new Error(`can not parse token index by token identifier 3: ${token_identifier}`);
    }

    const index = buffer.subarray(buffer.length - 4, buffer.length);

    return uint32_from_bytes(index);
};
