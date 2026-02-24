import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/shared/ui/button';
import { postLogout } from '@/shared/api/client';

export function LogoutButton() {
  const queryClient = useQueryClient();

  const logout = useMutation({
    mutationFn: postLogout,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['auth'] });
      window.location.href = '/?logged_out=1';
    },
  });

  return (
    <Button variant="outline" onClick={() => logout.mutate()} disabled={logout.isPending}>
      {logout.isPending ? '로그아웃 중...' : '로그아웃'}
    </Button>
  );
}
