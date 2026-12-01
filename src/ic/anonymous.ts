import type { ConnectedIdentity } from '../types/identity.js';
import { getAnonymousActorCreator, getAnonymousAgent } from './identity.js';

let agent: ConnectedIdentity['agent'] | undefined;

// 全局共享的匿名身份
export const anonymous: ConnectedIdentity = {
    principal: '2vxsx-fae', // 匿名身份
    account: '1c7a48ba6a562aa9eaa2481a9049cdf0433b9738c992d698c31d8abf89cadc79', // 匿名身份
    get agent() {
        return (agent ??= getAnonymousAgent());
    },
    set agent(value: ConnectedIdentity['agent']) {
        agent = value;
    },
    creator: getAnonymousActorCreator(),
};
