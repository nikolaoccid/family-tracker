import type { ZoneVisit } from '../entities/zone-visit.entity';

export interface ZoneRef {
  id: string;
  name: string;
}
export interface MemberRef {
  id: string;
  name: string;
}

export interface ZoneVisitView {
  zoneId: string;
  zoneName: string;
  entryTime: Date;
  exitTime?: Date;
  duration?: number | null;
}

/** A visit without the analytics row it belongs to. */
export function withoutOwner({ analytics: _owner, ...visit }: ZoneVisit) {
  return visit;
}

/** A visit loaded together with its analytics row, flattened for the visit list. */
export function toVisitView(v: ZoneVisit): ZoneVisitView {
  return {
    zoneId: v.analytics.zoneId,
    zoneName: v.analytics.zoneName,
    entryTime: v.entryTime,
    exitTime: v.exitTime,
    duration: v.duration,
  };
}
