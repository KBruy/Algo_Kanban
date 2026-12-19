// Płynne zwijanie; invisible wyłącza też Tab w zwiniętej treści
export function Collapse({ open, children }) {
  return (
    <div
      className={`grid transition-all duration-300 motion-reduce:transition-none ${open ? 'grid-rows-[1fr]' : 'invisible grid-rows-[0fr]'}`}
    >
      <div className="min-h-0 min-w-0 overflow-hidden">{children}</div>
    </div>
  );
}
