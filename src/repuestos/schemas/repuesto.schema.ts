import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class Repuesto {
  @Prop({ required: true })
  nombre: string;

  @Prop()
  marca: string;

  @Prop()
  modelo: string;

  @Prop()
  anio: number;

  @Prop()
  precio: number;

  @Prop()
  foto: string;
}

export type RepuestoDocument = Repuesto & Document;

export const RepuestoSchema = SchemaFactory.createForClass(Repuesto);
