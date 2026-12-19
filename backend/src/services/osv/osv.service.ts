import type { ParsedDependency } from "../../interfaces/dependancyFiles/dependency.js";

import type { OSVSeverity } from "../../interfaces/OSV/OsvSeverity.js";
import type { OSVVulnerability } from "../../interfaces/OSV/OSVVulnerability.js";


const OSV_QUERY_BATCH_URL = "https://api.osv.dev/v1/querybatch";
const BATCH_SIZE = 1000;


interface OSVQueryResult {
    vulns?: OSVVulnerability[];
}

interface OSVBatchResponse {
    results: OSVQueryResult[];
}


export interface OSVFindingResult {
    dependency: ParsedDependency;
    vulnerability: OSVVulnerability;
}


const chunks = <T>(items: T[], size: number): T[][] => {
    const result: T[][] = [];

    for (let i = 0; i < items.length; i += size) {
        result.push(items.slice(i, i + size));
    }

    return result;
};

const extractFixedVersion=(vulneabilty:OSVVulnerability,dependancyName:string):string|null=>{
    for(const affected of vulneabilty.affected??[]){
        if(affected.package?.name!==dependancyName){
            continue;
        }

        for(const range of affected.ranges ?? []){
            for(const event of range.events?? []){
                if(event.fixed){
                    return event.fixed;
                }
            }
        }
    }
    return null;
}



export const queryOSV = async (dependencies:ParsedDependency[]):Promise<OSVFindingResult[]> =>{
    
    const results :OSVFindingResult[]=[];
    const batches=chunks(dependencies,BATCH_SIZE);

    for (const batch of batches){
         const response = await fetch(OSV_QUERY_BATCH_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                queries: batch.map((dependency) => ({
                    package: {
                        name: dependency.name,
                        ecosystem: dependency.ecosystem
                    },
                    version: dependency.version
                }))
            })
        });

         if (!response.ok) {
            throw new Error(`OSV API request failed: ${response.status}`);
        }

        const data = await response.json() as OSVBatchResponse;

        if (!Array.isArray(data.results)) {
            throw new Error("Invalid response received from OSV API");
        }

        // OSV querybatch returns one result for each query.
        data.results.forEach((item, index) => {
            const dependency = batch[index];

            if (!dependency) return;

            for (const vulnerability of item.vulns ?? []) {
                results.push({
                    dependency,
                    vulnerability
                });
            }
        });
    }

    return results;

}


export { extractFixedVersion };
