import type { Agent } from '@icp-sdk/core/agent';
import { IcManagementCanister, LogVisibility, type CanisterSettings } from '@icp-sdk/canisters/ic-management';
import { string2bigint } from '../data/bigint.js';

export type CanisterSettingsInput = {
    controllers?: string[];
    freezing_threshold?: string;
    memory_allocation?: string;
    compute_allocation?: string;
    reserved_cycles_limit?: string;
    log_visibility?: 'controllers' | 'public';
    wasm_memory_limit?: string;
    wasm_memory_limit_threshold?: string;
    environment_variables?: { value: string; name: string }[];
};

export const get_management_actor = (agent: Agent) => IcManagementCanister.create({ agent });

export const to_canister_settings = (settings: CanisterSettingsInput): CanisterSettings => ({
    controllers: settings.controllers,
    freezingThreshold: settings.freezing_threshold ? string2bigint(settings.freezing_threshold) : undefined,
    memoryAllocation: settings.memory_allocation ? string2bigint(settings.memory_allocation) : undefined,
    computeAllocation: settings.compute_allocation ? string2bigint(settings.compute_allocation) : undefined,
    reservedCyclesLimit: settings.reserved_cycles_limit ? string2bigint(settings.reserved_cycles_limit) : undefined,
    logVisibility:
        settings.log_visibility === 'controllers'
            ? LogVisibility.Controllers
            : settings.log_visibility === 'public'
              ? LogVisibility.Public
              : undefined,
    wasmMemoryLimit: settings.wasm_memory_limit ? string2bigint(settings.wasm_memory_limit) : undefined,
    wasmMemoryThreshold: settings.wasm_memory_limit_threshold
        ? string2bigint(settings.wasm_memory_limit_threshold)
        : undefined,
    environmentVariables: settings.environment_variables,
});
