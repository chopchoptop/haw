import { IcManagementCanister, type CanisterStatusResponse } from '@icp-sdk/canisters/ic-management';
import { Ed25519KeyIdentity } from '@icp-sdk/core/identity';
import { jest } from '@jest/globals';
import { canister_status } from '../ic/status.js';
import { parse_token_identifier, parse_token_index, parse_token_index_with_checking } from '../ic/collection/ext.js';
import type { ConnectedIdentity } from '../types/identity.js';

test('creates a deterministic identity from a seed', () => {
    const identity = Ed25519KeyIdentity.generate(new Uint8Array(32));

    expect(identity.getPrincipal().toText()).toBeTruthy();
});

test('preserves the full unsigned 32-bit EXT token index', () => {
    const collection = 'ryjl3-tyaaa-aaaaa-aaaba-cai';
    const tokenIdentifier = parse_token_identifier(collection, 0xffffffff);

    expect(parse_token_index(tokenIdentifier)).toBe(0xffffffff);
    expect(parse_token_index_with_checking(collection, tokenIdentifier)).toBe(0xffffffff);
});

test.each([-1, 1.5, 0x100000000])('rejects invalid EXT token index %s', (tokenIndex) => {
    expect(() => parse_token_identifier('ryjl3-tyaaa-aaaaa-aaaba-cai', tokenIndex)).toThrow(
        'token index must be an unsigned 32-bit integer',
    );
});

test('maps canister cycle fields from their matching response fields', async () => {
    const response = {
        memory_metrics: {
            wasm_binary_size: 1n,
            wasm_chunk_store_size: 2n,
            canister_history_size: 3n,
            stable_memory_size: 4n,
            snapshots_size: 5n,
            wasm_memory_size: 6n,
            global_memory_size: 7n,
            custom_sections_size: 8n,
        },
        status: { running: null },
        memory_size: 100n,
        ready_for_migration: false,
        version: 1n,
        cycles: 900n,
        settings: {
            freezing_threshold: 0n,
            wasm_memory_threshold: 0n,
            environment_variables: [],
            controllers: [],
            reserved_cycles_limit: 0n,
            log_visibility: { public: null },
            wasm_memory_limit: 0n,
            memory_allocation: 0n,
            compute_allocation: 0n,
        },
        query_stats: {
            response_payload_bytes_total: 0n,
            num_instructions_total: 0n,
            num_calls_total: 0n,
            request_payload_bytes_total: 0n,
        },
        idle_cycles_burned_per_day: 12n,
        module_hash: [],
        reserved_cycles: 34n,
    } as unknown as CanisterStatusResponse;
    const canisterStatus = jest.fn().mockResolvedValue(response);
    const create = jest
        .spyOn(IcManagementCanister, 'create')
        .mockReturnValue({ canisterStatus } as unknown as ReturnType<typeof IcManagementCanister.create>);

    try {
        const result = await canister_status({
            identity: { agent: {} } as unknown as ConnectedIdentity,
            canister_id: 'aaaaa-aa',
        });

        expect(result.memory_size).toBe('100');
        expect(result.idle_cycles_burned_per_day).toBe('12');
        expect(result.reserved_cycles).toBe('34');
    } finally {
        create.mockRestore();
    }
});
