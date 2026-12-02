import { db } from "../../prisma/db.js";
import bcrypt from "bcryptjs";
import RegisterUserInput from "../../interfaces/users/register.js";
import Login from "../../interfaces/users/login.js";
import jwt, { SignOptions } from "jsonwebtoken";
import Project from "../../interfaces/users/project.js"



export const RegisterUser = async (userData: RegisterUserInput) => {

    const { name, email, password } = userData;

    //check user already exist or not
    const exstingUser = await db.orm.public.User.whereUnique({ email }).first();

    if (exstingUser) {
        throw new Error("User already exist");
    }

    const hashPassword = await bcrypt.hash(password, 12); //hash password

    //create user
    const newUser = await db.orm.public.User
        .select("name", "email")    //select to return only selected fields
        .create({ name, email, password: hashPassword });

    return newUser
}


//login service
export const loginUser = async (userData: Login) => {

    //find user with email
    const user = await db.orm.public.User.whereUnique({ email: userData.email }).first();

    if (!user) {
        throw new Error("Invalid email or password");
    }

    //check pasword
    const isPasswordValid = await bcrypt.compare(
        userData.password,
        user.password
    );

    if (!isPasswordValid) {
        throw new Error("Invalid email or password");
    }

    // Get JWT secret
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
        throw new Error("Something is wrong");
    }

    //generate token
    // Generate JWT token
    const token = jwt.sign(
        { userId: user.id },
        jwtSecret,
        {
            expiresIn: (process.env.JWT_EXPIRES_IN || "1d") as SignOptions["expiresIn"]
        }
    );

    // Return token and safe user details
    return {
        token,
        user: {
            name: user.name,
        }
    };

}
