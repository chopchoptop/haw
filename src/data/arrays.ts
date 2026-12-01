// 数字数组 -> 字符串
export const array2string = (buf: ArrayBufferLike | Uint8Array | number[]): string => {
    const decoder = new TextDecoder();
    return decoder.decode(Array.isArray(buf) ? Uint8Array.from(buf) : buf);
};

// 字符串 -> 数字数组
// https://developers.google.com/web/updates/2012/06/How-to-convert-ArrayBuffer-to-and-from-String
// https://developer.mozilla.org/zh-CN/docs/Web/API/TextEncoder
export const string2array = (text: string): number[] => {
    const encoder = new TextEncoder();
    return [...encoder.encode(text)];
};
