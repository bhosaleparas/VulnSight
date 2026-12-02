import { Request, Response } from "express";
import { RegisterUser, loginUser } from "../../services/users/user.services.js";


export const register = async (req: Request, res: Response) => {
    try {
        const { name, email, password } = req.body;

        //validation
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid input types"
            })
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters"
            });
        }

        //passing user data and creating user 
        const user = await RegisterUser({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password
        });

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            user
        });



    } catch (error) {
        if (error instanceof Error &&
            error.message === "User already exists") {
            return res.status(409).json({
                success: false,
                message: error.message
            });
        }

        console.error("Registration error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}




export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                "success": false,
                "message": "Email and password required"
            })
        }

        if (typeof email !== "string" ||
            typeof password !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid input types"
            });
        }

        const result = await loginUser({
            email: email.trim().toLowerCase(),
            password: password
        });

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token: result.token,
            user: result.user
        })

    } catch (error) {
        if (error instanceof Error &&
            error.message === "Invalid email or password") {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}

