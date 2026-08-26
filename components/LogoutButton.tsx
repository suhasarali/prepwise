'use client';

import { signOut } from "@/lib/actions/auth.action";
import { Button } from "@/components/ui/button";

export default function LogoutButton() {
  const handleLogout = async () => {
    await signOut();
    window.location.href = "/sign-in";
  };

  return (
    <Button
      onClick={handleLogout}
      className="btn-secondary rounded-full"
    >
      Logout
    </Button>
  );
}
