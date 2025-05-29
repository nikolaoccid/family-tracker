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

  const user = member.user;

  return {
    id: user?.id ?? member.invitedEmail,
    name: user?.name ?? `Invited - ${member.invitedEmail}`,
    email: user?.email ?? member.invitedEmail ?? 'unknown@example.com',
    avatar: user?.avatar ?? null,
    phone: user?.phone ?? null,
    isPremium: user?.isPremium ?? false,
    createdAt: user?.createdAt?.toISOString() ?? null,
    expoPushToken: user?.expoPushToken ?? null,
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
