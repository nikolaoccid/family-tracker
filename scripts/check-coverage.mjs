/* Fails when the end-to-end coverage report (npm run test:e2e:cov) is below the gate.
 * Branches are low on purpose: most of them are defensive guards that only unit tests of a single file would reach. */
import { readFileSync } from 'node:fs';

const { total } = JSON.parse(readFileSync(new URL('../coverage-e2e/coverage-summary.json', import.meta.url), 'utf8'));
const GATE = { lines: 80, statements: 78, functions: 72, branches: 45 };

const below = Object.entries(GATE).filter(([metric, minimum]) => total[metric].pct < minimum);
for (const [metric, minimum] of below)
  console.error(`Coverage of ${metric} is ${total[metric].pct}%, the gate is ${minimum}%`);
process.exit(below.length ? 1 : 0);
