import { hex2array } from '../data/hex.js';
import { isAccountHexStrict } from '../ic/account.js';
import { isCanisterIdText, isPrincipalText } from '../ic/principals.js';
import { failed, FAILED_CODE_BAD_REQUEST } from './common.js';

type Parameter = string | null | undefined;
const hex64Pattern = /^[0-9a-f]{64}$/i;

export const check_canister_id = (canister_id: Parameter, tips?: string): { err?: Response } => {
    if (canister_id && isCanisterIdText(canister_id)) return {};
    return { err: failed(FAILED_CODE_BAD_REQUEST, `${tips ?? 'canister_id'} is invalid.`) };
};

export const check_principal = (principal: Parameter, tips?: string): { err?: Response } => {
    if (principal && isPrincipalText(principal)) return {};
    return { err: failed(FAILED_CODE_BAD_REQUEST, `${tips ?? 'principal'} is invalid.`) };
};

export const check_integer = (
    id_string: Parameter,
    tips?: string,
): { id: number; err?: undefined } | { id?: undefined; err: Response } => {
    if (!id_string) {
        return {
            err: failed(FAILED_CODE_BAD_REQUEST, `${tips ?? 'id'} is missing.`),
        };
    }
    if (!/^\d+$/.test(id_string)) {
        return {
            err: failed(FAILED_CODE_BAD_REQUEST, `${tips ?? 'id'} is not a valid number.`),
        };
    }

    const id = Number(id_string);
    if (!Number.isSafeInteger(id)) {
        return {
            err: failed(FAILED_CODE_BAD_REQUEST, `${tips ?? 'id'} is not a safe integer.`),
        };
    }

    return { id };
};

export const check_hash_64 = (hash: Parameter, tips?: string): { err?: Response } => {
    if (hash && hex64Pattern.test(hash)) return {};
    return { err: failed(FAILED_CODE_BAD_REQUEST, `${tips ?? 'hash'} is invalid.`) };
};

export const check_subaccount = (
    subaccount_hex?: Parameter,
    tips?: string,
): { subaccount?: number[]; err?: undefined } | { subaccount?: undefined; err: Response } => {
    if (subaccount_hex == null) return {};
    if (hex64Pattern.test(subaccount_hex)) return { subaccount: hex2array(subaccount_hex) };
    return { err: failed(FAILED_CODE_BAD_REQUEST, `${tips ?? 'subaccount'} is invalid.`) };
};

export const check_account_hex = (to: Parameter, tips?: string): { err?: Response } => {
    if (isAccountHexStrict(to)) return {};
    return { err: failed(FAILED_CODE_BAD_REQUEST, `${tips ?? 'account'} is invalid.`) };
};

export const check_bigint = (
    value: Parameter,
    tips?: string,
): { value: bigint; err?: undefined } | { value?: undefined; err: Response } => {
    if (value && /^(0|[1-9]\d*)$/.test(value)) return { value: BigInt(value) };
    return { err: failed(FAILED_CODE_BAD_REQUEST, `${tips ?? 'number'} is invalid.`) };
};

export const check_hex = (
    hex: Parameter,
    tips?: string,
): { array?: number[]; err?: undefined } | { array?: undefined; err: Response } => {
    if (hex == null) return {};
    try {
        return { array: hex2array(hex) };
    } catch {
        return { err: failed(FAILED_CODE_BAD_REQUEST, `${tips ?? 'hex'} is invalid.`) };
    }
};
