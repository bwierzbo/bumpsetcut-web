import { Metadata } from "next";
import Header from "@/components/sections/Header";
import Footer from "@/components/sections/Footer";

export const metadata: Metadata = {
  title: "Privacy Policy - BumpSetCut",
  description:
    "Privacy Policy for BumpSetCut. Learn how we collect, use, and protect your information.",
};

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <section className="py-20 bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-sm border border-border p-8 sm:p-12">
            <h1 className="text-4xl font-bold text-secondary mb-2">
              Privacy Policy
            </h1>
            <p className="text-sm text-foreground-muted mb-8">
              Last Updated: January 1, 2027
            </p>
            <p className="text-foreground-muted leading-relaxed mb-6">
              BumpSetCut (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;) is
              committed to protecting your privacy. This Privacy Policy explains
              how we collect, use, disclose, and safeguard your information when
              you use our mobile application (the &quot;App&quot;).
            </p>
            <p className="text-foreground-muted leading-relaxed mb-8">
              Please read this Privacy Policy carefully. If you do not agree
              with the terms of this Privacy Policy, please do not access the
              App.
            </p>

            {/* Section 1 */}
            <h2 className="text-2xl font-bold text-secondary mt-10 mb-4">
              1. Information We Collect
            </h2>

            <h3 className="text-xl font-semibold text-secondary mt-6 mb-3">
              1.1 Personal Information You Provide
            </h3>
            <p className="text-foreground-muted leading-relaxed mb-4">
              When you use BumpSetCut, you may provide us with the following
              information:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground-muted mb-6">
              <li>
                <strong>Account Information:</strong> Email address, username,
                display name, and profile picture (via Sign in with Apple,
                Google sign-in, or email)
              </li>
              <li>
                <strong>User-Generated Content:</strong> Videos you upload,
                rally highlights you share, comments, captions, and other
                content you create
              </li>
              <li>
                <strong>Your Age Group:</strong> When you use an account we ask
                for your birthday. We work out your age group from it (under
                13, 13 to 17, or 18 and over) and do not keep the date. If you
                are 13 to 17 we also keep the first day of the month after your
                18th birthday, so the App knows when you become an adult. Nobody
                else sees your age group.
              </li>
              <li>
                <strong>Profile Information (optional):</strong> Bio, team, and
                the player details you choose to add: what you play, position,
                level, height, handedness, and Instagram handle
              </li>
              <li>
                <strong>Communication Data:</strong> Direct messages you send to
                other users, support requests, and feedback
              </li>
              <li>
                <strong>Location:</strong> A place you choose to tag on a
                highlight you post (optional). We don&apos;t track your
                device&apos;s location.
              </li>
              <li>
                <strong>Footage for Training (only if you say yes):</strong>{" "}
                Clips of the rallies the App finds in the videos you process,
                with what the detector saw in them, sent to us to improve
                detection. Section 1.4 says exactly what is sent and how to
                turn it off.
              </li>
            </ul>

            <h3 className="text-xl font-semibold text-secondary mt-6 mb-3">
              1.2 Automatically Collected Information
            </h3>
            <p className="text-foreground-muted leading-relaxed mb-4">
              When you use the App, we automatically collect certain
              information:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground-muted mb-6">
              <li>
                <strong>Your Stats:</strong> If you are signed in, how many
                rallies the App has found for you and how much time it has cut,
                saved to your account
              </li>
              <li>
                <strong>Details of Posted Rallies:</strong> When you post a
                rally, details of it such as its length and quality score
              </li>
              <li>
                <strong>Device Details With Training Clips:</strong> Your device
                model, iOS version, and app version, only with clips you agreed
                to share (section 1.4)
              </li>
              <li>
                <strong>Notification Address:</strong> If you allow
                notifications, the code Apple gives us to reach your device,
                which kinds of notification you turned off, and a record of
                the ones we sent about follows, comments and likes, so that
                you don&apos;t hear of the same thing twice in a day. We
                remove the code when you sign out, and all of it when you
                delete your account
              </li>
            </ul>
            <p className="text-foreground-muted leading-relaxed mb-6">
              The App has no analytics, advertising, or crash-reporting service
              in it. If you choose to share analytics with developers in your
              iPhone&apos;s settings, or send feedback through TestFlight, Apple
              passes crash reports and that feedback to us.
            </p>

            <h3 className="text-xl font-semibold text-secondary mt-6 mb-3">
              1.3 Information From Third Parties
            </h3>
            <ul className="list-disc pl-6 space-y-2 text-foreground-muted mb-6">
              <li>
                <strong>Apple Sign-In:</strong> We receive your Apple ID
                authentication token, email (if you choose to share it), and
                name from Apple
              </li>
              <li>
                <strong>Google Sign-In:</strong> If you sign in with Google, we
                receive your Google account email, name, and profile picture
              </li>
              <li>
                <strong>Supabase Backend:</strong> Our backend service provider
                processes and stores your data securely
              </li>
            </ul>

            <h3 className="text-xl font-semibold text-secondary mt-6 mb-3">
              1.4 Footage Shared to Improve Rally Detection
            </h3>
            <p className="text-foreground-muted leading-relaxed mb-4">
              <strong>Footage sharing is off until you say yes.</strong> The
              first-run tutorial asks you. You can turn it on or off at any time
              in Settings &rarr; Improve Detection &rarr; Contribute Training
              Clips. Before December 2026, test versions of the App turned it on
              by default outside the European Economic Area and the United
              Kingdom; if yours did, it stays on until you turn it off there.
            </p>
            <p className="text-foreground-muted leading-relaxed mb-4">
              While it is on, after the App processes a video it sends us:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground-muted mb-6">
              <li>
                Short video clips of the rallies it found, each with a couple
                of seconds before and after. If it found no rallies, a few
                short stretches of the video instead.
              </li>
              <li>
                What the detector saw in those clips (where it found the ball
                in each frame and how sure it was)
              </li>
              <li>
                Corrections you make: a rally you remove, trim, or report as a
                mistake, with the reason if you give one
              </li>
              <li>Your app version, iOS version, and device model</li>
            </ul>
            <p className="text-foreground-muted leading-relaxed mb-4">How this works:</p>
            <ul className="list-disc pl-6 space-y-2 text-foreground-muted mb-6">
              <li>
                Clips are sent on Wi-Fi only, never on cellular data, and only
                while you are signed in to an account and have given your
                birthday, and never from an account under 13. They are tied to
                your account.
              </li>
              <li>
                We use them only to train and test the App&apos;s rally and
                ball detection. People on our team watch the clips to label
                them.
              </li>
              <li>
                They are never posted, never shown to other users, never sold,
                and never used for advertising. They are kept in private
                storage with our backend provider (Supabase).
              </li>
              <li>
                Clips show whoever is in your video. If the people you record
                would not want that, turn sharing off.
              </li>
              <li>
                Turning sharing off stops further clips and deletes any still
                waiting on your device. It does not delete clips already sent.
              </li>
              <li>
                Deleting your account deletes your clips and their records
                from our servers. Clips we have already copied into a training
                set are removed when you ask: email{" "}
                <a
                  href="mailto:privacy@bumpsetcut.com"
                  className="text-primary hover:text-primary-dark underline"
                >
                  privacy@bumpsetcut.com
                </a>
                . A model that was already trained on a clip is not changed
                by removing the clip.
              </li>
            </ul>

            <h3 className="text-xl font-semibold text-secondary mt-6 mb-3">
              1.5 Launch Email List on Our Website
            </h3>
            <p className="text-foreground-muted leading-relaxed mb-4">
              Until the App is on the App Store, you can leave your email
              address at bumpsetcut.com to hear when it is out. This is separate
              from an account in the App.
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground-muted mb-6">
              <li>
                <strong>What we keep:</strong> your email address, the date you
                signed up, and which of our social media links brought you to
                the website (Instagram, TikTok, YouTube or Facebook), if one
                did. We use no tracking cookies for this.
              </li>
              <li>
                <strong>Why:</strong> to send you one email when the App is on
                the App Store. We use the list for nothing else, and we
                don&apos;t sell it. It is stored with our backend provider
                (Supabase), and the service that delivers the email gets your
                address only to deliver it.
              </li>
              <li>
                <strong>How long:</strong> we delete the list within 30 days
                after we send that email.
              </li>
              <li>
                <strong>Leaving sooner:</strong> email{" "}
                <a
                  href="mailto:privacy@bumpsetcut.com"
                  className="text-primary hover:text-primary-dark underline"
                >
                  privacy@bumpsetcut.com
                </a>{" "}
                at any time and we delete your address.
              </li>
              <li>
                <strong>Age:</strong> the list is for people aged 13 and up.
              </li>
            </ul>
            <p className="text-foreground-muted leading-relaxed mb-6">
              To stop misuse of the form, our server counts tries from the same
              internet address for a short time. We do not save that address
              with your sign-up.
            </p>

            {/* Section 2 */}
            <h2 className="text-2xl font-bold text-secondary mt-10 mb-4">
              2. How We Use Your Information
            </h2>
            <p className="text-foreground-muted leading-relaxed mb-4">
              We use the collected information for the following purposes:
            </p>

            <h3 className="text-xl font-semibold text-secondary mt-6 mb-3">
              2.1 Core Functionality
            </h3>
            <ul className="list-disc pl-6 space-y-2 text-foreground-muted mb-6">
              <li>
                Process videos to detect and extract volleyball rallies using
                machine learning.{" "}
                <strong>
                  Rally detection runs entirely on your device — finding your
                  rallies never needs your video to leave it.
                </strong>{" "}
                Separately, only if you turn footage sharing on, clips of the
                rallies it found are sent to us afterward to improve detection
                (section 1.4).
              </li>
              <li>Store and organize your video library</li>
              <li>
                Enable social features (sharing highlights, comments, likes,
                follows)
              </li>
              <li>
                Provide personalized feeds based on your follows and preferences
              </li>
              <li>
                Suggest accounts to follow, based on who the people you follow
                follow and who has posted lately. Private accounts and people
                under 18 are never suggested
              </li>
            </ul>

            <h3 className="text-xl font-semibold text-secondary mt-6 mb-3">
              2.2 Account Management
            </h3>
            <ul className="list-disc pl-6 space-y-2 text-foreground-muted mb-6">
              <li>
                Create and manage your account via Sign in with Apple, Google
                sign-in, or email
              </li>
              <li>
                Authenticate your identity and prevent unauthorized access
              </li>
              <li>
                Manage your subscription status (Free or Pro tier)
              </li>
            </ul>

            <h3 className="text-xl font-semibold text-secondary mt-6 mb-3">
              2.3 Service Improvement
            </h3>
            <ul className="list-disc pl-6 space-y-2 text-foreground-muted mb-6">
              <li>
                Train and test rally and ball detection on the footage shared
                with us (section 1.4)
              </li>
              <li>
                Fix bugs and improve the App using the feedback and crash
                reports you choose to share
              </li>
            </ul>

            <h3 className="text-xl font-semibold text-secondary mt-6 mb-3">
              2.4 Communication
            </h3>
            <ul className="list-disc pl-6 space-y-2 text-foreground-muted mb-6">
              <li>Send important service updates and announcements</li>
              <li>Respond to support requests and feedback</li>
              <li>
                Notify you of subscription changes or renewals (Pro tier)
              </li>
              <li>
                Inform you of social interactions (likes, comments, follows)
              </li>
            </ul>

            <h3 className="text-xl font-semibold text-secondary mt-6 mb-3">
              2.5 Safety and Moderation
            </h3>
            <ul className="list-disc pl-6 space-y-2 text-foreground-muted mb-6">
              <li>
                Review content reports and enforce community guidelines
              </li>
              <li>Investigate violations of Terms of Service</li>
              <li>
                Prevent spam, harassment, and inappropriate content
              </li>
              <li>Maintain a safe community environment</li>
              <li>
                Use your age group to start accounts of people under 18 as
                private, and to allow direct messages only between people who
                told us they are 18 or over
              </li>
            </ul>

            {/* Section 3 */}
            <h2 className="text-2xl font-bold text-secondary mt-10 mb-4">
              3. How We Share Your Information
            </h2>
            <p className="text-foreground-muted leading-relaxed mb-4">
              We do not sell your personal information. We share your information
              only in the following circumstances:
            </p>

            <h3 className="text-xl font-semibold text-secondary mt-6 mb-3">
              3.1 Public Information
            </h3>
            <p className="text-foreground-muted leading-relaxed mb-4">
              The following information is visible to other users:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground-muted mb-4">
              <li>Your username, profile picture, bio and team</li>
              <li>Your follower, following and post counts</li>
              <li>
                If your account is public: the highlights you share, your player
                information, and who you follow and who follows you
              </li>
              <li>
                If your account is public: anyone with the link to one of your
                highlights, even without an account, can watch it on our website
                with its caption and your username
              </li>
              <li>
                If your account is private: those only to followers you accept
              </li>
              <li>Your comments, to anyone who can see the post</li>
            </ul>
            <p className="text-foreground-muted leading-relaxed mb-6">
              A post&apos;s location is stored rounded to about a kilometer. The
              app and our website open videos through links that work for one
              hour. A video already open or copied as a link can stay reachable
              by that link until the hour is up.
            </p>

            <h3 className="text-xl font-semibold text-secondary mt-6 mb-3">
              3.2 Service Providers
            </h3>
            <p className="text-foreground-muted leading-relaxed mb-4">
              We share information with trusted third-party service providers:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground-muted mb-6">
              <li>
                <strong>Supabase (Backend Infrastructure):</strong> Stores user
                data, videos, and social content in secure PostgreSQL databases
                with Row Level Security
              </li>
              <li>
                <strong>Apple (Authentication):</strong> Handles Sign in with
                Apple authentication
              </li>
              <li>
                <strong>Apple (Notifications):</strong> Delivers notifications
                to your device. Apple receives the text of the notification,
                such as who liked your post or what a message says
              </li>
              <li>
                <strong>Google (Authentication):</strong> Handles Google
                sign-in
              </li>
              <li>
                <strong>Cloud Storage:</strong> Stores video files and rally
                highlights
              </li>
            </ul>
            <p className="text-foreground-muted leading-relaxed mb-6">
              All service providers are contractually required to protect your
              data and use it only for the purposes we specify.
            </p>

            <h3 className="text-xl font-semibold text-secondary mt-6 mb-3">
              3.3 Legal Requirements
            </h3>
            <p className="text-foreground-muted leading-relaxed mb-4">
              We may disclose your information if required by law or in response
              to:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground-muted mb-6">
              <li>Valid legal processes (subpoenas, court orders)</li>
              <li>Government requests or investigations</li>
              <li>Protection of our rights, property, or safety</li>
              <li>Prevention of fraud or illegal activity</li>
            </ul>

            <h3 className="text-xl font-semibold text-secondary mt-6 mb-3">
              3.4 Business Transfers
            </h3>
            <p className="text-foreground-muted leading-relaxed mb-6">
              If BumpSetCut is involved in a merger, acquisition, or sale of
              assets, your information may be transferred to the new entity.
            </p>

            {/* Section 4 */}
            <h2 className="text-2xl font-bold text-secondary mt-10 mb-4">
              4. Data Retention
            </h2>
            <p className="text-foreground-muted leading-relaxed mb-4">
              We retain your information for as long as necessary to provide our
              services:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground-muted mb-6">
              <li>
                <strong>Active Accounts:</strong> Data retained while your
                account is active
              </li>
              <li>
                <strong>Deleted Accounts:</strong> Personal data deleted within
                30 days of account deletion, except the code kept for a banned
                email address (section 12)
              </li>
              <li>
                <strong>Footage Shared for Training:</strong> Kept until you
                delete your account or ask us to delete it (section 1.4)
              </li>
              <li>
                <strong>Launch Email List:</strong> Deleted within 30 days after
                the launch email, or sooner if you ask (section 1.5)
              </li>
              <li>
                <strong>Legal Obligations:</strong> Some data may be retained
                longer if required by law
              </li>
              <li>
                <strong>Aggregated Data:</strong> Anonymized usage statistics may
                be retained indefinitely
              </li>
            </ul>
            <p className="text-foreground-muted leading-relaxed mb-6">
              You can delete your account at any time in Settings &rarr; Social
              &amp; Privacy &rarr; Delete Account. Deleting it does not cancel a
              Pro subscription: cancel that in your App Store account settings.
            </p>

            {/* Section 5 */}
            <h2 className="text-2xl font-bold text-secondary mt-10 mb-4">
              5. Data Security
            </h2>
            <p className="text-foreground-muted leading-relaxed mb-4">
              We implement industry-standard security measures to protect your
              information:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground-muted mb-6">
              <li>
                <strong>Encryption:</strong> Data encrypted in transit (TLS/SSL)
                and at rest
              </li>
              <li>
                <strong>Authentication:</strong> Sign in with Apple, Google
                sign-in, or email and password
              </li>
              <li>
                <strong>Access Controls:</strong> Row Level Security (RLS)
                policies in database
              </li>
              <li>
                <strong>Regular Audits:</strong> Periodic security reviews and
                updates
              </li>
              <li>
                <strong>Secure Storage:</strong> Videos stored with
                access-controlled cloud storage
              </li>
            </ul>
            <p className="text-foreground-muted leading-relaxed mb-6">
              However, no method of transmission over the internet is 100%
              secure. We cannot guarantee absolute security.
            </p>

            {/* Section 6 */}
            <h2 className="text-2xl font-bold text-secondary mt-10 mb-4">
              6. Your Privacy Rights
            </h2>
            <p className="text-foreground-muted leading-relaxed mb-4">
              Depending on your location, you may have the following rights:
            </p>

            <h3 className="text-xl font-semibold text-secondary mt-6 mb-3">
              6.1 Access and Portability
            </h3>
            <ul className="list-disc pl-6 space-y-2 text-foreground-muted mb-6">
              <li>Request a copy of your personal data</li>
              <li>Export your videos and content</li>
            </ul>

            <h3 className="text-xl font-semibold text-secondary mt-6 mb-3">
              6.2 Correction and Deletion
            </h3>
            <ul className="list-disc pl-6 space-y-2 text-foreground-muted mb-6">
              <li>Update your profile information</li>
              <li>Delete your account and associated data</li>
              <li>Remove specific content you&apos;ve posted</li>
            </ul>

            <h3 className="text-xl font-semibold text-secondary mt-6 mb-3">
              6.3 Control and Opt-Out
            </h3>
            <ul className="list-disc pl-6 space-y-2 text-foreground-muted mb-6">
              <li>Block users to control who sees your content</li>
              <li>
                Make your account private (Edit Profile &rarr; Private account)
              </li>
              <li>
                Turn footage sharing off (Settings &rarr; Improve Detection)
              </li>
              <li>
                Choose which notifications you get (Settings &rarr;
                Notifications)
              </li>
            </ul>

            <h3 className="text-xl font-semibold text-secondary mt-6 mb-3">
              6.4 Data Minimization
            </h3>
            <ul className="list-disc pl-6 space-y-2 text-foreground-muted mb-6">
              <li>We only collect data necessary for core functionality</li>
              <li>
                You can use the app without sharing optional information
              </li>
            </ul>
            <p className="text-foreground-muted leading-relaxed mb-6">
              To exercise these rights, contact us at{" "}
              <a
                href="mailto:privacy@bumpsetcut.com"
                className="text-primary hover:text-primary-dark underline"
              >
                privacy@bumpsetcut.com
              </a>{" "}
              or use in-app settings.
            </p>

            {/* Section 7 */}
            <h2 className="text-2xl font-bold text-secondary mt-10 mb-4">
              7. Children&apos;s Privacy
            </h2>
            <p className="text-foreground-muted leading-relaxed mb-4">
              BumpSetCut is not intended for users under 13 years of age. We do
              not knowingly collect personal information from children under 13.
              If the birthday given for an account is under 13, we close the
              account at once: nobody else can see it and nothing can be added to
              it. It can be deleted right away in the App, and otherwise we
              delete it and everything in it after 7 days. If the birthday was a
              mistake, email{" "}
              <a
                href="mailto:support@bumpsetcut.com"
                className="text-primary hover:text-primary-dark underline"
              >
                support@bumpsetcut.com
              </a>{" "}
              within those 7 days. If we learn in any other way that we have
              collected information from a child under 13, we will delete it.
            </p>
            <p className="text-foreground-muted leading-relaxed mb-6">
              The App is rated 13+ in most countries due to social features and user-generated
              content.
            </p>

            {/* Section 8 */}
            <h2 className="text-2xl font-bold text-secondary mt-10 mb-4">
              8. California Privacy Rights (CCPA)
            </h2>
            <p className="text-foreground-muted leading-relaxed mb-4">
              If you are a California resident, you have additional rights:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground-muted mb-6">
              <li>
                <strong>Right to Know:</strong> What personal information we
                collect and how we use it
              </li>
              <li>
                <strong>Right to Delete:</strong> Request deletion of your
                personal information
              </li>
              <li>
                <strong>Right to Opt-Out:</strong> We do not sell personal
                information
              </li>
              <li>
                <strong>Non-Discrimination:</strong> We will not discriminate
                against you for exercising your rights
              </li>
            </ul>
            <p className="text-foreground-muted leading-relaxed mb-6">
              To exercise these rights, email{" "}
              <a
                href="mailto:privacy@bumpsetcut.com"
                className="text-primary hover:text-primary-dark underline"
              >
                privacy@bumpsetcut.com
              </a>{" "}
              with &quot;CCPA Request&quot; in the subject line.
            </p>

            {/* Section 9 */}
            <h2 className="text-2xl font-bold text-secondary mt-10 mb-4">
              9. European Privacy Rights (GDPR)
            </h2>
            <p className="text-foreground-muted leading-relaxed mb-4">
              If you are in the European Economic Area (EEA), you have
              additional rights under GDPR:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground-muted mb-6">
              <li>
                <strong>Legal Basis:</strong> We process data based on consent,
                contract performance, and legitimate interests
              </li>
              <li>
                <strong>Footage Shared for Training:</strong> The App asks first,
                and nothing is shared unless you say yes. You can withdraw that at any time by
                turning sharing off, and you can ask us to delete what was
                sent (section 1.4).
              </li>
              <li>
                <strong>Data Portability:</strong> Export your data in a
                machine-readable format
              </li>
              <li>
                <strong>Right to Object:</strong> Object to processing based on
                legitimate interests
              </li>
              <li>
                <strong>Supervisory Authority:</strong> File a complaint with
                your local data protection authority
              </li>
            </ul>

            {/* Section 10 */}
            <h2 className="text-2xl font-bold text-secondary mt-10 mb-4">
              10. International Data Transfers
            </h2>
            <p className="text-foreground-muted leading-relaxed mb-4">
              BumpSetCut is based in the United States. Your information may be
              transferred to and processed in countries outside your country of
              residence. These countries may have different data protection laws.
            </p>
            <p className="text-foreground-muted leading-relaxed mb-6">
              We use standard contractual clauses and other safeguards to
              protect international data transfers.
            </p>

            {/* Section 11 */}
            <h2 className="text-2xl font-bold text-secondary mt-10 mb-4">
              11. Third-Party Services
            </h2>
            <p className="text-foreground-muted leading-relaxed mb-4">
              The App may contain links to third-party services (e.g., Apple App
              Store, social sharing). We are not responsible for the privacy
              practices of these services. Please review their privacy policies.
            </p>

            <h3 className="text-xl font-semibold text-secondary mt-6 mb-3">
              11.1 Apple Sign-In
            </h3>
            <p className="text-foreground-muted leading-relaxed mb-6">
              We use Apple Sign-In for authentication. Apple&apos;s privacy
              policy applies to their services.
            </p>

            <h3 className="text-xl font-semibold text-secondary mt-6 mb-3">
              11.2 Google Sign-In
            </h3>
            <p className="text-foreground-muted leading-relaxed mb-6">
              We offer Google sign-in for authentication. Google&apos;s privacy
              policy applies to their services.
            </p>

            <h3 className="text-xl font-semibold text-secondary mt-6 mb-3">
              11.3 Supabase
            </h3>
            <p className="text-foreground-muted leading-relaxed mb-6">
              We use Supabase for backend infrastructure. Supabase&apos;s
              privacy policy applies to their services.
            </p>

            {/* Section 12 */}
            <h2 className="text-2xl font-bold text-secondary mt-10 mb-4">
              12. Content Moderation and Safety
            </h2>
            <p className="text-foreground-muted leading-relaxed mb-4">
              To maintain a safe community, we:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground-muted mb-6">
              <li>Review content reports submitted by users</li>
              <li>
                Look at a new account&apos;s first posts before anyone else can
                see them, also if the account is private
              </li>
              <li>
                Use automated detection for spam and inappropriate content
              </li>
              <li>May access reported content to investigate violations</li>
              <li>
                Keep a copy of what was reported, as it was at that moment, for
                our moderators only; it is deleted with the account it is about
              </li>
              <li>
                If we ban an account, keep a scrambled code made from its email
                address, not the address itself, so that a new account with the
                same email is banned too; we keep the code after the account is
                deleted, and delete it if we take back the ban
              </li>
              <li>Retain moderation records for policy enforcement</li>
            </ul>
            <p className="text-foreground-muted leading-relaxed mb-6">
              Reported content and moderation actions are reviewed by our team
              and are subject to this Privacy Policy.
            </p>

            {/* Section 13 */}
            <h2 className="text-2xl font-bold text-secondary mt-10 mb-4">
              13. Subscription and Payment Data
            </h2>
            <p className="text-foreground-muted leading-relaxed mb-4">
              For BumpSetCut Pro subscribers:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground-muted mb-6">
              <li>
                <strong>Payment Processing:</strong> Handled entirely by Apple
                via in-app purchases
              </li>
              <li>
                <strong>Subscription Status:</strong> We receive subscription
                status from Apple (active/expired)
              </li>
              <li>
                <strong>No Payment Details:</strong> We do not collect or store
                credit card information
              </li>
            </ul>
            <p className="text-foreground-muted leading-relaxed mb-6">
              Apple&apos;s privacy policy governs payment processing.
            </p>

            {/* Section 14 */}
            <h2 className="text-2xl font-bold text-secondary mt-10 mb-4">
              14. Changes to This Privacy Policy
            </h2>
            <p className="text-foreground-muted leading-relaxed mb-4">
              We may update this Privacy Policy from time to time. We will
              notify you of material changes by:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground-muted mb-6">
              <li>Posting the new Privacy Policy in the App</li>
              <li>Updating the &quot;Last Updated&quot; date</li>
              <li>
                Sending an in-app notification (for significant changes)
              </li>
            </ul>
            <p className="text-foreground-muted leading-relaxed mb-6">
              Your continued use of the App after changes constitutes acceptance
              of the updated Privacy Policy.
            </p>

            {/* Section 15 */}
            <h2 className="text-2xl font-bold text-secondary mt-10 mb-4">
              15. Contact Us
            </h2>
            <p className="text-foreground-muted leading-relaxed mb-4">
              If you have questions about this Privacy Policy or our privacy
              practices, please contact us:
            </p>
            <ul className="list-none space-y-2 text-foreground-muted mb-8">
              <li>
                <strong>Email:</strong>{" "}
                <a
                  href="mailto:privacy@bumpsetcut.com"
                  className="text-primary hover:text-primary-dark underline"
                >
                  privacy@bumpsetcut.com
                </a>
              </li>
              <li>
                <strong>Support:</strong> In-app Settings &rarr; Legal &rarr;
                Contact Support
              </li>
            </ul>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}
