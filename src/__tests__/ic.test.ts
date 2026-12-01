import { IcManagementCanister, type CanisterStatusResponse } from '@icp-sdk/canisters/ic-management';
import { Ed25519KeyIdentity } from '@icp-sdk/core/identity';
import { Principal } from '@icp-sdk/core/principal';
import { jest } from '@jest/globals';
import { isAccountHex, isAccountHexStrict, principal2account } from '../ic/account.js';
import { deploy_canister } from '../ic/deploy.js';
import { upgrade_code } from '../ic/code.js';
import { catch_signature_failed } from '../ic/update.js';
import { canister_status } from '../ic/status.js';
import { parse_token_identifier, parse_token_index, parse_token_index_with_checking } from '../ic/collection/ext.js';
import type { ConnectedIdentity } from '../types/identity.js';

test('creates a deterministic identity from a seed', () => {
    const identity = Ed25519KeyIdentity.generate(new Uint8Array(32).fill(1));

    expect(identity.getPrincipal().toText()).toBeTruthy();
});

test.each([-1, 1.5, 0x1_0000_0000, [300], new Array<number>(33).fill(0)].map((subaccount) => ({ subaccount })))(
    'rejects invalid subaccount $subaccount',
    ({ subaccount }) => {
        expect(() => principal2account('2vxsx-fae', subaccount)).toThrow('Invalid subaccount');
    },
);

test('offers strict account validation alongside the original format check', () => {
    const badChecksum = '0'.repeat(64);
    expect(isAccountHex(badChecksum)).toBe(true);
    expect(isAccountHexStrict(badChecksum)).toBe(false);
    expect(isAccountHexStrict(principal2account('2vxsx-fae', 0xffffffff))).toBe(true);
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
    const canisterStatus = jest.fn<IcManagementCanister['canisterStatus']>().mockResolvedValue(response);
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

test('deploy returns the created canister ID without a separate start and includes the ID on failure', async () => {
    const id = 'ryjl3-tyaaa-aaaaa-aaaba-cai';
    const createCanister = jest.fn<IcManagementCanister['createCanister']>().mockResolvedValue(Principal.fromText(id));
    const failure = new Error('install failed');
    const installCode = jest.fn<IcManagementCanister['installCode']>().mockResolvedValueOnce(undefined);
    installCode.mockRejectedValueOnce(failure);
    const startCanister = jest.fn();
    const create = jest.spyOn(IcManagementCanister, 'create').mockReturnValue({
        createCanister,
        installCode,
        startCanister,
    } as unknown as IcManagementCanister);
    const identity = { agent: {} } as unknown as ConnectedIdentity;

    try {
        const input = { identity, wasm_module: [0, 97, 115, 109], arg: [] };
        await expect(deploy_canister(input)).resolves.toBe(id);
        expect(startCanister).not.toHaveBeenCalled();
        await expect(deploy_canister(input)).rejects.toMatchObject({
            message: expect.stringContaining(id),
            cause: failure,
        });
    } finally {
        create.mockRestore();
    }
});

test('uploads oversized WASM in order with the requested upgrade mode', async () => {
    const installCode = jest.fn<IcManagementCanister['installCode']>();
    const uploadChunk = jest.fn<IcManagementCanister['uploadChunk']>();
    const hashes = [{ hash: Uint8Array.of(1) }, { hash: Uint8Array.of(2) }] as const;
    uploadChunk.mockResolvedValueOnce(hashes[0]).mockResolvedValueOnce(hashes[1]);
    const installChunkedCode = jest.fn<IcManagementCanister['installChunkedCode']>();
    const create = jest.spyOn(IcManagementCanister, 'create').mockReturnValue({
        installCode,
        uploadChunk,
        installChunkedCode,
    } as unknown as IcManagementCanister);
    const identity = { agent: {} } as unknown as ConnectedIdentity;

    try {
        await upgrade_code({
            identity,
            canister_id: 'ryjl3-tyaaa-aaaaa-aaaba-cai',
            wasm_module: new Uint8Array(1_900_001),
            arg: [],
            skip_pre_upgrade: true,
            wasm_memory_persistence: 'keep',
        });
        expect(installCode).not.toHaveBeenCalled();
        expect(uploadChunk.mock.calls.map(([request]) => request.chunk.length)).toEqual([1_000_000, 900_001]);
        expect(installChunkedCode).toHaveBeenCalledWith(
            expect.objectContaining({
                mode: { upgrade: [{ skip_pre_upgrade: [true], wasm_memory_persistence: [{ keep: null }] }] },
                chunkHashesList: hashes,
                wasmModuleHash: expect.stringMatching(/^[0-9a-f]{64}$/),
            }),
        );
    } finally {
        create.mockRestore();
    }
});

test('keeps legacy signature-failure handling silent and rethrows unrelated errors', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    try {
        const signature = new Error('Invalid certificate: Signature verification failed');
        const failure = new Error('network failed');
        await expect(catch_signature_failed(() => Promise.reject(signature))).resolves.toBeUndefined();
        await expect(catch_signature_failed(() => Promise.reject(failure))).rejects.toBe(failure);
        expect(log).not.toHaveBeenCalled();
    } finally {
        log.mockRestore();
    }
});
