import { LoginForm } from "../components/LoginForm";
import { Search, MapPin } from "lucide-react";

export function LoginPage() {
  return (
    <div className="login relative min-h-screen w-full flex flex-col items-center justify-center bg-payment bg-cover bg-center">
      {/* Dark Overlay for better contrast */}
      <div className="absolute inset-0 bg-black/10"></div>

      {/* Hero Logo / Title can go here if needed, but the reference shows its mostly the box */}
      <div className="z-10 w-full max-w-[340px] mt-24">
        <LoginForm />
      </div>

      {/* Bottom Icons Footer */}
      <div className="absolute bottom-8 left-0 w-full px-12 flex items-center justify-between text-white z-10">
        <MapPin size={24} className="opacity-80 hover:opacity-100 cursor-pointer" />
        <div className="flex flex-col items-center opacity-80 hover:opacity-100 cursor-pointer">
            
        </div>
        <Search size={24} className="opacity-80 hover:opacity-100 cursor-pointer" />
      </div>

      <div className="credits">
        Photography: "Payment" by <a href="https://www.flickr.com/photos/belpo/5522262573/">Belpo</a>
      </div>
    </div>
  );
}
