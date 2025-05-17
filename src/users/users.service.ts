import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CreateUserDto } from './dto/create-user.dto';
import { HashService } from './hash.service';
import { User } from './user.entity';
import { MailService } from '../mailer/mail.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private userRepository: Repository<User>,
    private hashService: HashService,
    private mailService: MailService,
  ) {}

  async create(createUserDto: CreateUserDto) {
    const user = new User();
    user.email = createUserDto.email;
    user.name = createUserDto.name;
    user.passwordHash = await this.hashService.hashPassword(
      createUserDto.password,
    );
    return this.userRepository.save(user);
  }

  async findAll() {
    return await this.userRepository.find();
  }

  async getByEmail(email: string) {
    return await this.userRepository.findOneBy({ email });
  }

  async getById(id: number) {
    return await this.userRepository.findOneBy({ id });
  }

  async resetPassword(email: string) {
    const user = await this.userRepository.findOneBy({ email });
    if (!user) {
      throw new Error('User not found');
    }
    await this.mailService.sendResetPasswordEmail(user.id);
  }
}
