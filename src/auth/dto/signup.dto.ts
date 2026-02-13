import { IsEmail, IsString, ValidateIf, Matches, IsOptional, IsNotEmpty, IsEthereumAddress } from 'class-validator';

export class SignupDto {
    @ValidateIf(o => !o.walletAddress || o.email)
    @IsEmail()
    email?: string;

    @IsString()
    @IsNotEmpty()
    password?: string;

    @ValidateIf(o => !o.email || o.walletAddress)
    @IsNotEmpty()
    @IsEthereumAddress()
    walletAddress?: string;

}
