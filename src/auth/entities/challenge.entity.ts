import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Role } from 'src/common/enums/roles.enum';

export type WalletChallengeDocument = WalletChallenge & Document;

@Schema({
    collection: 'wallet_challenges',
    timestamps: { createdAt: true, updatedAt: false },
})
export class WalletChallenge {
    @Prop({
        required: true,
        lowercase: true,
        trim: true,
        unique: true,
        index: true,
    })
    walletAddress: string;

    @Prop({
        required: true,
    })
    nonceHash: string;


    @Prop({
        type: String,
        enum: Role,
        default: Role.User
    })
    role: Role;


    @Prop({
        required: true,
        index: { expires: 0 },
    })
    expiresAt: Date;
}

export const WalletChallengeSchema =
    SchemaFactory.createForClass(WalletChallenge);
