import { HttpAgent, Actor } from '@icp-sdk/core/agent';
import type { Identity } from '@icp-sdk/core/agent';
import type { IDL } from '@icp-sdk/core/candid';
import { Ed25519KeyIdentity } from '@icp-sdk/core/identity';
import type { ActorCreator, ConnectedIdentity } from '../types/identity.js';
import { hex2array } from '../data/hex.js';
import { principal2account } from './account.js';

const IC_HTTP_HOST = 'https://icp-api.io/';

const shouldFetchLocalRootKey = (host: string): boolean => {
    const { hostname } = new URL(host);
    return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';
};

/** 默认连接 ICP 主网。本地回环地址会读取本地根密钥。 */
export const getAnonymousAgent = (
    host = IC_HTTP_HOST,
    shouldFetchRootKey = shouldFetchLocalRootKey(host),
): HttpAgent => {
    return HttpAgent.createSync({ host, shouldFetchRootKey });
};
export const getAnonymousActorCreator = (host?: string, shouldFetchRootKey?: boolean): ActorCreator => {
    return async <T>(idlFactory: IDL.InterfaceFactory, canisterId: string) => {
        const agent = getAnonymousAgent(host, shouldFetchRootKey);
        return Actor.createActor<T>(idlFactory, { agent, canisterId });
    };
};

/** 从十六进制 Ed25519 seed 构造身份。返回 Promise，输入错误通过 rejection 报告。 */
export const getIdentityFromSecretKey = async (secret_key: string): Promise<Identity> => {
    const seed = hex2array(secret_key);
    const identity = Ed25519KeyIdentity.fromSecretKey(new Uint8Array(seed));
    return identity;
};

export const getActorCreatorByAgent = (agent: HttpAgent): ActorCreator => {
    return async <T>(idlFactory: IDL.InterfaceFactory, canisterId: string) => {
        return Actor.createActor<T>(idlFactory, { agent, canisterId });
    };
};

/** 构造签名身份及其 principal、账户标识和可用于调用罐子的 agent。 */
export const getIdentityBySecretKey = async (
    secret_key: string,
    host = IC_HTTP_HOST,
    shouldFetchRootKey = shouldFetchLocalRootKey(host),
): Promise<ConnectedIdentity> => {
    const identity = await getIdentityFromSecretKey(secret_key);
    const principal = identity.getPrincipal().toText();
    const account = principal2account(principal);
    const agent = await HttpAgent.create({ host, identity, shouldFetchRootKey });
    return {
        principal,
        account,
        agent,
        creator: getActorCreatorByAgent(agent),
    };
};
