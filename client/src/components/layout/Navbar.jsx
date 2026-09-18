import {
  Menu,
  Search,
  Bell,
  ChevronDown,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";


const Navbar = ({ openSidebar }) => {

  const { user } = useAuth();


  const getInitials = () => {

    if (!user?.name) {
      return "U";
    }

    return user.name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  };


  return (

    <header className="navbar">

      {/* Mobile menu */}

      <button
        className="mobile-menu-button"
        onClick={openSidebar}
      >

        <Menu size={23} />

      </button>


      {/* Search */}

      <div className="navbar-search">

        <Search size={18} />

        <input
          type="text"
          placeholder="Search anything..."
        />

        <span className="search-shortcut">
          Ctrl K
        </span>

      </div>


      {/* Right side */}

      <div className="navbar-right">


        {/* Notifications */}

        <button className="icon-button">

          <Bell size={20} />

          <span className="notification-dot" />

        </button>


        {/* User */}

        <div className="navbar-user">

          <div className="avatar">

            {user?.profilePicture ? (

              <img
                src={user.profilePicture}
                alt={user.name}
              />

            ) : (

              getInitials()

            )}

          </div>


          <div className="navbar-user-info">

            <strong>
              {user?.name || "User"}
            </strong>

            <span>
              {user?.plan || "Free"} Plan
            </span>

          </div>


          <ChevronDown size={16} />

        </div>

      </div>

    </header>
  );
};


export default Navbar;