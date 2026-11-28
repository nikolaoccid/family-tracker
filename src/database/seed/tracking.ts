import { EntityManager } from 'typeorm';
import { Alert } from '../../alerts/entities/alert.entity';
import { LocationHistory } from '../../locations/entities/location-history.entity';
import { ZoneVisit } from '../../zone-analytics/entities/zone-visit.entity';
import { TrackingRows, trackMember } from './member-tracking';
import { User } from '../../users/entities/user.entity';
import type { People } from './people';

const CHUNK = 500;

async function insertChunked<T extends object>(em: EntityManager, target: new () => T, rows: T[]): Promise<void> {
  for (let i = 0; i < rows.length; i += CHUNK) await em.insert(target, rows.slice(i, i + CHUNK) as never);
}

export async function createTracking(em: EntityManager, people: People, now: Date): Promise<void> {
  const rows: TrackingRows = { history: [], analytics: [], visits: [], alerts: [], updatedMembers: [] };

  for (const fam of people.families) {
    const memberKeys = [...fam.spec.admins, ...fam.spec.members];
    const ids = memberKeys.map((k) => (people.users.get(k) as User).id);
    for (const key of memberKeys) trackMember(people, fam, key, ids, now, rows);
  }

  await em.save(rows.analytics);
  await insertChunked(em, LocationHistory, rows.history);
  await insertChunked(em, ZoneVisit, rows.visits);
  await insertChunked(em, Alert, rows.alerts);
  await em.save(rows.updatedMembers);
}
