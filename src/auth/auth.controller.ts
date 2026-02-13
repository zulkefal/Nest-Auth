import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignupDto } from './dto/signup.dto';
import { GetNonceDto, VerifySignatureDto, SignInEmailDto } from './dto/Auth.dto';
import { Public } from 'src/common/decorator/public.decorator';
import { Roles } from 'src/common/decorator/roles/roles.decorator';
import { Role } from 'src/common/enums/roles.enum';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Post('request-nonce')
  @Public()
  async requestNonce(@Body() walletAddress: GetNonceDto) {
    return this.authService.requestNonce(walletAddress);
  }

  @Post('sign-up')
  @Public()
  async create(@Body() signUpDto: SignupDto) {

    return this.authService.create(signUpDto);
  }

  @Post('wallet-sign-in')
  @Public()
  async signInWithWallet(
    @Body() verifySignatureDto: VerifySignatureDto
  ) {
    return this.authService.signInWithWallet(verifySignatureDto.address, verifySignatureDto.signature);
  }

  @Post('email-sign-in')
  @Public()
  async signInWithEmail(
    @Body() signInEmailDto: SignInEmailDto
  ) {

    return this.authService.signInViaEmail(signInEmailDto.email, signInEmailDto.password);
  }

  @Get()
  @Roles(Role.Admin)
  findAll() {
    return this.authService.findAll();
  }

  @Get(':id')
  @Public()
  findOne(@Param('id') id: string) {
    return this.authService.findOne(id);
  }
}

