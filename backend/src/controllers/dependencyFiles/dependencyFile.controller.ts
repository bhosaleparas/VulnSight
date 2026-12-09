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
            projectId,fileName,fileData
        });

        return res.status(201).json({message:"DependancyFile uploaded successfully"});

    } catch (error) {
        next(error);
    }
}