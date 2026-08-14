function FireStations() {
  const fireStations = [
    {
      name: "Central Fire Station",
      location: "City Center",
      phone: "101",
    },
    {
      name: "Emergency Fire Control Room",
      location: "24/7 Service",
      phone: "101",
    },
    {
      name: "Disaster Response Team",
      location: "District Emergency Office",
      phone: "112",
    },
  ];

  return (
    <>
      <h1 className="section-title">Fire Stations & Disaster Support</h1>

      <div className="grid">
        {fireStations.map((station, index) => (
          <div className="card" key={index}>
            <h3>{station.name}</h3>
            <p><b>Location:</b> {station.location}</p>
            <p><b>Phone:</b> {station.phone}</p>
          </div>
        ))}
      </div>
    </>
  );
}

export default FireStations;