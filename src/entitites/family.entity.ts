import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
  JoinColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { FamilyMember } from './family-member.entity';
import { SafeZone } from './safe-zone.entity';
import { Alert } from './alert.entity';

@Entity('families')
export class Family {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'ownerId' })
  owner: User;

  @Column()
  ownerId: string;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => FamilyMember, (member) => member.family, { eager: false })
  members: FamilyMember[];

  @OneToMany(() => SafeZone, (safeZone) => safeZone.family)
  safeZones: SafeZone[];

  @OneToMany(() => Alert, (alert) => alert.family)
  alerts: Alert[];
}
