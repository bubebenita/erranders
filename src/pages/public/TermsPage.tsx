import { Link } from 'react-router-dom'

const sections = [
  {
    title: '1. Introduction',
    paragraphs: [
      'Errandas is a student-focused digital marketplace designed to make everyday life easier, create earning opportunities and help campus businesses reach more customers. The platform initially serves the Federal University of Technology, Owerri (FUTO) community and surrounding areas.',
      'These Terms and Conditions govern your access to and use of the Errandas website, mobile application and related services. Once finalised and brought into effect, they will form the agreement governing your use of Errandas. This version is a draft for review and is not yet the final effective legal agreement.',
    ],
  },
  {
    title: '2. Eligibility and accounts',
    paragraphs: [
      'Errandas is primarily intended for students. Selected services may also be made available to non-students, subject to eligibility and verification requirements. Users under 18 may use Errandas only where a parent or legal guardian has provided any consent required by applicable law and the platform onboarding process. A parent or guardian may be required to supervise or approve account activity and transactions. Errandas may restrict minors from particular tasks, transactions, communications or features, and may request age or guardian verification. The minimum age and safeguards for each feature remain subject to legal review before launch.',
      'You must provide accurate, complete and current information, use your own account, keep your login credentials secure and promptly notify Errandas if you suspect unauthorised access. You are responsible for activity carried out through your account, except where applicable law provides otherwise.',
    ],
  },
  {
    title: '3. Platform roles',
    paragraphs: [
      'Customers use Errandas to post errands, request assistance or purchase products and services. Customers must provide clear instructions, accurate locations, a proposed budget and any other information reasonably needed to fulfil a request.',
      'Taskers accept and complete errands in exchange for payment. Taskers must only accept work they can reasonably complete, follow agreed instructions, communicate honestly, treat people and property with care and accurately confirm completion.',
      'Vendors create storefronts to advertise and offer products or services. Vendors are responsible for truthful descriptions, accurate prices and availability, fulfilling confirmed orders and complying with applicable laws.',
      'One account may support more than one role where those features are available. Each user remains responsible for complying with the requirements of every role they use.',
    ],
  },
  {
    title: '4. Verification and approval',
    paragraphs: [
      'Errandas may request student identification, photographs, institutional details or other information to verify identity, student status, tasker eligibility or a business. Submitted information must be genuine and belong to the person submitting it.',
      'Submitting an application does not guarantee approval. Errandas may approve, reject, pause or request further information for an application. A verification badge only confirms completion of the applicable Errandas verification process; it is not a guarantee of a person’s character, qualifications or future conduct.',
      'Vendor storefronts may require administrative approval before becoming publicly visible. Users must not misrepresent their verification or approval status.',
    ],
  },
  {
    title: '5. Posting and accepting errands',
    paragraphs: [
      'Customers may post errands with the details requested by the platform, including a description, category, proposed budget, location and timing. Depending on available features, customers may browse taskers, invite a particular tasker or receive applications.',
      'Taskers should review an errand’s description, budget, location, deadline and requirements before accepting it. An application is not an acceptance. An errand is accepted when the platform records or otherwise confirms acceptance.',
      'Customers and taskers must agree to material changes before proceeding. Errands must not involve illegal, dangerous or prohibited activity. Errandas may remove or restrict requests that breach these Terms or applicable law.',
    ],
  },
  {
    title: '6. Budgets, payments and fees',
    paragraphs: [
      'Customers generally propose the amount they are willing to pay for an errand. Taskers may decide whether to accept an errand based on its budget and requirements. Any platform fee or payment-provider charge applicable to a transaction will be disclosed before the payment is confirmed.',
      'Payments may be processed by third-party providers integrated with Errandas and, where enabled, may also be made directly between users. The payment method available for a transaction and any applicable charges must be disclosed or agreed before the transaction proceeds. Users must provide accurate payment information and comply with the provider’s applicable terms.',
      'Only payments completed through an Errandas-supported payment flow are subject to the platform’s stated payment-holding, release and dispute procedures. Direct payments made outside that flow are not held by Errandas and are not covered by any Errandas escrow or payment-protection representation. Users choosing direct payment should understand that Errandas may have limited ability to reverse, recover or verify those funds. Errandas will only describe a transaction as escrow-protected where the actual payment arrangement supports that description.',
      'Errandas may delay or review a transaction where reasonably necessary to investigate suspected fraud, a disputed transaction, suspicious activity or a payment-provider restriction. Users must not bypass applicable platform payment requirements.',
    ],
  },
  {
    title: '7. Completion and disputes',
    paragraphs: [
      'Taskers must complete accepted errands according to the agreed instructions and timeline. Customers should review completed work promptly and use the platform’s available process to confirm completion or report a problem.',
      'Errandas may consider messages, confirmations, photographs and other relevant information when reviewing a complaint. Users must not submit false completion confirmations or fabricate evidence.',
      'Payment release, refunds and reversals remain subject to the payment arrangement, the applicable provider’s process, the Errandas Refund and Cancellation Policy and applicable law. If no review period or process is displayed, contact Errandas support rather than assuming a payment outcome.',
    ],
  },
  {
    title: '8. Vendors and storefronts',
    paragraphs: [
      'Vendors are responsible for the legality, safety, quality, pricing, availability and fulfilment of their products and services. Vendors must not advertise illegal, counterfeit, stolen, unsafe or otherwise prohibited goods or services.',
      'Errandas may offer paid promotional placements, featured storefronts or advertising opportunities. Applicable fees and conditions will be disclosed before purchase. Errandas may reject, suspend or remove a storefront that misleads customers, breaches these Terms or creates a risk to the community.',
    ],
  },
  {
    title: '9. Cancellations, refunds and complaints',
    paragraphs: [
      'Customers, taskers and vendors must follow the cancellation and complaint procedures displayed on the platform. Refund eligibility may depend on the circumstances, including whether work has started, been partially completed, completed or cancelled.',
      'Users should report problems promptly and provide relevant information. Errandas may request explanations from the parties and review available evidence. Refunds, reversals and payment releases are subject to the applicable payment provider and mandatory legal requirements.',
      'The separate Errandas Refund and Cancellation Policy will provide further details. Nothing in these Terms removes consumer rights that cannot lawfully be excluded.',
    ],
  },
  {
    title: '10. User conduct and prohibited activities',
    paragraphs: [
      'You must not use Errandas for unlawful activity; submit false identities or documents; defraud, threaten, harass or intimidate users; publish fake reviews or misleading advertisements; manipulate payments, ratings or platform features; access another account without permission; interfere with platform security; upload malicious content; misuse personal information; arrange dangerous or prohibited errands; or circumvent applicable platform fees.',
      'Errandas may investigate reports and take proportionate action where a user breaches these Terms or creates a safety, legal or security risk.',
    ],
  },
  {
    title: '11. Safety and personal responsibility',
    paragraphs: [
      'Users should exercise reasonable care when interacting with people they meet through Errandas. Share only the personal information needed for an errand, agree on safe meeting and delivery arrangements and do not accept work that appears dangerous, unlawful or beyond your abilities.',
      'Report suspicious behaviour, harassment, fraud or safety concerns through the official support channels. Errandas may restrict activities that create a reasonable safety concern.',
    ],
  },
  {
    title: '12. Ratings, reviews and content',
    paragraphs: [
      'Users are responsible for content they submit, including ratings, reviews, photographs and descriptions. Content must be honest, relevant, lawful and based on genuine interactions. Do not submit abusive, defamatory, discriminatory, fraudulent or misleading content.',
      'You retain ownership of content you create. By submitting it, you grant Errandas a non-exclusive, worldwide, royalty-free licence to host, display and use it as reasonably necessary to operate, improve and promote the platform. Errandas may remove content that breaches these Terms or applicable law.',
    ],
  },
  {
    title: '13. Privacy and personal information',
    paragraphs: [
      'Errandas may process information needed to create accounts, verify users, facilitate errands, operate storefronts, process payments, provide support and improve the platform. This may include contact details, account information, location information, verification documents, photographs and transaction records.',
      'Personal information will be handled in accordance with the Errandas Privacy Policy and applicable Nigerian data protection law. Users must not misuse personal information obtained through the platform.',
    ],
  },
  {
    title: '14. Platform availability and changes',
    paragraphs: [
      'Errandas aims to provide a reliable service but does not guarantee uninterrupted or error-free availability. The platform may be unavailable because of maintenance, technical issues, security incidents or circumstances outside its reasonable control.',
      'Errandas may introduce, modify, suspend or discontinue features where reasonably necessary. We may update these Terms and will communicate material changes through the platform or another appropriate channel. Updated Terms take effect on the stated effective date, subject to applicable law.',
    ],
  },
  {
    title: '15. Relationship between Errandas and users',
    paragraphs: [
      'Errandas provides a digital platform connecting customers, taskers and vendors. Unless a separate written agreement says otherwise, taskers and vendors operate independently and are not employees, agents, partners or representatives of Errandas.',
      'Users are responsible for their own agreements, conduct and obligations when dealing with one another. This section does not exclude responsibilities that applicable law places directly on Errandas.',
    ],
  },
  {
    title: '16. Liability',
    paragraphs: [
      'To the extent permitted by applicable law, Errandas is not liable for indirect or consequential losses arising from use of the platform, or for the independent conduct of customers, taskers or vendors except where the law makes Errandas responsible.',
      'Errandas does not guarantee the quality, safety, legality or suitability of products, services or errands offered by independent users. Nothing in these Terms excludes or limits liability where doing so is prohibited by law.',
    ],
  },
  {
    title: '17. Suspension and account closure',
    paragraphs: [
      'You may stop using Errandas and request account closure through available account settings or official support. Errandas may restrict, suspend or terminate an account for breach of these Terms, false information, fraud, unlawful activity, safety or security risks, repeated abuse or where required by law or a payment provider.',
      'Where appropriate, Errandas may provide notice and an opportunity to respond. Account closure does not automatically cancel outstanding payment obligations or unresolved disputes. Personal information will be handled in accordance with applicable law and the Privacy Policy.',
    ],
  },
  {
    title: '18. Intellectual property and third-party services',
    paragraphs: [
      'The Errandas name, logo, branding, platform design, software and original platform content belong to Errandas or its licensors. You may not copy, modify, distribute, reverse engineer or commercially exploit them without permission, except where applicable law allows.',
      'Errandas may integrate third-party services such as payment processors, mapping, hosting and notification providers. Those services may have their own terms and privacy policies. Their independent operation is outside Errandas’ control, subject to responsibilities imposed by law or contract.',
    ],
  },
  {
    title: '19. Governing law and disputes',
    paragraphs: [
      'These Terms are governed by the laws of the Federal Republic of Nigeria. Users are encouraged to contact Errandas support first so complaints can be considered through the platform’s support process.',
      'If a dispute cannot be resolved, the parties may pursue remedies available under Nigerian law before a competent court or authority. Nothing in these Terms prevents a user from exercising a statutory right or making a complaint to a relevant regulator.',
    ],
  },
  {
    title: '20. General provisions and contact',
    paragraphs: [
      'If any part of these Terms is found invalid or unenforceable, the remaining provisions continue to apply to the extent permitted by law. A failure to enforce a provision is not a waiver of the right to enforce it later. These Terms and the policies referenced in them govern your use of Errandas, subject to any separate written agreement that applies to a particular service.',
      'For questions, complaints or reports, use the support channel once it is made available in Errandas. No public support email has been provided yet. The operator’s legal name and a working support contact must be added before these Terms become effective.',
    ],
  },
]

export default function TermsPage() {
  return (
    <main data-theme-scope="legal" className="min-h-screen bg-[var(--canvas)] text-[var(--ink)]">
      <header className="border-b border-[var(--line)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5 sm:px-8">
          <Link to="/" className="inline-flex items-center" aria-label="Errandas home">
            <img src="/errandas-logo.svg" alt="Errandas" className="brand-logo h-9 w-auto max-w-[160px]" />
          </Link>
          <Link to="/" className="text-sm font-semibold text-[var(--brand)] transition hover:text-[var(--accent)]">
            Back to home
          </Link>
        </div>
      </header>

      <article className="mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-16">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">The rules of the platform</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">Terms &amp; Conditions</h1>
        <p className="mt-4 text-sm text-[var(--muted)]">Draft for review · Last updated: 2 December 2026</p>
        <div className="mt-8 rounded-2xl border border-[var(--line)] bg-[var(--surface-muted)] p-5 text-sm leading-7 text-[var(--ink)]">
          Errandas is built primarily for students, starting with the FUTO community. These Terms explain the responsibilities of customers, taskers and vendors when using the platform.<br />
        </div>

        <div className="mt-4 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 text-sm leading-7 text-[var(--ink)]"><strong>Draft notice:</strong> Errandas business registration is in progress. The operator’s full legal identity, effective date and a working support contact must be added before these Terms become effective. A Nigerian lawyer should review the final document, especially the provisions concerning users under 18 and payments made directly between users.</div>\n\n        <nav aria-label="Terms sections" className="mt-10 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-7">
          <h2 className="text-base font-semibold">On this page</h2>
          <ol className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
            {sections.map((section, index) => (
              <li key={section.title}>
                <a className="text-[var(--brand)] hover:underline" href={`#section-${index + 1}`}>
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-12 space-y-10">
          {sections.map((section, index) => (
            <section id={`section-${index + 1}`} key={section.title} className="scroll-mt-8">
              <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{section.title}</h2>
              <div className="mt-4 space-y-4 text-sm leading-7 text-[var(--muted)] sm:text-base">
                {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-14 border-t border-[var(--line)] pt-7 text-sm text-[var(--muted)]">
          This draft is published for review only. Do not treat it as the final effective Terms & Conditions until Errandas has supplied its legal operator details, a working support contact and an effective date, and completed legal review.
        </div>
      </article>

      <footer className="border-t border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-6 text-xs text-[var(--muted)] sm:px-8">
          <span>© {new Date().getFullYear()} Errandas</span>
          <Link to="/" className="font-semibold text-[var(--brand)] hover:underline">Return to Errandas</Link>
        </div>
      </footer>
    </main>
  )
}
