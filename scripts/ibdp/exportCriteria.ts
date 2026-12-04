/**
 * Writes backend/data/ibdp/criteria.LB2020.json from src/domain/ibdp (ADR 0020).
 *
 *   npm run ibdp:export-criteria
 *
 * Run after any change to the IB criteria, rules or themes, then commit and push backend/ (a
 * separate repository). `scripts/ibdp/__tests__/criteriaExport.test.ts` fails until the copies match.
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { CRITERIA_EXPORT_PATH, criteriaExportText } from './criteriaExport';

const REPO = resolve(import.meta.dirname, '../..');
const target = resolve(REPO, CRITERIA_EXPORT_PATH);
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, criteriaExportText(), 'utf8');
console.log(`wrote ${CRITERIA_EXPORT_PATH}`);
