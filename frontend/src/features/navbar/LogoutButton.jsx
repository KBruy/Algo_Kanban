import { Button } from '@/shared/ui/Button';

export function LogoutButton({ onClick }) {
  return (
    <Button variant="outline" onClick={onClick}>
      Wyloguj
    </Button>
  );
}
