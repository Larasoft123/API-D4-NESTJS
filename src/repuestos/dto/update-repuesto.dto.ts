import { CreateRepuestoDto } from './create-repuesto.dto';
import { PartialType } from '@nestjs/mapped-types';

export class UpdateRepuestoDto extends PartialType(CreateRepuestoDto) {}
