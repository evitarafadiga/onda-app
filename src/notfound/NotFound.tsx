import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="relative flex items-center justify-center min-h-screen w-full overflow-hidden bg-brand-blue">
      {/* Content */}
      <div className="relative z-10 w-full max-w-sm px-6 text-center">
      <h1 className="text-3xl font-bold tracking-tight">404</h1>
        <h2 className="text-xl font-normal text-white mb-6 tracking-tight">Oops! Not Found</h2>
        <p className="text-white/70 font-light mb-10 leading-relaxed">
          The content you are looking for does not exist or has been moved.
        </p>
        
        <Button 
          onClick={() => navigate(-1)}
          className="w-full bg-white text-brand-blue hover:bg-white/90 font-semibold h-14 text-lg rounded-md shadow-lg"
        >
          Back
        </Button>
      </div>
    </div>
  );
}
