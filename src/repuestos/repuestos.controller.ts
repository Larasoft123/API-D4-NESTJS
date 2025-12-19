import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
} from '@nestjs/common';
import { RepuestosService } from './repuestos.service';
import { CreateRepuestoDto } from './dto/create-repuesto.dto';
import { UpdateRepuestoDto } from './dto/update-repuesto.dto';
import { Repuesto } from './schemas/repuesto.schema';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../auth/enums/role.enum';

@Controller('repuestos')
export class RepuestosController {
  constructor(private readonly repuestosService: RepuestosService) { }

  @Post()
  async create(
    @Body() createRepuestoDto: CreateRepuestoDto,
  ): Promise<Repuesto> {
    return this.repuestosService.create(createRepuestoDto);
  }

  @Get()
  async findAll(): Promise<Repuesto[]> {
    return this.repuestosService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Repuesto> {
    return this.repuestosService.findOne(id);
  }

  @Roles(Role.ADMIN)
  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateRepuestoDto,
  ): Promise<Repuesto> {
    return this.repuestosService.update(id, updateDto);
  }

  @Roles(Role.ADMIN)
  @Delete(':id')
  async remove(@Param('id') id: string): Promise<void> {
    return this.repuestosService.remove(id);
  }
}
