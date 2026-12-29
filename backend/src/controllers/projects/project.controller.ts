import { Request, Response,NextFunction } from "express";
import { GetUserProjects } from "../../services/projects/project.services.js";
import { CreateProject,deleteProject } from "../../services/projects/project.services.js";



export const createproject = async (req: Request, res: Response) => {

    const { name, source_type,description } = req.body;

    if (!name || !source_type) {
        return res.status(400).json({
            success: false,
            message: "All fields are required"
        });
    }

    if (typeof name !== "string" ||
        typeof source_type !== "string") {
        return res.status(400).json({
            success: false,
            message: "Invalid input types"
        });
    }

    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
    }

    const newproject = await CreateProject(
        { name: name.trim(), source_type: source_type.trim(),description },
        req.user.userId);

    return res.status(200).json({
        success: true,
        message: "Project registered successfully",
        newproject
    });
}


//get all user project
export const getUserProjects = async (req: Request, res: Response) => {
    try {

        // Get user ID from JWT
        const user_id = req.user?.userId;

        if (!user_id) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        const projects = await GetUserProjects(user_id);

        return res.status(200).json({
            success: true,
            message: "Projects fetched successfully",
            count: projects.length,
            projects
        });

    } catch (error) {

        console.error("Get projects error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


//delete project
export const deleteProjectController = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const userId = req.user!.userId;
        const projectId = Number(req.params.projectId);

        if (!Number.isInteger(projectId) || projectId <= 0) {
            return res.status(400).json({
                message: "Invalid project ID"
            });
        }

        const result = await deleteProject(userId, projectId);

        return res.status(200).json(result);

    } catch (error) {
        next(error);
    }
};