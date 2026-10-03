import { ForbiddenException } from '@nestjs/common';

export async function assertCanManageMembers(
  membersRepo: {
    findOneBy: (query: {
      familyId: string;
      userId: string;
    }) => Promise<{ role: string } | null>;
  },
  userId: string,
  familyId: string,
) {
  const m = await membersRepo.findOneBy({ familyId, userId });
  if (!m || (m.role !== 'OWNER' && m.role !== 'ADMIN')) {
    throw new ForbiddenException();
  }
}
