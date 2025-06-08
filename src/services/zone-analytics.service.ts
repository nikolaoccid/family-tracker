import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ZoneAnalytics } from '../entitites/zone-analytics.entity';
import { ZoneVisit } from '../entitites/zone-visit.entity';
import { TimeByDay } from './safe-zone.service';

@Injectable()
export class ZoneAnalyticsService {
  constructor(
    @InjectRepository(ZoneAnalytics)
    private readonly zoneAnalyticsRepo: Repository<ZoneAnalytics>,
    @InjectRepository(ZoneVisit)
    private readonly zoneVisitRepo: Repository<ZoneVisit>,
  ) {}

  async getZoneAnalytics(
    zoneId: string,
    userId: string,
    startDate?: string,
    endDate?: string,
  ) {
    console.log(`Fetching analytics for zone: ${zoneId} user: ${userId}`);
    console.log(`Start date: ${startDate} End date: ${endDate}`);

    const analytics = await this.zoneAnalyticsRepo.findOne({
      where: { zoneId, userId },
      relations: ['visits'],
    });

    if (!analytics) {
      throw new NotFoundException(
        `Analytics not found for zone ${zoneId} and user ${userId}`,
      );
    }

    console.log('Found analytics:', {
      zoneName: analytics.zoneName,
      userName: analytics.userName,
      totalVisits: analytics.visits.length,
      visits: analytics.visits.map((v) => ({
        id: v.id,
        entryTime: v.entryTime,
        exitTime: v.exitTime,
        duration: v.duration,
      })),
    });

    const start = startDate
      ? new Date(startDate + 'T00:00:00.000Z').getTime()
      : undefined;
    const end = endDate
      ? new Date(endDate + 'T23:59:59.999Z').getTime()
      : undefined;

    const filteredVisits = analytics.visits.filter((v) => {
      const time = new Date(v.entryTime).getTime();
      const afterStart = start ? time >= start : true;
      const beforeEnd = end ? time <= end : true;
      return afterStart && beforeEnd;
    });

    const totalTimeSpent = filteredVisits.reduce(
      (acc, v) => acc + (v.duration ?? 0),
      0,
    );

    const timeByDay: TimeByDay[] = filteredVisits.reduce(
      (acc, v) => {
        const date = v.entryTime.split('T')[0];
        const existing = acc.find((t) => t.date === date);
        if (existing) existing.minutes += v.duration ?? 0;
        else acc.push({ date, minutes: v.duration ?? 0 });
        return acc;
      },
      [] as { date: string; minutes: number }[],
    );

    console.log('Filtered visits:', filteredVisits);
    console.log('Total time spent (min):', totalTimeSpent);
    console.log('Time by day:', timeByDay);

    return {
      zoneId,
      userId,
      zoneName: analytics.zoneName,
      userName: analytics.userName,
      totalTimeSpent,
      visits: filteredVisits,
      timeByDay,
    };
  }

  async getUserAnalyticsSummary(
    userId: string,
    startDate?: string,
    endDate?: string,
  ) {
    console.log(`Fetching analytics summary for user: ${userId}`);
    console.log(`Start date: ${startDate} End date: ${endDate}`);

    const start = startDate
      ? new Date(startDate + 'T00:00:00.000Z').getTime()
      : undefined;
    const end = endDate
      ? new Date(endDate + 'T23:59:59.999Z').getTime()
      : undefined;

    const analyticsList = await this.zoneAnalyticsRepo.find({
      where: { userId },
      relations: ['visits'],
    });

    const result = analyticsList
      .map((analytics) => {
        const filteredVisits = analytics.visits.filter((v) => {
          const time = new Date(v.entryTime).getTime();
          const afterStart = start !== undefined ? time >= start : true;
          const beforeEnd = end !== undefined ? time <= end : true;
          return afterStart && beforeEnd;
        });

        if (filteredVisits.length === 0) return null;

        const totalTimeSpent = filteredVisits.reduce(
          (acc, v) => acc + (v.duration ?? 0),
          0,
        );

        const timeByDay: TimeByDay[] = filteredVisits.reduce((acc, v) => {
          const date = v.entryTime.split('T')[0];
          const existing = acc.find((t) => t.date === date);
          if (existing) existing.minutes += v.duration ?? 0;
          else acc.push({ date, minutes: v.duration ?? 0 });
          return acc;
        }, [] as TimeByDay[]);

        console.log(`Zone ${analytics.zoneName} (${analytics.zoneId})`);
        console.log(`Filtered visits:`, filteredVisits);
        console.log(`Total time spent: ${totalTimeSpent}`);
        console.log(`Time by day:`, timeByDay);

        return {
          zoneId: analytics.zoneId,
          zoneName: analytics.zoneName,
          userId,
          userName: analytics.userName,
          totalTimeSpent,
          visits: filteredVisits,
          timeByDay,
        };
      })
      .filter((entry) => entry !== null); // remove empty zones

    return result;
  }

  async getUserZoneVisits(userId: string) {
    const visits = await this.zoneVisitRepo.find({
      where: { analytics: { userId } },
      relations: ['analytics'],
      order: { entryTime: 'DESC' },
    });

    return visits.map((visit) => ({
      zoneId: visit.analytics.zoneId,
      zoneName: visit.analytics.zoneName,
      entryTime: visit.entryTime,
      exitTime: visit.exitTime,
      duration: visit.duration,
    }));
  }
}
