const StatCard = ({
  title,
  value,
  description,
  icon: Icon,
}) => {

  return (

    <div className="stat-card">

      <div className="stat-card-top">

        <div className="stat-icon">
          <Icon size={21} />
        </div>

      </div>


      <div className="stat-value">
        {value}
      </div>


      <div className="stat-title">
        {title}
      </div>


      <div className="stat-description">
        {description}
      </div>

    </div>
  );
};


export default StatCard;