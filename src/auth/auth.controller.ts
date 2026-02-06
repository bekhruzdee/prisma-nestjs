import { Controller, Post, Body, Get, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateAuthDto } from './dto/create-auth.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() dto: CreateAuthDto) {
    return this.authService.create(dto);
  }

  @Post('login')
  login(@Body() dto: { username: string; password: string }) {
    return this.authService.login(dto);
  }

  @Post('logout')
  logout() {
    return { message: 'Logout successful' };
  }

  @Get('admin-data')
  admin(
    @Req()
    req: {
      user: { sub: string; username: string; role: string };
    },
  ) {
    return this.authService.getAllMyData(req.user);
  }

  @Get('student-data')
  student(
    @Req()
    req: {
      user: { sub: string; username: string; role: string };
    },
  ) {
    return this.authService.getAllMyData(req.user);
  }
}
