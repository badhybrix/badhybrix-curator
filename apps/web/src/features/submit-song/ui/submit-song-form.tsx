// apps/web/src/features/submit-song/ui/submit-song-form.tsx
// @file: Aparato de UI para el Formulario de Envío de Canción.
// @description: Componente de React que presenta el formulario y maneja
//               la interacción del usuario, delegando la lógica al hook `useSubmitSong`.
// @version: 1.0.0
// @author: L.I.A Legacy

'use client';

import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form'; // Usaremos react-hook-form para una gestión de formularios robusta.
import { zodResolver } from '@hookform/resolvers/zod'; // Integración con Zod.
import { useSubmitSong } from '../model/use-submit-song';

// Contratos (repetidos aquí para claridad, pero podrían importarse)
const FormInputSchema = z.object({ trackUrl: z.string().url('Please enter a valid Spotify URL.') });
type FormInput = z.infer<typeof FormInputSchema>;

// Componentes Atómicos (Aún no los hemos creado, pero así se usarían)
// import { Button } from '@/ui/button';
// import { Input } from '@/ui/input';
// import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/ui/form';
// import { Alert, AlertDescription, AlertTitle } from '@/ui/alert';

/**
 * @component SubmitSongForm
 * @description Proporciona la interfaz de usuario para que un artista envíe su canción.
 */
export function SubmitSongForm(): JSX.Element {
  const t = useTranslations('SubmitSongForm'); // (Asumimos que existe en en.json)
  const { isLoading, error: apiError, submitSong } = useSubmitSong();

  const form = useForm<FormInput>({
    resolver: zodResolver(FormInputSchema),
    defaultValues: {
      trackUrl: '',
    },
  });

  const onSubmit = async (data: FormInput) => {
    const result = await submitSong(data);
    if (result.isOk()) {
      // Éxito: Resetear el formulario y quizás mostrar un mensaje de éxito.
      form.reset();
      // idealmente, usaríamos un sistema de "toasts" para notificaciones no intrusivas.
      alert('Song submitted successfully!');
    }
  };

  return (
    // <Form {...form}>
    //   <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
    //     <FormField
    //       control={form.control}
    //       name="trackUrl"
    //       render={({ field }) => (
    //         <FormItem>
    //           <FormLabel>{t('trackUrlLabel')}</FormLabel>
    //           <FormControl>
    //             <Input placeholder={t('trackUrlPlaceholder')} {...field} />
    //           </FormControl>
    //           <FormMessage />
    //         </FormItem>
    //       )}
    //     />
    //
    //     {apiError && (
    //       <Alert variant="destructive">
    //         <AlertTitle>{t('submissionErrorTitle')}</AlertTitle>
    //         <AlertDescription>{apiError}</AlertDescription>
    //       </Alert>
    //     )}
    //
    //     <Button type="submit" disabled={isLoading}>
    //       {isLoading ? t('submittingButton') : t('submitButton')}
    //     </Button>
    //   </form>
    // </Form>
    <form onSubmit={form.handleSubmit(onSubmit)} style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
      <div>
        <label htmlFor="trackUrl">Spotify Track URL</label>
        <input
          id="trackUrl"
          placeholder="https://open.spotify.com/track/..."
          {...form.register('trackUrl')}
          style={{width: '100%', padding: '0.5rem', marginTop: '0.5rem'}}
        />
        {form.formState.errors.trackUrl && <p style={{color: 'red'}}>{form.formState.errors.trackUrl.message}</p>}
      </div>

      {apiError && (
        <div style={{color: 'red', border: '1px solid red', padding: '1rem'}}>
          <h4>Submission Error</h4>
          <p>{apiError}</p>
        </div>
      )}

      <button type="submit" disabled={isLoading} style={{padding: '0.75rem'}}>
        {isLoading ? 'Submitting...' : 'Submit Song'}
      </button>
    </form>
  );
}
