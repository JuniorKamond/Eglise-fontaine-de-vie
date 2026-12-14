"use client";

import { useState } from "react";
import { ArrowRight, CalendarDays, Loader2 } from "lucide-react";
import { config } from "@/config";
import { submitPastorMeeting, type PastorMeetingData } from "@/lib/submit";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Field } from "./Field";
import { FormSuccess } from "./FormSuccess";

type Errors = Partial<Record<keyof PastorMeetingData | "form", string>>;

const JOURS: readonly ("Mardi" | "Mercredi")[] = ["Mardi", "Mercredi"];

const validate = (d: PastorMeetingData): Errors => {
  const e: Errors = {};
  if (!d.prenom.trim()) e.prenom = "Indiquez votre prénom.";
  if (!d.nom.trim()) e.nom = "Indiquez votre nom.";
  if (!/^\S+@\S+\.\S+$/.test(d.email)) e.email = "Indiquez une adresse email valide, par exemple jean@exemple.com.";
  if (d.telephone.replace(/\D/g, "").length < 8) e.telephone = "Indiquez un numéro de téléphone (8 chiffres minimum).";
  return e;
};

/** Formulaire de prise de rendez-vous pour rencontrer le Pasteur (mardi ou mercredi) */
export function PastorMeetingForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [emailSent, setEmailSent] = useState(true);
  const [jour, setJour] = useState<"Mardi" | "Mercredi">("Mardi");
  const [errors, setErrors] = useState<Errors>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data: PastorMeetingData = {
      nom: String(fd.get("nom") ?? "").trim(),
      prenom: String(fd.get("prenom") ?? "").trim(),
      email: String(fd.get("email") ?? "").trim(),
      telephone: String(fd.get("telephone") ?? "").trim(),
      jour,
      objet: String(fd.get("objet") ?? "").trim(),
    };
    const v = validate(data);
    setErrors(v);
    if (Object.keys(v).length) {
      e.currentTarget.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
      return;
    }
    setStatus("sending");
    try {
      const result = await submitPastorMeeting(data);
      setEmailSent(result.emailSent);
      setStatus("sent");
    } catch (err: unknown) {
      console.error("Erreur formulaire rendez-vous :", err);
      const errObj = err as { text?: string; message?: string };
      const detail = errObj?.text || errObj?.message;
      setErrors({
        form: detail
          ? `L'envoi n'a pas abouti : ${detail}. Vérifiez votre connexion ou appelez-nous au ${config.contact.telephone}.`
          : `L'envoi n'a pas abouti. Vérifiez votre connexion et réessayez, ou appelez-nous au ${config.contact.telephone}.`,
      });
      setStatus("idle");
    }
  }

  if (status === "sent")
    return (
      <FormSuccess title={emailSent ? "Demande envoyée !" : "Demande enregistrée"} action={<Button href="/" variant="contourNuit">Retour au site</Button>}>
        {emailSent ? (
          <p>
            Votre demande de rencontre avec le {config.pasteur.nom} (jour souhaité : <strong>{jour}</strong>) a bien été transmise à la coordination. Vous serez recontacté(e) très bientôt pour confirmer votre créneau.
          </p>
        ) : (
          <p role="alert">
            Votre demande a bien été enregistrée, mais la notification par e-mail n'a pas pu être envoyée. Inutile de renvoyer le formulaire ; notre équipe vous contactera rapidement.
          </p>
        )}
      </FormSuccess>
    );

  const sending = status === "sending";
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <div>
        <span className="mb-2 flex items-center gap-2 text-[0.95rem] font-medium text-encre">
          <CalendarDays size={17} className="text-or-fonce" aria-hidden />
          Jour de rencontre souhaité
        </span>
        <div role="radiogroup" aria-label="Jour de rencontre souhaité" className="grid grid-cols-2 gap-3">
          {JOURS.map((j) => {
            const active = jour === j;
            return (
              <button
                key={j}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={sending}
                onClick={() => setJour(j)}
                className={cn(
                  "flex h-14 items-center justify-center rounded-lg border text-base font-medium transition-all",
                  active
                    ? "border-nuit bg-nuit text-white shadow-sm"
                    : "border-trait bg-white text-encre hover:border-nuit/50 hover:bg-calcaire/40",
                )}
              >
                {j}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-meta text-brume">{config.horaires.reception}</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Prénom" name="prenom" autoComplete="given-name" placeholder="Jean" error={errors.prenom} disabled={sending} required />
        <Field label="Nom" name="nom" autoComplete="family-name" placeholder="Kouassi" error={errors.nom} disabled={sending} required />
      </div>
      <Field label="Téléphone" name="telephone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+225 07 00 00 00 00" error={errors.telephone} disabled={sending} required />
      <Field label="Email" name="email" type="email" inputMode="email" autoComplete="email" placeholder="jean@exemple.com" error={errors.email} disabled={sending} required />
      <Field as="textarea" label="Objet de la rencontre" name="objet" optional placeholder="Ex : Entretien pastoral, conseil, prière, accompagnement…" rows={3} disabled={sending} />

      {errors.form && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-meta text-red-800">{errors.form}</p>}

      <Button type="submit" variant="nuit" className="w-full sm:w-auto" disabled={sending}
        icon={sending ? <Loader2 size={18} className="animate-spin" /> : <ArrowRight size={18} strokeWidth={1.75} />}>
        {sending ? "Envoi en cours…" : "Demander un rendez-vous"}
      </Button>
    </form>
  );
}
