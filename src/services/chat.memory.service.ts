import { ForbiddenException, Injectable } from '@nestjs/common';

type Message = {
  id: string;
  familyId: string;
  senderId: string;
  text: string;
  createdAt: Date;
};

@Injectable()
export class ChatMemoryService {
  private members = new Map<string, Set<string>>();
  private messages = new Map<string, Message[]>();

  assertMember(userId: string, familyId: string) {
    const fam = this.members.get(familyId) ?? new Set();
    if (!fam.has(userId)) {
      throw new ForbiddenException();
    }
  }

  persist(dto: { familyId: string; senderId: string; text: string }) {
    const msg: Message = {
      ...dto,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    const arr = this.messages.get(dto.familyId) ?? [];
    arr.push(msg);
    this.messages.set(dto.familyId, arr);
    return msg;
  }

  addMember(userId: string, familyId: string) {
    const fam = this.members.get(familyId) ?? new Set();
    fam.add(userId);
    this.members.set(familyId, fam);
  }
}
