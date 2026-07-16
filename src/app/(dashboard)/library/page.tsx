import React from 'react';

export default function LibraryPage() {
    return (
        <div className="flex flex-col items-center justify-center h-full w-full p-8 text-center">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Your Library</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2">
                Your documents are now managed directly in the sidebar for faster access.
            </p>
        </div>
    );
}