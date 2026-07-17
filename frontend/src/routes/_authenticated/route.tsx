import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { authAPI } from "@/services/api";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    try {
      const user = await authAPI.getProfile();
      return { user };
    } catch (error) {
      throw redirect({ to: "/admin/login" });
    }
  },
  component: () => <Outlet />,
});
