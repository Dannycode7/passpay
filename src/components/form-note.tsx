/** Résultat d'un formulaire, annoncé aussi aux lecteurs d'écran. */
export const FormNote = ({ error, done }: { error?: string; done?: string }) => (
  <div aria-live="polite">
    {error && (
      <p role="alert" className="mt-5 bg-[#17130a] p-4 font-medium text-white">
        {error}
      </p>
    )}
    {!error && done && <p className="mt-5 font-bold">{done}</p>}
  </div>
);
