import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { Play, Video, Image as ImageIcon, Zap, Mail, Send, Sparkles, Film, Wand2 } from 'lucide-react';
import VideoPlayer from '../components/VideoPlayer';
import { toast } from 'sonner';
import { Toaster } from '../components/ui/sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function HomePage({ onCreditsClick }) {
  const [projects, setProjects] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await axios.get(`${API}/projects`);
      setProjects(response.data);
    } catch (error) {
      console.error('Error fetching projects:', error);
    }
  };

  const handleProjectClick = async (projectId) => {
    try {
      const response = await axios.get(`${API}/projects/${projectId}`);
      setSelectedVideo(response.data.video_data);
    } catch (error) {
      console.error('Error fetching video:', error);
      toast.error('Failed to load video');
    }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    toast.success('Message sent successfully! We\'ll get back to you soon.');
    setContactForm({ name: '', email: '', message: '' });
  };

  const fadeUp = {
    initial: { opacity: 0, y: 40 },
    whileInView: { opacity: 1, y: 0 },
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
    viewport: { once: true }
  };

  const services = [
    {
      icon: <Video className="w-8 h-8" />,
      title: "Video Editing",
      description: "Cinematic storytelling that captures attention and drives results"
    },
    {
      icon: <ImageIcon className="w-8 h-8" />,
      title: "Photo Editing",
      description: "Professional retouching and enhancement for stunning visuals"
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: "Reels & Short-Form Content",
      description: "Viral-ready content optimized for social media platforms"
    },
    {
      icon: <Play className="w-8 h-8" />,
      title: "Brand Visuals",
      description: "Cohesive visual identity that elevates your brand presence"
    },
    {
      icon: <Sparkles className="w-8 h-8" />,
      title: "Animation",
      description: "Dynamic animated content that brings your vision to life"
    },
    {
      icon: <Film className="w-8 h-8" />,
      title: "Motion Graphics",
      description: "Eye-catching motion design for modern digital experiences"
    },
    {
      icon: <Wand2 className="w-8 h-8" />,
      title: "VFX (Visual Effects)",
      description: "Professional visual effects that transform ordinary footage into extraordinary content"
    }
  ];

  const placeholderProjects = [
    {
      id: 'placeholder-1',
      title: 'Luxury Brand Film',
      category: 'Commercial',
      thumbnail: 'https://images.unsplash.com/photo-1738247999648-c251148e4dea?q=85&w=800'
    },
    {
      id: 'placeholder-2',
      title: 'Fashion Editorial',
      category: 'Fashion',
      thumbnail: 'https://images.pexels.com/photos/9218709/pexels-photo-9218709.jpeg?auto=compress&cs=tinysrgb&w=800'
    },
    {
      id: 'placeholder-3',
      title: 'Product Showcase',
      category: 'Commercial',
      thumbnail: 'https://images.unsplash.com/photo-1645819618980-b68561c410f9?q=85&w=800'
    }
  ];

  const displayProjects = projects.length > 0 ? projects : placeholderProjects;

  return (
    <div className="min-h-screen bg-[#050505] text-[#ededed]">
      <Toaster position="top-center" theme="dark" />
      
      {/* Subtle Background Visual Enhancement */}
      <div className="noise-overlay" />
      <div className="gradient-orbs" />
      
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden" data-testid="hero-section">
        <div 
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: 'url(https://images.pexels.com/photos/9665186/pexels-photo-9665186.jpeg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#050505]/50 to-[#050505]" />
        
        <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
          <motion.h1 
            className="text-5xl sm:text-6xl lg:text-8xl font-bold tracking-tighter mb-6 uppercase"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
            data-testid="hero-title"
          >
            Rexora Media
          </motion.h1>
          
          <motion.p 
            className="text-xl sm:text-2xl lg:text-3xl text-[#a1a1aa] mb-12 tracking-wide font-light"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            data-testid="hero-tagline"
          >
            Visuals built to perform
          </motion.p>
          
          <motion.button 
            className="btn-primary inline-flex items-center gap-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => document.getElementById('work').scrollIntoView({ behavior: 'smooth' })}
            data-testid="hero-cta-button"
          >
            <Play className="w-5 h-5" />
            View Work
          </motion.button>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24" data-testid="services-section">
        <motion.h2 
          className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-16 text-center tracking-tight"
          {...fadeUp}
        >
          What We Do
        </motion.h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {services.map((service, index) => (
            <motion.div
              key={index}
              className="glass-card p-8 card-hover rounded-lg"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              data-testid={`service-card-${index}`}
            >
              <div className="text-[#D4AF37] mb-4">{service.icon}</div>
              <h3 className="text-xl font-bold mb-3">{service.title}</h3>
              <p className="text-[#a1a1aa] text-sm leading-relaxed">{service.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Work/Projects Section */}
      <section id="work" className="py-24 md:py-32 px-6 md:px-12 lg:px-24 bg-[#0a0a0a]" data-testid="work-section">
        <motion.h2 
          className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-16 text-center tracking-tight"
          {...fadeUp}
        >
          Selected Work
        </motion.h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {displayProjects.map((project, index) => (
            <motion.div
              key={project.id}
              className="video-thumbnail aspect-[4/5] rounded-lg overflow-hidden relative group"
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              onClick={() => project.id.startsWith('placeholder') ? null : handleProjectClick(project.id)}
              data-testid={`project-card-${index}`}
            >
              <img 
                src={project.thumbnail || 'https://images.unsplash.com/photo-1738247999648-c251148e4dea?q=85&w=800'} 
                alt={project.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute bottom-0 left-0 right-0 p-6 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                <p className="text-xs text-[#D4AF37] mb-2 uppercase tracking-widest">{project.category}</p>
                <h3 className="text-xl font-bold">{project.title}</h3>
              </div>
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <Play className="w-12 h-12 text-white" />
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* About Section */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24" data-testid="about-section">
        <div className="max-w-4xl mx-auto text-center">
          <motion.h2 
            className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-8 tracking-tight"
            {...fadeUp}
          >
            About Us
          </motion.h2>
          <motion.p 
            className="text-lg sm:text-xl text-[#a1a1aa] leading-relaxed mb-6"
            {...fadeUp}
          >
            Rexora Media is a creative visual studio specializing in high-end video production, 
            photo editing, and brand storytelling.
          </motion.p>
          <motion.p 
            className="text-lg sm:text-xl text-[#a1a1aa] leading-relaxed"
            {...fadeUp}
          >
            We craft visuals that don't just look good—they perform. Every frame is engineered 
            to captivate, convert, and leave a lasting impression.
          </motion.p>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24 bg-[#0a0a0a]" data-testid="contact-section">
        <div className="max-w-2xl mx-auto">
          <motion.h2 
            className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-12 text-center tracking-tight"
            {...fadeUp}
          >
            Get In Touch
          </motion.h2>
          
          <motion.div className="text-center mb-8" {...fadeUp}>
            <a 
              href="mailto:rexoramedia10@gmail.com" 
              className="text-[#D4AF37] text-lg hover:underline inline-flex items-center gap-2"
              data-testid="contact-email"
            >
              <Mail className="w-5 h-5" />
              rexoramedia10@gmail.com
            </a>
          </motion.div>

          <motion.form 
            onSubmit={handleContactSubmit}
            className="space-y-6"
            {...fadeUp}
            data-testid="contact-form"
          >
            <div>
              <input
                type="text"
                placeholder="Your Name"
                value={contactForm.name}
                onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                className="w-full px-6 py-4 bg-[#1a1a1a] border border-[rgba(255,255,255,0.08)] rounded-lg text-white placeholder-[#a1a1aa] focus:border-[#D4AF37] focus:outline-none transition-colors"
                required
                data-testid="contact-name-input"
              />
            </div>
            <div>
              <input
                type="email"
                placeholder="Your Email"
                value={contactForm.email}
                onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                className="w-full px-6 py-4 bg-[#1a1a1a] border border-[rgba(255,255,255,0.08)] rounded-lg text-white placeholder-[#a1a1aa] focus:border-[#D4AF37] focus:outline-none transition-colors"
                required
                data-testid="contact-email-input"
              />
            </div>
            <div>
              <textarea
                placeholder="Your Message"
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                rows={6}
                className="w-full px-6 py-4 bg-[#1a1a1a] border border-[rgba(255,255,255,0.08)] rounded-lg text-white placeholder-[#a1a1aa] focus:border-[#D4AF37] focus:outline-none transition-colors resize-none"
                required
                data-testid="contact-message-input"
              />
            </div>
            <button
              type="submit"
              className="w-full btn-primary inline-flex items-center justify-center gap-2"
              data-testid="contact-submit-button"
            >
              <Send className="w-5 h-5" />
              Send Message
            </button>
          </motion.form>
        </div>
      </section>

      {/* Footer with Credits */}
      <footer className="py-12 px-6 text-center text-[#a1a1aa] border-t border-[rgba(255,255,255,0.08)]">
        <p>&copy; 2025 Rexora Media. All rights reserved.</p>
        <button 
          onClick={onCreditsClick}
          className="mt-2 text-[#a1a1aa] hover:text-[#D4AF37] transition-colors cursor-pointer text-sm"
          data-testid="credits-trigger"
        >
          Credits
        </button>
      </footer>

      {selectedVideo && (
        <VideoPlayer 
          videoData={selectedVideo}
          onClose={() => setSelectedVideo(null)}
        />
      )}
    </div>
  );
}
