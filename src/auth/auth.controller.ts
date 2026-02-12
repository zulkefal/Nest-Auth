import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignupDto } from './dto/signup.dto';
import { GetNonceDto, VerifySignatureDto, SignInEmailDto } from './dto/Auth.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Post('request-nonce')
  async requestNonce(@Body() walletAddress: GetNonceDto) {
    return this.authService.requestNonce(walletAddress);
  }

  @Post('sign-up')
  async create(@Body() signUpDto: SignupDto) {

    return this.authService.create(signUpDto);
  }

  @Post('wallet-sign-in')
  async signInWithWallet(
    @Body() verifySignatureDto: VerifySignatureDto
  ) {
    return this.authService.signInWithWallet(verifySignatureDto.address, verifySignatureDto.signature);
  }

  @Post('email-sign-in')
  async signInWithEmail(
    @Body() signInEmailDto: SignInEmailDto
  ) {

    return this.authService.signInViaEmail(signInEmailDto.email, signInEmailDto.password);
  }

  @Get()
  findAll() {
    return this.authService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.authService.findOne(id);
  }
}

