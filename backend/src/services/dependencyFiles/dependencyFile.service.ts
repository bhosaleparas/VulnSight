import { db } from "../../prisma/db.js";
import { UploadDependencyFile,downloadDependencyFile,deleteDependancyFile } from "./firebaseStorage.service.js";

import { calculateSHA256 } from "../../utils/hash.js";
import type { UploadDependencyFileInput } from "../../interfaces/dependancyFiles/uploadDependencyFile.js";
import { error } from "node:console";



export const saveDependancyFile = async(userId:Number,input:UploadDependencyFileInput) => {

        const {projectId,filename,filedata}=input
        
        //check for project ownership
        const project=await db.orm.public.Project
                            .whereUnique({id:projectId})
                            .first();

        if(!project || project.userId !==userId){
            throw new Error("Project not found");
        }

        if (!filename.toLowerCase().endsWith(".json")) {
            throw new Error("Only JSON dependency files are supported");
        }

        const content=JSON.stringify(filedata);
        const sizeBytes=Buffer.byteLength(content,"utf-8");

        //file size limit
        if(sizeBytes > 10 * 1024 * 1024){
            throw new Error("File size is greater than 10mb");
        }

        const sha256 = calculateSHA256(content);

        const parsed=JSON.parse(content);

        if(![1,2,3].includes(parsed.lockfileVersion)){
            throw new Error("Unsupported lock file version");
        }

        //upload file to firebase
        const storedFile=await UploadDependencyFile(filename,content);

        try {
            
            //save metadata of file in db
            const savedFile = await db.orm.public.DependencyFile
                                    .select("id","projectId","originalName","storagePath","fileType","sizeBytes","sha256","uploadedAt")
                                    .create({
                                        projectId,
                                        originalName:filename,
                                        storagePath:storedFile.storagePath,
                                        fileType:"package-lock.json",
                                        sizeBytes:storedFile.sizeBytes,
                                        sha256
                                    })
        } catch (error) {

            //delete file from firebase if db insertion fails
            await deleteDependancyFile(storedFile.storagePath);
            throw error;
        }
    
}   


export const getDependancyFile = async (userId:number,fileId:number) =>{
    const file = await db.orm.public.DependencyFile
    .whereUnique({id:fileId})
    .first();

    if(!file){
        throw new Error("DependancyFile not found")
    }

    const project=await db.orm.public.Project
    .whereUnique({id:file.projectId})
    .first();

    if(!project || project.userId!==userId){
        throw new Error("Dependancy file not found")
    }

    return file;
}



//remove dependancyfile
export const removeDependancyFile = async (userId:number,fileId:number)=>{

    const file=await getDependancyFile(userId,fileId);

    //delete metadat first then firebase file
    await db.orm.public.DependencyFile
    .whereUnique({id:fileId})
    .first();

    await deleteDependancyFile(file.storagePath);
    
    return {message:"Dependancy file deleted successfully"};
}


//get content of file
export const getFileContent = async (userId:number,fileId:number)=>{
    const file=await getDependancyFile(userId,fileId);

    return await downloadDependencyFile(file.storagePath);
}