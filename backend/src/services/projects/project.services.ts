import { db } from "../../prisma/db.js";
import Project from "../../interfaces/users/project.js";



//create new project
export const CreateProject = async (projectData: Project, user_id: number) => {

    const { name, source_type,description } = projectData;

    const check_project_name = await db.orm.public.Projects.whereUnique({ name }).first();

    if (check_project_name) {
        throw new Error("Project name already taken");
    }

    const newProject = await db.orm.public.Projects
        .select("user_id","name", "source_type","description")
        .create({
            name,
            source_type,
            description,
            user_id
        });;

    return newProject;
}



// Get all projects of a user
export const GetUserProjects = async (user_id: number) => {

    const projects = await db.orm.public.Projects
        .where({ user_id })
        .all();
       

    return projects;
};