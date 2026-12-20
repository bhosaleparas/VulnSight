import { randomUUID } from "node:crypto";
import { supabase,SUPABASE_BUCKET } from "../../config/supabase.js";

interface UploadDependencyFileResult {
    storagePath: string;
    sizeBytes: number;
}

// Upload dependency file
export const uploadDependencyFile = async (
    fileName: string,
    content: string
): Promise<UploadDependencyFileResult> => {

    const uniqueFileName = `${randomUUID()}-${fileName}`;

    const storagePath = `dependency-files/${uniqueFileName}`;

    const fileBuffer = Buffer.from(content, "utf-8");

    const { data, error } = await supabase.storage
        .from(SUPABASE_BUCKET)
        .upload(storagePath, fileBuffer, {
            contentType: "application/json",
            upsert: false
        });

    if (error) {
        throw new Error(`Supabase upload failed: ${error.message}`);
    }

    return {
        storagePath: data.path,
        sizeBytes: fileBuffer.length
    };
};


// Download dependency file
export const downloadDependencyFile = async (
    storagePath: string
): Promise<string> => {

    const { data, error } = await supabase.storage
        .from(SUPABASE_BUCKET)
        .download(storagePath);

    console.log("Supabase bucket:", SUPABASE_BUCKET);
    console.log("Supabase download path:", storagePath);

    if (error) {
        throw new Error(`Supabase download failed: ${error.message}`);
    }

    if (!data) {
        throw new Error("File not found in Supabase Storage");
    }

    return await data.text();
};


// Delete dependency file
export const deleteDependencyFile = async (
    storagePath: string
): Promise<void> => {

    const { error } = await supabase.storage
        .from(SUPABASE_BUCKET)
        .remove([storagePath]);

    if (error) {
        throw new Error(`Supabase delete failed: ${error.message}`);
    }
};