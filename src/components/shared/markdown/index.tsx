"use client";

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { cx } from '@/utils/cx';

interface MarkdownProps {
    content: string;
    className?: string;
    isTruncated?: boolean;
    lineClamp?: number;
    maxLength?: number;
    isAuthor?: boolean;
    questionId?: string;
    examId?: string;
    images?: any[];
    onTagCreated?: (tag: any) => void;
    onUpdate?: (data: any) => void;
    immediateSave?: boolean;
}

/**
 * Safely truncates content by character length while keeping HTML tags and LaTeX blocks intact.
 * If a tag or LaTeX block starts before the limit, it is included in its entirety.
 */
const truncateContent = (content: string, maxLength: number) => {
    if (!content || content.length <= maxLength) return content;

    // Regex to match:
    // 1. HTML tags: <...>
    // 2. LaTeX Display Math: $$...$$ or \[...\]
    // 3. LaTeX Inline Math: $...$ or \(...\)
    // 4. Normal text
    const pattern = /(<[^>]+>|\\\[[\s\S]*?\\\]|\$\$[\s\S]*?\$\$|\\\([\s\S]*?\\\)|(?<!\\)\$[^\$]+?(?<!\\)\$|[^<\\$]+)/g;
    const tokens = content.match(pattern) || [];

    let result = '';
    let currentLength = 0;
    let isActuallyTruncated = false;

    for (const token of tokens) {
        const isTag = token.startsWith('<');
        const isLatex = token.startsWith('$') || token.startsWith('\\');

        if (isTag || isLatex) {
            // If we're still under the limit, include the entire block/tag
            if (currentLength < maxLength) {
                result += token;
                // Count LaTeX content towards length, but tags are "free" to keep structure
                if (isLatex) {
                    currentLength += token.length;
                }
            } else {
                isActuallyTruncated = true;
                break;
            }
        } else {
            // Normal text
            if (currentLength + token.length > maxLength) {
                const remaining = maxLength - currentLength;
                result += token.substring(0, remaining);
                currentLength = maxLength;
                isActuallyTruncated = true;
                break;
            } else {
                result += token;
                currentLength += token.length;
            }
        }
    }

    if (isActuallyTruncated) {
        // Clean up and add ellipsis
        result = result.trimEnd();
        if (!result.endsWith('...')) {
            result += '...';
        }
    }

    return result;
};

// Helper to normalize LaTeX delimiters and handle math inside HTML tags
const preprocessContent = (content: string, isTruncated: boolean = false) => {
    if (!content) return '';

    // 0. Normalize line endings and doubled backslashes (common AI output artifact)
    let processed = content.replace(/\r\n/g, '\n');

    // AI often sends \\frac instead of \frac. 
    // We convert \\ to \ only when followed by a character that starts a LaTeX command.
    processed = processed.replace(/\\\\(?=[a-zA-Z{])/g, '\\');

    // 1. Convert newlines to paragraphs IF it's raw text (not HTML)
    // This satisfies the "HTML style" request where \n becomes <p></p>
    const hasHtml = /<[a-z][\s\S]*>/i.test(processed);
    if (!hasHtml) {
        if (isTruncated) {
            // No paragraph wrapping for truncated text to keep it simple
            processed = processed.replace(/\n/g, ' ');
        } else {
            processed = processed
                .split('\n')
                .map(line => `<p>${line || '<br/>'}</p>`)
                .join('');
        }
    }

    // 2. Normalize and convert Display Math: \[ ... \] or $$ ... $$
    processed = processed.replace(/\\\[([\s\S]*?)\\\]/g, (_, p1) => {
        const math = p1.trim();
        return `<span data-type="latex" data-latex="${math.replace(/"/g, '&quot;')}" class="latex-node inline-block align-middle" data-display="${!isTruncated}"></span>`;
    });

    processed = processed.replace(/\$\$\s*([\s\S]*?)\s*\$\$/g, (_, p1) => {
        const math = p1.trim();
        return `<span data-type="latex" data-latex="${math.replace(/"/g, '&quot;')}" class="latex-node inline-block align-middle" data-display="${!isTruncated}"></span>`;
    });

    // 3. Normalize and convert Inline Math: \( ... \) or $ ... $
    processed = processed.replace(/\\\(([\s\S]*?)\\\)/g, (_, p1) => {
        const math = p1.trim();
        return `<span data-type="latex" data-latex="${math.replace(/"/g, '&quot;')}" class="latex-node inline-block align-middle"></span>`;
    });

    // Permissive regex for $ ... $ to handle AI output that might include spaces
    processed = processed.replace(/(?<!\\)\$([^\$]+?)(?<!\\)\$/g, (_, p1) => {
        const math = p1.trim();
        // Skip if empty or just whitespace
        if (!math) return '$ $';
        return `<span data-type="latex" data-latex="${math.replace(/"/g, '&quot;')}" class="latex-node inline-block align-middle"></span>`;
    });

    // 4. Normalize and convert Legacy Image Pattern: [image: UUID]
    processed = processed.replace(/\[image:\s*([^\]]+?)\s*\]/gi, (match, imageId) => {
        return `<img id="${imageId.trim()}" data-type="legacy" />`;
    });

    return processed;
};

export const Markdown = React.memo(({
    content,
    className = '',
    isTruncated = false,
    lineClamp = 1,
    maxLength,
    isAuthor,
    questionId,
    examId,
    images,
    onTagCreated,
    onUpdate,
    immediateSave = true
}: MarkdownProps) => {
    if (!content) return null;

    // Apply character truncation if requested
    const truncatedContent = React.useMemo(() => (isTruncated && maxLength)
        ? truncateContent(content, maxLength)
        : content, [content, isTruncated, maxLength]);

    // Normalize content
    const normalizedContent = React.useMemo(() => preprocessContent(truncatedContent, isTruncated), [truncatedContent, isTruncated]);

    // Basic styling via Tailwind typography (prose) + custom className
    const containerClasses = React.useMemo(() => isTruncated
        ? cx(`block text-gray-900 dark:text-white line-clamp-${lineClamp} overflow-hidden`, className)
        : cx(`prose prose-sm dark:prose-invert w-full max-w-none [&&_p]:leading-relaxed`, className), [isTruncated, lineClamp, className]);

    const components = React.useMemo(() => ({
        // Override basic elements if needed to match previous styles
        p: ({ node, children, ...props }: any) => {
            // Check if children contain elements that shouldn't be inside <p>
            const childrenArray = React.Children.toArray(children);
            const hasBlockElement = childrenArray.some(
                child => React.isValidElement(child) &&
                    (typeof child.type !== 'string' || ['div', 'table', 'img', 'p'].includes(child.type as string))
            );

            if (hasBlockElement) {
                return <div {...props} className="mb-1! mt-0! last:mb-0 leading-relaxed">{children}</div>;
            }
            return <p {...props} className="mb-1! mt-0! last:mb-0 leading-relaxed">{children}</p>;
        },
        h1: ({ node, ...props }: any) => <h1 {...props} className="text-xl font-bold mb-3 mt-6 first:mt-0" />,
        h2: ({ node, ...props }: any) => <h2 {...props} className="text-lg font-bold mb-2.5 mt-5 first:mt-0" />,
        h3: ({ node, ...props }: any) => <h3 {...props} className="text-base font-bold mb-2 mt-4 first:mt-0" />,
        ul: ({ node, ...props }: any) => <ul {...props} className="list-disc pl-5 mb-3 space-y-1" />,
        ol: ({ node, ...props }: any) => <ol {...props} className="list-decimal pl-5 mb-3 space-y-1" />,
        li: ({ node, ...props }: any) => <li {...props} className="leading-relaxed" />,
        a: ({ node, ...props }: any) => <a {...props} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline" />,
        img: ({ node, ...props }: any) => {
            return (
                <img
                    {...props}
                    className={cx("max-w-full h-auto rounded-lg my-4", props.className)}
                />
            );
        },
        table: ({ node, ...props }: any) => (
            <div className="w-full overflow-hidden">
                <div className="overflow-x-auto p-[1px] px-2">
                    <table {...props} className="w-full min-w-max border-collapse bg-primary text-left m-0! ring-1 ring-secondary  rounded-md shadow-xs" />
                </div>
            </div>
        ),
        thead: ({ node, ...props }: any) => <thead {...props} className="bg-secondary/50 border-b border-secondary m-0!" />,
        th: ({ node, ...props }: any) => <th {...props} className="px-5 py-3 text-xs font-semibold text-quaternary uppercase tracking-wider align-middle border-r border-secondary last:border-r-0" />,
        td: ({ node, ...props }: any) => <td {...props} className="px-5 py-3 text-sm text-tertiary border-b border-r border-secondary last:border-r-0 align-middle" />,
        tr: ({ node, ...props }: any) => <tr {...props} className="hover:bg-secondary/50 transition-colors last:[&>td]:border-b-0 m-0!" />,
        // Handle Tiptap and preprocessed LaTeX spans
        span: ({ node, ...props }: React.HTMLAttributes<HTMLSpanElement> & { node?: any; 'data-latex'?: string; 'data-display'?: string | boolean }) => {
            const latex = (props as any)['data-latex'];
            if (latex) {
                try {
                    const isDisplay = (props as any)['data-display'] === 'true' || (props as any)['data-display'] === true;
                    const html = katex.renderToString(latex, {
                        throwOnError: false,
                        displayMode: isDisplay,
                    });

                    // Use div for display mode to allow proper block behavior, span for inline
                    const Component = isDisplay ? 'div' : 'span';

                    return (
                        <Component
                            {...props}
                            className={`${props.className || ''} ${isDisplay ? 'w-full overflow-x-auto my-2' : 'inline-block align-middle'}`}
                            dangerouslySetInnerHTML={{ __html: html }}
                        />
                    );
                } catch (error) {
                    console.error('LaTeX error:', error);
                    return <span {...props}>{latex}</span>;
                }
            }
            return <span {...props} />;
        }
    }), []);

    return (
        <div className={containerClasses}>
            <style dangerouslySetInnerHTML={{
                __html: `
                .katex-display {
                    overflow-x: auto;
                    overflow-y: hidden;
                    padding: 0.25em 0;
                    margin: 0;
                    max-width: 100%;
                }
                .katex-mathml {
                    display: none !important;
                }
                .katex-html {
                    display: inline-block;
                    vertical-align: middle;
                }
                .katex {
                    white-space: nowrap;
                    text-indent: 0;
                    line-height: normal;
                }
            `}} />
            <ReactMarkdown
                remarkPlugins={[remarkMath]}
                rehypePlugins={[rehypeRaw, [rehypeKatex, { output: 'html' }]]}
                components={components as any}
            >
                {normalizedContent}
            </ReactMarkdown>
        </div>
    );
});
