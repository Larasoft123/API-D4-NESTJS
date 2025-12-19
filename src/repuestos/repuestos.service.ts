import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateRepuestoDto } from './dto/create-repuesto.dto';
import { UpdateRepuestoDto } from './dto/update-repuesto.dto';
import { RepuestoDocument, Repuesto } from './schemas/repuesto.schema';

@Injectable()
export class RepuestosService {
  constructor(
    @InjectModel(Repuesto.name) private repuestoModel: Model<RepuestoDocument>,
  ) {}

  async create(createRepuestoDto: CreateRepuestoDto): Promise<Repuesto> {
    const created = new this.repuestoModel(createRepuestoDto);
    return created.save();
  }

  async findAll(): Promise<Repuesto[]> {
    return this.repuestoModel.find();
  }

  async findOne(id: string): Promise<Repuesto> {
    const rep = await this.repuestoModel.findById(id);
    if (!rep) {
      throw new NotFoundException(`Repuesto with ID ${id} not found`);
    }
    return rep;
  }

  async update(id: string, updateDto: UpdateRepuestoDto): Promise<Repuesto> {
    const updated = await this.repuestoModel.findByIdAndUpdate(id, updateDto, {
      new: true,
    });

    if (!updated) {
      throw new NotFoundException(`Repuesto with ID ${id} not found`);
    }

    return updated;
  }

  async remove(id: string): Promise<void> {
    const res = await this.repuestoModel.findByIdAndDelete(id);
    if (!res) {
      throw new NotFoundException(`Repuesto with ID ${id} not found`);
    }
  }
}
