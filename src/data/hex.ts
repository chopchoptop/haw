// 16 进制文本 -> 数字数组
export const hex2array = (hex: string): number[] => {
    if (/^0x/i.test(hex)) hex = hex.slice(2);
    if (hex.length === 0) return [];
    if (hex.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(hex)) throw new Error('Invalid hex text');
    const value: number[] = [];
    for (let i = 0; i < hex.length; i += 2) value.push(parseInt(hex.slice(i, i + 2), 16));
    return value;
};

// 数字数组 -> 16 进制文本
export const array2hex = (value: number[] | Uint8Array): string => {
    let s = '';
    for (const byte of value) {
        if (!Number.isInteger(byte) || byte < 0 || byte > 255) throw new Error(`Invalid byte: ${byte}`);
        s += byte.toString(16).padStart(2, '0');
    }
    return s;
};
