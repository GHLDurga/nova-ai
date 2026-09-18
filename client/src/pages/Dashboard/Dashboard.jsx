import {
  Sparkles,
  Zap,
  History,
  FileText,
  MessageSquare,
  Image,
  Code2,
  Mail,
  Newspaper,
} from "lucide-react";

import { useEffect, useState } from "react";

import { useAuth } from "../../context/AuthContext";

import Sidebar from "../../components/layout/Sidebar";
import Navbar from "../../components/layout/Navbar";
import StatCard from "../../components/dashboard/StatCard";
import ToolCard from "../../components/dashboard/ToolCard";
import RecentActivity from "../../components/dashboard/RecentActivity";


// =========================================
// API URL
// =========================================

const API_URL = import.meta.env.VITE_API_URL;


// =========================================
// DASHBOARD COMPONENT
// =========================================

const Dashboard = () => {

  // =======================================
  // AUTH
  // =======================================

  const { user, token } = useAuth();


  // =======================================
  // SIDEBAR STATE
  // =======================================

  const [sidebarOpen, setSidebarOpen] =
    useState(false);


  // =======================================
  // DASHBOARD STATISTICS
  // =======================================

  const [stats, setStats] = useState({
    generations: 0,
    wordsGenerated: 0,
    imagesCreated: 0,
    historyItems: 0,
  });
   const [credits, setCredits] = useState({
  remaining: 0,
  used: 0,
  total: 100,
  plan: "free",
});

  const [loading, setLoading] =
    useState(true);


  const [error, setError] =
    useState("");


  // =======================================
  // FETCH REAL DASHBOARD STATISTICS
  // =======================================

  useEffect(() => {

    const fetchDashboardStats = async () => {

      // No token = user is not authenticated
      if (!token) {
        setLoading(false);
        return;
      }


      try {

        setLoading(true);

        setError("");


        const response = await fetch(
          `${API_URL}/history/stats`,
          {
            method: "GET",

            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );


        const data =
          await response.json();


        // Check API response

        if (
          !response.ok ||
          !data.success
        ) {

          throw new Error(
            data.message ||
            "Failed to load dashboard statistics"
          );

        }


        // Update statistics

        setStats(
          data.stats || {
            generations: 0,
            wordsGenerated: 0,
            imagesCreated: 0,
            historyItems: 0,
          }
        );

      } catch (error) {

        console.error(
          "Dashboard statistics error:",
          error
        );


        setError(
          error.message ||
          "Failed to load dashboard statistics"
        );

      } finally {

        setLoading(false);

      }

    };


    fetchDashboardStats();

  }, [token]);

  // =======================================
// FETCH CREDITS
// =======================================

useEffect(() => {

  const fetchCredits = async () => {

    if (!token) {
      return;
    }

    try {

      const response = await fetch(
        `${API_URL}/credits`,
        {
          method: "GET",

          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (data.success) {

        setCredits(data.credits);

      }

    } catch (error) {

      console.error(
        "Credits error:",
        error
      );

    }

  };

  fetchCredits();

}, [token]);


  // =======================================
  // AI TOOLS
  // =======================================

  const tools = [

    {
      title: "AI Chat Assistant",

      description:
        "Chat with an intelligent AI assistant.",

      icon: MessageSquare,

      path: "/tools/chat",
    },


    {
      title: "AI Image Generator",

      description:
        "Create stunning images from text.",

      icon: Image,

      path: "/tools/image",
    },


    {
      title: "AI Code Generator",

      description:
        "Generate clean code instantly.",

      icon: Code2,

      path: "/tools/code",
    },


    {
      title: "Text Summarizer",

      description:
        "Summarize long content quickly.",

      icon: FileText,

      path: "/tools/summarizer",
    },


    {
      title: "Email Generator",

      description:
        "Write professional emails with AI.",

      icon: Mail,

      path: "/tools/email",
    },


    {
      title: "Blog Generator",

      description:
        "Generate engaging blog content.",

      icon: Newspaper,

      path: "/tools/blog",
    },

  ];


  // =======================================
  // FORMAT NUMBERS
  // =======================================

  const formatNumber = (number) => {

    if (
      number === null ||
      number === undefined
    ) {
      return "0";
    }


    return Number(
      number
    ).toLocaleString();

  };


  // =======================================
  // CLOSE SIDEBAR
  // =======================================

  const closeSidebar = () => {
    setSidebarOpen(false);
  };


  // =======================================
  // OPEN SIDEBAR
  // =======================================

  const openSidebar = () => {
    setSidebarOpen(true);
  };


  // =======================================
  // RENDER
  // =======================================

  return (

    <div className="dashboard-layout">


      {/* ===================================
          SIDEBAR
      =================================== */}

      <Sidebar
        isOpen={sidebarOpen}
        closeSidebar={closeSidebar}
      />


      {/* ===================================
          MAIN CONTENT
      =================================== */}

      <div className="dashboard-main">


        {/* =================================
            NAVBAR
        ================================= */}

        <Navbar
          openSidebar={openSidebar}
        />


        {/* =================================
            DASHBOARD CONTENT
        ================================= */}

        <main className="dashboard-content">


          {/* =================================
              WELCOME SECTION
          ================================= */}

          <section className="welcome-section">

            <div>

              {/* Label */}

              <div className="welcome-label">

                <Sparkles size={17} />

                AI-powered workspace

              </div>


              {/* Heading */}

              <h1>

                Welcome back{" "}

                <span>
                  {user?.name || "there"}
                </span>

                👋

              </h1>


              {/* Description */}

              <p>

                Create, write, code and
                brainstorm with your AI
                workspace.

              </p>

            </div>


            {/* PLAN BADGE */}

            <div className="plan-badge">

              <Zap size={16} />

              {user?.plan || "free"} plan

            </div>

          </section>



          {/* =================================
              ERROR MESSAGE
          ================================= */}

          {error && (

            <div className="auth-error">

              {error}

            </div>

          )}



          {/* =================================
              STATISTICS
          ================================= */}

          <section className="stats-grid">


            {/* AI GENERATIONS */}

            <StatCard
              title="AI Generations"

              value={
                loading
                  ? "..."
                  : formatNumber(
                      stats.generations
                    )
              }

              description="Total generations"

              icon={Sparkles}
            />


            {/* WORDS GENERATED */}

            <StatCard
              title="Words Generated"

              value={
                loading
                  ? "..."
                  : formatNumber(
                      stats.wordsGenerated
                    )
              }

              description="Total words"

              icon={FileText}
            />


            {/* IMAGES CREATED */}

            <StatCard
              title="Images Created"

              value={
                loading
                  ? "..."
                  : formatNumber(
                      stats.imagesCreated
                    )
              }

              description="Total images"

              icon={Image}
            />


            {/* HISTORY ITEMS */}

            <StatCard
              title="History Items"

              value={
                loading
                  ? "..."
                  : formatNumber(
                      stats.historyItems
                    )
              }

              description="Saved generations"

              icon={History}
            />

          </section>

      {/* =================================
    AI CREDITS
================================= */}

<section className="credits-card">

  <div className="credits-header">

    <div>

      <div className="credits-title">

        <Zap size={20} />

        <span>
          AI Credits
        </span>

      </div>

      <p>
        {credits.remaining} credits remaining
      </p>

    </div>


    <div className="credits-number">

      {credits.remaining}

      <span>
        /{credits.total}
      </span>

    </div>

  </div>


  {/* PROGRESS BAR */}

  <div className="credits-progress">

    <div
      className="credits-progress-bar"
      style={{
        width: `${
          credits.total > 0
            ? Math.min(
                (credits.remaining /
                  credits.total) *
                  100,
                100
              )
            : 0
        }%`,
      }}
    />

  </div>


  {/* FOOTER */}

  <div className="credits-footer">

    <span>
      {credits.used} credits used
    </span>

    <button
      onClick={() => {
        window.location.href =
          "/pricing";
      }}
    >
      Upgrade Plan
    </button>

  </div>

</section>

          {/* =================================
              AI TOOLS
          ================================= */}

          <section className="dashboard-section">


            {/* SECTION HEADER */}

            <div className="section-header">

              <div>

                <h2>
                  AI Tools
                </h2>

                <p>
                  Choose a tool and start
                  creating.
                </p>

              </div>

            </div>


            {/* TOOLS GRID */}

            <div className="tools-grid">

              {tools.map((tool) => (

                <ToolCard
                  key={tool.title}
                  {...tool}
                />

              ))}

            </div>

          </section>



          {/* =================================
              RECENT ACTIVITY
          ================================= */}

          <section className="dashboard-section">

            <RecentActivity />

          </section>


        </main>

      </div>

    </div>

  );

};


// =========================================
// EXPORT
// =========================================

export default Dashboard;