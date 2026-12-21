import logo from '@/shared/assets/algo-logo.png';

export function Logo({ className = 'size-10' }) {
  return <img src={logo} alt="KN Algo" className={`shrink-0 ${className}`} />;
}
