import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  ForbiddenException
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { User } from '../user/entities/user.entity';
import { SignupDto } from './dto/signup.dto';
import { GetNonceDto } from './dto/Auth.dto'
import { randomBytes } from 'crypto';
import { JwtService } from '@nestjs/jwt';
import { verifyMessage } from 'ethers';
import { UserService } from '../user/user.service';
import {
  WalletChallenge,
  WalletChallengeDocument,
} from './entities/challenge.entity';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';


@Injectable()
export class AuthService {
  private readonly NONCE_EXPIRATION_MINUTES = 1;

  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    @InjectModel(WalletChallenge.name)
    private readonly walletChallengeModel: Model<WalletChallengeDocument>,

  ) { }

  async create(signUpDto: SignupDto) {
    const { email, password, walletAddress } = signUpDto;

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
      throw new ForbiddenException("Forbidden");
    }

    throw new UnauthorizedException('Either email or wallet address must be provided');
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


  async requestNonce(requestNonce: GetNonceDto) {
    const nonceHash = randomBytes(32).toString('hex');

    const walletAddress = requestNonce.address;

    const issuedAt = new Date();
    const expiresAt = new Date(
      issuedAt.getTime() + this.NONCE_EXPIRATION_MINUTES * 60 * 1000,
    );

    const user = await this.walletChallengeModel.findOne({ walletAddress })

    if (user) {
      throw new ConflictException("Nonce Already Exist");
    }

    await this.walletChallengeModel.create({
      walletAddress,
      nonceHash,
      expiresAt
    });

    return { nonceHash, issuedAt, expiresAt };
  }

  async signInWithWallet(
    walletAddress: string,
    signature: string,
  ) {
    const user = await this.walletChallengeModel.findOne({ walletAddress });
    if (!user || !user.nonceHash) {
      throw new UnauthorizedException('Invalid login attempt');
    }

    const now = Date.now();
    const expiresAt = user.expiresAt.getTime();

    if (expiresAt <= now) {
      throw new UnauthorizedException('Nonce expired');
    }
    const message = `Sign in to MyApp
Wallet: ${walletAddress}
Nonce: ${user.nonceHash}`;

    const recovered = verifyMessage(message, signature);

    if (recovered.toLowerCase() !== walletAddress.toLowerCase()) {

      throw new UnauthorizedException('Invalid signature');
    }
    await this.userService.upsertUser(walletAddress);


    const token = this.jwtService.sign({
      sub: user._id,
      walletAddress,
      role: user.role
    });

    return { token };
  }

  async signInViaEmail(email: string, password: string) {

    const user = await this.userService.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (!user.password) {
      throw new UnauthorizedException('Invalid login method');
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload = {
      sub: user._id,
      email: user.email,
      role: user.role
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      user: {
        id: user._id,
        email: user.email,
        role: user.role
      },
    };
  }


}
