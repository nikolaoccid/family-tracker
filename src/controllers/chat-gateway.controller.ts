import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  WebSocketServer,
} from '@nestjs/websockets';
import { JwtService } from '@nestjs/jwt';
import { Server, Socket } from 'socket.io';
import { ChatMemoryService } from '../services/chat.memory.service';

@WebSocketGateway({ namespace: '/chat', cors: { origin: '*' } })
export class ChatGateway {
  @WebSocketServer()
  server: Server;

  constructor(
    private readonly chatMemory: ChatMemoryService,
    private readonly jwt: JwtService,
  ) {}

  @SubscribeMessage('join')
  async onJoin(
    @ConnectedSocket() socket: Socket,
    @MessageBody() data: { familyId: string },
  ) {
    const token = (socket.handshake.headers['authorization'] ?? '')
      .toString()
      .replace(/^Bearer\\s+/, '');
    const claims = this.jwt.verify(token);
    this.chatMemory.addMember(claims.sub, data.familyId);
    await this.chatMemory.assertMember(claims.sub, data.familyId);
    socket.join(`fam-${data.familyId}`);
    socket.emit('joined', { ok: true });
  }

  @SubscribeMessage('message')
  async onMessage(
    @ConnectedSocket() socket: Socket,
    @MessageBody() body: { familyId: string; text: string },
  ) {
    const token = (socket.handshake.headers['authorization'] ?? '')
      .toString()
      .replace(/^Bearer\\s+/, '');
    const claims = this.jwt.verify(token);
    await this.chatMemory.assertMember(claims.sub, body.familyId);
    const msg = await this.chatMemory.persist({
      familyId: body.familyId,
      senderId: claims.sub,
      text: body.text,
    });
    socket.to(`fam-${body.familyId}`).emit('message', {
      id: msg.id,
      from: claims.sub,
      text: body.text,
      at: msg.createdAt,
    });
    socket.emit('delivered', { id: msg.id });
  }
}
