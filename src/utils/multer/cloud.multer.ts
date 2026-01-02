import multer from"multer";
import os from "node:os";
import {v4 as uuid} from"uuid";
import { BadRequestException } from "../response/err.response";
export enum storageEnum{
    MEMORY="MEMORY",
    DISK="DISK"
}
export const fileValidation={
    image:["image/png","image/jpeg","image/jpr"],
    pdf:["application/pdf"],
    doc:[
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",

    ],

};
export const cloudFileUpload=({
    validation=[],
    storageApproach=storageEnum.MEMORY,
    maxsizeMB=2,
    

})=>{
    const storage=storageApproach===storageEnum.MEMORY?
    multer.memorystorage():multer.diskstorage({
    destination:os.tmpdir(),
    filename:(req:Request,file:Express.Multer.File,cb)=>{
     cb(null,`${uuid()}-${file.originalname}`);
    }

    });
     function filefilter(req:Request,file:Express.Multer.File,cb:filefilterCallback)
     {
        if(!validation.includes(file.mimetype))
        {
            return cb ( new BadRequestException("invalid file type"))
        }
        return cb(null, true)
     }
    console.log(os.tmpdir());
    return multer({ filefilter,limits:{ filesize:maxsizeMB*1024*1024},storage,});
};