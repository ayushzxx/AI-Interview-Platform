

"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";


import {
  Brain,
  MessageSquare,
  BarChart3,
  Zap,
  Shield,
  Clock,
  TrendingUp,
  Play,
  UserPlus,
  Settings,
  Menu,
  X
} from "lucide-react";
import Navbar from "@/components/Navbar";

export default function Home() {

  

  const features = [
    {
      icon: Brain,
      title: "AI Intelligence",
      description: "Neural AI analyzes answers and communication patterns."
    },
    {
      icon: MessageSquare,
      title: "Real Conversations",
      description: "Practice realistic conversations with AI interviewers."
    },
    {
      icon: BarChart3,
      title: "Performance Analytics",
      description: "Get insights to improve interview performance."
    },
    {
      icon: Zap,
      title: "Instant Practice",
      description: "Practice interviews anytime instantly."
    },
    {
      icon: Shield,
      title: "Private Sessions",
      description: "Your practice sessions remain secure."
    },
    {
      icon: Clock,
      title: "24/7 Availability",
      description: "Train anytime without scheduling interviews."
    }
  ]

  return (

    <div className="min-h-screen bg-[#020617] text-white relative overflow-hidden">

      {/* glow background */}
      <div className="absolute top-[-200px] left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-blue-600/20 blur-[200px] rounded-full" />

      {/* NAVBAR */}


      <Navbar />


      {/* HERO */}

      <section className="pt-32 pb-20 px-6">

        <div className="max-w-7xl mx-auto flex flex-col md:grid md:grid-cols-2 gap-12 items-center text-center md:text-left">

          {/* left */}

          <div className="flex flex-col items-center md:items-start">

            <h1 className="text-4xl md:text-6xl font-bold leading-tight">

              Master Your
              <span className="block text-blue-400">
                AI Interviews
              </span>

            </h1>

            <p className="text-gray-400 mt-6 max-w-md">

              Practice job interviews with intelligent AI agents that simulate
              real hiring scenarios and help you improve faster.

            </p>

            <div className="flex flex-col sm:flex-row gap-4 mt-8 w-full sm:w-auto justify-center md:justify-start">

              <Link href="/dashboard" className="w-full sm:w-auto">
                <Button className="w-full sm:w-auto px-8 py-5 bg-gradient-to-r from-blue-500 to-indigo-600">
                  Start Practicing
                </Button>
              </Link>

              <Button className="w-full sm:w-auto px-8 py-5 border border-white/20 bg-white/5 flex items-center justify-center gap-2">
                <Play size={18} />
                Demo
              </Button>

            </div>

          </div>



          {/* right AI card */}

          <div className="relative flex justify-center w-full">

            <div className="absolute w-[280px] md:w-[420px] h-[280px] md:h-[420px] bg-blue-500/20 blur-[120px] rounded-full" />

            <div className="relative w-[260px] sm:w-[300px] md:w-[420px] h-[260px] sm:h-[300px] md:h-[420px] rounded-3xl 
            bg-gradient-to-br from-blue-500/10 to-indigo-500/10 
            backdrop-blur-xl border border-blue-400/20
            shadow-[0_30px_80px_rgba(59,130,246,0.35)]
            flex items-center justify-center">

              <div className="text-center px-6">

                <div className="w-20 h-20 md:w-28 md:h-28 mx-auto mb-6 rounded-full 
                bg-blue-500/20 flex items-center justify-center
                shadow-[0_0_40px_rgba(59,130,246,0.8)]
                animate-pulse">

                  <span className="text-3xl md:text-5xl">🤖</span>

                </div>

                <h3 className="text-lg md:text-2xl font-semibold text-blue-400">
                  AI Interview Engine
                </h3>

                <p className="text-gray-400 mt-2 text-sm">
                  Neural interview simulation powered by AI
                </p>

              </div>

            </div>

          </div>

        </div>

      </section>



      {/* STATS */}

      <section className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-10 text-center pb-20 px-6">

        <Stat number="10+" label="Interviews" />
        <Stat number="95%" label="Success Rate" />
        <Stat number="24/7" label="Availability" />

      </section>



      {/* FEATURES */}

      <section className="max-w-7xl mx-auto px-6 pb-24">

        <div className="text-center mb-16">

          <h2 className="text-3xl md:text-4xl font-bold">
            AI Powered Features
          </h2>

          <p className="text-gray-400 mt-4">
            Everything you need to master interviews.
          </p>

        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">

          {features.map((feature, index) => {

            const Icon = feature.icon

            return (

              <div
                key={index}
                className="p-8 rounded-2xl bg-gradient-to-b from-[#0f172a] to-[#020617] border border-white/10 shadow-xl hover:shadow-[0_20px_60px_rgba(59,130,246,0.3)] transition"
              >

                <div className="w-12 h-12 flex items-center justify-center rounded-lg bg-blue-500/20 text-blue-400 mb-4">
                  <Icon />
                </div>

                <h3 className="text-xl font-semibold mb-2">
                  {feature.title}
                </h3>

                <p className="text-gray-400">
                  {feature.description}
                </p>

              </div>

            )

          })}

        </div>

      </section>



      {/* HOW IT WORKS */}

      <section className="max-w-7xl mx-auto px-6 pb-24">

        <div className="text-center mb-16">

          <h2 className="text-3xl md:text-4xl font-bold">
            How It Works
          </h2>

        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 text-center">

          <Step icon={UserPlus} title="Sign Up" text="Create account" />
          <Step icon={Settings} title="Customize" text="Select role" />
          <Step icon={Play} title="Practice" text="Start interview" />
          <Step icon={TrendingUp} title="Improve" text="Track progress" />

        </div>

      </section>



      {/* FOOTER */}

      <footer className="border-t border-white/10 py-8 text-center text-gray-500">

        © {new Date().getFullYear()} AI Interview Platform

      </footer>

    </div>

  )

}



function Stat({ number, label }) {

  return (

    <div>

      <h3 className="text-4xl md:text-5xl font-bold text-blue-400">
        {number}
      </h3>

      <p className="text-gray-400 mt-2">
        {label}
      </p>

    </div>

  )

}


function Step({ icon: Icon, title, text }) {

  return (

    <div className="flex flex-col items-center">

      <div className="w-16 h-16 flex items-center justify-center rounded-full bg-blue-500/20 text-blue-400 mb-4">
        <Icon />
      </div>

      <h3 className="text-xl font-semibold mb-2">
        {title}
      </h3>

      <p className="text-gray-400 text-sm">
        {text}
      </p>

    </div>

  )

}