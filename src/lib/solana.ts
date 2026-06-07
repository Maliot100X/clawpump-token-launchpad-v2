import {
  Connection,
  PublicKey,
  TransactionInstruction,
} from '@solana/web3.js';
import {
  createTransferInstruction,
  getAssociatedTokenAddressSync,
  getAccount,
  TokenAccountNotFoundError,
  TokenInvalidAccountOwnerError,
} from '@solana/spl-token';
import { CLAW_MINT, HELIUS_RPC_URL } from './constants';

export function getConnection(): Connection {
  return new Connection(HELIUS_RPC_URL, 'confirmed');
}

export async function getTokenBalance(
  connection: Connection,
  wallet: PublicKey,
  mint: PublicKey
): Promise<bigint> {
  const ata = getAssociatedTokenAddressSync(mint, wallet, true);
  try {
    const account = await getAccount(connection, ata);
    return account.amount;
  } catch (err) {
    if (
      err instanceof TokenAccountNotFoundError ||
      err instanceof TokenInvalidAccountOwnerError
    ) {
      return 0n;
    }
    throw err;
  }
}

export async function getSolBalance(
  connection: Connection,
  wallet: PublicKey
): Promise<number> {
  return connection.getBalance(wallet);
}

export function createClawTransferInstruction(
  from: PublicKey,
  to: PublicKey,
  amount: bigint
): TransactionInstruction {
  const clawMint = new PublicKey(CLAW_MINT);
  const sourceAta = getAssociatedTokenAddressSync(clawMint, from, true);
  const destinationAta = getAssociatedTokenAddressSync(clawMint, to, true);
  return createTransferInstruction(sourceAta, destinationAta, from, amount);
}
