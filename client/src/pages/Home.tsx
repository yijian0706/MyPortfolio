import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Mail, Github, Linkedin, ExternalLink, Code2, Zap, Users } from "lucide-react";
import { useEffect, useState } from "react";

/**
 * Design Philosophy: Warm Professional with Organic Curves
 * - Warm color palette (cream, warm brown, coral, sage)
 * - Organic, flowing layouts with curved dividers
 * - Playfair Display for headings, Lato for body
 * - Smooth, natural animations and transitions
 */

export default function Home() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const projects = [
    {
      title: "US Pizza CMS",
      description: "Developed a comprehensive CMS interface using React for managing pizza restaurant operations and content.",
      technologies: ["React", "CodeIgniter 4", "PHP", "SQL"],
      type: "Web Application"
    },
    {
      title: "Leong Hup Mobile App",
      description: "Built a full-featured mobile application using React Native for agricultural business management.",
      technologies: ["React Native", "CodeIgniter 4", "PHP", "SQL"],
      type: "Mobile Application"
    },
    {
      title: "Zero to One Hair Show",
      description: "Created a professional website showcasing hair styling services with modern UI and responsive design.",
      technologies: ["HTML", "CSS", "JavaScript"],
      type: "Website"
    },
    {
      title: "Paraller Skin Care",
      description: "Redesigned and improved the website with responsive layouts and modern UI elements for better user experience.",
      technologies: ["HTML", "CSS", "JavaScript", "Responsive Design"],
      type: "Website"
    },
    {
      title: "ACPF Real-Time Voting System",
      description: "Built a real-time voting system for live events with efficient database queries and smooth performance.",
      technologies: ["PHP", "SQL", "Real-time Systems"],
      type: "Event System"
    }
  ];

  const skills = [
    "React", "React Native", "CodeIgniter 4", "PHP", "JavaScript", "HTML", "CSS",
    "SQL", "CMS Development", "API Development", "Responsive Design", "UI/UX"
  ];

  const experience = [
    {
      role: "Full Stack Software Engineer Internship",
      company: "IPS Software Sdn Bhd",
      period: "June 2025 - Dec 2025",
      highlights: [
        "Developed CMS interfaces and backend APIs using React and CodeIgniter 4",
        "Built mobile applications with React Native",
        "Created real-time voting systems for live events",
        "Handled bug fixes and feature updates for multiple projects"
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav
        className={`fixed top-0 w-full z-50 transition-all duration-300 ${
          isScrolled ? "bg-background shadow-lg" : "bg-transparent"
        }`}
      >
        <div className="container flex items-center justify-between h-16">
          <div className="text-2xl font-bold text-primary">TYJ</div>
          <div className="flex gap-6 items-center">
            <a href="#about" className="text-sm hover:text-primary transition-colors">
              About
            </a>
            <a href="#experience" className="text-sm hover:text-primary transition-colors">
              Experience
            </a>
            <a href="#projects" className="text-sm hover:text-primary transition-colors">
              Projects
            </a>
            <a href="#skills" className="text-sm hover:text-primary transition-colors">
              Skills
            </a>
            <a href="#contact" className="text-sm hover:text-primary transition-colors">
              Contact
            </a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url('https://d2xsxph8kpxj0f.cloudfront.net/310519663478829385/5zDWwhWjaRnCjw3XEKJ8ew/hero-background-blue-gjkSkEYeep6JVZXd7PRJDk.webp')`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundAttachment: "fixed"
          }}
        />
        <div className="absolute inset-0 bg-background/80 z-10" />

        <div className="container relative z-20 text-center fade-in-up">
          <h1 className="text-5xl md:text-7xl font-bold text-primary mb-6">
            Tan Yi Jian
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Full Stack Software Engineer specializing in React, React Native, and PHP development
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <a href="#projects" className="flex items-center gap-2">
                View My Work
                <ExternalLink size={16} />
              </a>
            </Button>
            <Button variant="outline" className="border-primary text-primary hover:bg-primary/10">
              <a href="#contact" className="flex items-center gap-2">
                Get In Touch
                <Mail size={16} />
              </a>
            </Button>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20 animate-bounce">
          <div className="w-6 h-10 border-2 border-primary rounded-full flex items-start justify-center p-2">
            <div className="w-1 h-2 bg-primary rounded-full animate-pulse" />
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-background">
        <div className="container">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-4xl font-bold text-primary mb-8">About Me</h2>
            <div className="space-y-6 text-lg text-muted-foreground">
              <p>
                I'm a motivated full-stack developer with hands-on experience building web and mobile applications.
                Currently completing my Bachelor's degree in Information Security at Tunku Abdul Rahman University of
                Management and Technology (TARUMT), I've developed a strong foundation in modern development practices
                and technologies.
              </p>
              <p>
                During my internship at IPS Software Sdn Bhd, I worked on diverse projects ranging from CMS systems
                and responsive websites to real-time event systems and mobile applications. I'm passionate about
                creating clean, user-friendly interfaces and stable backend solutions that solve real-world problems.
              </p>
              <p>
                My approach combines technical expertise with a focus on understanding client requirements, ensuring
                that every project delivers practical value and exceptional user experience.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Wave Divider 1 */}
      <svg
        className="w-full h-24 text-accent"
        viewBox="0 0 1200 120"
        preserveAspectRatio="none"
      >
        <path
          d="M0,50 Q300,0 600,50 T1200,50 L1200,120 L0,120 Z"
          fill="currentColor"
          opacity="0.3"
        />
      </svg>

      {/* Experience Section */}
      <section id="experience" className="py-20 bg-accent/10">
        <div className="container">
          <h2 className="text-4xl font-bold text-primary mb-12">Experience</h2>
          <div className="space-y-8">
            {experience.map((exp, idx) => (
              <Card key={idx} className="p-8 project-card border-l-4 border-l-primary">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
                  <div>
                    <h3 className="text-2xl font-bold text-primary">{exp.role}</h3>
                    <p className="text-lg text-secondary">{exp.company}</p>
                  </div>
                  <span className="text-sm font-semibold text-muted-foreground whitespace-nowrap">
                    {exp.period}
                  </span>
                </div>
                <ul className="space-y-2">
                  {exp.highlights.map((highlight, i) => (
                    <li key={i} className="flex gap-3 text-muted-foreground">
                      <span className="text-primary font-bold">•</span>
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Wave Divider 2 */}
      <svg
        className="w-full h-24 text-accent"
        viewBox="0 0 1200 120"
        preserveAspectRatio="none"
      >
        <path
          d="M0,50 Q300,100 600,50 T1200,50 L1200,0 L0,0 Z"
          fill="currentColor"
          opacity="0.3"
        />
      </svg>

      {/* Projects Section */}
      <section id="projects" className="py-20 bg-background">
        <div className="container">
          <h2 className="text-4xl font-bold text-primary mb-12">Featured Projects</h2>
          <div className="grid md:grid-cols-2 gap-8">
            {projects.map((project, idx) => (
              <Card key={idx} className="p-6 project-card overflow-hidden group">
                <div className="mb-4">
                  <div className="inline-block px-3 py-1 bg-primary/10 text-primary text-sm font-semibold rounded-full mb-3">
                    {project.type}
                  </div>
                  <h3 className="text-2xl font-bold text-primary mb-2">{project.title}</h3>
                </div>
                <p className="text-muted-foreground mb-6">{project.description}</p>
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((tech, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 bg-secondary/20 text-secondary text-xs font-medium rounded-full"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Wave Divider 3 */}
      <svg
        className="w-full h-24 text-secondary"
        viewBox="0 0 1200 120"
        preserveAspectRatio="none"
      >
        <path
          d="M0,50 Q300,0 600,50 T1200,50 L1200,120 L0,120 Z"
          fill="currentColor"
          opacity="0.2"
        />
      </svg>

      {/* Skills Section */}
      <section id="skills" className="py-20 bg-secondary/10">
        <div className="container">
          <h2 className="text-4xl font-bold text-primary mb-12">Technical Skills</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <Code2 className="text-primary" size={24} />
                <h3 className="text-xl font-bold text-primary">Frontend</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {["React", "React Native", "HTML", "CSS", "JavaScript"].map((skill) => (
                  <span key={skill} className="skill-badge">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <Zap className="text-primary" size={24} />
                <h3 className="text-xl font-bold text-primary">Backend</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {["PHP", "CodeIgniter 4", "SQL", "API Development"].map((skill) => (
                  <span key={skill} className="skill-badge">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <Users className="text-primary" size={24} />
                <h3 className="text-xl font-bold text-primary">Other</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {["CMS Development", "Responsive Design", "UI/UX", "Problem Solving"].map((skill) => (
                  <span key={skill} className="skill-badge">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-background">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-4xl font-bold text-primary mb-6">Let's Work Together</h2>
            <p className="text-lg text-muted-foreground mb-8">
              I'm always interested in hearing about new projects and opportunities. Feel free to reach out!
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground">
  <a 
    href="https://mail.google.com/mail/?view=cm&fs=1&to=ahyuan584@gmail.com" 
    target="_blank" 
    rel="noopener noreferrer" 
    className="flex items-center gap-2"
  >
    <Mail size={16} />
    Email Me
  </a>
</Button>
              <Button variant="outline" className="border-[#25D366] text-[#25D366] hover:bg-[#25D366]/10">
  <a 
    href="https://wa.me/601119827665" 
    target="_blank" 
    rel="noopener noreferrer" 
    className="flex items-center gap-2"
  >
    {/* You can add a WhatsApp icon here if you have Lucide-react or similar installed */}
    <svg 
      viewBox="0 0 24 24" 
      width="16" 
      height="16" 
      stroke="currentColor" 
      strokeWidth="2" 
      fill="none" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 1 1-7.6-10.4 8.38 8.38 0 0 1 3.8.9L21 3.5Z" />
    </svg>
    WhatsApp Me
  </a>
</Button>
            </div>
            <div className="flex gap-6 justify-center mt-8">
              <a
                href="https://github.com/yijian0706"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Github size={24} />
              </a>
              <a
                href="https://www.linkedin.com/in/jian-yi-45ab85360/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Linkedin size={24} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary/5 border-t border-border py-8">
        <div className="container text-center text-muted-foreground text-sm">
          <p>© 2025 Tan Yi Jian. All rights reserved.</p>
          <p className="mt-2">Built with React, Tailwind CSS, and a passion for clean code.</p>
        </div>
      </footer>
    </div>
  );
}
