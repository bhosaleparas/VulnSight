import { createHash } from "node:crypto";

export const calculateSHA256 = (content: string): string => {
    return createHash("sha256")
    .update(content)
    .digest("hex")
};
