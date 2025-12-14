
// Renders markdown to HTML for a richer text experience, styled like ChatGPT/Gemini.
export const renderSimpleMarkdown = (text: string): string => {
    if (!text) return '';

    // Helper for inline formatting
    const applyInlineFormatting = (line: string) => {
        let output = line
            // Escape HTML characters to prevent XSS from raw text while allowing our generated HTML
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');

        // Images: ![alt](url)
        output = output.replace(/!\[(.*?)\]\((.*?)\)/g, '<img src="$2" alt="$1" class="max-w-full h-auto rounded-lg my-3 border border-gray-200 dark:border-white/10 shadow-lg" />');

        // Links: [text](url) - Removed explicit colors to allow CSS inheritance
        output = output.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="font-medium underline decoration-current hover:opacity-80 break-all transition-opacity">$1</a>');

        // Spoilers: ||text||
        output = output.replace(/\|\|(.*?)\|\|/g, '<span class="markdown-spoiler" title="Reveal Spoiler">$1</span>');

        // Keyboard Keys: ++text++
        output = output.replace(/\+\+(.*?)\+\+/g, '<kbd class="markdown-kbd">$1</kbd>');

        // Math/Variable: $$text$$
        output = output.replace(/\$\$(.*?)\$\$/g, '<span class="font-code bg-pink-100 dark:bg-pink-500/10 text-pink-600 dark:text-pink-300 px-1.5 rounded text-sm mx-1">$1</span>');

        // Bold: **text** or __text__ - Removed explicit colors
        output = output.replace(/(\*\*|__)(.*?)\1/g, '<strong class="font-bold">$2</strong>');

        // Italic: *text* or _text_ - Removed explicit colors
        output = output.replace(/(\*|_)(.*?)\1/g, '<em class="italic opacity-90">$2</em>');

        // Strikethrough: ~~text~~
        output = output.replace(/~~(.*?)~~/g, '<del class="opacity-60 decoration-current">$1</del>');

        // Highlight: ==text==
        output = output.replace(/==(.*?)==/g, '<mark class="bg-yellow-200 dark:bg-yellow-500/20 text-yellow-800 dark:text-yellow-200 px-1 py-0.5 rounded mx-0.5 font-medium">$1</mark>');

        // Inline Code: `text`
        output = output.replace(/`([^`]+?)`/g, '<code class="font-code bg-black/10 dark:bg-black/30 px-1.5 py-0.5 rounded text-sm mx-0.5">$1</code>');
        
        // Superscript: ^text^
        output = output.replace(/\^([^\^]+)\^/g, '<sup class="text-xs opacity-80">$1</sup>');

        // Subscript: ~text~
        output = output.replace(/~([^~]+)~/g, '<sub class="text-xs opacity-80">$1</sub>');

        return output;
    };

    const lines = text.split('\n');
    let html = '';
    let i = 0;
    
    // State trackers
    let inList: 'ul' | 'ol' | 'task' | null = null;
    let inTable = false;

    const closeList = () => {
        if (inList === 'ul') html += '</ul>';
        if (inList === 'ol') html += '</ol>';
        if (inList === 'task') html += '</ul>';
        inList = null;
    };

    while (i < lines.length) {
        const line = lines[i];
        const trimmedLine = line.trim();

        // 1. Table Detection
        // Look ahead for separator line |---|
        if (!inTable && trimmedLine.startsWith('|') && i + 1 < lines.length) {
            const nextLine = lines[i+1].trim();
            if (nextLine.startsWith('|') && nextLine.includes('---')) {
                closeList();
                inTable = true;
                
                // Parse Headers
                const headers = line.split('|').filter(cell => cell.trim() !== '').map(h => applyInlineFormatting(h.trim()));
                html += '<div class="markdown-table-container overflow-x-auto my-5 border border-gray-200 dark:border-white/10 rounded-lg shadow-sm bg-white dark:bg-black/20"><table class="min-w-full text-sm text-left border-collapse"><thead class="bg-gray-100 dark:bg-white/5 font-semibold border-b border-gray-200 dark:border-white/10"><tr>';
                headers.forEach(h => html += `<th class="px-4 py-3 whitespace-nowrap">${h}</th>`);
                html += '</tr></thead><tbody>';
                
                i += 2; // Skip header and separator
                continue;
            }
        }

        if (inTable) {
            if (trimmedLine.startsWith('|')) {
                // Parse Row
                const cells = line.split('|');
                if (trimmedLine.startsWith('|')) cells.shift();
                if (trimmedLine.endsWith('|')) cells.pop();
                
                const formattedCells = cells.map(c => applyInlineFormatting(c.trim()));
                
                html += '<tr class="border-b border-gray-200 dark:border-white/5 hover:bg-black/5 dark:hover:bg-white/5 transition-colors last:border-0">';
                formattedCells.forEach(c => html += `<td class="px-4 py-2 align-top">${c}</td>`);
                html += '</tr>';
                i++;
                continue;
            } else {
                html += '</tbody></table></div>';
                inTable = false;
            }
        }

        // 2. Horizontal Rule
        if (line.match(/^[-*_]{3,}$/)) {
            closeList();
            html += '<hr class="my-6 border-current opacity-20" />';
            i++;
            continue;
        }

        // 3. Headings
        const headingMatch = line.match(/^(#{1,6})\s+(.*)/);
        if (headingMatch) {
            closeList();
            const level = headingMatch[1].length;
            const content = applyInlineFormatting(headingMatch[2]);
            const styles: Record<number, string> = {
                1: 'text-3xl font-bold mt-8 mb-4 border-b border-current/20 pb-3',
                2: 'text-2xl font-bold mt-6 mb-3',
                3: 'text-xl font-semibold mt-5 mb-2 opacity-90',
                4: 'text-lg font-semibold mt-4 mb-2 opacity-90',
                5: 'text-base font-bold mt-3 opacity-80',
                6: 'text-sm font-bold mt-3 uppercase tracking-wider opacity-70'
            };
            html += `<h${level} class="${styles[level]}">${content}</h${level}>`;
            i++;
            continue;
        }

        // 4. Blockquotes and Admonitions
        const blockquoteMatch = line.match(/^>\s?(.*)/);
        if (blockquoteMatch) {
            closeList();
            let contentLines = [blockquoteMatch[1]];
            
            while(i + 1 < lines.length && lines[i+1].startsWith('>')) {
                i++;
                contentLines.push(lines[i].substring(1).trim());
            }

            const firstLine = contentLines[0];
            const admonitionMatch = firstLine.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|ERROR|INFO)\]/i);
            
            // Admonitions keep their specific colors as they have their own backgrounds
            let containerClass = "border-l-4 border-current/30 bg-black/5 dark:bg-white/5 pl-4 my-4 py-3 pr-4 rounded-r-lg shadow-sm leading-relaxed text-sm md:text-base"; 
            let title = "";

            if (admonitionMatch) {
                const type = admonitionMatch[1].toUpperCase();
                contentLines.shift();
                
                switch (type) {
                    case 'NOTE': 
                    case 'INFO':
                        containerClass = "border-l-4 border-blue-500/50 bg-blue-50 dark:bg-blue-500/10 text-blue-800 dark:text-blue-200 pl-4 my-4 py-3 pr-4 rounded-r-lg shadow-sm leading-relaxed text-sm md:text-base";
                        title = `<div class="font-bold text-blue-600 dark:text-blue-400 mb-2 flex items-center gap-2 text-sm uppercase tracking-wide"><svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"/></svg>Note</div>`;
                        break;
                    case 'TIP':
                        containerClass = "border-l-4 border-green-500/50 bg-green-50 dark:bg-green-500/10 text-green-800 dark:text-green-200 pl-4 my-4 py-3 pr-4 rounded-r-lg shadow-sm leading-relaxed text-sm md:text-base";
                        title = `<div class="font-bold text-green-600 dark:text-green-400 mb-2 flex items-center gap-2 text-sm uppercase tracking-wide"><svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>Tip</div>`;
                        break;
                    case 'IMPORTANT':
                        containerClass = "border-l-4 border-purple-500/50 bg-purple-50 dark:bg-purple-500/10 text-purple-800 dark:text-purple-200 pl-4 my-4 py-3 pr-4 rounded-r-lg shadow-sm leading-relaxed text-sm md:text-base";
                        title = `<div class="font-bold text-purple-600 dark:text-purple-400 mb-2 flex items-center gap-2 text-sm uppercase tracking-wide"><svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z"/></svg>Important</div>`;
                        break;
                    case 'WARNING':
                        containerClass = "border-l-4 border-yellow-500/50 bg-yellow-50 dark:bg-yellow-500/10 text-yellow-800 dark:text-yellow-200 pl-4 my-4 py-3 pr-4 rounded-r-lg shadow-sm leading-relaxed text-sm md:text-base";
                        title = `<div class="font-bold text-yellow-600 dark:text-yellow-400 mb-2 flex items-center gap-2 text-sm uppercase tracking-wide"><svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>Warning</div>`;
                        break;
                    case 'ERROR':
                        containerClass = "border-l-4 border-red-500/50 bg-red-50 dark:bg-red-500/10 text-red-800 dark:text-red-200 pl-4 my-4 py-3 pr-4 rounded-r-lg shadow-sm leading-relaxed text-sm md:text-base";
                        title = `<div class="font-bold text-red-600 dark:text-red-400 mb-2 flex items-center gap-2 text-sm uppercase tracking-wide"><svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/></svg>Error</div>`;
                        break;
                }
            }

            const processedContent = contentLines.map(l => applyInlineFormatting(l)).join('<br>');
            html += `<blockquote class="${containerClass}">${title}${processedContent}</blockquote>`;
            
            i++;
            continue;
        }

        // 5. Task Lists
        const taskMatch = line.match(/^(\s*)[-*]\s+\[([ xX])\]\s+(.*)/);
        if (taskMatch) {
             if (inList !== 'task') {
                closeList();
                html += '<ul class="space-y-1.5 my-3">';
                inList = 'task';
            }
            const checked = taskMatch[2].toLowerCase() === 'x';
            const content = applyInlineFormatting(taskMatch[3]);
            html += `<li class="flex items-start gap-3 group opacity-90">
                <div class="mt-1 flex-shrink-0 w-4 h-4 flex items-center justify-center rounded border transition-colors ${checked ? 'bg-current border-current opacity-60' : 'border-current opacity-40'}">
                    ${checked ? '<svg class="w-3 h-3 text-white dark:text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" /></svg>' : ''}
                </div>
                <span class="${checked ? 'line-through opacity-60' : ''} leading-relaxed">${content}</span>
            </li>`;
            i++;
            continue;
        }

        // 6. Unordered Lists
        const ulMatch = line.match(/^(\s*)[\-*]\s+(.*)/);
        if (ulMatch) {
            if (inList !== 'ul') {
                closeList();
                html += '<ul class="list-disc list-outside space-y-1 my-3 pl-5 marker:opacity-60">';
                inList = 'ul';
            }
            html += `<li class="pl-1 leading-relaxed opacity-90">${applyInlineFormatting(ulMatch[2])}</li>`;
            i++;
            continue;
        }

        // 7. Ordered Lists
        const olMatch = line.match(/^(\s*)\d+\.\s+(.*)/);
        if (olMatch) {
             if (inList !== 'ol') {
                closeList();
                html += '<ol class="list-decimal list-outside space-y-1 my-3 pl-5 marker:opacity-60">';
                inList = 'ol';
            }
            html += `<li class="pl-1 leading-relaxed opacity-90">${applyInlineFormatting(olMatch[2])}</li>`;
            i++;
            continue;
        }

        // 8. Paragraphs / Plain Text
        if (trimmedLine !== '') {
            closeList();
            let pLines = [applyInlineFormatting(line)];
            while (i + 1 < lines.length) {
                const next = lines[i+1];
                if (next.trim() === '' || 
                    next.match(/^(#{1,6}\s+|>\s?|[-*_]{3,}|[\-*]\s+|\[[ xX]\]\s+|\d+\.\s+|\|)/)) {
                    break;
                }
                pLines.push(applyInlineFormatting(next));
                i++;
            }
            html += `<p class="my-3 leading-relaxed opacity-95">${pLines.join(' ')}</p>`; 
            i++;
            continue;
        }

        closeList();
        i++;
    }
    
    closeList();
    if (inTable) html += '</tbody></table></div>';

    return html;
};
