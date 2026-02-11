import { IsEmail, IsString, ValidateIf, Matches, IsOptional } from 'class-validator';

export class SignupDto {
    @ValidateIf(o => !o.walletAddress || o.email)
    @IsEmail()
    email?: string;

    @ValidateIf(o => o.email)
    @IsString()
    password?: string;

    @ValidateIf(o => !o.email || o.walletAddress)
    @IsString()
    @Matches(/^0x[a-fA-F0-9]{40}$/, { message: 'Invalid wallet address' })
    walletAddress?: string;

    @ValidateIf(o => o.walletAddress)
    @IsString()
    signature?: string;
}
