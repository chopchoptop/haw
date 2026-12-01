const decimalPattern = /^(-?)(\d+)(?:\.(\d*))?$/;

// 保留输入框允许暂时以小数点结尾的行为。
export const isValidNumber = (value: string | undefined, max_decimals?: number): boolean => {
    if (max_decimals !== undefined && (!Number.isInteger(max_decimals) || max_decimals <= 0)) {
        throw new Error(`decimal can not be ${max_decimals}`);
    }
    if (value === undefined) return false;
    const match = /^(0|[1-9]\d*)(?:\.(\d*))?$/.exec(value);
    if (!match) return false;
    const fraction = match[2];
    return fraction === undefined || (max_decimals !== undefined && fraction.length <= max_decimals);
};

const splitDecimal = (value: string) => {
    const match = decimalPattern.exec(value);
    if (!match) throw new Error(`Invalid decimal number: ${value}`);
    const [, sign = '', integer = '', fraction] = match;
    return { sign, integer, fraction };
};

// 按指数移动小数点，避免浮点数精度损失。
export const exponentNumber = (value: string, decimals: number): string => {
    if (!Number.isSafeInteger(decimals)) throw new Error('decimals must be an integer');
    const { sign, integer, fraction = '' } = splitDecimal(value);
    if (decimals === 0) return value;

    const digits = integer + fraction;
    const point = integer.length + decimals;
    const whole = point <= 0 ? '' : digits.slice(0, point).padEnd(point, '0');
    const tail = point <= 0 ? '0'.repeat(-point) + digits : digits.slice(point);
    const normalizedWhole = whole.replace(/^0+/, '') || '0';
    const normalizedTail = tail.replace(/0+$/, '');
    if (normalizedWhole === '0' && !normalizedTail) return '0';
    return `${sign}${normalizedWhole}${normalizedTail ? '.' + normalizedTail : ''}`;
};

const commaSeparated = (text: string, groupFraction: boolean): string => {
    const { sign, integer, fraction } = splitDecimal(text);
    const firstGroupLength = integer.length % 3;
    const groups: string[] = integer.slice(firstGroupLength).match(/\d{3}/g) ?? [];
    if (firstGroupLength) groups.unshift(integer.slice(0, firstGroupLength));
    const tail = groupFraction ? (fraction?.match(/\d{1,3}/g) ?? []).join(',') : fraction;
    return `${sign}${groups.join(',')}${fraction === undefined ? '' : '.' + tail}`;
};

// 整数和小数部分分别按三位分组。
export const thousandComma = (text_number: string): string => commaSeparated(text_number, true);

// 只对整数部分按三位分组。
export const thousandCommaOnlyInteger = (text_number: string): string => commaSeparated(text_number, false);
