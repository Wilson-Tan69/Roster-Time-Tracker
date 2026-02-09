import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md text-center shadow-xl border-0">
        <CardContent className="pt-12 pb-12">
          <div className="mb-6 flex justify-center">
            <div className="h-24 w-24 bg-red-50 rounded-full flex items-center justify-center">
              <AlertCircle className="h-12 w-12 text-red-500" />
            </div>
          </div>
          <h1 className="text-3xl font-display font-bold text-slate-900 mb-2">404 Page Not Found</h1>
          <p className="text-slate-500 mb-8 max-w-xs mx-auto">
            The page you are looking for doesn't exist or has been moved.
          </p>
          <Link href="/" className="inline-flex items-center justify-center rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background bg-slate-900 text-white hover:bg-slate-800 h-11 px-8">
            Return Home
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
