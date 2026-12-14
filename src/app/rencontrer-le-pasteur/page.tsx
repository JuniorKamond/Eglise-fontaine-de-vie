import type { Metadata } from "next";
import Image from "next/image";
import pastorPrayerImage from "@/assets/pastor-prayer.jpg";
import { config } from "@/config";
import { mapsLink } from "@/lib/content";
import { PastorMeetingForm } from "@/components/forms/PastorMeetingForm";

export const metadata: Metadata = {
  title: "Rencontrer le Pasteur",
  description: config.textes.rendezvous,
  alternates: { canonical: "/rencontrer-le-pasteur" },
};

export default function PastorMeetingPage() {
  return (
    <div className="grid min-h-[100svh] lg:grid-cols-2">
      {/* Panneau visuel : prière & informations pratiques de réception */}
      <aside className="relative isolate flex flex-col justify-end overflow-hidden bg-nuit-profond px-[clamp(1.25rem,5vw,3rem)] pb-12 pt-32 text-white lg:sticky lg:top-0 lg:h-[100svh] lg:pb-16">
        <Image src={pastorPrayerImage} alt="" fill priority placeholder="blur" sizes="(min-width: 1024px) 50vw, 100vw" className="-z-20 object-cover object-center opacity-55" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-nuit-profond via-nuit-profond/75 to-nuit-profond/30" />
        <p className="text-meta text-or">Entretien pastoral</p>
        <h1 className="mt-4 text-h1">Rencontrer le Pasteur</h1>
        <p className="mt-6 max-w-md text-lead text-white/75">{config.textes.rendezvous}</p>
        <dl className="mt-12 grid max-w-lg gap-6 border-t border-white/15 pt-8 text-meta sm:grid-cols-2">
          <div>
            <dt className="text-white/55">Jours de réception</dt>
            <dd className="mt-1 text-white">{config.horaires.reception}</dd>
            <dd className="mt-1 text-white/75">Culte : {config.horaires.culte}</dd>
          </div>
          <div>
            <dt className="text-white/55">Adresse</dt>
            <dd className="mt-1 text-white">{config.contact.adresse_courte}</dd>
            <dd className="mt-1"><a href={mapsLink} target="_blank" rel="noopener noreferrer" className="lien text-white">Voir l'itinéraire</a></dd>
          </div>
        </dl>
      </aside>

      <section aria-label="Formulaire de rendez-vous avec le Pasteur" className="flex items-center bg-white px-[clamp(1.25rem,5vw,3rem)] py-16 lg:py-32">
        <div className="mx-auto w-full max-w-lg">
          <PastorMeetingForm />
          <p className="mt-10 text-meta text-brume">
            Une urgence ou une question ? Appelez le <a href={`tel:${config.contact.telephone_lien}`} className="text-encre underline underline-offset-4">{config.contact.telephone}</a> ou écrivez sur <a href={config.contact.whatsapp} target="_blank" rel="noopener noreferrer" className="text-encre underline underline-offset-4">WhatsApp</a>.
          </p>
        </div>
      </section>
    </div>
  );
}
