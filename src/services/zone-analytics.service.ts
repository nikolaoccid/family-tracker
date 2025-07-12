import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ZoneAnalytics } from '../entitites/zone-analytics.entity';
import { ZoneVisit } from '../entitites/zone-visit.entity';
import { TimeByDay } from './safe-zone.service';
import {
  addDays,
  startOfDay,
  endOfDay,
  isBefore,
  min,
  max,
  differenceInMinutes,
} from 'date-fns';

function splitDurationByDay(
  entry: Date,
  exit: Date,
): { date: string; minutes: number }[] {
  const results: { date: string; minutes: number }[] = [];
  let current = startOfDay(entry);

  while (isBefore(current, exit)) {
    const dayStart = max([entry, current]);
    const dayEnd = min([exit, endOfDay(current)]);
    const minutes = differenceInMinutes(dayEnd, dayStart);
    results.push({ date: current.toISOString().split('T')[0], minutes });
    current = addDays(current, 1);
  }

  return results;
}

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
    const analytics = await this.zoneAnalyticsRepo.findOne({
      where: { zoneId, userId },
      relations: ['visits'],
    });

    if (!analytics) {
      throw new NotFoundException(
        `Analytics not found for zone ${zoneId} and user ${userId}`,
      );
    }

    const start = startDate
      ? new Date(startDate + 'T00:00:00.000Z').getTime()
      : undefined;
    const end = endDate
      ? new Date(endDate + 'T23:59:59.999Z').getTime()
      : undefined;

    const filteredVisits = analytics.visits.filter((v) => {
      const time = new Date(v.entryTime).getTime();
      return (start ? time >= start : true) && (end ? time <= end : true);
    });

    const totalTimeSpent = filteredVisits.reduce(
      (acc, v) => acc + (v.duration ?? 0),
      0,
    );

    const timeByDayMap = new Map<string, number>();

    for (const v of filteredVisits) {
      const entry = new Date(v.entryTime);
      const exit = v.exitTime ? new Date(v.exitTime) : new Date();
      const chunks = splitDurationByDay(entry, exit);
      for (const { date, minutes } of chunks) {
        timeByDayMap.set(date, (timeByDayMap.get(date) ?? 0) + minutes);
      }
    }

    const timeByDay: TimeByDay[] = Array.from(timeByDayMap.entries()).map(
      ([date, minutes]) => ({ date, minutes }),
    );

    console.log(
      'Analytics for zone:',
      'zoneId:',
      zoneId,
      'userId:',
      userId,
      'zoneName:',
      analytics.zoneName,
      'userName:',
      analytics.userName,
      'totalTimeSpent:',
      totalTimeSpent,
      'filteredVisits:',
      filteredVisits,
      'timeByDay:',
      timeByDay,
    );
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

    return analyticsList
      .map((analytics) => {
        const filteredVisits = analytics.visits.filter((v) => {
          const time = new Date(v.entryTime).getTime();
          return (start ? time >= start : true) && (end ? time <= end : true);
        });

        if (filteredVisits.length === 0) return null;

        const totalTimeSpent = filteredVisits.reduce(
          (acc, v) => acc + (v.duration ?? 0),
          0,
        );

        const timeByDayMap = new Map<string, number>();

        for (const v of filteredVisits) {
          const entry = new Date(v.entryTime);
          const exit = v.exitTime ? new Date(v.exitTime) : new Date();
          const chunks = splitDurationByDay(entry, exit);
          for (const { date, minutes } of chunks) {
            timeByDayMap.set(date, (timeByDayMap.get(date) ?? 0) + minutes);
          }
        }

        const timeByDay: TimeByDay[] = Array.from(timeByDayMap.entries()).map(
          ([date, minutes]) => ({ date, minutes }),
        );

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
      .filter((entry) => entry !== null);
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
