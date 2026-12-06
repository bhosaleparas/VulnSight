// parser to parse package-lock.json file

import type { ParsedDependency } from "../../interfaces/dependancyFiles/dependency.js";


interface LockPackage {
    version?: string;
    dev?: boolean;
    devOptional?: boolean;
    optional?: boolean;
    link?: boolean;
    dependencies?: Record<string, LockPackage>;
}