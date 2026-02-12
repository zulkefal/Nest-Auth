import { IsString, IsNotEmpty, IsEthereumAddress, IsEmail } from 'class-validator';

export class GetNonceDto {
    @IsEthereumAddress()
    @IsNotEmpty()
    address: string;
}

export class VerifySignatureDto {
    @IsEthereumAddress()
    @IsNotEmpty()
    address: string;

    @IsString()
    @IsNotEmpty()
    signature: string;
}

export class SignInEmailDto {
    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsString()
    @IsNotEmpty()
    password: string;
}

export class AuthResponseDto {
    accessToken: string;
    user: {
        address: string;
        createdAt: Date;
    };
}