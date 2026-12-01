const objectTag = (value: object): string => Object.prototype.toString.call(value);

const sameBytes = (left: ArrayBufferView, right: ArrayBufferView): boolean => {
    if (left.byteLength !== right.byteLength) return false;
    const a = new Uint8Array(left.buffer, left.byteOffset, left.byteLength);
    const b = new Uint8Array(right.buffer, right.byteOffset, right.byteLength);
    return a.every((byte, index) => byte === b[index]);
};

const sameUnordered = <T>(left: Iterable<T>, right: Iterable<T>, equal: (a: T, b: T) => boolean): boolean => {
    const remaining = Array.from(right);
    for (const entry of left) {
        const index = remaining.findIndex((candidate) => equal(entry, candidate));
        if (index < 0) return false;
        remaining.splice(index, 1);
    }
    return remaining.length === 0;
};

// 比较两个值的内容，允许循环引用。
export const same = <T>(item1: T, item2: T): boolean => {
    const active = new WeakMap<object, WeakSet<object>>();

    const equal = (left: unknown, right: unknown): boolean => {
        if (Object.is(left, right)) return true;
        if (typeof left === 'function' && typeof right === 'function') return String(left) === String(right);
        if (left === null || right === null || typeof left !== 'object' || typeof right !== 'object') return false;
        if (objectTag(left) !== objectTag(right)) return false;

        let pairs = active.get(left);
        if (!pairs) {
            pairs = new WeakSet();
            active.set(left, pairs);
        }
        if (pairs.has(right)) return true;
        pairs.add(right);
        try {
            if (left instanceof Date && right instanceof Date) return Object.is(left.getTime(), right.getTime());
            if (left instanceof Map && right instanceof Map) {
                return (
                    left.size === right.size &&
                    sameUnordered(left, right, ([a, x], [b, y]) => equal(a, b) && equal(x, y))
                );
            }
            if (left instanceof Set && right instanceof Set) {
                return left.size === right.size && sameUnordered(left, right, equal);
            }
            if (ArrayBuffer.isView(left) && ArrayBuffer.isView(right)) return sameBytes(left, right);
            if (Array.isArray(left) && Array.isArray(right)) {
                if (left.length !== right.length) return false;
                for (let index = 0; index < left.length; index++) {
                    if (!equal(left[index], right[index])) return false;
                }
                return true;
            }

            const a = left as Record<string, unknown>;
            const b = right as Record<string, unknown>;
            const keys = Object.keys(a);
            return (
                keys.length === Object.keys(b).length &&
                keys.every((key) => Object.prototype.propertyIsEnumerable.call(b, key) && equal(a[key], b[key]))
            );
        } finally {
            pairs.delete(right);
        }
    };

    return equal(item1, item2);
};

// can be undefined
export const isSame = <T>(t1: T | undefined, t2: T | undefined, check?: (_1: T, _2: T) => boolean): boolean => {
    if (t1 === t2) return true;
    if (t1 !== undefined) {
        if (t2 !== undefined) {
            return check ? check(t1, t2) : same(t1, t2);
        } else {
            return false;
        }
    } else {
        if (t2 !== undefined) {
            return false;
        } else {
            return true;
        }
    }
};
// check string
export const isSameString = (s1: string | undefined, s2: string | undefined): boolean =>
    isSame(s1, s2, (s1, s2) => s1 === s2);
// check number
export const isSameNumber = (s1: number | undefined, s2: number | undefined): boolean =>
    isSame(s1, s2, (s1, s2) => s1 === s2);
// check boolean
export const isSameBoolean = (s1: boolean | undefined, s2: boolean | undefined): boolean =>
    isSame(s1, s2, (s1, s2) => s1 === s2);
