import { Agent } from '@icp-sdk/core/agent';
import { IcManagementCanister } from '@icp-sdk/canisters/ic-management';

export * from './collection/ext.js';

export * from './account.js';
export * from './anonymous.js';
export * from './code.js';
export * from './common.js';
// export * from './cycles';
export * from './deploy.js';
export * from './identity.js';
export * from './life.js';
export * from './principals.js';
export * from './settings.js';
export * from './status.js';
export * from './update.js';

export const get_management_actor = (agent: Agent) => IcManagementCanister.create({ agent });
