
import { logout } from "../login/actions";

export default function UnauthorizedPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="bg-white p-8 rounded-xl shadow text-center max-w-md">
        <h1 className="text-2xl font-bold text-red-700">
          Access Denied
        </h1>

        <p className="text-slate-600 mt-3">
          Your account does not have permission
          to access the staff dashboard.
        </p>

        <form action={logout} className="mt-6">
          <button className="bg-slate-900 text-white px-6 py-3 rounded-lg">
            Return to Login
          </button>
        </form>
      </div>
    </main>
  );
}
