import type { UpdatePrivacySettingsDto } from '../models/privacy-settings.model';
import type { PrivacySettings } from '../entitites/privacy-settings.entity';

export function toEntity(
  dto: UpdatePrivacySettingsDto,
): Partial<PrivacySettings> {
  return {
    locationSharingEnabled: dto.locationSharingEnabled,
    visibleTo: dto.visibleTo,
    selectedMembers: dto.selectedMembers,
    notificationsEnabled: dto.notificationsEnabled,
    notifyLowBattery: dto.notifyLowBattery,
    notifyZoneEntry: dto.notifyZoneEntry,
    notifyZoneExit: dto.notifyZoneExit,
    // schedules handled separately in service
  };
}

export function toDto(entity: PrivacySettings): UpdatePrivacySettingsDto {
  return {
    locationSharingEnabled: entity.locationSharingEnabled,
    visibleTo: entity.visibleTo,
    selectedMembers: entity.selectedMembers || [],
    schedules: entity.schedules || [],
    notificationsEnabled: entity.notificationsEnabled,
    notifyLowBattery: entity.notifyLowBattery,
    notifyZoneEntry: entity.notifyZoneEntry,
    notifyZoneExit: entity.notifyZoneExit,
  };
}
