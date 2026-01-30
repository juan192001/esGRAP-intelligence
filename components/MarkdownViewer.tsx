
import React from 'react';

interface Props {
    content: string | null | undefined;
}

export const MarkdownViewer: React.FC<Props> = ({ content }) => {
    if (!content) return <div className="flex flex-col items-center justify-center h-full text-zinc-600 text-xs italic opacity-50">Esperando análisis...</div>;

    if (typeof content !== 'string') return null;

    if (content.includes('<table')) {
        return (
            <div 
                className="prose prose-invert prose-xs max-w-none overflow-x-auto
                    [&_table]:w-full [&_table]:border-collapse [&_table]:border [&_table]:border-zinc-800 
                    [&_th]:bg-zinc-800 [&_th]:text-zinc-300 [&_th]:p-2 [&_th]:text-left 
                    [&_td]:p-2 [&_td]:border [&_td]:border-zinc-800 [&_td]:text-zinc-400"
                dangerouslySetInnerHTML={{ __html: content }} 
            />
        );
    }

    return (
        <div className="space-y-2 text-xs text-zinc-300 font-sans">
            {content.split('\n').map((line, i) => {
                if (line.startsWith('### ')) return <h3 key={i} className="text-emerald-400 font-bold mt-2 uppercase border-b border-emerald-900/30 pb-1">{line.replace('### ', '')}</h3>;
                if (line.startsWith('## ')) return <h2 key={i} className="text-white font-bold text-sm mt-3 bg-zinc-800/50 p-1 rounded">{line.replace('## ', '')}</h2>;
                if (line.startsWith('- ')) return <div key={i} className="flex gap-2 ml-1"><span className="text-emerald-500">•</span><span dangerouslySetInnerHTML={{__html: line.replace('- ', '').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}}/></div>;
                if (line.trim() === '') return <div key={i} className="h-1"></div>;
                return <p key={i} className="leading-relaxed" dangerouslySetInnerHTML={{__html: line.replace(/\*\*(.*?)\*\*/g, '<strong class="text-white">$1</strong>')}}/>;
            })}
        </div>
    );
};
