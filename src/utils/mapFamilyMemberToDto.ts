import type { FamilyMember } from '../entitites/family-member.entity';
import type { LocationHistory } from '../entitites/location-history.entity';

export function mapFamilyMemberToDto(
  member: FamilyMember,
  latestLocation: LocationHistory | null,
): any {
  const location =
    latestLocation?.latitude != null && latestLocation?.longitude != null
      ? {
          latitude: latestLocation.latitude,
          longitude: latestLocation.longitude,
          accuracy: latestLocation.accuracy,
          speed: latestLocation.speed,
          heading: latestLocation.heading,
          timestamp: latestLocation.timestamp?.toISOString(),
        }
      : undefined;

  const user = member.user;

  return {
    id: user?.id ?? member.invitedEmail,
    name: user?.name ?? `Invited - ${member.invitedEmail}`,
    email: user?.email ?? member.invitedEmail ?? 'unknown@example.com',
    avatar: user?.avatar ?? null,
    phone: user?.phone ?? null,
    isPremium: user?.isPremium ?? false,
    createdAt: user?.createdAt?.toISOString() ?? null,
    hasNotificationsEnabled: user?.hasNotificationsEnabled ?? false,
    hasLocationEnabled: user?.hasLocationEnabled ?? false,
    role: member.role,
    location,
    batteryLevel: member.batteryLevel,
    lastSeen: member.lastSeen?.toISOString() ?? null,
    isSharing: member.isSharing,
    isInvited: !!member.invitedEmail,
  };
}
