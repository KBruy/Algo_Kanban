import { ChevronIcon } from '@/shared/icons/ChevronIcon';
import { Input } from '@/shared/ui/Input';

// Wygląda jak SelectTrigger, ale można w nim pisać; children to napis
// widoczny w pustym polu, przygaszony, gdy pole czeka na wpisanie tekstu.
// 13px to odstęp pola (px-3) z jego ramką
export function SelectInput({ children, ...props }) {
  return (
    <div className="relative">
      <Input
        autoComplete="off"
        className="peer cursor-pointer pr-9 focus:cursor-text"
        {...props}
      />
      {props.value === '' && (
        <span className="pointer-events-none absolute inset-y-0 right-9 left-[13px] flex items-center peer-focus:text-muted peer-disabled:text-muted">
          {children}
        </span>
      )}
      <ChevronIcon className="pointer-events-none absolute inset-y-0 right-[13px] my-auto size-5 peer-disabled:text-muted" />
    </div>
  );
}
