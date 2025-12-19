import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RepuestosService } from './repuestos.service';
import { RepuestosController } from './repuestos.controller';
import { Repuesto, RepuestoSchema } from './schemas/repuesto.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Repuesto.name, schema: RepuestoSchema },
    ]),
  ],
  controllers: [RepuestosController],
  providers: [RepuestosService],
})
export class RepuestosModule {}
