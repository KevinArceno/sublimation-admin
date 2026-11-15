
import { login } from "./actions";


type Props = {
  searchParams: Promise<{ error?: string }>;
};

export default async function LoginPage({
  searchParams,
}: Props) {
  const { error } = await searchParams;

  
  const errorMessages: Record<string, string> = {
    missing: "Please enter your email and password.",
    invalid: "Invalid email or password.",
    unauthorized: "Your account is not authorized as staff.",
    profile: "Unable to verify your account permissions. Please contact the administrator.",
  };

  return (
    <main className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
        <div className="text-center mb-8">
          <div className="text-4xl mb-3">👕</div>

          <h1 className="text-2xl font-bold text-slate-900">
            Sublimation Admin
          </h1>

          <p className="text-slate-500 mt-2">
            Order Management System
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm"
          >
            {errorMessages[error] ?? "Login failed."}
          </p>
        )}

        <form action={login} className="space-y-5">
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-slate-700 mb-2"
            >
              Email Address
            </label>

            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="username"
              placeholder="Enter your email"
              className="w-full border border-slate-300 rounded-lg p-3 text-slate-900"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-slate-700 mb-2"
            >
              Password
            </label>

            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="Enter password"
              className="w-full border border-slate-300 rounded-lg p-3 text-slate-900"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-3 rounded-lg"
          >
            Sign In
          </button>
        </form>

        <p className="text-center text-xs text-slate-400 mt-8">
          Authorized personnel only
        </p>
      </div>
    </main>
  );
}
