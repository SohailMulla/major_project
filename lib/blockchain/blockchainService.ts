import CryptoJS from 'crypto-js';
import { BlockchainRecord } from '../types/database';

export interface BlockchainAnchorResult {
  repair_id: string;
  event_type: string;
  event_timestamp: string;
  event_hash: string;
  transaction_ref: string;
  verified: boolean;
}

export class BlockchainService {
  /**
   * Generates a deterministic SHA-256 hash for a repair lifecycle event
   */
  static createEventHash(
    repairId: string,
    eventType: string,
    timestamp: string,
    payload: Record<string, unknown>
  ): string {
    const canonicalObj = {
      repair_id: repairId,
      event_type: eventType,
      timestamp,
      payload,
    };

    const canonicalJson = JSON.stringify(canonicalObj, Object.keys(canonicalObj).sort());
    return CryptoJS.SHA256(canonicalJson).toString(CryptoJS.enc.Hex);
  }

  /**
   * Simulates anchoring an event hash to a blockchain network (e.g. Polygon / Ethereum L2)
   */
  static anchorEvent(
    repairId: string,
    eventType: string,
    timestamp: string,
    hash: string
  ): BlockchainAnchorResult {
    // Generate mock deterministic tx hash derived from event hash
    const txPrefix = '0x';
    const txHash = txPrefix + CryptoJS.SHA256(hash + '_block_anchor').toString().substring(0, 40);

    return {
      repair_id: repairId,
      event_type: eventType,
      event_timestamp: timestamp,
      event_hash: hash,
      transaction_ref: txHash,
      verified: true,
    };
  }

  /**
   * Verifies an existing blockchain record by comparing stored hash vs computed hash
   */
  static verifyEvent(
    record: BlockchainRecord,
    currentPayload: Record<string, unknown>
  ): { isVerified: boolean; message: string; computedHash: string } {
    const computedHash = this.createEventHash(
      record.repair_id,
      record.event_type,
      record.event_timestamp,
      currentPayload
    );

    const isVerified = computedHash.toLowerCase() === record.event_hash.toLowerCase();

    return {
      isVerified,
      message: isVerified
        ? 'VERIFIED ✓ Cryptographic hash matches immutably anchored block.'
        : 'INTEGRITY CHECK FAILED ⚠ Event data has been altered since anchoring.',
      computedHash,
    };
  }
}
