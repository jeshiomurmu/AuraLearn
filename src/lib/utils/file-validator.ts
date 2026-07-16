export async function validateFile(file: File): Promise<{ valid: boolean; error?: string }> {
    const forbiddenExtensions = ['.zip', '.exe', '.bat', '.sh', '.msi'];
    const fileName = file.name.toLowerCase();

    if (forbiddenExtensions.some(ext => fileName.endsWith(ext))) {
        return { valid: false, error: "File type not allowed for security reasons." };
    }

    if (file.size > 300 * 1024 * 1024) { 
        return { valid: false, error: "File too large. Max size is 300MB." };
    }

    return { valid: true };
}