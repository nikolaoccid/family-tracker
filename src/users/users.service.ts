import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { HashService } from './hash.service';
import { User } from './user.entity';
import { MailService } from '../mailer/mail.service';
import { MailJwtService } from '../mailer/mail-jwt.service';
import { CreateUserDto, SetStripeSubscriptionDto } from '../models/user.model';
import { PrivacySettings } from '../entitites/privacy-settings.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private userRepository: Repository<User>,
    @InjectRepository(PrivacySettings)
    private privacySettingsRepository: Repository<PrivacySettings>,
    private hashService: HashService,
    private mailService: MailService,
    private mailJwtService: MailJwtService,
  ) {}

  async create(createUserDto: CreateUserDto) {
    const user = new User();
    user.email = createUserDto.email;
    user.name = createUserDto.name ?? 'User';
    user.passwordHash = await this.hashService.hashPassword(
      createUserDto.password,
    );
    const savedUser = await this.userRepository.save(user);

    const privacySettings = new PrivacySettings();
    privacySettings.user = savedUser;
    privacySettings.selectedMembers = [];
    await this.privacySettingsRepository.save(privacySettings);
    return savedUser;
  }

  async findAll() {
    return await this.userRepository.find();
  }

  async getByEmail(email: string) {
    return await this.userRepository.findOneBy({ email });
  }

  async getById(id: string) {
    return await this.userRepository.findOne({
      where: { id },
      relations: ['privacySettings'],
    });
  }

  async resetPassword(email: string) {
    const user = await this.userRepository.findOneBy({ email });
    if (!user) {
      throw new Error('User not found');
    }
    await this.mailService.sendResetPasswordEmail(user.id);
  }

  async completePasswordReset(token: string, newPassword: string) {
    const validToken = this.mailJwtService.verify(token);
    if (!validToken || !validToken.userId) {
      throw new Error('Invalid or expired token');
    }

    const user = await this.getById(validToken.userId);
    if (!user) {
      throw new Error('User not found');
    }
    user.passwordHash = await this.hashService.hashPassword(newPassword);
    await this.userRepository.save(user);
    return {
      message: 'Password has been reset successfully',
      userId: user.id,
    };
  }

  async setStripeSubscription(userId: string, dto: SetStripeSubscriptionDto) {
    await this.userRepository.update(userId, {
      stripeCustomerId: dto.stripeCustomerId,
      stripeSubscriptionId: dto.stripeSubscriptionId,
      subscriptionValidUntil: new Date(dto.subscriptionValidUntil),
      isPremium: true,
    });

    return { success: true };
  }

  async updateUser(id: string, userData: Partial<User>) {
    const user = await this.getById(id);
    if (!user) {
      throw new Error('User not found');
    }

    Object.assign(user, userData);
    await this.userRepository.save(user);
    return user;
  }
}
