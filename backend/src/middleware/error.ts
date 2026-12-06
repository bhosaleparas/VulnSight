import multer from "multer";
import {HttpError} from '../utils/http-error.js' 
import type { ErrorRequestHandler } from "express";


export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  const status = error instanceof HttpError ? error.status
    : error instanceof multer.MulterError ? 400
    : typeof error?.status === "number" ? error.status
    : 500;
  if (status === 500) console.error(error);
  res.status(status).json({ error: status === 500 ? "Internal server error" : error.message });
};
  