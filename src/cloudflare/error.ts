import type { ExecutionContext } from '@cloudflare/workers-types';
import { failed, FAILED_CODE_SYSTEM_ERROR } from './common.js';

export const handle_error = <Env>(call: (req: Request, env: Env, ctx: ExecutionContext) => Promise<Response>) => {
    return async (req: Request, env: Env, ctx: ExecutionContext): Promise<Response> => {
        try {
            return await call(req, env, ctx);
        } catch (error: unknown) {
            console.error(
                JSON.stringify({
                    message: 'handle error',
                    error: error instanceof Error ? error.message : String(error),
                    path: new URL(req.url).pathname,
                }),
            );
            return failed(FAILED_CODE_SYSTEM_ERROR, 'System error');
        }
    };
};
