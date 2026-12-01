import type {
    CandidVariant1,
    CandidVariant2,
    CandidVariant3,
    CandidVariant4,
    CandidVariant5,
    CandidVariant6,
    Variant1,
    Variant2,
    Variant3,
    Variant4,
    Variant5,
    Variant6,
} from '../types/variants.js';
import { customStringify } from '../common/json.js';

// 解包 只取出 key
export const unwrapVariantKey = <T extends string>(v: Record<string, unknown>): T => {
    const keys = Object.keys(v);
    if (keys.length === 0) throw new Error('variant must has a key');
    return keys[0] as T;
};

export const mapping_true = () => true; // 返回 true
export const mapping_false = () => false; // 返回 false
export const unchanging = <T>(t: T): T => t; // 不改变内容
// 处理异常 传入提示信息或者转换错误值
export const throwsBy =
    <E>(s: string | ((e: E) => string)) =>
    (e: E) => {
        if (typeof s === 'string') throw new Error(s);
        throw new Error(s(e));
    };
// 处理异常 解析出枚举错误
export const throwsVariantError = (e: Record<string, unknown>) => {
    const key = unwrapVariantKey(e);
    const value = e[key];
    if (value === null) throw new Error(key);
    const message = typeof value === 'object' ? customStringify(value) : String(value);
    throw new Error(`${key}: ${message}`);
};

// 取值
export const unwrapVariant = <T>(v: Record<string, unknown> | undefined, key: string): T | undefined => {
    if (v === undefined) return undefined;
    return v[key] as T | undefined;
};

type VariantMapping = readonly [key: string, convert: (value: never) => unknown];

const mapVariantEntry = <const Mappings extends readonly VariantMapping[]>(
    variant: Record<string, unknown>,
    mappings: Mappings,
): [key: string, result: ReturnType<Mappings[number][1]>] => {
    const mapping = mappings.find(([key]) => variant[key] !== undefined);
    if (!mapping) throw new Error('variant must has a key');
    const [key, convert] = mapping;
    return [key, convert(variant[key] as never) as ReturnType<Mappings[number][1]>];
};

/** 按配置顺序找到首个存在的 variant 分支，并转换其值。 */
export const mapVariant = <const Mappings extends readonly VariantMapping[]>(
    variant: Record<string, unknown>,
    ...mappings: Mappings
): ReturnType<Mappings[number][1]> => mapVariantEntry(variant, mappings)[1];

const mapVariantToRecord = <const Mappings extends readonly VariantMapping[]>(
    variant: Record<string, unknown>,
    ...mappings: Mappings
): Record<string, ReturnType<Mappings[number][1]>> => {
    const [key, result] = mapVariantEntry(variant, mappings);
    return { [key]: result };
};

export const unwrapVariant1 = <A, AA>(v: CandidVariant1<A>, mapA: [string, (value: A) => AA]): Variant1<AA> =>
    mapVariantToRecord(v, mapA);

export const unwrapVariant2 = <A, AA, B, BB>(
    v: CandidVariant2<A, B>,
    mapA: [string, (value: A) => AA],
    mapB: [string, (value: B) => BB],
): Variant2<AA, BB> => mapVariantToRecord(v, mapA, mapB);

export const unwrapVariant3 = <A, AA, B, BB, C, CC>(
    v: CandidVariant3<A, B, C>,
    mapA: [string, (value: A) => AA],
    mapB: [string, (value: B) => BB],
    mapC: [string, (value: C) => CC],
): Variant3<AA, BB, CC> => mapVariantToRecord(v, mapA, mapB, mapC);

export const unwrapVariant4 = <A, AA, B, BB, C, CC, D, DD>(
    v: CandidVariant4<A, B, C, D>,
    mapA: [string, (value: A) => AA],
    mapB: [string, (value: B) => BB],
    mapC: [string, (value: C) => CC],
    mapD: [string, (value: D) => DD],
): Variant4<AA, BB, CC, DD> => mapVariantToRecord(v, mapA, mapB, mapC, mapD);

export const unwrapVariant5 = <A, AA, B, BB, C, CC, D, DD, E, EE>(
    v: CandidVariant5<A, B, C, D, E>,
    mapA: [string, (value: A) => AA],
    mapB: [string, (value: B) => BB],
    mapC: [string, (value: C) => CC],
    mapD: [string, (value: D) => DD],
    mapE: [string, (value: E) => EE],
): Variant5<AA, BB, CC, DD, EE> => mapVariantToRecord(v, mapA, mapB, mapC, mapD, mapE);

export const unwrapVariant6 = <A, AA, B, BB, C, CC, D, DD, E, EE, F, FF>(
    v: CandidVariant6<A, B, C, D, E, F>,
    mapA: [string, (value: A) => AA],
    mapB: [string, (value: B) => BB],
    mapC: [string, (value: C) => CC],
    mapD: [string, (value: D) => DD],
    mapE: [string, (value: E) => EE],
    mapF: [string, (value: F) => FF],
): Variant6<AA, BB, CC, DD, EE, FF> => mapVariantToRecord(v, mapA, mapB, mapC, mapD, mapE, mapF);

export const unwrapVariant1Map = <A, R>(v: CandidVariant1<A>, mapA: [string, (value: A) => R]): R =>
    mapVariant(v, mapA);

export const unwrapVariant2Map = <A, B, R>(
    v: CandidVariant2<A, B>,
    mapA: [string, (value: A) => R],
    mapB: [string, (value: B) => R],
): R => mapVariant(v, mapA, mapB);

export const unwrapVariant3Map = <A, B, C, R>(
    v: CandidVariant3<A, B, C>,
    mapA: [string, (value: A) => R],
    mapB: [string, (value: B) => R],
    mapC: [string, (value: C) => R],
): R => mapVariant(v, mapA, mapB, mapC);

export const unwrapVariant4Map = <A, B, C, D, R>(
    v: CandidVariant4<A, B, C, D>,
    mapA: [string, (value: A) => R],
    mapB: [string, (value: B) => R],
    mapC: [string, (value: C) => R],
    mapD: [string, (value: D) => R],
): R => mapVariant(v, mapA, mapB, mapC, mapD);

export const unwrapVariant5Map = <A, B, C, D, E, R>(
    v: CandidVariant5<A, B, C, D, E>,
    mapA: [string, (value: A) => R],
    mapB: [string, (value: B) => R],
    mapC: [string, (value: C) => R],
    mapD: [string, (value: D) => R],
    mapE: [string, (value: E) => R],
): R => mapVariant(v, mapA, mapB, mapC, mapD, mapE);

export const unwrapVariant6Map = <A, B, C, D, E, F, R>(
    v: CandidVariant6<A, B, C, D, E, F>,
    mapA: [string, (value: A) => R],
    mapB: [string, (value: B) => R],
    mapC: [string, (value: C) => R],
    mapD: [string, (value: D) => R],
    mapE: [string, (value: E) => R],
    mapF: [string, (value: F) => R],
): R => mapVariant(v, mapA, mapB, mapC, mapD, mapE, mapF);
