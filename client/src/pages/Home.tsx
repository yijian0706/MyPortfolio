import { useEffect, useState, useRef } from "react";
import "./home.css";

export default function Home() {
  const [isScrolled, setIsScrolled] = useState(false);
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
  // 1. Initialize the observer
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            // Use optional chaining here
            observerRef.current?.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    // 2. Start observing
    const elements = document.querySelectorAll(".fade-up");
    elements.forEach((el) => observerRef.current?.observe(el));

    // 3. Cleanup
    return () => observerRef.current?.disconnect();
  }, []);

  const projects = [
    {
      title: "Leong Hup Mobile App",
      description:
        "Built a full-featured mobile application for agricultural business management — handling complex workflows, data sync, and a clean mobile UI from scratch.",
      technologies: ["React Native", "CodeIgniter 4", "PHP", "SQL"],
      type: "Mobile Application",
      featured: true,
    },
    {
      title: "US Pizza CMS",
      description:
        "Comprehensive CMS interface for managing pizza restaurant operations and content, built with React and a PHP backend.",
      technologies: ["React", "CodeIgniter 4", "PHP", "SQL"],
      type: "Web Application",
    },
    {
      title: "ACPF Real-Time Voting",
      description:
        "Real-time voting system for live events with efficient database queries and smooth concurrent-user performance.",
      technologies: ["PHP", "SQL", "Real-time Systems"],
      type: "Event System",
    },
    {
      title: "Zero to One Hair Show",
      description:
        "Professional website showcasing hair styling services with modern, responsive UI design and clean visual hierarchy.",
      technologies: ["HTML", "CSS", "JavaScript"],
      type: "Website",
    },
    {
      title: "Paraller Skin Care",
      description:
        "Redesigned with responsive layouts and polished UI elements, delivering a significantly improved user experience.",
      technologies: ["HTML", "CSS", "JavaScript", "Responsive Design"],
      type: "Website Redesign",
    },
  ];

  const skills = {
    Frontend: ["React", "React Native", "JavaScript", "HTML & CSS", "Responsive Design"],
    Backend: ["PHP", "CodeIgniter 4", "SQL", "API Development", "CMS Development"],
    Other: ["UI / UX Principles", "Real-time Systems", "Problem Solving", "Information Security", "Client Communication"],
  };

  const marqueeItems = [
    "React", "React Native", "PHP", "CodeIgniter 4", "SQL",
    "JavaScript", "CMS Development", "API Development", "UI / UX", "Responsive Design",
  ];

  return (
    <>
      

      <div id="portfolio-root">
        {/* ===== NAVIGATION ===== */}
        <nav className={`p-nav ${isScrolled ? "scrolled" : ""}`}>
          <div className="p-nav-logo">T<span>Y</span>J</div>
          <div className="p-nav-links">
            {["about", "experience", "projects", "skills", "contact"].map((s) => (
              <a key={s} href={`#${s}`}>{s.charAt(0).toUpperCase() + s.slice(1)}</a>
            ))}
          </div>
        </nav>

        {/* ===== HERO ===== */}
        <section className="p-hero">
          <div className="p-hero-left fade-up">
            <div className="p-eyebrow">Portfolio 2025</div>
            <h1 className="p-hero-name">
              Tan<br /><em>Yi Jian</em>
            </h1>
            <p className="p-hero-subtitle">
              Full Stack Software Engineer specializing in React, React Native, and PHP —
              crafting digital experiences that are both functional and refined.
            </p>
            <div className="p-hero-cta">
              <a href="#projects" className="p-btn-primary">View My Work ↓</a>
              <a href="#contact" className="p-btn-outline">Get In Touch</a>
            </div>
          </div>

          <div className="p-hero-right fade-up" style={{ transitionDelay: "0.15s" }}>
            <div className="p-hero-available">
              <div className="p-status-dot" />
              <span>Open to opportunities</span>
            </div>
            <div className="p-hero-stat">
              <div className="p-hero-stat-num">5+</div>
              <div className="p-hero-stat-label">Projects Delivered</div>
            </div>
            <div className="p-hero-stat">
              <div className="p-hero-stat-num">6 mo</div>
              <div className="p-hero-stat-label">Industry Experience · IPS Software</div>
            </div>
            <div className="p-hero-stat">
              <div className="p-hero-stat-num">TARUMT</div>
              <div className="p-hero-stat-label">B.Sc. Information Security</div>
            </div>
          </div>
        </section>

        {/* ===== MARQUEE ===== */}
        <div className="p-marquee-wrap">
          <div className="p-marquee-track">
            {[...marqueeItems, ...marqueeItems].map((item, i) => (
              <div key={i} className="p-marquee-item">{item}</div>
            ))}
          </div>
        </div>

        {/* ===== ABOUT ===== */}
        <section id="about" className="p-about">
          <div className="fade-up">
            <div className="p-section-label">Who I Am</div>
            <h2 className="p-about-heading">
              Building things<br />that <em>actually work</em>
            </h2>
            <p className="p-about-text">
              I'm a motivated full-stack developer with hands-on experience building web and mobile
              applications. Currently completing my Bachelor's degree in Information Security at
              Tunku Abdul Rahman University of Management and Technology (TARUMT), I've developed
              a strong foundation in modern development practices and technologies.
            </p>
            <p className="p-about-text">
              During my internship at IPS Software Sdn Bhd, I worked on diverse projects ranging
              from CMS systems and responsive websites to real-time event systems and mobile
              applications. I'm passionate about creating clean, user-friendly interfaces and
              stable backend solutions that solve real-world problems.
            </p>
            <p className="p-about-text">
              My approach combines technical expertise with a focus on understanding client
              requirements, ensuring that every project delivers practical value and exceptional
              user experience.
            </p>
          </div>

          <div className="p-about-right fade-up" style={{ transitionDelay: "0.1s" }}>
            {[
              { label: "Currently Based In", value: "Malaysia" },
              { label: "Degree", value: "B.Sc. Information Security" },
              { label: "Primary Stack", value: "React · PHP · SQL" },
              { label: "GitHub", value: "yijian0706", href: "https://github.com/yijian0706" },
              { label: "LinkedIn", value: "jian-yi", href: "https://www.linkedin.com/in/jian-yi-45ab85360/" },
              { label: "Email", value: "ahyuan584@gmail.com", href: "mailto:ahyuan584@gmail.com" },
            ].map((f) => (
              <div className="p-fact-item" key={f.label}>
                <div className="p-fact-label">{f.label}</div>
                <div className="p-fact-value">
                  {f.href
                    ? <a className="p-fact-link" href={f.href} target="_blank" rel="noopener noreferrer">{f.value}</a>
                    : f.value}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ===== EXPERIENCE ===== */}
        <section id="experience" className="p-experience">
          <div className="p-exp-header fade-up">
            <div>
              <div className="p-section-label">Where I've Worked</div>
              <h2 className="p-exp-heading">Experience</h2>
            </div>
          </div>
          <div className="p-exp-card fade-up">
            <div className="p-exp-role">Full Stack Software Engineer</div>
            <div className="p-exp-company">IPS Software Sdn Bhd</div>
            <div className="p-exp-period">June 2025 – December 2025 · Internship</div>
            <ul className="p-exp-highlights">
              {[
                "Developed CMS interfaces and backend APIs using React and CodeIgniter 4, supporting restaurant operations at scale.",
                "Built a full-featured mobile application with React Native for agricultural business management (Leong Hup).",
                "Created a real-time voting system for live events, optimizing for smooth performance under concurrent load.",
                "Delivered responsive front-end websites including a hair show showcase and a skincare brand redesign.",
                "Handled bug fixes and feature updates across multiple active client projects.",
              ].map((h, i) => (
                <li key={i}>
                  <span className="p-exp-arrow">→</span>
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ===== PROJECTS ===== */}
        <section id="projects" className="p-projects">
          <div className="p-projects-header fade-up">
            <div className="p-section-label">What I've Built</div>
            <h2 className="p-projects-heading">Featured Projects</h2>
          </div>
          <div className="p-projects-grid">
            {projects.map((project, idx) => (
              <div
                key={idx}
                className={`p-project-card fade-up ${project.featured ? "p-project-card-featured" : ""}`}
                style={{ transitionDelay: `${idx * 0.05}s` }}
              >
                <div className="p-project-tag">{project.type}</div>
                <div className="p-project-title">{project.title}</div>
                <div className="p-project-desc">{project.description}</div>
                <div className="p-project-tech">
                  {project.technologies.map((tech, i) => (
                    <span className="p-tech-pill" key={i}>{tech}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ===== SKILLS ===== */}
        <section id="skills" className="p-skills">
          <div className="p-skills-label">What I Know</div>
          <h2 className="p-skills-heading fade-up">Technical Skills</h2>
          <div className="p-skills-grid fade-up">
            {Object.entries(skills).map(([group, items]) => (
              <div key={group}>
                <div className="p-skill-group-label">{group}</div>
                <div className="p-skill-list">
                  {items.map((skill) => (
                    <div className="p-skill-item" key={skill}>{skill}</div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ===== CONTACT ===== */}
        <section id="contact" className="p-contact">
          <div className="p-contact-inner fade-up">
            <div className="p-contact-label">Let's Connect</div>
            <h2 className="p-contact-heading">
              Got a project<br /><em>in mind?</em>
            </h2>
            <p className="p-contact-sub">
              I'm always open to hearing about new projects and opportunities.
              Drop me a message — I'd love to talk.
            </p>
            <div className="p-contact-buttons">
              <a
                href="https://mail.google.com/mail/?view=cm&fs=1&to=ahyuan584@gmail.com"
                target="_blank"
                rel="noopener noreferrer"
                className="p-btn-primary"
              >
                ✉ Email Me
              </a>
              <a
                href="https://wa.me/601119827665"
                target="_blank"
                rel="noopener noreferrer"
                className="p-btn-outline"
              >
                WhatsApp Me
              </a>
            </div>
            <div className="p-social-row">
              <a
                href="https://github.com/yijian0706"
                target="_blank"
                rel="noopener noreferrer"
                className="p-social-link"
              >
                GitHub
              </a>
              <a
                href="https://www.linkedin.com/in/jian-yi-45ab85360/"
                target="_blank"
                rel="noopener noreferrer"
                className="p-social-link"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </section>

        {/* ===== FOOTER ===== */}
        <footer className="p-footer">
          <div className="p-footer-logo">TYJ</div>
          <div className="p-footer-copy">© 2025 Tan Yi Jian · Built with passion</div>
        </footer>
      </div>
    </>
  );
}