import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { MemberRef, ZoneRef } from './domain/views';
import { ZoneAnalytics } from './entities/zone-analytics.entity';
import { ZoneVisit } from './entities/zone-visit.entity';

/** Writes the visit log as members enter and leave zones. */
@Injectable()
export class ZoneVisitRecorder {
  constructor(
    @InjectRepository(ZoneAnalytics) private readonly analytics: Repository<ZoneAnalytics>,
    @InjectRepository(ZoneVisit) private readonly visits: Repository<ZoneVisit>,
  ) {}

  async recordEntry(member: MemberRef, zone: ZoneRef, at: Date): Promise<void> {
    const record =
      (await this.analytics.findOneBy({ userId: member.id, zoneId: zone.id })) ??
      (await this.analytics.save(
        this.analytics.create({
          userId: member.id,
          userName: member.name,
          zoneId: zone.id,
          zoneName: zone.name,
          totalTimeSpent: 0,
          timeByDay: [],
        }),
      ));
    await this.visits.save(this.visits.create({ entryTime: at, analytics: record }));
  }

  async recordExit(member: MemberRef, zone: ZoneRef, at: Date): Promise<void> {
    const record = await this.analytics.findOneBy({ userId: member.id, zoneId: zone.id });
    if (!record) return;
    const open = await this.visits.findOne({
      where: { analytics: { id: record.id }, exitTime: IsNull() },
      order: { entryTime: 'DESC' },
    });
    if (!open) return;
    open.exitTime = at;
    open.duration = Math.floor((at.getTime() - open.entryTime.getTime()) / 60_000);
    await this.visits.save(open);
  }
}
