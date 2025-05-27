import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Family } from './family.entity';

@Entity('safe_zones')
export class SafeZone {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  color: string;

  @Column('float')
  radius: number;

  @Column('float')
  centerLatitude: number;

  @Column('float')
  centerLongitude: number;

  @Column('simple-array') // Stores user IDs as comma-separated strings
  membersToTrack: string[];

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => Family, (family) => family.safeZones, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'familyId' })
  family: Family;

  @Column()
  familyId: string;
}
