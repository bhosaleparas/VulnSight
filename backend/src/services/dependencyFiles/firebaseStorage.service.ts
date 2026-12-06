import { bucket } from "../../config/firebase1.js";
import { randomUUID } from "node:crypto";

const STORAGE_FOLDER = "dependancy-files";


export interface StoredFile {
  storagePath: string;
  sizeBytes: number;
}


//upload file to firebase
export const UploadDependencyFile = async (filename: String, content: string): Promise<StoredFile> => {

        const fileId = randomUUID();

        const storagePath = `${STORAGE_FOLDER}/${fileId}.json`;

        const file = bucket.file(storagePath);

        const buffer = Buffer.from(content, "utf-8");

        await file.save(buffer, {
            resumable: false,
            metadata: {
            contentType: "application/json",
            metadata: {
                originalNamae: filename,
            },
            },
            validation: "md5",
        });

        return {
            storagePath,
            sizeBytes: buffer.length,
        };
};




//download service
export const downloadDependencyFile = async(storagePath:string) : Promise<string> => {
     
    const file=bucket.file(storagePath)

    const[exits]=await file.exists();
    if(!exits){
        throw new Error("Dependancy file not found")
    }

    const [buffer] = await file.download();

    return buffer.toString("utf-8");

}


//delete file from firebase
export const deleteDependancyFile = async (storagePath:string) : Promise<void> => {
    const file=bucket.file(storagePath);

    const[exists]=file.exists();
    
    if(exists){
        file.delete();
    }
}