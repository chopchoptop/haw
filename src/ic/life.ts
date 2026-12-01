import { principal2string, string2principal } from '../data/principal.js';
import type { ConnectedIdentity } from '../types/identity.js';
import { get_management_actor, to_canister_settings, type CanisterSettingsInput } from './management.js';

/**
 * 调用管理罐的 create_canister。仅限 canister 调用或具有相应权限的 subnet admin。
 * 普通 ingress 调用方可在本地使用 provisional_create_canister_with_cycles，在主网使用 cycles ledger 或 CMC。
 * @see https://docs.internetcomputer.org/references/ic-interface-spec/management-canister/#ic-method-create_canister
 */
export const create_canister = async ({
    identity,
    settings,
}: {
    identity: ConnectedIdentity;
    settings?: CanisterSettingsInput;
}): Promise<string> => {
    const canister = await get_management_actor(identity.agent).createCanister({
        settings: settings ? to_canister_settings(settings) : undefined,
        senderCanisterVersion: undefined,
    });
    return principal2string(canister);
};

/// 启动罐子
/// ! Only the controllers of the canister
/// https://internetcomputer.org/docs/current/references/ic-interface-spec/#ic-start_canister
export const start_canister = async ({
    identity,
    canister_id,
}: {
    identity: ConnectedIdentity;
    canister_id: string;
}): Promise<void> => {
    const { agent } = identity;
    const actor = get_management_actor(agent);
    await actor.startCanister(string2principal(canister_id));
};

/// 停止罐子
/// ! Only the controllers of the canister
/// https://internetcomputer.org/docs/current/references/ic-interface-spec/#ic-stop_canister
export const stop_canister = async ({
    identity,
    canister_id,
}: {
    identity: ConnectedIdentity;
    canister_id: string;
}): Promise<void> => {
    const { agent } = identity;
    const actor = get_management_actor(agent);
    await actor.stopCanister(string2principal(canister_id));
};

/// 删除罐子
/// ! Only the controllers of the canister
/// ! already be stopped
/// https://internetcomputer.org/docs/current/references/ic-interface-spec/#ic-delete_canister
export const delete_canister = async ({
    identity,
    canister_id,
}: {
    identity: ConnectedIdentity;
    canister_id: string;
}): Promise<void> => {
    const { agent } = identity;
    const actor = get_management_actor(agent);
    await actor.deleteCanister(string2principal(canister_id));
};
