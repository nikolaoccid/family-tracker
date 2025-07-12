import { Exclude } from 'class-transformer';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { FamilyMember } from '../entitites/family-member.entity';
import { Alert } from '../entitites/alert.entity';
import { PrivacySettings } from '../entitites/privacy-settings.entity';
import { Family } from '../entitites/family.entity';

export enum UserRole {
  Admin = 'admin',
  StandardUser = 'standard-user',
}

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  @Exclude({ toPlainOnly: true })
  passwordHash: string;

  @Column({ default: 'User' })
  name: string;

  @Column({ default: UserRole.StandardUser })
  userRole: UserRole;

  @Column({ default: false })
  isVerified: boolean;

  @Column({ nullable: true })
  avatar?: string;

  @Column({ nullable: true })
  phone?: string;

  @Column({ default: false })
  isPremium: boolean;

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

  @Column({ nullable: true })
  stripeCustomerId?: string;

  @Column({ nullable: true })
  stripeSubscriptionId?: string;

  @Column({ nullable: true, type: 'timestamp' })
  subscriptionValidUntil?: Date | null;

  @OneToOne(() => PrivacySettings, (ps) => ps.user, {
    cascade: true,
    eager: true,
  })
  privacySettings: PrivacySettings;

  @OneToMany(() => Family, (family) => family.owner)
  ownedFamilies: Family[];
}
