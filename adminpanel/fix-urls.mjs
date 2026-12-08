import fs from 'fs';
import path from 'path';

const pagesDir = path.join(process.cwd(), 'src', 'pages');
const files = fs.readdirSync(pagesDir);

files.forEach(file => {
    const filePath = path.join(pagesDir, file);
    if (file.endsWith('.jsx')) {
        let content = fs.readFileSync(filePath, 'utf8');
        let changed = false;

        // Pattern 1: const url = `${...}${data}`
        const pattern1 = /`\$\{import\.meta\.env\.VITE_API_BASE_URL\s+\|\|\s+'http:\/\/localhost:5000'\}\$\{data\}`/g;
        if (content.match(pattern1)) {
            content = content.replace(pattern1, "data.startsWith('http') ? data : `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'}${data}`");
            changed = true;
        }

        // Pattern 2: updateImage(idx, `${...}${data}`)
        const pattern2 = /updateImage\(idx,\s*`\$\{import\.meta\.env\.VITE_API_BASE_URL\s+\|\|\s+'http:\/\/localhost:5000'\}\$\{data\}`\)/g;
        if (content.match(pattern2)) {
            content = content.replace(pattern2, "updateImage(idx, data.startsWith('http') ? data : `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'}${data}`)");
            changed = true;
        }

        // Catch any remaining hardcoded prepends
        const pattern3 = /\$\{import\.meta\.env\.VITE_API_BASE_URL\s+\|\|\s+'http:\/\/localhost:5000'\}\$\{data\}/g;
        // (This one is captured by pattern1/2 but just in case)

        if (changed) {
            fs.writeFileSync(filePath, content, 'utf8');
            console.log(`Updated ${file}`);
        }
    }
});
