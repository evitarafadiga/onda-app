import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="relative flex items-center justify-center min-h-screen w-full overflow-hidden bg-brand-blue">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 bg-cashless bg-cover bg-center bg-no-repeat"></div>
      <div className="absolute inset-0 bg-brand-blue/80 backdrop-blur-[2px]"></div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-sm px-6 text-center">
        <h1 className="text-6xl font-light text-white mb-2 italic opacity-90">404</h1>
        <h2 className="text-xl font-normal text-white mb-6 tracking-tight">Ops! Página não encontrada</h2>
        <p className="text-white/70 font-light mb-10 leading-relaxed">
          O conteúdo que você está procurando não existe ou foi movido.
        </p>
        
        <Button 
          onClick={() => navigate(-1)}
          className="w-full bg-white text-brand-blue hover:bg-white/90 font-semibold h-14 text-lg rounded-md shadow-lg"
        >
          voltar
        </Button>
      </div>
    </div>
  );
}
