import { FaEnvelope, FaMapMarkerAlt, FaPhone } from 'react-icons/fa'

export const metadata = {
  title: 'About | Duo',
  description:
    'Our mission is to preserve and promote traditional Chinese calligraphy and paintings while making them accessible to a global audience through modern technology.',
}

// The about page, with the current site's words and look. The text is fixed, so
// this page asks the API for nothing. &apos; and &quot; are how ' and " are
// written inside page text, and {' '} is a space that a line break would swallow.
export default function AboutPage() {
  return (
    <div className="max-w-screen-xl mx-auto px-6 pt-24 pb-16">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-center">About Duo</h1>

        <Section id="vision" title="Our Vision & Mission">
          <p className="text-gray-700 mb-4">
            Duo was created to bridge the gap between tradition and technology in the art
            world. Our mission is to preserve and promote traditional Chinese calligraphy
            and paintings while making them accessible to a global audience through modern
            technology.
          </p>
          <p className="text-gray-700 mb-8">
            We believe in the power of art to connect cultures and generations, serving as
            a platform where artists, collectors, and enthusiasts can come together to
            appreciate and learn about this important cultural heritage.
          </p>
          <div className="bg-gray-50 p-6 mb-4">
            <p className="text-gray-700 italic">
              &quot;We aim to create a digital ecosystem where traditional Chinese art
              forms find new expression through technology and reach audiences
              worldwide.&quot;
            </p>
          </div>
        </Section>

        <Section id="plans" title="Our Plans">
          <p className="text-gray-700 mb-4">
            At Duo, we&apos;re developing innovative AI technologies that can analyze and
            understand traditional Chinese artworks.
          </p>
          <p className="text-gray-700 mb-4">
            We&apos;re building a comprehensive educational platform with masterclasses
            from renowned artists, interactive learning tools, and resources for both
            beginners and advanced practitioners.
          </p>
          <p className="text-gray-700 mb-4">
            Our long-term vision includes creating a global community of artists and
            enthusiasts, organizing exhibitions, and developing tools for art
            authentication and preservation.
          </p>
        </Section>

        <Section id="partner" title="Partner With Us">
          <p className="text-gray-700 mb-4">
            We invite galleries, museums, and cultural institutions to join us in our
            mission to preserve and promote traditional Chinese art forms. Through
            partnerships, we can create exhibitions, educational programs, and digital
            archives that showcase these important cultural treasures.
          </p>
          <p className="text-gray-700 mb-4">
            If you represent an art institution or gallery interested in collaboration,
            please{' '}
            <ContactLink>contact us</ContactLink> to discuss potential partnerships.
          </p>
        </Section>

        <Section id="collaborate" title="Collaborate With Us">
          <p className="text-gray-700 mb-4">
            Are you a machine learning engineer, software developer, or AI researcher
            interested in the intersection of art and technology? We&apos;re actively
            looking for talented individuals to help us develop our AI models for art
            analysis.
          </p>
          <p className="text-gray-700 mb-4">
            Our technical team is working on cutting-edge models that understand the
            unique characteristics of traditional Chinese calligraphy and painting. If
            you&apos;re passionate about this field,{' '}
            <ContactLink>we&apos;d love to hear from you</ContactLink>.
          </p>
        </Section>

        <Section id="community" title="Join Our Community">
          <p className="text-gray-700 mb-4">
            Duo is more than a platform—it&apos;s a community of artists, collectors,
            scholars, and enthusiasts united by a passion for traditional Chinese art
            forms. Join us to participate in discussions, attend virtual events, and
            contribute to our open-source initiatives.
          </p>
          <p className="text-gray-700 mb-4">
            Support our mission by signing up, following us on social media, and
            participating in our educational programs. Together, we can ensure these
            precious art forms continue to thrive in the digital age.
          </p>
        </Section>

        {/* "scroll-mt-24" stops the floating menu bar covering the heading when a
            "contact us" link jumps here. */}
        <section id="contact" className="bg-gray-50 p-6 scroll-mt-24">
          <h2 className="text-2xl font-bold mb-6">Contact Us</h2>
          <p className="text-gray-700 mb-6">
            We&apos;d love to hear from you! Whether you&apos;re an artist, collector,
            researcher, or simply an enthusiast, please reach out with your questions,
            suggestions, or collaboration ideas.
          </p>
          <div className="space-y-3">
            <p className="flex items-center text-gray-700">
              <FaEnvelope className="w-4 h-4 mr-3 text-gray-700" />
              <span>info@duo.art</span>
            </p>
            <p className="flex items-center text-gray-700">
              <FaMapMarkerAlt className="w-5 h-5 mr-3 text-gray-700" />
              <span>317 Outram Rd, #01-59 Concord Shopping Center, Singapore 169075</span>
            </p>
            <p className="flex items-center text-gray-700">
              <FaPhone className="w-4 h-4 mr-3 text-gray-700" />
              <span>+65 62350306</span>
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}

// One part of the page: an underlined heading, then whatever is put inside it.
function Section({ id, title, children }) {
  return (
    <section id={id} className="mb-16">
      <h2 className="text-2xl font-bold mb-4 border-b border-gray-200 pb-2">{title}</h2>
      {children}
    </section>
  )
}

// A gold link that jumps down to "Contact Us" on this same page.
function ContactLink({ children }) {
  return (
    <a href="#contact" className="text-[var(--color-gold)] hover:underline">
      {children}
    </a>
  )
}
