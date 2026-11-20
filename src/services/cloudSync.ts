import AsyncStorage from '@react-native-async-storage/async-storage';

import type { StormReport } from '../models/types';

/**
 * Cloud sync — INTEGRATION POINT ONLY.
 *
 * The assessment brief asks for cloud-integration *code* without real
 * endpoints or credentials. This module defines the sync contract and a
 * local pending-queue; `uploadReport` intentionally stops at the boundary
 * where a real backend (e.g. a REST API or Firebase) would be called.
 *
 * To go live later:
 *  1. Point `SYNC_ENDPOINT` at the real API.
 *  2. Replace the body of `uploadReport` with an authenticated fetch that
 *     uploads the photo (multipart) and the report JSON.
 *  3. Keep credentials in a secrets store / env config — never in the repo.
 */

const PENDING_KEY = '@storm-chaser/pending-sync/v1';
const SYNC_ENDPOINT = ''; // e.g. 'https://api.example.com/v1/storm-reports'

/** Queue a report for upload next time sync runs. */
export async function queueForSync(report: StormReport): Promise<void> {
  const raw = await AsyncStorage.getItem(PENDING_KEY);
  const pending: string[] = raw ? (JSON.parse(raw) as string[]) : [];
  if (!pending.includes(report.id)) {
    pending.push(report.id);
    await AsyncStorage.setItem(PENDING_KEY, JSON.stringify(pending));
  }
}

export async function getPendingSyncIds(): Promise<string[]> {
  const raw = await AsyncStorage.getItem(PENDING_KEY);
  return raw ? (JSON.parse(raw) as string[]) : [];
}

/**
 * Upload one report to the cloud backend.
 * Returns false while no endpoint is configured (offline-first behaviour:
 * reports stay safely on the device and in the pending queue).
 */
export async function uploadReport(report: StormReport): Promise<boolean> {
  if (!SYNC_ENDPOINT) {
    // No backend configured — this is where the authenticated upload call
    // would go. Returning false keeps the report in the pending queue.
    void report;
    return false;
  }
  // Example of the real call, kept unreachable until SYNC_ENDPOINT is set:
  // const response = await fetch(SYNC_ENDPOINT, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(report),
  // });
  // return response.ok;
  return false;
}
