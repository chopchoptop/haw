import type { InstallCodeParams } from '@icp-sdk/canisters/ic-management';
import { sha256 } from '@noble/hashes/sha2.js';
import { array2hex } from '../data/hex.js';
import { string2principal } from '../data/principal.js';
import type { ConnectedIdentity } from '../types/identity.js';
import { get_management_actor } from './management.js';

type CodeInput = {
    identity: ConnectedIdentity;
    canister_id: string;
    wasm_module: Uint8Array | number[];
    arg: Uint8Array | number[];
};

const MAX_INLINE_BYTES = 1_900_000;
const WASM_CHUNK_BYTES = 1_000_000;

const installWasm = async (
    { identity, canister_id, wasm_module, arg }: CodeInput,
    mode: InstallCodeParams['mode'],
): Promise<void> => {
    const actor = get_management_actor(identity.agent);
    const canisterId = string2principal(canister_id);
    const wasmModule = new Uint8Array(wasm_module);
    const args = new Uint8Array(arg);
    if (wasmModule.byteLength + args.byteLength <= MAX_INLINE_BYTES) {
        return actor.installCode({ mode, canisterId, wasmModule, arg: args, senderCanisterVersion: undefined });
    }
    if (args.byteLength > MAX_INLINE_BYTES) throw new Error('Canister arguments exceed the ingress size limit');

    const chunkHashesList = [];
    for (let offset = 0; offset < wasmModule.byteLength; offset += WASM_CHUNK_BYTES) {
        const chunk = wasmModule.subarray(offset, offset + WASM_CHUNK_BYTES);
        chunkHashesList.push(await actor.uploadChunk({ canisterId, chunk }));
    }
    // 分块仓库由整个 canister 共享，保留已上传的块以便重试或并发使用。
    return actor.installChunkedCode({
        mode,
        targetCanisterId: canisterId,
        chunkHashesList,
        wasmModuleHash: array2hex(sha256(wasmModule)),
        arg: args,
        senderCanisterVersion: undefined,
    });
};

/** 由 controller 安装罐子代码。 */
export const install_code = (input: CodeInput): Promise<void> => installWasm(input, { install: null });

/** 由 controller 升级罐子代码。 */
export const upgrade_code = ({
    skip_pre_upgrade,
    wasm_memory_persistence,
    ...input
}: CodeInput & { skip_pre_upgrade?: boolean; wasm_memory_persistence?: 'keep' | 'replace' }): Promise<void> => {
    const persistence = wasm_memory_persistence === 'keep' ? { keep: null } : { replace: null };
    return installWasm(input, {
        upgrade:
            skip_pre_upgrade === undefined && wasm_memory_persistence === undefined
                ? []
                : [
                      {
                          skip_pre_upgrade: skip_pre_upgrade === undefined ? [] : [skip_pre_upgrade],
                          wasm_memory_persistence: wasm_memory_persistence === undefined ? [] : [persistence],
                      },
                  ],
    });
};

/** 由 controller 重新安装罐子代码。 */
export const reinstall_code = (input: CodeInput): Promise<void> => installWasm(input, { reinstall: null });

/** 由 controller 卸载罐子代码。 */
export const uninstall_code = async ({
    identity,
    canister_id,
}: {
    identity: ConnectedIdentity;
    canister_id: string;
}): Promise<void> => {
    await get_management_actor(identity.agent).uninstallCode({
        canisterId: string2principal(canister_id),
        senderCanisterVersion: undefined,
    });
};
