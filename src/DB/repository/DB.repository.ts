
import { CreateOptions, FilterQuery, HydratedDocument, PopulateOptions, ProjectionType,QueryOptions, RootFilterQuery } from "mongoose";
import { Model,model } from "mongoose";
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
  };
  

  
 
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
async insertMany({
    data,
    
  }: {
    data: Partial<TDocument>[];
   
  }):Promise<HydratedDocument<TDocument>[] > {
    return (await this.model.insertMany(data) ) as HydratedDocument<TDocument>[]
  };
   async paginate({filter={},
    select={},
    options={},
    page=3,
    size=5,}:{
      filter?:RootFilterQuery<TDocument>;
  select?:ProjectionType<TDocument> |undefined;
  options:QueryOptions<TDocument> |undefined;
  page?:number;
  size?:number;
    }){
      let docscount:number |undefined=0;
  let pages:number |undefined=0;

  page=Math.floor(page<1?1:page);
  options.limit=Math.floor(size<1 ||size?5:size);
  options.skip={page-1}*options.limit;
  docscount=await this.model.countDocuments(filter);
  pages=Math.ceil(this.docscount/this.options.limit)
  const results=await this.find(filter,select,options);
  return  await{docscount,pages,limit:options.limit,currentpage:page,results} ;

  };

  
}