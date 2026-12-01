import { CanisterStatus, type HttpAgent } from '@icp-sdk/core/agent';
import { Principal } from '@icp-sdk/core/principal';
import { string2principal } from '../data/principal.js';
import { getAnonymousAgent } from './identity.js';

export type CanisterInfo = {
    time: Date;
    controllers: Principal[];
    subnet: CanisterStatus.SubnetStatus | null;
    module_hash: string | null;
    candid: string | null;
};

let defaultStatusAgent: HttpAgent | undefined;

const getStatusAgent = async (host?: string): Promise<HttpAgent> => {
    const agent = host === undefined ? (defaultStatusAgent ??= getAnonymousAgent()) : getAnonymousAgent(host);
    if (agent.rootKey === null) await agent.fetchRootKey();
    return agent;
};

const getStatusTime = (time: unknown): Date => {
    if (!(time instanceof Date)) throw new Error('Canister status did not include a certified time');
    return time;
};

const getStatusText = (value: unknown): string | null => (typeof value === 'string' ? value : null);

const isSubnetStatus = (value: unknown): value is CanisterStatus.SubnetStatus =>
    value !== null &&
    typeof value === 'object' &&
    'subnetId' in value &&
    typeof value.subnetId === 'string' &&
    'nodeKeys' in value &&
    value.nodeKeys instanceof Map;

/** 匿名查询罐子的认证状态。没有安装代码时 module_hash 为 null。 */
export const canister_status_info = async (canister_id: string, host?: string): Promise<CanisterInfo> => {
    const canisterId = string2principal(canister_id);
    const status = await CanisterStatus.request({
        canisterId,
        agent: await getStatusAgent(host),
        paths: ['time', 'controllers', 'subnet', 'module_hash', 'candid'],
    });
    const time = getStatusTime(status.get('time'));
    const controllers = status.get('controllers');
    if (!Array.isArray(controllers) || !controllers.every((controller) => controller instanceof Principal)) {
        throw new Error('Canister status did not include certified controllers');
    }
    const subnet = status.get('subnet');
    return {
        time,
        controllers,
        subnet: isSubnetStatus(subnet) ? subnet : null,
        candid: getStatusText(status.get('candid')),
        module_hash: getStatusText(status.get('module_hash')),
    };
};

export const canister_module_hash_and_time = async (
    canister_id: string,
    host?: string,
): Promise<{ time: Date; module_hash: string | null }> => {
    const canisterId = string2principal(canister_id);
    const status = await CanisterStatus.request({
        canisterId,
        agent: await getStatusAgent(host),
        paths: ['time', 'module_hash'],
    });
    return { time: getStatusTime(status.get('time')), module_hash: getStatusText(status.get('module_hash')) };
};

/** 读取罐子公开的 candid:service 元数据。 */
export const canister_candid = async (canister_id: string, host?: string): Promise<string> => {
    const canisterId = string2principal(canister_id);
    const status = await CanisterStatus.request({
        canisterId,
        agent: await getStatusAgent(host),
        paths: [{ key: 'candid:service', path: 'candid:service', decodeStrategy: 'utf-8' }],
    });
    const candid = getStatusText(status.get('candid:service'));
    if (!candid) throw new Error(`Canister ${canister_id} did not expose candid:service metadata`);
    return candid;
};
