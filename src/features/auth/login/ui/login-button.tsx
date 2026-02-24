import { Button } from '@/shared/ui/button';
import { endpoints } from '@/shared/api/endpoints';

export function LoginButton() {
  return (
    <Button asChild>
      <a href={endpoints.authSteam}>Steam으로 로그인</a>
    </Button>
  );
}
