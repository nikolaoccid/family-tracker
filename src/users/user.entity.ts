import { Exclude } from 'class-transformer';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { FamilyMember } from '../entitites/family-member.entity';
import { Alert } from '../entitites/alert.entity';

export enum UserRole {
  Admin = 'admin',
  StandardUser = 'standard-user',
}

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid') // Change to 'increment' if you want numeric IDs
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  @Exclude({ toPlainOnly: true })
  passwordHash: string;

  @Column({ default: 'User' })
  name: string;

  @Column({ default: UserRole.StandardUser })
  role: UserRole;

  @Column({ default: false })
  isVerified: boolean;

  @Column({ nullable: true })
  avatar?: string;

  @Column({ nullable: true })
  phone?: string;

  @Column({ default: false })
  isPremium: boolean;

  @Column({ nullable: true })
  expoPushToken?: string;

  @Column({ default: true })
  hasNotificationsEnabled: boolean;

  @Column({ default: true })
  hasLocationEnabled: boolean;

  @CreateDateColumn({ default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @OneToMany(() => FamilyMember, (fm) => fm.user)
  familyMemberships: FamilyMember[];

  @OneToMany(() => Alert, (alert) => alert.user)
  alerts: Alert[];
}
