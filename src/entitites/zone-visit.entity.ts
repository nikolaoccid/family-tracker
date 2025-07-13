import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { ZoneAnalytics } from './zone-analytics.entity';

@Entity('zone_visit')
export class ZoneVisit {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'timestamptz' })
  entryTime: Date;

  @Column({ type: 'timestamptz', nullable: true })
  exitTime?: Date;

  @Column({ type: 'int', nullable: true })
  duration?: number | null;

  @ManyToOne(() => ZoneAnalytics, (analytics) => analytics.visits)
  analytics: ZoneAnalytics;
}
