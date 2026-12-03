import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await auth();

  // Si no hay sesión, lo pateamos al login
  if (!session) {
    redirect("/login");
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-4">Panel de Control</h1>
      <div className="bg-white p-6 rounded-lg shadow border">
        <h2 className="text-xl mb-2">Bienvenido, {session.user?.name}</h2>
        <p><strong>Email:</strong> {session.user?.email}</p>
        <p><strong>Rol:</strong> {(session.user as any).role}</p>
        <p><strong>ID del Colegio (Tenant):</strong> {(session.user as any).tenantId}</p>
      </div>
    </div>
  );
}