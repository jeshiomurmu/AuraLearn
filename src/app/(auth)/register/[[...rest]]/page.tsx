import { SignUp } from "@clerk/nextjs";

export default function RegisterPage() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50">
      <SignUp appearance={{ elements: { rootBox: "shadow-none", card: "shadow-none border-none" } }} />
    </div>
  );
}