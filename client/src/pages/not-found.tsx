import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background">
      <div className="text-center space-y-6 p-8">
        <div className="h-24 w-24 bg-destructive/10 rounded-3xl flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="h-12 w-12 text-destructive" />
        </div>
        <h1 className="text-4xl font-bold font-display tracking-tight text-foreground">404 Page Not Found</h1>
        <p className="text-muted-foreground text-lg max-w-md mx-auto">
          The page you are looking for doesn't exist or has been moved.
        </p>

        <Link href="/">
          <Button size="lg" className="rounded-xl mt-4 shadow-lg shadow-primary/20">
            Return to Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}
