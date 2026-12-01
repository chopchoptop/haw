/**
 * @deprecated 证书签名校验失败意味着不能确认 update 的结果。调用方应自行处理错误并核实结果。
 */
export const catch_signature_failed = async (call: () => Promise<undefined>): Promise<undefined> => {
    try {
        return await call();
    } catch (e) {
        const message = `${e}`;
        if (message.includes('Invalid certificate: Signature verification failed')) {
            return;
        }
        throw e;
    }
};
