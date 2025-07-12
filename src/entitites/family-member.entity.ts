import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Family } from './family.entity';
import { User } from '../users/user.entity';
import { LocationHistory } from './location-history.entity';

export type MemberRole = 'admin' | 'member';
@Entity('family_members')
export class FamilyMember {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Family, (family) => family.members, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'family_id' })
  family: Family;

  @Column('uuid', { name: 'family_id' })
  familyId: string;

  @ManyToOne(() => User, (user) => user.familyMemberships, {
    onDelete: 'CASCADE',
    nullable: true,
  })
  @JoinColumn({ name: 'user_id' })
  user: User | null;

  @Column('uuid', { name: 'user_id', nullable: true })
  userId: string | null;

  @Column({ type: 'varchar', nullable: true })
  invitedEmail: string | null;

  @Column({ type: 'enum', enum: ['admin', 'member'], default: 'member' })
  role: MemberRole;

  @Column({ default: true })
  isSharing: boolean;

  @Column({ type: 'float', nullable: true })
  batteryLevel?: number | null;

  @Column({ nullable: true })
  lastSeen?: Date;

  @Column({ type: 'float', nullable: true })
  latitude?: number;

  @Column({ type: 'float', nullable: true })
  longitude?: number;

  @Column({ type: 'timestamp', nullable: true })
  locationTimestamp?: Date;

  @Column({ type: 'float', nullable: true })
  accuracy?: number;

  @Column({ type: 'float', nullable: true })
  speed?: number;

  @Column({ type: 'float', nullable: true })
  heading?: number;

  @Column({ type: 'simple-array', nullable: true })
  pushTokens?: string[] | null;

  @Column({ type: 'simple-array', nullable: true })
  activeZones?: string[] | null;

  @ManyToOne(() => LocationHistory, {
    nullable: true,
    onDelete: 'SET NULL',
    eager: true,
  })
  @JoinColumn({ name: 'latest_location_id' })
  latestLocation?: LocationHistory;

  @Column({ name: 'latest_location_id', type: 'uuid', nullable: true })
  latestLocationId?: string;
}
