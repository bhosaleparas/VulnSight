interface DependancyFile {
    userId: number,
    projectId: number,
    fileId: number,
    fileName: string,
    content: Record<string, unknown>
}

export default DependancyFile;