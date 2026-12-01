import type { ConnectedIdentity } from '../types/identity.js';
import { install_code } from './code.js';
import { create_canister } from './life.js';
import type { CanisterSettingsInput } from './management.js';

/** 创建罐子并安装代码。调用身份必须满足 create_canister 的权限要求。 */
export const deploy_canister = async ({
    identity,
    settings,
    wasm_module,
    arg,
}: {
    identity: ConnectedIdentity;
    settings?: CanisterSettingsInput;
    wasm_module: Uint8Array | number[];
    arg: Uint8Array | number[];
}): Promise<string> => {
    const canister_id = await create_canister({ identity, settings });
    try {
        await install_code({ identity, canister_id, wasm_module, arg });
    } catch (cause) {
        throw Object.assign(new Error(`Failed to install code on newly created canister ${canister_id}`), {
            canister_id,
            cause,
        });
    }
    return canister_id;
};
