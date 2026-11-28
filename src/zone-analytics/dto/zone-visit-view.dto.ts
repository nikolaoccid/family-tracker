import type { ZoneVisitView } from '../domain/views';

export class ZoneVisitViewDto implements ZoneVisitView {
  zoneId: string;
  zoneName: string;
  entryTime: Date;
  exitTime?: Date;
  duration?: number | null;
}
