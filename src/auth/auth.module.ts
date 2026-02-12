import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { JwtModule } from '@nestjs/jwt';
import { UserModule } from '../user/user.module';
import { WalletChallenge, WalletChallengeSchema } from './entities/challenge.entity';
import { MongooseModule } from '@nestjs/mongoose';


@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true
    }),
    UserModule,
    MongooseModule.forFeature([{ name: WalletChallenge.name, schema: WalletChallengeSchema }]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: '2h' },
      }),

    }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule { }
