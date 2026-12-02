import { Link } from 'react-router-dom'

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#F5F5F0] px-5 py-12">
      <article className="mx-auto max-w-3xl border border-[#DFE2D9] bg-white p-7 shadow-sm sm:p-10">
        <Link to="/" className="text-2xl font-bold tracking-tight text-[#252925]">errandas<span className="text-[#78916A]">.</span></Link>
        <p className="mt-10 text-xs font-bold uppercase tracking-[0.16em] text-[#78916A]">Last updated: 3 December 2026</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#252925]">Terms and Conditions</h1>
        <p className="mt-4 leading-7 text-[#596159]">These terms explain the basic rules for using Errandas. By creating an account or using the platform, you agree to follow them. If you do not agree, do not create an account or use the service.</p>

        <div className="mt-8 space-y-7 text-sm leading-7 text-[#596159]">
          <section>
            <h2 className="text-lg font-semibold text-[#252925]">1. The platform</h2>
            <p>Errandas connects users who need help with errands to people who may be willing to complete them, and provides a space for campus businesses to present their products and services. Errandas facilitates discovery and coordination; users remain responsible for the accuracy of their listings, requests and communications.</p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-[#252925]">2. Eligibility and accounts</h2>
            <p>You must provide accurate account information, keep your login credentials private and use only accounts you are authorised to access. You are responsible for activity carried out through your account. Do not impersonate another person or create an account for fraudulent purposes.</p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-[#252925]">3. User conduct</h2>
            <p>Do not use Errandas to threaten, harass, defraud or discriminate against others, post unlawful or misleading content, or request or offer prohibited services. Treat other users respectfully and communicate clearly about task details, prices, timing and expectations.</p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-[#252925]">4. Errands, services and payments</h2>
            <p>Users must agree on the scope, budget and completion requirements before a task begins. Do not mark work as completed unless it has been completed. Where payment features are enabled, payment handling, fees, refunds and disputes are subject to the payment terms shown in the relevant flow. Never share your password, payment PIN or one-time verification code.</p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-[#252925]">5. Vendors and listings</h2>
            <p>Business owners are responsible for the legality, quality, availability and accurate description of the products and services they list. Errandas may review, restrict or remove listings and may require verification before a storefront is made public.</p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-[#252925]">6. Safety and disputes</h2>
            <p>Use reasonable care when meeting other users or arranging a task. Report suspicious behaviour, unsafe requests or disputes through the available support channels. Errandas may review reports and take proportionate action, including limiting or suspending accounts.</p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-[#252925]">7. Availability and changes</h2>
            <p>Features may change as Errandas is developed. We may temporarily suspend parts of the service for maintenance, security or operational reasons. We will update these terms when material changes are made and show the applicable version during account registration.</p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-[#252925]">8. Contact</h2>
            <p>For questions or reports about these terms, use the support or contact channel provided within Errandas.</p>
          </section>
        </div>

        <div className="mt-10 border-t border-[#EEF0EA] pt-6">
          <Link to="/signup" className="inline-flex rounded-lg bg-[#31545A] px-5 py-3 text-sm font-semibold text-white">Back to create account</Link>
        </div>
      </article>
    </main>
  )
}
