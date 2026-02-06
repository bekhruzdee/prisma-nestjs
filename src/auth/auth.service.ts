import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAuthDto } from './dto/create-auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async create(dto: CreateAuthDto) {
    const exists = await this.prisma.user.findUnique({
      where: { username: dto.username },
    });

    if (exists) {
      throw new ConflictException('Username already exists');
    }

    await this.prisma.user.create({
      data: {
        username: dto.username,
        password: await bcrypt.hash(dto.password, 10),
        role: 'user',
      },
    });

    return { message: 'You are registered ✅' };
  }

  async login(dto: { username: string; password: string }) {
    const user = await this.prisma.user.findUnique({
      where: { username: dto.username },
    });

    if (!user) throw new NotFoundException('User Not Found');

    const ok = await bcrypt.compare(dto.password, user.password);
    if (!ok) throw new NotFoundException('Password Error');

    const payload = {
      id: user.id,
      username: user.username,
      role: user.role,
    };

    return {
      user,
      accessToken: this.jwtService.sign(payload),
      refreshToken: this.jwtService.sign(payload, {
        expiresIn: '7d',
      }),
    };
  }

  async getAllMyData(payload: any) {
    return this.prisma.user.findUnique({
      where: { id: payload.id },
      select: { id: true, username: true, role: true },
    });
  }
}
