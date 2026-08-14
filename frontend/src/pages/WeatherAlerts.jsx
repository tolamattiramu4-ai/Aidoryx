function WeatherAlerts() {
  const alerts = [
    {
      type: "Heavy Rain Alert",
      area: "Your District",
      advice: "Avoid flooded roads and keep emergency numbers ready.",
    },
    {
      type: "Heat Wave Alert",
      area: "Urban and rural areas",
      advice: "Drink water, avoid afternoon travel, and help elderly people.",
    },
    {
      type: "Thunderstorm Alert",
      area: "Open fields and outdoor areas",
      advice: "Stay indoors and avoid standing under trees.",
    },
    {
      type: "Flood Safety",
      area: "Low-lying areas",
      advice: "Move to safer places and follow local authority instructions.",
    },
  ];

  return (
    <div>
      <h1 className="section-title">Weather Alerts & Safety</h1>

      <div className="grid">
        {alerts.map((alert, index) => (
          <div className="card" key={index}>
            <h3>{alert.type}</h3>
            <p><b>Area:</b> {alert.area}</p>
            <p><b>Safety Advice:</b> {alert.advice}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default WeatherAlerts;