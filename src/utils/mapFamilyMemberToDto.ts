import { User } from '../users/user.entity';
import type { FamilyMember } from '../entitites/family-member.entity';

export function mapFamilyMemberToDto(member: FamilyMember): any {
  const location =
    member.latitude != null && member.longitude != null
      ? {
          latitude: member.latitude,
          longitude: member.longitude,
          accuracy: member.accuracy,
          speed: member.speed,
          heading: member.heading,
          timestamp: member.locationTimestamp?.toISOString(),
        }
      : undefined;

  return {
    id: member.user.id,
    name: member.user.name,
    email: member.user.email,
    avatar: member.user.avatar,
    phone: member.user.phone,
    isPremium: member.user.isPremium,
    createdAt: member.user.createdAt.toISOString(),
    expoPushToken: member.user.expoPushToken,
    hasNotificationsEnabled: member.user.hasNotificationsEnabled,
    hasLocationEnabled: member.user.hasLocationEnabled,
    role: member.role,
    location,
    batteryLevel: member.batteryLevel,
    lastSeen: member.lastSeen?.toISOString(),
    isSharing: member.isSharing,
  };
}
