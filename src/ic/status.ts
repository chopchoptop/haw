import { principal2string, string2principal } from '../data/principal.js';
import type { ConnectedIdentity } from '../types/index.js';
import { array2hex, bigint2string, unwrapOptionMap, unwrapVariantKey } from '../data/index.js';
import { get_management_actor } from './management.js';
import type { CanisterStatusResponse } from '@icp-sdk/canisters/ic-management';

export type CanisterStatusView = {
    memory_metrics: {
        wasm_binary_size: string;
        wasm_chunk_store_size: string;
        canister_history_size: string;
        stable_memory_size: string;
        snapshots_size: string;
        wasm_memory_size: string;
        global_memory_size: string;
        custom_sections_size: string;
    };
    status: 'running' | 'stopping' | 'stopped';
    memory_size: string;
    ready_for_migration: boolean;
    version: string;
    cycles: string;
    settings: {
        freezing_threshold: string;
        wasm_memory_threshold: string;
        environment_variables: { value: string; name: string }[];
        controllers: string[];
        reserved_cycles_limit: string;
        log_visibility: 'controllers' | 'public' | { allowed_viewers: string[] };
        wasm_memory_limit: string;
        memory_allocation: string;
        compute_allocation: string;
    };
    query_stats: {
        response_payload_bytes_total: string;
        num_instructions_total: string;
        num_calls_total: string;
        request_payload_bytes_total: string;
    };
    idle_cycles_burned_per_day: string;
    module_hash?: string;
    reserved_cycles: string;
};

/// 查询罐子状态
/// ! Only the controllers of the canister
/// https://internetcomputer.org/docs/current/references/ic-interface-spec/#ic-canister_status
export const canister_status = async ({
    identity,
    canister_id,
}: {
    identity: ConnectedIdentity;
    canister_id: string;
}): Promise<CanisterStatusView> => {
    const { agent } = identity;
    const actor = get_management_actor(agent);
    const r = (await actor.canisterStatus({
        canisterId: string2principal(canister_id),
    })) as CanisterStatusResponse;
    return {
        memory_metrics: {
            wasm_binary_size: bigint2string(r.memory_metrics.wasm_binary_size),
            wasm_chunk_store_size: bigint2string(r.memory_metrics.wasm_chunk_store_size),
            canister_history_size: bigint2string(r.memory_metrics.canister_history_size),
            stable_memory_size: bigint2string(r.memory_metrics.stable_memory_size),
            snapshots_size: bigint2string(r.memory_metrics.snapshots_size),
            wasm_memory_size: bigint2string(r.memory_metrics.wasm_memory_size),
            global_memory_size: bigint2string(r.memory_metrics.global_memory_size),
            custom_sections_size: bigint2string(r.memory_metrics.custom_sections_size),
        },
        status: unwrapVariantKey(r.status),
        memory_size: bigint2string(r.memory_size),
        ready_for_migration: r.ready_for_migration,
        version: bigint2string(r.version),
        cycles: bigint2string(r.cycles),
        settings: {
            freezing_threshold: bigint2string(r.settings.freezing_threshold),
            wasm_memory_threshold: bigint2string(r.settings.wasm_memory_threshold),
            environment_variables: r.settings.environment_variables,
            controllers: r.settings.controllers.map(principal2string),
            reserved_cycles_limit: bigint2string(r.settings.reserved_cycles_limit),
            log_visibility:
                'controllers' in r.settings.log_visibility
                    ? 'controllers'
                    : 'public' in r.settings.log_visibility
                      ? 'public'
                      : { allowed_viewers: r.settings.log_visibility.allowed_viewers.map(principal2string) },
            wasm_memory_limit: bigint2string(r.settings.wasm_memory_limit),
            memory_allocation: bigint2string(r.settings.memory_allocation),
            compute_allocation: bigint2string(r.settings.compute_allocation),
        },
        query_stats: {
            response_payload_bytes_total: bigint2string(r.query_stats.response_payload_bytes_total),
            num_instructions_total: bigint2string(r.query_stats.num_instructions_total),
            num_calls_total: bigint2string(r.query_stats.num_calls_total),
            request_payload_bytes_total: bigint2string(r.query_stats.request_payload_bytes_total),
        },
        idle_cycles_burned_per_day: bigint2string(r.idle_cycles_burned_per_day),
        module_hash: unwrapOptionMap(r.module_hash, array2hex),
        reserved_cycles: bigint2string(r.reserved_cycles),
    };
};
