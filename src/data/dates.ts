import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone.js';
import utc from 'dayjs/plugin/utc.js';

// 时间相关的常量
export const MILLISECONDS_SECOND = 1000;
/** @deprecated 使用 MILLISECONDS_SECOND。 */
export const MILLISECONDS = MILLISECONDS_SECOND;
export const MILLISECONDS_MINUTE = MILLISECONDS * 60; // 分
export const MILLISECONDS_HOUR = MILLISECONDS_MINUTE * 60; // 时
export const MILLISECONDS_DAY = MILLISECONDS_HOUR * 24; // 天
export const MILLISECONDS_WEEK = MILLISECONDS_DAY * 7; // 周
export const MILLISECONDS_MONTH = MILLISECONDS_DAY * 30; // 月
export const MILLISECONDS_YEAR = MILLISECONDS_DAY * 365; // 年

/** 按 UTC 格式化时间戳。 */
export const formatDateByMills = (mills: number, format: string): string => {
    dayjs.extend(utc);
    return dayjs(mills).utc().format(format);
};

// 格式化日期
export const formatDateTime = (mills?: number): string =>
    `${formatDateByMills(mills ?? Date.now(), 'YYYY-MM-DDTHH:mm:ss.SSS')}Z`; // cspell: disable-line

// 格式化日期
export const formatDateTime8 = (mills?: number): string => {
    dayjs.extend(utc);
    dayjs.extend(timezone);
    return dayjs(mills ?? Date.now())
        .tz('Asia/Shanghai')
        .format('YYYY-MM-DD HH:mm:ss');
};

// 格式化日期
export const formatDateByDate = (date: Date): string => formatDateByMills(date.getTime(), 'YYYY-MM-DD');

/** 按运行环境的本地时区格式化时间戳。 */
export const formatDateTimeByMills = (mills: number, format: string): string => {
    return dayjs(mills).format(format);
};

const relativeUnits = [
    { name: 'second', duration: MILLISECONDS, limit: MILLISECONDS_MINUTE },
    { name: 'minute', duration: MILLISECONDS_MINUTE, limit: MILLISECONDS_HOUR },
    { name: 'hour', duration: MILLISECONDS_HOUR, limit: MILLISECONDS_DAY },
    { name: 'day', duration: MILLISECONDS_DAY, limit: MILLISECONDS_WEEK },
    { name: 'week', duration: MILLISECONDS_WEEK, limit: 4 * MILLISECONDS_WEEK },
    { name: 'month', duration: MILLISECONDS_MONTH, limit: 12 * MILLISECONDS_MONTH },
];

export const sinceNowByMills = (mills: number): string => {
    const delta = Date.now() - Number(mills);
    const elapsed = Math.abs(delta);
    const unit = relativeUnits.find(({ limit }) => elapsed < limit) ?? { name: 'year', duration: MILLISECONDS_YEAR };
    const count = Math.max(1, Math.floor(elapsed / unit.duration));
    const text = `${count} ${unit.name}${count === 1 ? '' : 's'}`;
    return delta < 0 ? `in ${text}` : `${text} ago`;
};

export const sinceNowByNano = (nano: string): string => sinceNowByMills(Number(BigInt(nano) / 1_000_000n));

/** @deprecated 使用 sinceNowByNano。 */
export const sinceNowByByNano = sinceNowByNano;
