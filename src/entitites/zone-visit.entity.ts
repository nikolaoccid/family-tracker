import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { ZoneAnalytics } from './zone-analytics.entity';

@Entity('zone_visit')
export class ZoneVisit {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  entryTime: string;

  @Column({ type: 'timestamp', nullable: true })
  exitTime?: string | null;

  @Column({ type: 'int', nullable: true })
  duration?: number | null;

  @ManyToOne(() => ZoneAnalytics, (analytics) => analytics.visits)
  analytics: ZoneAnalytics;
}
