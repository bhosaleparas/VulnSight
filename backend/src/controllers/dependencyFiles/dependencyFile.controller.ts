import {Request, Response, NextFunction} from "express";
import { saveDependancyFile, getDependancyFile, removeDependancyFile, getProjectFiles } from "../../services/dependencyFiles/dependencyFile.service.js";


export const uploadFile = async (req:Request, res:Response,next:NextFunction)=>{

    try {
        const userId=req.user!.userId;
        const projectId=Number(req.params.projectId);

        const {fileName, fileData}=req.body;

        if(!Number.isInteger(projectId) || projectId <= 0){
            return res.status(400).json({message:"Invalid Project ID"});
        }

        if(typeof fileName!="string" || !fileData || typeof fileData!="object" || Array.isArray(fileData)){
            return res.status(400).json({message:"Filename and Filedata are required"});
        }

        const file=await saveDependancyFile(userId,{
            projectId,filename:fileName,filedata:fileData
        });

        return res.status(201).json({message:"DependancyFile uploaded successfully"});

    } catch (error) {
        next(error);
    }
}



//list projectfiles
export const listProjectFiles = async (req:Request,res:Response,next:NextFunction) =>{

    try {
        const projectId=Number(req.params.projectId);

        if(!Number.isInteger(projectId) || projectId <= 0){
            return res.status(400).json({message:"Invalid Project Id"})
        }

        const files= await getProjectFiles(req.user!.userId , projectId);4

        return res.status(200).json({ files });

    } catch (error) {
        next(error)
    }
}


//get fileMeta Data
export const getFileMetaData = async (req:Request, res:Response, next:NextFunction)=>{
    try {
        const fileId=Number(req.params.fileId);
        if(!Number.isInteger(fileId) || fileId<=0){
            return res.status(400).json({message:"Invalid file ID"});
        }

        const file= await getDependancyFile(req.user!.userId,fileId);
        return res.status(200).json({file});
    } catch (error) {
        next(error);
    }   
}


export const deleteFile = async (req:Request, res:Response, next:NextFunction)=>{
    try {
        
        const fileId=Number(req.params.fileId);
        if(!Number.isInteger(fileId) || fileId <=0){
            return res.status(400).json({message:"Invalid file Id"})
        }

        const result= await removeDependancyFile(req.user!.userId,fileId)

        return res.status(200).json(result);
    } catch (error) {
        next(error)
    }
}