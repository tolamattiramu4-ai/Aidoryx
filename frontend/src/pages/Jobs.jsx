import { useState } from "react";

function Jobs() {
  const [skill, setSkill] = useState("");
  const [result, setResult] = useState([]);

  const findJobs = () => {
    const userSkill = skill.toLowerCase();

    if (userSkill.includes("ai") || userSkill.includes("machine learning")) {
      setResult(["AI Engineer", "ML Engineer", "Data Scientist", "NLP Engineer"]);
    } else if (userSkill.includes("web") || userSkill.includes("react")) {
      setResult(["Frontend Developer", "Backend Developer", "Full Stack Developer"]);
    } else if (userSkill.includes("data")) {
      setResult(["Data Analyst", "Business Analyst", "Data Engineer"]);
    } else {
      setResult(["Software Engineer", "Technical Support", "Digital Skills Intern"]);
    }
  };

  return (
    <>
      <h1 className="section-title">Jobs & Education</h1>

      <div className="card">
        <h3>Career Guidance</h3>
        <p>Enter your skills and get suitable job roles.</p>

        <input
          type="text"
          placeholder="Example: AI, Web Development, Data Science"
          value={skill}
          onChange={(e) => setSkill(e.target.value)}
        />

        <button className="submit-btn" onClick={findJobs}>
          Find Jobs
        </button>

        {result.length > 0 && (
          <div className="success-box">
            <h3>Recommended Jobs:</h3>
            {result.map((job, index) => (
              <p key={index}>✅ {job}</p>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default Jobs;