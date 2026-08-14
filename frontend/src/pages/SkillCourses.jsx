function SkillCourses() {
  const courses = [
    {
      title: "AI & Machine Learning Roadmap",
      skills: "Python, NumPy, Pandas, Machine Learning, Deep Learning, LLMs",
      platforms: "YouTube, Coursera, Google AI, Microsoft Learn",
    },
    {
      title: "Web Development Roadmap",
      skills: "HTML, CSS, JavaScript, React, Node.js, FastAPI",
      platforms: "freeCodeCamp, MDN, W3Schools, Udemy",
    },
    {
      title: "Data Analytics Roadmap",
      skills: "Excel, SQL, Python, Power BI, Tableau, Statistics",
      platforms: "Google Data Analytics, Microsoft Learn, Kaggle",
    },
    {
      title: "Cyber Security Roadmap",
      skills: "Networking, Linux, Web Security, Ethical Hacking Basics",
      platforms: "TryHackMe, Cisco Skills for All, OWASP",
    },
  ];

  return (
    <div>
      <h1 className="section-title">Skill Courses & Roadmaps</h1>

      <div className="grid">
        {courses.map((course, index) => (
          <div className="card" key={index}>
            <h3>{course.title}</h3>
            <p>
              <b>Learn:</b> {course.skills}
            </p>
            <p>
              <b>Platforms:</b> {course.platforms}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default SkillCourses;