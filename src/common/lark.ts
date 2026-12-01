import { formatDateTime8 } from '../data/dates.js';

export const send_lark_notice = async (url: string, content: string) => {
    const response = await fetch(url, {
        method: 'POST',
        signal: AbortSignal.timeout(10_000),
        headers: [['Content-Type', 'application/json']],
        body: JSON.stringify({
            msg_type: 'text',
            content: { text: `${content}\n${formatDateTime8()}` },
        }),
    });
    if (!response.ok) throw new Error(`Lark webhook returned HTTP ${response.status}`);
    const result = (await response.json()) as { code?: number; StatusCode?: number } | null;
    const code = result?.code ?? result?.StatusCode;
    if (code !== 0) throw new Error(`Lark webhook returned code ${code ?? 'unknown'}`);
};
