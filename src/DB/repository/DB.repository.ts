
import { CreateOptions, FilterQuery, HydratedDocument, PopulateOptions, ProjectionType,QueryOptions } from "mongoose";
import { Model } from "mongoose";
import { IUser } from "../models/user.model";
import { BadRequestException } from "../../utils/response/err.response";

import { QueryOptionsWithModel } from "sequelize";


export abstract class DatabaseRepository<TDocument> {
  constructor(protected readonly model: Model<TDocument>) {}

 
  async create({
    data,
    options,
  }: {
    data: Partial<TDocument>[];
    options?: CreateOptions;
  }):Promise<HydratedDocument<TDocument>[] | undefined> {
    return await this.model.create(data as any, options);
  }


  
 
 async findone({
    filter,
     select,
    options,
    
  }: {
    filter?:FilterQuery<TDocument>;
    select?:ProjectionType<TDocument> | null;
    options?:QueryOptions<TDocument> | null;
  }){
   const doc= this.model.findOne(filter).select(select || "");
if(options?.populate)
{
    doc.populate(options.populate as PopulateOptions[])
}
return await doc.exec();}


 async findById({
    id,
     select,
    options,
    
  }: {
    id?:any;
    select?:ProjectionType<TDocument> | null;
    options?:QueryOptions<TDocument> | null;
  }){
   const doc= this.model.findById(id).select(select || "");
if(options?.populate)
{
    doc.populate(options.populate as PopulateOptions[])
}
return await doc.exec();}
  
}