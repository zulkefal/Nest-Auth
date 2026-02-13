import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UpdateUserDto } from './dto/update-user.dto';
import { User, UserDocument } from '../user/entities/user.entity';
import { Role } from 'src/common/enums/roles.enum';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) { }

  async findAll() {
    return await this.userModel.find().select('-password').exec();
  }

  async findOne(id: string) {
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async findByEmail(email: string) {
    return this.userModel
      .findOne({ email });
  }


  async findByWallet(walletAddress: string) {
    return await this.userModel.findOne({ walletAddress }).exec();
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    const user = await this.userModel
      .findByIdAndUpdate(id, updateUserDto, { new: true })
      .select('-password')
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async remove(id: string) {
    const user = await this.userModel.findByIdAndDelete(id).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return { message: 'User deleted successfully' };
  }

  async create(userData: Partial<User>) {
    return await this.userModel.create(userData);
  }

  async upsertUser(walletAddress: string) {
    let user = await this.userModel.findOne({ walletAddress }).exec();
    if (!user) {
      user = await this.userModel.create({ walletAddress });
    } else {
      user.nonceIssuedAt = new Date();
      await user.save();
    }
    return user;
  }
}
