import { Injectable, BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(private readonly usersService: UsersService) {}

  async register(username: string, password: string) {
    const exists = await this.usersService.findByUsername(username);
    if (exists) {
      throw new BadRequestException('Username already exists');
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await this.usersService.createUser(username, hashed);

    return {
      id: user.id,
      username: user.username,
    };
  }

  async login(username: string, password: string) {
    const user = await this.usersService.findByUsername(username);
    if (!user) {
      throw new BadRequestException('Invalid credentials');
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      throw new BadRequestException('Invalid credentials');
    }

    return {
      message: 'Login successful',
      userId: user.id,
      username: user.username,
    };
  }
}
