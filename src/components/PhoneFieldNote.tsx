import { Phone } from 'lucide-react';

export const PHONE_FIELD_NOTE =
  "We'll call to discuss your financing options — no obligation, no spam.";

interface Props {
  /** Passed to the phone input's aria-describedby so screen readers announce it with the field. */
  id?: string;
  className?: string;
}

/** Reassurance shown beside every phone field: what the number is used for. */
const PhoneFieldNote = ({ id, className = 'text-muted-foreground' }: Props) => (
  <p id={id} className={`flex items-start gap-1.5 text-xs leading-relaxed ${className}`}>
    <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
    <span>{PHONE_FIELD_NOTE}</span>
  </p>
);

export default PhoneFieldNote;
