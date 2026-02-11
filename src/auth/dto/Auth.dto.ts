import { IsString, IsNotEmpty, IsEthereumAddress } from 'class-validator';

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

export class AuthResponseDto {
    accessToken: string;
    user: {
        address: string;
        createdAt: Date;
    };
}