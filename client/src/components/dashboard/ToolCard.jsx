import {
  ArrowRight,
} from "lucide-react";

import { Link } from "react-router-dom";


const ToolCard = ({
  title,
  description,
  icon: Icon,
  path,
}) => {

  return (

    <Link
      to={path}
      className="tool-card"
    >

      <div className="tool-card-icon">

        <Icon size={22} />

      </div>


      <div className="tool-card-content">

        <h3>
          {title}
        </h3>

        <p>
          {description}
        </p>

      </div>


      <ArrowRight
        className="tool-arrow"
        size={19}
      />

    </Link>
  );
};


export default ToolCard;