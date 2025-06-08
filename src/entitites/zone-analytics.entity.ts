import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { ZoneVisit } from './zone-visit.entity';

@Entity('zone_analytics')
export class ZoneAnalytics {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  zoneId: string;

  @Column()
  zoneName: string;

  @Column()
  userId: string;

  @Column()
  userName: string;

  @Column()
  totalTimeSpent: number;

  @Column('jsonb')
  timeByDay: { date: string; minutes: number }[];

  @OneToMany(() => ZoneVisit, (visit) => visit.analytics, { cascade: true })
  visits: ZoneVisit[];
}
