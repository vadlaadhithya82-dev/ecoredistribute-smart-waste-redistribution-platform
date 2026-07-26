import { Leaf } from 'lucide-react';

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
        <Leaf size={24} />
      </div>
      <span className="text-2xl font-display font-bold text-slate-900">
        Eco<span className="text-primary">Redistribute</span>
      </span>
    </div>
  );
}

export const LogoSVG = () => (
  <svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="100" height="100" rx="20" fill="#4CAF50"/>
    <path d="M50 25C35 25 25 35 25 50C25 65 35 75 50 75C65 75 75 65 75 50C75 35 65 25 50 25ZM50 65C41.7 65 35 58.3 35 50C35 41.7 41.7 35 50 35C58.3 35 65 41.7 65 50C65 58.3 58.3 65 50 65Z" fill="white"/>
    <path d="M50 40L55 50H45L50 40Z" fill="white"/>
  </svg>
);
