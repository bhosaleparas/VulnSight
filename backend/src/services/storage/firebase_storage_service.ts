import { bucket } from "../../config/firebase1.js";
import DependancyFile from "../../interfaces/dependancyFile.js";

export const uploadDependancyFile=async(fileData:DependancyFile)=>{

    const storagePath=`dependency-files/users/${fileData.userId}/projects/${fileData.projectId}/${fileData.fileId}/${fileData.fileName}`

    const file=bucket.file(storagePath);

    const jsonContent=JSON.stringify(fileData.content,null,2);

    await file.save(jsonContent,{
            metadata:{
                contentType:"application/json"
            },
            resumable:false
    });

    return {
        storagePath,
        size:Buffer.byteLength(jsonContent,"utf8")
    }
}



export const getDependancyFile=async (storagepath:string)=>{
    
    const file=bucket.file((storagepath));
    const [exists]=await file.exists();

    if(!exists){
        throw new Error("DependancyFile not found");
    }

    const [fileBuffer]=await file.download();

    const jsoncontent=fileBuffer.toString("utf8");

    return JSON.parse(jsoncontent);
}