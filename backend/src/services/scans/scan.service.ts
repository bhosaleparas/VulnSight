import { db } from "../../prisma/db.js";

import { getDependancyFile,getFileContent } from "../dependencyFiles/dependencyFile.service.js";

import { queryOSV,extractFixedVersion } from "../osv/osv.service.js";
import { parsePackageLock } from '../parser/packageLock.parser.js';

type JsonValue =
    | string
    | number
    | boolean
    | null
    | JsonValue[]
    | { [key: string]: JsonValue };

const toJsonValue = (value: unknown): JsonValue => {
    return JSON.parse(JSON.stringify(value)) as JsonValue;
};

const classifySeverity = (vulnerability:any):string=>{
    const databaseSeverity=vulnerability.database_specific?.severity;

    if(typeof databaseSeverity==="string"){
        const normalized = databaseSeverity.toUpperCase();

         if (["CRITICAL", "HIGH", "MEDIUM", "LOW"].includes(normalized)) {
            return normalized;
        }
    }
    return "UNKNOWN";
}


export const startProjectScan = async (userId:number, projectId:number, fileID:number)=>{

    //verify project ownership
    const project= await db.orm.public.Projects.whereUnique({id:projectId}).first();

    if(!project || project.userId!==userId){
        throw new Error("Project not found");
    }

    //check file ownership and project association
    const file= await getDependancyFile(userId,fileID);
    if(file.projectId!==projectId){
        throw new Error("DependancyFile fil does not belong to this project");
    }

    //create scan record
    const scan= await db.orm.public.Scan.select("id", "fileId", "status", "createdAt").create({fileId:fileID,status:"PENDING"});

    try {
        await db.orm.public.Scan
            .whereUnique({ id: scan.id })
            .update({
                status: "PROCESSING",
                errorMessage: null
            });

        // download file from firebase.
        const fileContent = await getFileContent(userId, fileID);

         // Parse dependency data.
        const dependencies = parsePackageLock(fileContent);

        // Store a snapshot of the dependencies for this scan.
        const dependencyRecords = new Map<string, number>();
        
        for (const dependency of dependencies) {
                    const savedDependency = await db.orm.public.ScanDependency
                        .select("id", "name", "version", "ecosystem")
                        .create({
                            scanId: scan.id,
                            name: dependency.name,
                            version: dependency.version,
                            ecosystem: dependency.ecosystem,
                            isDirect: dependency.isDirect,
                            isDev: dependency.isDev
                        });

                    const key = `${dependency.ecosystem}:${dependency.name}@${dependency.version}`;

                    dependencyRecords.set(key, savedDependency.id);
                }

                // Query OSV.
                const osvResults = await queryOSV(dependencies);

                const vulnerablePackages = new Set<string>();
                const severityCounts: Record<string, number> = {
                    CRITICAL: 0,
                    HIGH: 0,
                    MEDIUM: 0,
                    LOW: 0,
                    UNKNOWN: 0
                };

                for (const result of osvResults) {
                    const { dependency, vulnerability } = result;

                    const dependencyKey =
                        `${dependency.ecosystem}:${dependency.name}@${dependency.version}`;

                    const scanDependencyId = dependencyRecords.get(dependencyKey);

                    if (!scanDependencyId) {
                        continue;
                    }

                    // Refresh or create the global vulnerability record.
                    const existingVulnerability = await db.orm.public.Vulnerability
                        .whereUnique({ osvId: vulnerability.id })
                        .first();

                    const severity = classifySeverity(vulnerability);

                    const vulnerabilityData = {
                        summary: vulnerability.summary ?? null,
                        details: vulnerability.details ?? null,
                        severity,
                        cvssVector: vulnerability.severity?.[0]?.score ?? null,
                        aliases: vulnerability.aliases ?? [],
                        publishedAt: vulnerability.published
                            ? new Date(vulnerability.published)
                            : null,
                        modifiedAt: vulnerability.modified
                            ? new Date(vulnerability.modified)
                            : new Date(),
                        rawData: toJsonValue(vulnerability)
                    };

                    if (existingVulnerability) {
                        await db.orm.public.Vulnerability
                            .whereUnique({ osvId: vulnerability.id })
                            .update(vulnerabilityData);
                    } else {
                        await db.orm.public.Vulnerability
                            .select("osvId")
                            .create({
                                osvId: vulnerability.id,
                                ...vulnerabilityData
                            });
                    }

                    // Save the dependency-vulnerability relationship.
                    const fixedVersion = extractFixedVersion(
                        vulnerability,
                        dependency.name
                    );

                    await db.orm.public.Finding.create({
                        scanDependencyId,
                        vulnerabilityId: vulnerability.id,
                        fixedVersion
                    });

                    vulnerablePackages.add(dependencyKey);
                    severityCounts[severity] += 1;
                }

                const totalFindings = osvResults.length;
                const vulnerableCount = vulnerablePackages.size;

                // Mark scan as completed.
                await db.orm.public.Scan
                    .whereUnique({ id: scan.id })
                    .update({
                        status: "COMPLETED",
                        totalDependencies: dependencies.length,
                        vulnerableCount,
                        completedAt: new Date(),
                        errorMessage: null
                    });

                return {
                    scanId: scan.id,
                    projectId,
                    status: "COMPLETED",
                    totalDependencies: dependencies.length,
                    vulnerablePackages: vulnerableCount,
                    totalFindings,
                    severityCounts,
                    createdAt: scan.createdAt,
                    completedAt: new Date()
                };

            } catch (error) {
                const errorMessage = error instanceof Error
                    ? error.message
                    : "Unknown scanning error";

                await db.orm.public.Scan
                    .whereUnique({ id: scan.id })
                    .update({
                        status: "FAILED",
                        errorMessage,
                        completedAt: new Date()
                    });

                throw error;
            }
        };