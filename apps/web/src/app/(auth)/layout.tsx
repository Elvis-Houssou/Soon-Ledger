import { AuthFrame } from "@/features/auth/components/auth-frame";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return <AuthFrame>{children}</AuthFrame>;
}
