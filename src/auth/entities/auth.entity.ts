// import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
// import { Document } from 'mongoose';

// export type UserDocument = User & Document;

// @Schema({ timestamps: true })
// export class User {
//     @Prop({ unique: true, sparse: true })
//     email?: string;

//     @Prop()
//     password?: string;

//     @Prop({ unique: true, sparse: true, index: true })
//     walletAddress?: string;

//     @Prop()
//     nonce: string;

//     @Prop({ default: Date.now })
//     createdAt: Date;

//     @Prop({ default: Date.now })
//     updatedAt: Date;

//     @Prop({ default: Date.now })
//     nonceIssuedAt: Date;
// }

// export const UserSchema = SchemaFactory.createForClass(User);
