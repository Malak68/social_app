import { DeleteObjectCommandOutput, DeleteObjectCommand, GetObjectCommand, PutObjectCommand,DeleteObjectsCommand, S3Client } from "@aws-sdk/client-s3"; //upload files
import { storageEnum } from "./cloud.multer";
import { boolean, promise, uuid } from "zod";
import { BadRequestException } from "../response/err.response";
import { Upload } from "@aws-sdk/lib-storage"; //upload large filea
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { promises } from "node:dns";
import { string } from "zod/v4/classic/coerce.cjs";

export const s3Config = () => {
  return new S3Client({
    region: process.env.AWS_REGION as string,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID as string,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY as string,
    },
  });
};
export const uploadfile=async({storageApproach=storageEnum.MEMORY
  , Bucket=process.env.AWS_BUCKET_NAME as string,
  ACL="private",
  path="general",
  file,
}:{storageApproach?:storageEnum;
    Bucket?:String;
    ACL?:ObjectCannedACL;
    path?:String;
    file:Express.Multer.File;
})=>{
  const command= new PutObjectCommand({
    Bucket,
    ACL,
    key:`${process.env.APPLICATION_MEDIA}/${path}/${uuid()}-${file.originalname}`,
    Body:storageApproach===storageEnum.MEMORY?file.buffer:creatReadStream(file.path),
    contentType:file.mimetype,
  });
  await s3Config().send(command);
  if(!command?.input?.key)
    throw new BadRequestException("fail to upload the file");
  return command.input.key;

};
export const uploadlargefile=async (
  {storageApproach=storageEnum.MEMORY
  , Bucket=process.env.AWS_BUCKET_NAME as string,
  ACL="private",
  path="general",
  file,
}:{storageApproach?:storageEnum;
    Bucket?:String;
    ACL?:ObjectCannedACL;
    path?:String;
    file:Express.Multer.File;}
)=>{
  const upload= new Upload({
    client:s3Config(),
    params:{
       Bucket,
    ACL,
    key:`${process.env.APPLICATION_MEDIA}/${path}/${uuid()}-${file.originalname}`,
    Body:storageApproach===storageEnum.MEMORY?file.buffer:creatReadStream(file.path),
    contentType:file.mimetype,

    },
    partSize:500*1024*1024,

  });
  upload.on("httpUploadProgress",(progress)=>{
    console.log("upload progress",progress);
  });
  const {key} =await upload.done();
  if(!key) 
    throw new BadRequestException("fail to upload file");
  return key ;

}
export const uploadfiles=async (
  {storageApproach=storageEnum.MEMORY
  , Bucket=process.env.AWS_BUCKET_NAME as string,
  ACL="private",
  path="general",
  file,
}:{storageApproach?:storageEnum;
    Bucket?:String;
    ACL?:ObjectCannedACL;
    path?:String;
    file:Express.Multer.File;}
)=>{
  
let urls:string[]=[];

 for(const file of files)
{
  const key=await uploadfile({torageApproach
  , Bucket,
  ACL,
  path,
  file,});
  urls.push(key);
}
return urls;

}

export const createpresignedUrl=async (
  {Bucket=process.env.AWS_BUCKET_NAME as string,
    path="general",
    contentType,
    originalname,
    expiresIn=120,
}:{
  Bucket?: string;
    path?:string;
    contentType:String;
    originalname:string;
     expiresIn?:number;

}
)=>{
  const command= new PutObjectCommand({
    Bucket,
    Key:`${process.env.APPLICATION_NAME}/${path}/${uuid()}-presigned-${originalname}`,
     contentType,
  });
  const url=await getSignedUrl(s3Config(),command,{
    expiresIn,
  });
  if(url|| !command?.input?.Key)
  {
    throw new BadRequestException("fail to generate presignedUrl")
  }
  return{url,key:command.input.Key};
  


};
export const getFile=async({
  Bucket=process.env.AWS_BUCKET_NAME as string,
  key,
}:{Bucket?:string;
  key:string;
  
})=>{
  const command=new GetObjectCommand({Bucket,Key

  });
  return await s3Config().send(command);

};
export const createGetpresignedUrl=async (
  {Bucket=process.env.AWS_BUCKET_NAME as string,
   key,
   downloadName="dummy",
   
    expiresIn=120,
}:{
  Bucket?: string;
    path?:string;
    key:string;
    downloadName:string;
     expiresIn?:number;

}
)=>{
  const command= new GetObjectCommand({
    Bucket,
    Key,
    ResponseContentDisposition:`attachment;filename="${downloadName}"`,
  });
  const url=await getSignedUrl(s3Config(),command,{
    expiresIn,
  });
  if(!url)
  {
    throw new BadRequestException("fail to generate presignedUrl")
  }
  return{url};
  


};
export const deletefile=async({
 Bucket=process.env.AWS_BUCKET_NAME as string,
   key}: {Bucket?:string;
   key:string;}):<Promise<DeleteObjectCommand>>=>{
  const command=new DeleteObjectCommand({
      Bucket,
      Key,
    });
    return await s3Config().send(command);

};
export const deletefiles=async({
 Bucket=process.env.AWS_BUCKET_NAME as string,
   urls,
  quiet=false,}: {Bucket?:string;
   key:string;
  quiet?:boolean;}):<Promise<DeleteObjectCommand>>=>{
  const objects=urls.map((url)=>{return{key:url}});
  const command=new DeleteObjectsCommand({Bucket,delete:{objects,quiet}})
     
   
    return await s3Config().send(command);

};









