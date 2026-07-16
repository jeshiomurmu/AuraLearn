#!/usr/bin/env node

/**
 * Copy PDF.js worker to public folder
 * This ensures the worker file is available at /pdf.worker.min.mjs
 * Required for PDF parsing to work in the browser
 */

const fs = require('fs');
const path = require('path');

try {
    const sourceFile = path.join(__dirname, '../node_modules/pdfjs-dist/build/pdf.worker.min.mjs');
    const publicDir = path.join(__dirname, '../public');
    const destFile = path.join(publicDir, 'pdf.worker.min.mjs');

    // Create public directory if it doesn't exist
    if (!fs.existsSync(publicDir)) {
        fs.mkdirSync(publicDir, { recursive: true });
    }

    // Copy the worker file
    if (fs.existsSync(sourceFile)) {
        fs.copyFileSync(sourceFile, destFile);
        console.log('✓ PDF worker copied to public folder');
    } else {
        console.warn('⚠ PDF worker source file not found at:', sourceFile);
        console.warn('Make sure pdfjs-dist is installed: npm install pdfjs-dist');
    }
} catch (error) {
    console.error('✗ Error copying PDF worker:', error.message);
    process.exit(1);
}
