import type { ReactNode } from 'react';
import { ArrowLeft, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface FormPageProps {
  icon: LucideIcon;
  title: string;
  description: string;
  onBack: () => void;
  children: ReactNode;
}

// Marco de las pantallas de crear/editar, igual al de FormFallas y FormMantenimientos.
export function FormPage({ icon: Icon, title, description, onBack, children }: FormPageProps) {
  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Button
            variant="outline"
            onClick={onBack}
            className="border-gray-300 text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver
          </Button>
        </div>

        <Card className="shadow-xl border-gray-200 dark:border-gray-700 dark:bg-gray-800">
          <CardHeader className="bg-white border-b border-gray-200 dark:bg-gray-800 dark:border-gray-700">
            <CardTitle className="text-2xl flex items-center text-gray-800 dark:text-white">
              <Icon className="w-8 h-8 mr-3 text-icon-strong" />
              {title}
            </CardTitle>
            <CardDescription className="text-gray-500 dark:text-gray-400 text-sm mt-2">{description}</CardDescription>
          </CardHeader>
          <CardContent className="p-6 lg:p-8">{children}</CardContent>
        </Card>
      </div>
    </div>
  );
}
