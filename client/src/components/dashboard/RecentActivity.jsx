import {
  MessageSquare,
  Image,
  Code2,
  FileText,
  Mail,
  Newspaper,
  Sparkles,
} from "lucide-react";

import { useEffect, useState } from "react";

import { useAuth } from "../../context/AuthContext";


const API_URL = import.meta.env.VITE_API_URL;


const RecentActivity = () => {

  const { token } = useAuth();

  const [activities, setActivities] =
    useState([]);

  const [loading, setLoading] =
    useState(true);


  // =========================================
  // TOOL ICON
  // =========================================

  const getToolIcon = (tool) => {

    switch (tool) {

      case "chat":
        return MessageSquare;

      case "image":
        return Image;

      case "code":
        return Code2;

      case "summarizer":
        return FileText;

      case "email":
        return Mail;

      case "blog":
        return Newspaper;

      default:
        return Sparkles;
    }

  };


  // =========================================
  // TOOL NAME
  // =========================================

  const getToolName = (tool) => {

    switch (tool) {

      case "chat":
        return "AI Chat Assistant";

      case "image":
        return "AI Image Generator";

      case "code":
        return "AI Code Generator";

      case "summarizer":
        return "Text Summarizer";

      case "email":
        return "Email Generator";

      case "blog":
        return "Blog Generator";

      default:
        return "AI Tool";
    }

  };


  // =========================================
  // TIME FORMAT
  // =========================================

  const formatTime = (date) => {

    if (!date) {
      return "";
    }


    const createdAt =
      new Date(date);

    const now =
      new Date();


    const difference =
      now - createdAt;


    const seconds =
      Math.floor(
        difference / 1000
      );


    if (seconds < 60) {
      return "Just now";
    }


    const minutes =
      Math.floor(
        seconds / 60
      );


    if (minutes < 60) {

      return `${minutes} minute${
        minutes === 1 ? "" : "s"
      } ago`;

    }


    const hours =
      Math.floor(
        minutes / 60
      );


    if (hours < 24) {

      return `${hours} hour${
        hours === 1 ? "" : "s"
      } ago`;

    }


    const days =
      Math.floor(
        hours / 24
      );


    if (days < 7) {

      return `${days} day${
        days === 1 ? "" : "s"
      } ago`;

    }


    return createdAt.toLocaleDateString();

  };


  // =========================================
  // FETCH RECENT ACTIVITY
  // =========================================

  useEffect(() => {

    const fetchActivity = async () => {

      if (!token) {

        setLoading(false);

        return;
      }


      try {

        setLoading(true);


        const response = await fetch(
          `${API_URL}/history/recent`,
          {
            method: "GET",

            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        );


        const data =
          await response.json();


        if (
          !response.ok ||
          !data.success
        ) {

          throw new Error(
            data.message ||
            "Failed to fetch recent activity"
          );

        }


        setActivities(
          data.history || []
        );


      } catch (error) {

        console.error(
          "Recent activity error:",
          error
        );

        setActivities([]);


      } finally {

        setLoading(false);

      }

    };


    fetchActivity();

  }, [token]);


  // =========================================
  // RENDER
  // =========================================

  return (

    <div className="activity-card">


      {/* =====================================
          HEADER
      ===================================== */}

      <div className="section-header">

        <div>

          <h2>
            Recent Activity
          </h2>

          <p>
            Your latest AI activity
          </p>

        </div>

      </div>


      {/* =====================================
          ACTIVITY LIST
      ===================================== */}

      <div className="activity-list">


        {/* ===================================
            LOADING
        =================================== */}

        {loading && (

          <div className="activity-empty">

            <Sparkles size={24} />

            <p>
              Loading activity...
            </p>

          </div>

        )}


        {/* ===================================
            EMPTY
        =================================== */}

        {!loading &&
          activities.length === 0 && (

            <div className="activity-empty">

              <Sparkles size={24} />

              <p>
                No AI activity yet.
              </p>

              <span>
                Start using an AI tool
                to see your activity here.
              </span>

            </div>

          )}


        {/* ===================================
            ACTIVITIES
        =================================== */}

        {!loading &&
          activities.length > 0 &&
          activities.map(
            (activity) => {

              const Icon =
                getToolIcon(
                  activity.tool
                );


              return (

                <div
                  className="activity-item"
                  key={activity._id}
                >


                  {/* ICON */}

                  <div className="activity-icon">

                    <Icon size={18} />

                  </div>


                  {/* CONTENT */}

                  <div className="activity-content">

                    <strong>

                      {getToolName(
                        activity.tool
                      )}

                    </strong>


                    <span>

                      {activity.input
                        ? activity.input
                            .substring(0, 80)
                        : "Generated content"}

                      {activity.input &&
                        activity.input.length >
                          80 &&
                        "..."}

                    </span>

                  </div>


                  {/* TIME */}

                  <time>

                    {formatTime(
                      activity.createdAt
                    )}

                  </time>


                </div>

              );

            }
          )}

      </div>

    </div>

  );

};


export default RecentActivity;