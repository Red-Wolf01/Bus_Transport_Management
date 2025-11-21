import { RegisterForm } from "@/components/auth/register-form"
import { Bus } from "lucide-react"

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Bus className="h-10 w-10 text-blue-600" />
            <h1 className="text-3xl font-bold text-blue-900">BusLine Tunisia</h1>
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Create Account</h2>
          <p className="text-gray-600">Register to book and manage your tickets</p>
        </div>

        <RegisterForm />

        <p className="text-center text-sm text-gray-600 mt-6">
          Already have an account?{" "}
          <a href="/login" className="text-blue-600 hover:underline font-medium">
            Login here
          </a>
        </p>
      </div>
    </div>
  )
}
