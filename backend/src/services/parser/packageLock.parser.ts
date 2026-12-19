import type { ParsedDependency } from "../../interfaces/dependancyFiles/dependency.js";

interface LockPackage {
    version?: string;
    dev?: boolean;
    devOptional?: boolean;
    optional?: boolean;
    link?: boolean;
    dependencies?: Record<string, LockPackage>;
}

interface PackageLock {
    name?: string;
    lockfileVersion?: number;
    packages?: Record<string, LockPackage>;
    dependencies?: Record<string, LockPackage>;
}

const ECOSYSTEM = "npm";

function isValidLockfile(data: unknown): data is PackageLock {
    if (!data || typeof data !== "object" || Array.isArray(data)) {
        return false;
    }

    const lock = data as PackageLock;

    return (
        typeof lock.lockfileVersion === "number" &&
        [1, 2, 3].includes(lock.lockfileVersion)
    );
}

function getPackageNameFromPath(path: string): string | null {
    const marker = "node_modules/";

    const index = path.lastIndexOf(marker);

    if (index === -1) {
        return null;
    }

    return path.substring(index + marker.length);
}

function addDependency(
    result: Map<string, ParsedDependency>,
    name: string,
    version: string,
    isDirect: boolean,
    isDev: boolean
): void {
    if (!name || !version || version.startsWith("file:")) {
        return;
    }

    const key = `${name}@${version}`;

    const existing = result.get(key);

    if (existing) {
        existing.isDirect ||= isDirect;
        existing.isDev &&= isDev;
        return;
    }

    result.set(key, {
        name,
        version,
        ecosystem: ECOSYSTEM,
        isDirect,
        isDev
    });
}

function parseModernLockfile(
    lock: PackageLock
): ParsedDependency[] {
    const result = new Map<string, ParsedDependency>();

    const packages = lock.packages ?? {};

    const rootPackage = packages[""];

    const directDependencies = new Set([
        ...Object.keys(rootPackage?.dependencies ?? {}),
        ...Object.keys(rootPackage?.optional ?? {}),
        ...Object.keys(rootPackage?.devOptional ?? {})
    ]);

    const directDevDependencies = new Set(
        Object.keys(rootPackage?.devOptional ?? {})
    );

    for (const [path, packageInfo] of Object.entries(packages)) {
        // Ignore root project package.
        if (!path || !packageInfo.version || packageInfo.link) {
            continue;
        }

        const name = getPackageNameFromPath(path);

        if (!name) {
            continue;
        }

        const isDirect = directDependencies.has(name);

        const isDev =
            packageInfo.dev === true ||
            packageInfo.devOptional === true ||
            directDevDependencies.has(name);

        addDependency(
            result,
            name,
            packageInfo.version,
            isDirect,
            isDev
        );
    }

    return Array.from(result.values());
}

function parseLegacyLockfile(
    lock: PackageLock
): ParsedDependency[] {
    const result = new Map<string, ParsedDependency>();

    const rootDependencies = lock.dependencies ?? {};

    function traverse(
        dependencies: Record<string, LockPackage>,
        isRoot: boolean,
        inheritedDev = false
    ): void {
        for (const [name, info] of Object.entries(dependencies)) {
            if (!info.version) {
                continue;
            }

            const isDev = inheritedDev || info.dev === true || info.devOptional === true;

            addDependency(
                result,
                name,
                info.version,
                isRoot,
                isDev
            );

            if (info.dependencies) {
                traverse(info.dependencies, false, isDev);
            }
        }
    }

    traverse(rootDependencies, true);

    return Array.from(result.values());
}

export function parsePackageLock(
    input: string | object
): ParsedDependency[] {
    let parsed: unknown;

    try {
        parsed = typeof input === "string"
            ? JSON.parse(input)
            : input;
    } catch {
        throw new Error("Invalid JSON. Please provide a valid package-lock.json file.");
    }

    if (!isValidLockfile(parsed)) {
        throw new Error(
            "Unsupported package-lock.json. Supported lockfile versions are 1, 2 and 3."
        );
    }

    const lock = parsed;

    let dependencies: ParsedDependency[];

    if (lock.lockfileVersion >= 2) {
        dependencies = parseModernLockfile(lock);
    } else {
        dependencies = parseLegacyLockfile(lock);
    }

    if (dependencies.length === 0) {
        throw new Error("No valid dependencies found in package-lock.json.");
    }

    return dependencies;
}