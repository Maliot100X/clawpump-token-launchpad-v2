import { Connection, PublicKey, Transaction } from '@solana/web3.js';
import {
  DynamicBondingCurveClient,
  type CreateConfigAndPoolParams,
  type VirtualPool,
} from '@meteora-ag/dynamic-bonding-curve-sdk';
import { CLAW_MINT } from './constants';

export function initDBC(connection: Connection): DynamicBondingCurveClient {
  return DynamicBondingCurveClient.create(connection, 'confirmed');
}

export type LaunchPoolConfig = Omit<CreateConfigAndPoolParams, 'quoteMint'>;

export async function createLaunchPool(
  connection: Connection,
  payer: PublicKey,
  config: LaunchPoolConfig,
  quoteMint: string = CLAW_MINT
): Promise<Transaction> {
  const client = initDBC(connection);
  const params: CreateConfigAndPoolParams = {
    ...config,
    payer,
    quoteMint: new PublicKey(quoteMint),
  };
  return client.partner.createConfigAndPool(params);
}

export async function getPoolState(
  connection: Connection,
  poolAddress: PublicKey | string
): Promise<VirtualPool | null> {
  const client = initDBC(connection);
  return client.state.getPool(poolAddress);
}
