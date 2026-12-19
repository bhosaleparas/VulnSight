import type { Request, Response, NextFunction } from "express";
import { startProjectScan } from "../../services/scans/scan.service.js";

export const createScan = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const projectId = Number(req.params.projectId);
        const fileId = Number(req.body.fileId);

        if (
            !Number.isInteger(projectId) ||
            projectId <= 0 ||
            !Number.isInteger(fileId) ||
            fileId <= 0
        ) {
            return res.status(400).json({
                message: "Valid projectId and fileId are required"
            });
        }

        const summary = await startProjectScan(
            req.user!.userId,
            projectId,
            fileId
        );

        return res.status(201).json({
            message: "Scan completed successfully",
            summary
        });
    } catch (error) {
        next(error);
    }
};