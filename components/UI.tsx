
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
    size?: 'xs' | 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({ 
    children, 
    variant = 'primary', 
    size = 'md', 
    className = '', 
    ...props 
}) => {
    const variants = {
        primary: 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_10px_rgba(16,185,129,0.2)]',
        secondary: 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100',
        outline: 'border border-zinc-700 bg-transparent hover:bg-zinc-800 text-zinc-300',
        ghost: 'bg-transparent hover:bg-zinc-800 text-zinc-400',
        danger: 'bg-red-900/30 text-red-400 border border-red-900 hover:bg-red-900/50'
    };

    const sizes = {
        xs: 'px-2 py-1 text-[10px]',
        sm: 'px-3 py-1.5 text-xs',
        md: 'px-4 py-2 text-sm',
        lg: 'px-6 py-3 text-base'
    };

    return (
        <button 
            className={`inline-flex items-center justify-center rounded-lg font-medium transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none ${variants[variant]} ${sizes[size]} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
};

export const Card: React.FC<{ title: string; icon: React.FC<any>; children: React.ReactNode; className?: string; action?: React.ReactNode }> = ({ title, icon: Icon, children, className = '', action }) => (
    <div className={`bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden flex flex-col shadow-lg ${className}`}>
        <div className="bg-zinc-950/50 px-4 py-3 border-b border-zinc-800 flex justify-between items-center">
            <h3 className="text-xs font-bold text-zinc-400 uppercase flex items-center gap-2">
                <Icon className="w-4 h-4 text-emerald-500" /> {title}
            </h3>
            {action}
        </div>
        <div className="p-4 flex-1 overflow-auto custom-scrollbar relative">
            {children}
        </div>
    </div>
);

export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
    <input 
        {...props}
        className={`bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all ${props.className || ''}`}
    />
);

export const Slider: React.FC<{ value: number; max: number; onChange: (val: number) => void; className?: string }> = ({ value, max, onChange, className = '' }) => (
    <input 
        type="range"
        min="0"
        max={max}
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className={`h-1.5 w-full bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500 ${className}`}
    />
);
