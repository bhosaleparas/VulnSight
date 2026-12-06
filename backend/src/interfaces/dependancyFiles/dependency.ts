// parser will return this and feeding to osv api

export interface ParsedDependency {
    name: string;
    version: string;
    ecosystem: string;
    isDirect: boolean;
    isDev: boolean;
}