import {
  LayoutDashboard,
  MessageSquare,
  Image,
  Code2,
  FileText,
  Mail,
  Newspaper,
  History,
  User,
  Settings,
  CreditCard,
  LogOut,
  Sparkles,
  X,
} from "lucide-react";

import { NavLink } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";


const Sidebar = ({ isOpen, closeSidebar }) => {

  const { logout } = useAuth();


  const mainLinks = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
  ];


  const aiTools = [
    {
      name: "AI Chat",
      path: "/tools/chat",
      icon: MessageSquare,
    },
    {
      name: "AI Image",
      path: "/tools/image",
      icon: Image,
    },
    {
      name: "AI Code",
      path: "/tools/code",
      icon: Code2,
    },
    {
      name: "Summarizer",
      path: "/tools/summarizer",
      icon: FileText,
    },
    {
      name: "Email Generator",
      path: "/tools/email",
      icon: Mail,
    },
    {
      name: "Blog Generator",
      path: "/tools/blog",
      icon: Newspaper,
    },
  ];


  const managementLinks = [
    {
      name: "History",
      path: "/history",
      icon: History,
    },
    {
      name: "Profile",
      path: "/profile",
      icon: User,
    },
    {
      name: "Settings",
      path: "/settings",
      icon: Settings,
    },
    {
      name: "Pricing",
      path: "/pricing",
      icon: CreditCard,
    },
  ];


  const linkClass = ({ isActive }) =>
    `sidebar-link ${isActive ? "active" : ""}`;


  const handleLogout = () => {

    logout();

    closeSidebar();

  };


  return (

    <>
      {isOpen && (
        <div
          className="sidebar-overlay"
          onClick={closeSidebar}
        />
      )}


      <aside
        className={`sidebar ${
          isOpen ? "sidebar-open" : ""
        }`}
      >

        {/* Logo */}

        <div className="sidebar-header">

          <div className="brand">

            <div className="brand-icon">
              <Sparkles size={20} />
            </div>

            <span>Nova AI</span>

          </div>


          <button
            className="sidebar-close"
            onClick={closeSidebar}
          >
            <X size={20} />
          </button>

        </div>


        {/* Navigation */}

        <nav className="sidebar-nav">


          <div className="sidebar-section">

            <p className="sidebar-title">
              MAIN
            </p>


            {mainLinks.map((item) => {

              const Icon = item.icon;

              return (

                <NavLink
                  key={item.name}
                  to={item.path}
                  className={linkClass}
                  onClick={closeSidebar}
                >

                  <Icon size={19} />

                  <span>{item.name}</span>

                </NavLink>

              );

            })}

          </div>


          <div className="sidebar-section">

            <p className="sidebar-title">
              AI TOOLS
            </p>


            {aiTools.map((item) => {

              const Icon = item.icon;

              return (

                <NavLink
                  key={item.name}
                  to={item.path}
                  className={linkClass}
                  onClick={closeSidebar}
                >

                  <Icon size={19} />

                  <span>{item.name}</span>

                </NavLink>

              );

            })}

          </div>


          <div className="sidebar-section">

            <p className="sidebar-title">
              MANAGEMENT
            </p>


            {managementLinks.map((item) => {

              const Icon = item.icon;

              return (

                <NavLink
                  key={item.name}
                  to={item.path}
                  className={linkClass}
                  onClick={closeSidebar}
                >

                  <Icon size={19} />

                  <span>{item.name}</span>

                </NavLink>

              );

            })}

          </div>

        </nav>


        {/* Logout */}

        <div className="sidebar-footer">

          <button
            className="sidebar-logout"
            onClick={handleLogout}
          >

            <LogOut size={19} />

            <span>Logout</span>

          </button>

        </div>

      </aside>

    </>
  );
};


export default Sidebar;