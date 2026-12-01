// 确保链接包含协议头
export const assureHttp = (link: string | undefined): string => {
    if (!link) return '';
    if (/^https?:\/\//i.test(link)) return link;
    return `https://${link}`;
};
