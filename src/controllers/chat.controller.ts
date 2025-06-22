import { Controller, Get } from '@nestjs/common';
import { ChatService } from '../services/chat.service';
import { AuthenticatedUser } from '../auth/decorators/authenticated-user.decorator';
import { User } from '../users/user.entity';

@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get('token')
  getUserToken(@AuthenticatedUser() user: User) {
    console.log('chat/token', user.name);
    const token = this.chatService.generateUserToken(user.id);
    return { token };
  }
}
