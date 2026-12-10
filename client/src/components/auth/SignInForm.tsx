import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/useAuth";

// Componentes shadcn
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

// Iconos
import { Eye, EyeOff, Lock, User } from "lucide-react";

export default function SignInForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    usuario: '',
    contrasena: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, authState, clearError } = useAuth();
  const navigate = useNavigate();
  // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing -- se mantiene || para tratar "" como vacio
  const displayError = error || authState.error || '';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
    clearError();
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!formData.usuario.trim() || !formData.contrasena.trim()) {
      setError('Por favor complete todos los campos');
      return;
    }

    setLoading(true);
    setError('');
    clearError();

    try {
      const result = await login(formData.usuario, formData.contrasena);
      if (result.ok) {
        void navigate('/', { replace: true });
      } else {
        const raw = typeof result.message === 'string' ? result.message : '';
        setError(raw.trim() || 'Credenciales incorrectas');
      }
    } catch {
      setError('No se pudo conectar. Verifique la red o intente más tarde.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted flex flex-col items-center justify-center px-4">
      {/* Fondo con patrón sutil (opcional, puedes eliminarlo si prefieres) */}
      <div className="absolute inset-0 bg-grid-slate-200 dark:bg-grid-slate-800 [mask-image:linear-gradient(0deg,transparent,black)] pointer-events-none" />
      
      {/* Contenido - completamente libre sobre el fondo */}
      <div className="relative w-full max-w-md">
        {/* Título */}
        <div className="text-center mb-8">
          <img
            src="/logo-completo.png"
            alt="INFOANAV - Sistema de Gestión"
            width="474"
            height="512"
            className="mx-auto h-40 w-auto mb-4 rounded-md bg-white p-2"
          />
          <p className="text-muted-foreground">
            Ingresa tus credenciales para acceder al sistema
          </p>
        </div>

        {displayError && (
          <Alert variant="destructive" className="mb-6" data-testid="signin-error">
            <AlertDescription>{displayError}</AlertDescription>
          </Alert>
        )}

        {/* Formulario - sin contenedor, solo los inputs */}
        <form onSubmit={(e) => { void handleSubmit(e); }} className="space-y-6">
          {/* Campo Usuario */}
          <div className="space-y-2">
            <Label htmlFor="usuario" className="text-sm font-medium text-foreground">
              Usuario
            </Label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 h-5 w-5 text-icon" />
              <Input
                id="usuario"
                name="usuario"
                type="text"
                placeholder="Ingrese su usuario"
                value={formData.usuario}
                onChange={handleChange}
                disabled={loading}
                required
                className="pl-10 h-12 border-border focus:border-primary focus:ring-primary transition-all bg-card text-foreground"
              />
            </div>
          </div>

          {/* Campo Contraseña */}
          <div className="space-y-2">
            <Label htmlFor="contrasena" className="text-sm font-medium text-foreground">
              Contraseña
            </Label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-5 w-5 text-icon" />
              <Input
                id="contrasena"
                name="contrasena"
                type={showPassword ? "text" : "password"}
                placeholder="Ingrese su contraseña"
                value={formData.contrasena}
                onChange={handleChange}
                disabled={loading}
                required
                className="pl-10 pr-10 h-12 border-border focus:border-primary focus:ring-primary transition-all bg-card text-foreground"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-icon hover:text-icon-strong"
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
            <div className="flex justify-end">
              <Link to="/recuperar" className="text-sm text-brand-500 hover:underline dark:text-brand-300">
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
          </div>

          {/* Botón de submit */}
          <Button 
            type="submit"
            className="w-full h-12 text-base font-medium bg-gradient-to-r from-brand-500 to-brand-400 hover:from-brand-600 hover:to-brand-500 transition-all duration-300 shadow-lg hover:shadow-xl"
            disabled={loading}
          >
            {loading ? (
              <div className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Iniciando sesión...
              </div>
            ) : (
              'Iniciar Sesión'
            )}
          </Button>
        </form>

        {/* Línea decorativa */}
        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border"></div>
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-gradient-to-br from-background to-muted px-2 text-muted-foreground">
              Acceso al sistema
            </span>
          </div>
        </div>

        {/* Mensaje de contacto */}
        <p className="text-center text-sm text-muted-foreground">
          ¿Problemas para acceder? Contacta al administrador
        </p>

        {/* Versión del sistema */}
        <p className="text-center mt-6 text-xs text-muted-foreground">
          © 2026 InfoANAVDB - Todos los derechos reservados
        </p>

        <div className="mt-6 flex justify-center">
          <img
            src="/geocuba.png"
            alt="GEOCUBA Grupo Empresarial"
            width="400"
            height="192"
            className="h-10 w-auto rounded-md bg-white p-1"
          />
        </div>
      </div>
    </div>
  );
}
