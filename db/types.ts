import { Schema, Types, InferSchemaType } from "mongoose";

// * Тип схемы
export type ModelDoc<TSchema extends Schema> = InferSchemaType<TSchema> & {
    _id: Types.ObjectId;
    __v: number;
};
