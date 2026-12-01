import { string2principal } from '../data/principal.js';
import type { ConnectedIdentity } from '../types/identity.js';
import { get_management_actor, to_canister_settings, type CanisterSettingsInput } from './management.js';

/** 由 controller 更新罐子设置。 */
export const update_settings = async ({
    identity,
    canister_id,
    settings,
}: {
    identity: ConnectedIdentity;
    canister_id: string;
    settings: CanisterSettingsInput;
}): Promise<void> => {
    await get_management_actor(identity.agent).updateSettings({
        canisterId: string2principal(canister_id),
        settings: to_canister_settings(settings),
        senderCanisterVersion: undefined,
    });
};
