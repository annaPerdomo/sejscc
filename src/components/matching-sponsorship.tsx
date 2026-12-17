type MatchingSponsorshipProps = {
  email: string;
  copy: {
    title: string;
    body: string;
    cta: string;
    emailSubject: string;
  };
};

export function MatchingSponsorship({ email, copy }: MatchingSponsorshipProps) {
  return (
    <div className="mt-10">
      <h3 className="font-display text-lg font-semibold text-ink">{copy.title}</h3>
      <p className="mt-2 text-base leading-relaxed text-ink-soft">{copy.body}</p>
      <a
        href={`mailto:${email}?subject=${encodeURIComponent(copy.emailSubject)}`}
        className="link-arrow mt-3 inline-flex min-h-11 items-center text-base font-semibold text-indigo hover:text-indigo-deep"
      >
        {copy.cta}
      </a>
    </div>
  );
}
