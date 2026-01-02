import { S3Client } from "@aws-sdk/client-s3";
import { storageEnum } from "./cloud.multer";
import { uuid } from "zod";
import { BadRequestException } from "../response/err.response";
import { Upload } from "@aws-sdk/lib-storage";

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

