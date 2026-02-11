import {
  Injectable,
  ConflictException,
  NotFoundException,
  UnauthorizedException
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { User } from './entities/auth.entity';
import { SignupDto } from './dto/signup.dto';
import { randomBytes } from 'crypto';
import { JwtService } from '@nestjs/jwt';
import { verifyMessage } from 'ethers';
import { UserService } from '../user/user.service';


@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) { }

  async create(signUpDto: SignupDto) {
    const { email, password, walletAddress, signature } = signUpDto;

    const userData: Partial<User> = {};

    // Email-based signup
    if (email && !walletAddress) {
      const emailExists = await this.userService.findByEmail(email);
      if (emailExists) {
        throw new ConflictException('Email already exists');
      }

      if (!password) {
        throw new UnauthorizedException('Password required for email signup');
      }

      userData.email = email;
      userData.password = await bcrypt.hash(password, 10);

      const user = await this.userService.create(userData);

      return {
        id: user._id,
        email: user.email,
        message: 'Email signup successful',
      };
    }

    // Wallet-based signup with signature verification
    if (walletAddress && !email) {
      const walletExists = await this.userService.findByWallet(walletAddress);
      if (walletExists) {
        throw new ConflictException('Wallet already exists');
      }

      if (!signature) {
        throw new UnauthorizedException('Signature required for wallet signup');
      }

      // Verify the signature
      const user = await this.userService.findByWallet(walletAddress);
      if (!user || !user.nonce || !user.nonceIssuedAt) {
        throw new UnauthorizedException('Invalid signup attempt. Request nonce first.');
      }

      const MAX_AGE_MS = 5 * 60 * 1000;
      const now = Date.now();
      const issuedAt = user.nonceIssuedAt.getTime();

      if (now - issuedAt > MAX_AGE_MS) {
        throw new UnauthorizedException('Nonce expired');
      }

      const message = `
      Sign up to MyApp
      Wallet: ${walletAddress}
      Nonce: ${user.nonce}
      Issued At: ${user.nonceIssuedAt.toISOString()}
      `;

      const recovered = verifyMessage(message, signature);

      if (recovered.toLowerCase() !== walletAddress.toLowerCase()) {
        throw new UnauthorizedException('Invalid signature');
      }

      // Update user with verified status
      const newNonce = this.generateNonce();
      await this.userService.update(user._id, { nonce: newNonce, nonceIssuedAt: new Date() } as any);

      return {
        id: user._id,
        walletAddress: user.walletAddress,
        message: 'Wallet signup successful',
      };
    }

    throw new UnauthorizedException('Either email or wallet address must be provided');
  }

  async updateNonce(address: string) {
    const nonce = this.generateNonce();
    return this.userService.upsertWalletNonce(address, nonce);
  }

  async findAll() {
    return this.userService.findAll();
  }

  async findOne(id: string) {
    return this.userService.findOne(id);
  }

  async findByAddress(address: string) {
    return this.userService.findByWallet(address);
  }



  private generateNonce(): string {
    return randomBytes(32).toString('hex');
  }


  async getNonce(address: string) {

    if (address) {
      const walletExists = await this.userService.findByWallet(address);
      if (walletExists) {
        throw new ConflictException('Wallet already exists');
      }
    }

    const nonce = await this.generateNonce();
    return nonce;


  }

  async requestNonce(walletAddress: string) {
    const nonce = this.generateNonce();
    await this.userService.upsertWalletNonce(walletAddress, nonce);
    return { nonce };
  }

  async signInWithWallet(
    walletAddress: string,
    signature: string,
  ) {
    const user = await this.userService.findByWallet(walletAddress);
    if (!user || !user.nonce || !user.nonceIssuedAt) {
      throw new UnauthorizedException('Invalid login attempt');
    }

    const MAX_AGE_MS = 5 * 60 * 1000;
    const now = Date.now();
    const issuedAt = user.nonceIssuedAt.getTime();

    if (now - issuedAt > MAX_AGE_MS) {
      throw new UnauthorizedException('Nonce expired');
    }

    const message = `
      Sign in to MyApp
      Wallet: ${walletAddress}
      Nonce: ${user.nonce}
      Issued At: ${user.nonceIssuedAt.toISOString()}
      `;

    const recovered = verifyMessage(message, signature);

    if (recovered.toLowerCase() !== walletAddress.toLowerCase()) {
      throw new UnauthorizedException('Invalid signature');
    }

    const newNonce = randomBytes(16).toString('hex');
    await this.userService.update(user._id, { nonce: newNonce, nonceIssuedAt: new Date() } as any);

    const token = this.jwtService.sign({
      sub: user._id,
      walletAddress,
    });

    return { token };
  }

}
