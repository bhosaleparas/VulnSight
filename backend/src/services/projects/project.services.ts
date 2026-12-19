import { db } from "../../prisma/db.js";
import Project from "../../interfaces/users/project.js";



//create new project
export const CreateProject = async (projectData: Project, user_id: number) => {
    console.log(user_id)

    const { name, source_type,description } = projectData;

    const check_project_name = await db.orm.public.Projects.whereUnique({ name }).first();

    if (check_project_name) {
        throw new Error("Project name already taken");
    }

    const newProject = await db.orm.public.Projects
        .select("userId","name", "sourceType","description")
        .create({
            name,
            sourceType:source_type,
            description,
            userId:user_id
        });;

    return newProject;
}



// Get all projects of a user
export const GetUserProjects = async (user_id: number) => {

    const projects = await db.orm.public.Projects
        .where({ userId:user_id })
        .all();
       

    return projects;
};