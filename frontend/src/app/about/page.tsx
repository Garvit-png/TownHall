"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { Navbar } from "@/components/navbar";

// Lazy load heavy animation components
const FoldText = dynamic(() => import("@/components/ui/fold-text").then(mod => ({ default: mod.default })), {
  ssr: false,
  loading: () => <div className="text-[clamp(3rem, 18vw, 20rem)] font-sans font-extralight text-primary">ABOUT TOWN HALL</div>
});

const MagicText = dynamic(() => import("@/components/ui/magic-text").then(mod => ({ MagicText: mod.MagicText })).then(mod => mod.MagicText), {
  ssr: false,
  loading: () => <p className="text-base sm:text-xl md:text-2xl text-foreground/90 opacity-50">Loading...</p>
});

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="min-h-[70vh] sm:min-h-screen flex items-start justify-start pt-20 sm:pt-32 pb-12 sm:pb-20 px-3 sm:px-6 lg:px-8 stamp-shake-container">
        <div className="w-full">
          <div className="mb-2 sm:mb-4 stamp-impact-shake">
            <FoldText
              text="ABOUT"
              foldStyle="paper"
              splitBy="char"
              hinge="top"
              trigger="mount"
              foldAngle={95}
              duration={1}
              stagger={0.04}
              staggerFrom="start"
              ease="power3.out"
              perspective={1200}
              creaseShading={0.5}
              fontSize="clamp(3rem, 18vw, 20rem)"
              fontWeight={200}
              color="hsl(var(--primary))"
              className="font-sans tracking-tighter whitespace-nowrap block text-left"
              style={{
                letterSpacing: '-0.08em',
                lineHeight: '0.85'
              }}
            />
          </div>
          <div className="mb-8 sm:mb-16 relative">
            <div className="flex items-center gap-0 stamp-impact-shake">
              {/* T */}
              <FoldText
                text="T"
                foldStyle="paper"
                splitBy="char"
                hinge="top"
                trigger="mount"
                foldAngle={95}
                duration={1}
                stagger={0.04}
                staggerFrom="start"
                ease="power3.out"
                perspective={1200}
                creaseShading={0.5}
                fontSize="clamp(3rem, 18vw, 20rem)"
                fontWeight={200}
                color="hsl(var(--primary))"
                className="font-sans tracking-tighter whitespace-nowrap block text-left"
                style={{
                  letterSpacing: '-0.08em',
                  lineHeight: '0.85'
                }}
              />
              
              {/* O with Stamp Animation */}
              <div className="relative inline-block mx-0.5 sm:mx-1" style={{ marginBottom: 'clamp(0.3rem, 2vw, 2.5rem)' }}>
                {/* Impact Flash Effect */}
                <div className="impact-flash" />
                
                {/* Original O text */}
                <FoldText
                  text="O"
                  foldStyle="paper"
                  splitBy="char"
                  hinge="top"
                  trigger="mount"
                  foldAngle={95}
                  duration={1}
                  stagger={0.04}
                  staggerFrom="start"
                  ease="power3.out"
                  perspective={1200}
                  creaseShading={0.5}
                  fontSize="clamp(3rem, 18vw, 20rem)"
                  fontWeight={200}
                  color="hsl(var(--primary))"
                  className="font-sans tracking-tighter whitespace-nowrap block text-left stamp-o-text"
                  style={{
                    letterSpacing: '-0.08em',
                    lineHeight: '0.85'
                  }}
                />
                
                {/* O.png Stamp - 3D Slam Effect */}
                <img 
                  src="/O.png" 
                  alt="O"
                  className="stamp-image absolute top-1/2 left-1/2"
                  style={{
                    width: 'clamp(2.8rem, 15vw, 17rem)',
                    height: 'clamp(2.8rem, 15vw, 17rem)',
                    objectFit: 'contain',
                    transform: 'translate(-50%, -150%) scale(1.5) rotateX(60deg) rotateZ(-25deg)',
                    opacity: 0,
                    animation: 'stampSlam 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) 1s forwards',
                    transformStyle: 'preserve-3d',
                    perspective: '1000px'
                  }}
                />
              </div>
              
              {/* WN HALL */}
              <FoldText
                text="WN HALL"
                foldStyle="paper"
                splitBy="char"
                hinge="top"
                trigger="mount"
                foldAngle={95}
                duration={1}
                stagger={0.04}
                staggerFrom="start"
                ease="power3.out"
                perspective={1200}
                creaseShading={0.5}
                fontSize="clamp(3rem, 18vw, 20rem)"
                fontWeight={200}
                color="hsl(var(--primary))"
                className="font-sans tracking-tighter whitespace-nowrap block text-left"
                style={{
                  letterSpacing: '-0.08em',
                  lineHeight: '0.85'
                }}
              />
            </div>
          </div>
          <p className="text-base sm:text-lg md:text-xl text-muted-foreground font-medium tracking-wide max-w-xl leading-relaxed text-center mx-auto tagline-shine px-2">
            Your Campus. Your Voice. Your Council.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <section className="max-w-5xl mx-auto py-12 sm:py-20 space-y-16 sm:space-y-24">
          {/* Introduction */}
          <div className="space-y-6 sm:space-y-10">
            <MagicText
              text="Town Hall is Rishihood University's central platform for student voices, ideas, feedback, and concerns. It is an initiative by the Rishihood University Learners' Council (RULC) to create a structured and transparent channel of communication between learners and the university administration. We believe that a better campus is built when learners are heard, concerns are acknowledged, and meaningful suggestions turn into action. Town Hall is not just a platform to raise complaints. It is a space to share ideas, discuss challenges, seek clarity, and actively contribute towards improving the overall university experience."
              className="text-base sm:text-xl md:text-2xl text-foreground/90 leading-relaxed sm:leading-loose"
            />
          </div>

          {/* Why Town Hall */}
          <div className="space-y-8 sm:space-y-12 pt-8 sm:pt-16">
            <div className="-ml-2 sm:-ml-4 md:-ml-8 lg:-ml-12">
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-primary dark:text-primary tracking-tight">
                WHY TOWN HALL?
              </h2>
            </div>
            
            <div className="space-y-6 sm:space-y-10">
              <MagicText
                text="Every learner experiences the university differently. Whether it concerns academics, campus infrastructure, hostel facilities, food services, student activities, or everyday campus operations, individual experiences can help identify areas that need attention. Town Hall aims to bring these voices together and ensure that important concerns do not remain unheard or unaddressed."
                className="text-base sm:text-lg md:text-xl text-foreground/90 leading-relaxed sm:leading-loose"
              />
              <div className="pt-4 sm:pt-6">
                <p className="text-base sm:text-lg md:text-xl font-semibold text-foreground mb-6 sm:mb-8">Our objectives are to:</p>
                <ul className="space-y-4 sm:space-y-5 text-base sm:text-lg md:text-xl text-foreground/90">
                  <li className="flex items-start gap-3 sm:gap-4">
                    <span className="text-primary mt-1 sm:mt-1.5 flex-shrink-0">•</span>
                    <span className="leading-relaxed">
                      Provide learners with an accessible channel to raise concerns and share
                      suggestions.
                    </span>
                  </li>
                  <li className="flex items-start gap-3 sm:gap-4">
                    <span className="text-primary mt-1 sm:mt-1.5 flex-shrink-0">•</span>
                    <span className="leading-relaxed">
                      Establish structured communication between learners, RULC, and university
                      authorities.
                    </span>
                  </li>
                  <li className="flex items-start gap-3 sm:gap-4">
                    <span className="text-primary mt-1 sm:mt-1.5 flex-shrink-0">•</span>
                    <span className="leading-relaxed">
                      Identify recurring issues and areas that require institutional attention.
                    </span>
                  </li>
                  <li className="flex items-start gap-3 sm:gap-4">
                    <span className="text-primary mt-1 sm:mt-1.5 flex-shrink-0">•</span>
                    <span className="leading-relaxed">Encourage constructive dialogue and collaborative problem-solving.</span>
                  </li>
                  <li className="flex items-start gap-3 sm:gap-4">
                    <span className="text-primary mt-1 sm:mt-1.5 flex-shrink-0">•</span>
                    <span className="leading-relaxed">
                      Track the progress of concerns and communicate updates wherever possible.
                    </span>
                  </li>
                  <li className="flex items-start gap-3 sm:gap-4">
                    <span className="text-primary mt-1 sm:mt-1.5 flex-shrink-0">•</span>
                    <span className="leading-relaxed">
                      Build a culture of transparency, accountability, and collective responsibility.
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* How It Works */}
          <div className="space-y-8 sm:space-y-12 pt-8 sm:pt-16">
            <div className="-ml-2 sm:-ml-4 md:-ml-8 lg:-ml-12">
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-primary dark:text-primary tracking-tight">
                HOW IT WORKS
              </h2>
            </div>
            <div className="space-y-8 sm:space-y-12">
              {[
                {
                  step: "01",
                  title: "Raise Your Voice",
                  desc: "Submit an issue, share an idea, provide feedback, or ask a question through the Town Hall portal.",
                },
                {
                  step: "02",
                  title: "Council Review",
                  desc: "The Learners' Council reviews submissions, understands the concerns, identifies recurring issues, and categorises them for further action.",
                },
                {
                  step: "03",
                  title: "Coordination with Authorities",
                  desc: "Relevant matters are taken up with the concerned university departments and authorities for discussion, clarification, and possible solutions.",
                },
                {
                  step: "04",
                  title: "Follow-up and Updates",
                  desc: "The Council follows up on submitted concerns and tracks their progress. Updates are shared as information becomes available.",
                },
                {
                  step: "05",
                  title: "Town Hall Discussions",
                  desc: "Important concerns, ongoing initiatives, university updates, and student suggestions can be discussed through Town Hall interactions involving learners, Council representatives, and university authorities.",
                },
              ].map((item) => (
                <div key={item.step} className="flex gap-4 sm:gap-8 items-start">
                  <div className="flex-shrink-0">
                    <span className="text-2xl sm:text-4xl font-light text-primary/30">{item.step}</span>
                  </div>
                  <div className="flex-1 pt-0 sm:pt-1">
                    <h3 className="text-lg sm:text-xl md:text-2xl font-semibold text-foreground mb-2 sm:mb-4">
                      {item.title}
                    </h3>
                    <p className="text-base sm:text-lg md:text-xl text-foreground/80 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* What Happens to Feedback */}
          <div className="space-y-8 sm:space-y-12 pt-8 sm:pt-16">
            <div className="-ml-2 sm:-ml-4 md:-ml-8 lg:-ml-12">
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-primary dark:text-primary tracking-tight leading-tight">
                WHAT HAPPENS TO YOUR FEEDBACK?
              </h2>
            </div>
            
            <div className="space-y-6 sm:space-y-10">
              <MagicText
                text="Every submission deserves appropriate attention. Depending on its nature, a submission may be:"
                className="text-base sm:text-lg md:text-xl text-foreground/90 leading-relaxed sm:leading-loose"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8">
                {[
                  { status: "Under Review", desc: "Being examined by the Council." },
                  {
                    status: "Forwarded to Department",
                    desc: "Shared with the relevant university department.",
                  },
                  {
                    status: "Action in Progress",
                    desc: "Steps towards addressing the concern are underway.",
                  },
                  { status: "Resolved", desc: "The reported concern has been addressed." },
                ].map((item) => (
                  <div
                    key={item.status}
                    className="p-6 sm:p-8 rounded-lg border border-border/50 bg-muted/20"
                  >
                    <p className="font-semibold text-foreground mb-2 sm:mb-3 text-base sm:text-lg">{item.status}</p>
                    <p className="text-sm sm:text-base text-foreground/70 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 sm:mt-10 p-6 sm:p-8 rounded-lg border border-border/50 bg-muted/30">
                <p className="text-sm sm:text-base text-foreground/80 leading-relaxed">
                  <span className="font-semibold text-foreground">Please note:</span> Submitting a
                  concern does not guarantee a particular outcome or immediate resolution. Some
                  matters may require additional discussion, approvals, resources, or time.
                </p>
              </div>
            </div>
          </div>

          {/* Our Commitment */}
          <div className="space-y-8 sm:space-y-12 pt-8 sm:pt-16">
            <div className="-ml-2 sm:-ml-4 md:-ml-8 lg:-ml-12">
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-primary dark:text-primary tracking-tight">
                OUR COMMITMENT
              </h2>
            </div>
            
            <div className="space-y-6 sm:space-y-10">
              <MagicText
                text="Town Hall is built on a simple belief: student feedback should lead to meaningful conversations, and meaningful conversations should lead to action wherever possible. We are committed to listening without prejudice, representing concerns responsibly, following up consistently, and keeping learners informed about progress."
                className="text-base sm:text-lg md:text-xl text-foreground/90 leading-relaxed sm:leading-loose"
              />
              
              <MagicText
                text="Speak up. Share your ideas. Be a part of the change."
                className="text-xl sm:text-2xl md:text-3xl font-semibold text-foreground leading-relaxed mt-8 sm:mt-12"
              />
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-4 sm:gap-6 pt-12 sm:pt-16 pb-20 sm:pb-32">
            <Link
              href="/concerns/new"
              className="px-6 sm:px-8 py-3 sm:py-4 bg-primary text-primary-foreground rounded-lg font-semibold text-base sm:text-lg hover:bg-primary/90 transition-colors text-center"
            >
              Raise an Issue
            </Link>
            <Link
              href="/concerns"
              className="px-6 sm:px-8 py-3 sm:py-4 bg-muted text-foreground rounded-lg font-semibold text-base sm:text-lg hover:bg-muted/80 transition-colors text-center"
            >
              View All Concerns
            </Link>
            <Link
              href="/progress"
              className="px-6 sm:px-8 py-3 sm:py-4 border border-border text-foreground rounded-lg font-semibold text-base sm:text-lg hover:bg-muted/50 transition-colors text-center"
            >
              Track Progress
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
