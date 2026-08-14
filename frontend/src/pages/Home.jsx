function Home() {
  return (
    <>
      <section className="hero">
        <h1>CivixAI 2030</h1>
        <p>
          AI-powered citizen problem solver for government schemes, emergency
          help, hospitals, police stations, fire stations, jobs, education, and
          local issue reporting.
        </p>
      </section>

      <div className="grid">
        <div className="card">
          <h3>Government Schemes</h3>
          <p>Find useful schemes for students, farmers, workers, and citizens.</p>
        </div>

        <div className="card">
          <h3>Emergency Support</h3>
          <p>Quick access to ambulance, police, fire, and disaster support.</p>
        </div>

        <div className="card">
          <h3>Hospitals</h3>
          <p>Search nearby hospitals and emergency medical services.</p>
        </div>

        <div className="card">
          <h3>Jobs & Education</h3>
          <p>Get career guidance, job roles, scholarships, and skill roadmaps.</p>
        </div>

        <div className="card">
          <h3>Citizen Reports</h3>
          <p>Report road damage, garbage, water, electricity, and civic issues.</p>
        </div>
      </div>
    </>
  );
}

export default Home;