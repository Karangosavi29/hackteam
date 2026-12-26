import type { ReactNode } from 'react';
import SkillNetwork from '@/components/home/SkillNetwork';

/** Dark split layout for login and sign-up: network on wide screens, form beside it. */
export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="home-hero mx-[calc(50%-50vw)] -my-6 bg-[#0b0a1f] px-4 py-10">
      <div className="mx-auto grid min-h-[calc(100vh-9rem)] max-w-6xl items-center gap-8 lg:grid-cols-2">
        <div className="hidden lg:block">
          <SkillNetwork />
        </div>
        <div className="flex justify-center">{children}</div>
      </div>
    </div>
  );
}