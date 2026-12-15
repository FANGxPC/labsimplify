import { ShieldCheck } from 'lucide-react';

export function Notice() {
  return (
    <div className="privacy-note" role="note">
      <ShieldCheck aria-hidden="true" size={17} strokeWidth={1.8} />
      <span>Your report stays in this browser. Nothing is saved to an account.</span>
    </div>
  );
}
