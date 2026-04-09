/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from "motion/react";
import { 
  Eye, 
  ShieldCheck, 
  Award, 
  Wrench, 
  Instagram, 
  Facebook, 
  MapPin, 
  Clock, 
  Phone, 
  ChevronRight, 
  Star,
  Menu,
  X,
  MessageCircle
} from "lucide-react";
import { useState, useEffect } from "react";

// --- Components ---

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Coleções", href: "#colecoes" },
    { name: "Diferenciais", href: "#diferenciais" },
    { name: "Lentes", href: "#lentes" },
    { name: "Depoimentos", href: "#depoimentos" },
  ];

  return (
    <nav 
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
        isScrolled ? "bg-matte-black/90 backdrop-blur-md py-4 border-b border-gold/20" : "bg-transparent py-8"
      }`}
    >
      <div className="container mx-auto px-6 flex justify-between items-center">
        <a href="#" className="text-2xl font-serif font-bold tracking-widest text-gold">
          VISIONNAIRE
        </a>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center space-x-8">
          {navLinks.map((link) => (
            <a 
              key={link.name} 
              href={link.href} 
              className="text-xs uppercase tracking-widest hover:text-gold transition-colors"
            >
              {link.name}
            </a>
          ))}
          <a 
            href="#agendar" 
            className="bg-gold text-matte-black px-6 py-2 text-xs font-bold uppercase tracking-widest hover:bg-gold-light transition-all"
          >
            Agendar Exame
          </a>
        </div>

        {/* Mobile Toggle */}
        <button 
          className="md:hidden text-gold"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 w-full bg-matte-black border-b border-gold/20 py-8 md:hidden"
          >
            <div className="flex flex-col items-center space-y-6">
              {navLinks.map((link) => (
                <a 
                  key={link.name} 
                  href={link.href} 
                  className="text-sm uppercase tracking-widest"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.name}
                </a>
              ))}
              <a 
                href="#agendar" 
                className="bg-gold text-matte-black px-8 py-3 text-xs font-bold uppercase tracking-widest"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Agendar Exame
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Hero = () => {
  return (
    <section className="relative h-screen flex items-center overflow-hidden">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&q=80&w=2000" 
          alt="Luxury Eyewear" 
          className="w-full h-full object-cover opacity-40"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-matte-black via-matte-black/60 to-transparent"></div>
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-3xl">
          <motion.span 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="text-gold uppercase tracking-[0.3em] text-xs font-bold mb-4 block"
          >
            Estilo & Precisão
          </motion.span>
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-5xl md:text-8xl font-serif leading-[1.1] mb-8 text-balance"
          >
            Sua visão merece o <span className="italic text-gold">melhor ângulo</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-lg md:text-xl text-off-white/70 mb-10 max-w-xl font-light leading-relaxed"
          >
            Descubra a fusão perfeita entre tecnologia oftalmológica de ponta e o design das marcas mais exclusivas do mundo.
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <a 
              href="#agendar" 
              className="bg-gold text-matte-black px-10 py-5 text-sm font-bold uppercase tracking-widest hover:bg-gold-light transition-all text-center"
            >
              Agendar Exame Grátis
            </a>
            <a 
              href="#colecoes" 
              className="border border-off-white/30 px-10 py-5 text-sm font-bold uppercase tracking-widest hover:bg-off-white hover:text-matte-black transition-all text-center"
            >
              Ver Coleções
            </a>
          </motion.div>
        </div>
      </div>

      {/* Vertical Rail Text */}
      <div className="hidden lg:block absolute right-12 bottom-24 vertical-text text-[10px] uppercase tracking-[0.5em] text-gold/50 font-bold">
        Luxury Eyewear Experience • Since 2024
      </div>
    </section>
  );
};

const Differentials = () => {
  const items = [
    {
      icon: <Award className="text-gold" size={32} />,
      title: "Marcas Exclusivas",
      desc: "Curadoria das melhores grifes internacionais e nacionais."
    },
    {
      icon: <Eye className="text-gold" size={32} />,
      title: "Laboratório Próprio",
      desc: "Precisão absoluta e entrega ágil para suas lentes."
    },
    {
      icon: <ShieldCheck className="text-gold" size={32} />,
      title: "Garantia de Adaptação",
      desc: "Seu conforto visual é nossa prioridade absoluta."
    },
    {
      icon: <Wrench className="text-gold" size={32} />,
      title: "Manutenção Vitalícia",
      desc: "Ajustes e limpeza ultrassônica gratuita para sempre."
    }
  ];

  return (
    <section id="diferenciais" className="py-24 bg-matte-black border-y border-gold/10">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {items.map((item, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="flex flex-col items-center text-center group"
            >
              <div className="mb-6 p-4 rounded-full border border-gold/20 group-hover:border-gold/50 transition-colors">
                {item.icon}
              </div>
              <h3 className="text-xl font-serif mb-3">{item.title}</h3>
              <p className="text-sm text-off-white/60 leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Collections = () => {
  const categories = [
    {
      title: "Grau",
      subtitle: "Elegância Diária",
      img: "https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&q=80&w=800",
      size: "lg"
    },
    {
      title: "Solar",
      subtitle: "Proteção Premium",
      img: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&q=80&w=800",
      size: "sm"
    },
    {
      title: "Infantil",
      subtitle: "Conforto & Cor",
      img: "https://images.unsplash.com/photo-1591076482161-42ce6da69f67?auto=format&fit=crop&q=80&w=800",
      size: "sm"
    },
    {
      title: "Esportivo",
      subtitle: "Alta Performance",
      img: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&q=80&w=800",
      size: "md"
    }
  ];

  return (
    <section id="colecoes" className="py-24 bg-off-white text-matte-black">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
          <div className="max-w-2xl">
            <span className="text-gold uppercase tracking-widest text-xs font-bold mb-4 block">Nossas Vitrines</span>
            <h2 className="text-4xl md:text-6xl font-serif">Coleções que definem <span className="italic">personalidade</span></h2>
          </div>
          <a href="#" className="group flex items-center gap-2 text-xs font-bold uppercase tracking-widest border-b border-matte-black pb-1">
            Explorar Tudo <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {categories.map((cat, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className={`relative overflow-hidden group cursor-pointer ${
                cat.size === "lg" ? "md:col-span-7 h-[500px]" : 
                cat.size === "md" ? "md:col-span-5 h-[500px]" : 
                "md:col-span-6 h-[400px]"
              }`}
            >
              <img 
                src={cat.img} 
                alt={cat.title} 
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-matte-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity"></div>
              <div className="absolute bottom-8 left-8 text-off-white">
                <span className="text-[10px] uppercase tracking-[0.3em] font-bold text-gold mb-2 block">{cat.subtitle}</span>
                <h3 className="text-3xl font-serif">{cat.title}</h3>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const LensSimulator = () => {
  const [activeLens, setActiveLens] = useState(0);
  
  const lenses = [
    {
      name: "Comum",
      desc: "Lentes padrão sem tratamentos adicionais. Sujeitas a reflexos e cansaço visual.",
      color: "bg-off-white/10"
    },
    {
      name: "Antirreflexo",
      desc: "Elimina reflexos indesejados, proporcionando visão nítida e estética superior.",
      color: "bg-blue-400/20"
    },
    {
      name: "Filtro Azul",
      desc: "Protege seus olhos da luz nociva de telas digitais, reduzindo a fadiga ocular.",
      color: "bg-indigo-600/30"
    }
  ];

  return (
    <section id="lentes" className="py-24 bg-matte-black overflow-hidden">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-gold uppercase tracking-widest text-xs font-bold mb-4 block">Tecnologia Visual</span>
            <h2 className="text-4xl md:text-5xl font-serif mb-8">A ciência por trás do <span className="italic text-gold">conforto</span></h2>
            
            <div className="space-y-6">
              {lenses.map((lens, idx) => (
                <div 
                  key={idx}
                  className={`p-6 border transition-all cursor-pointer ${
                    activeLens === idx ? "border-gold bg-gold/5" : "border-off-white/10 hover:border-off-white/30"
                  }`}
                  onClick={() => setActiveLens(idx)}
                >
                  <h4 className={`text-lg font-serif mb-2 ${activeLens === idx ? "text-gold" : "text-off-white"}`}>
                    {lens.name}
                  </h4>
                  <p className="text-sm text-off-white/60">{lens.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>

          <div className="relative h-[400px] md:h-[500px] flex items-center justify-center">
            {/* Visual Simulator Representation */}
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&q=80&w=1000')] bg-cover bg-center rounded-2xl opacity-40"></div>
            
            <motion.div 
              key={activeLens}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`relative w-64 h-64 md:w-80 md:h-80 rounded-full border-4 border-gold/30 backdrop-blur-[2px] flex items-center justify-center overflow-hidden shadow-2xl ${lenses[activeLens].color}`}
            >
              <div className="text-center p-8">
                <Eye size={48} className="mx-auto mb-4 text-gold" />
                <span className="text-xs uppercase tracking-widest font-bold">Simulação {lenses[activeLens].name}</span>
              </div>
              
              {/* Lens Reflection Effect */}
              <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/20 to-transparent pointer-events-none"></div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

const Testimonials = () => {
  const reviews = [
    {
      name: "Helena Souza",
      role: "Designer de Interiores",
      text: "O atendimento da Visionnaire é impecável. Encontrei uma armação que realmente combina com meu rosto e as lentes são as melhores que já usei.",
      img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200"
    },
    {
      name: "Ricardo Mendes",
      role: "Empresário",
      text: "Precisão no exame e rapidez na entrega. O laboratório próprio faz toda a diferença. Recomendo pela confiança e estilo.",
      img: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200"
    },
    {
      name: "Ana Beatriz",
      role: "Arquiteta",
      text: "A curadoria de marcas é fantástica. É difícil escolher apenas um par! A equipe é muito técnica e atenciosa.",
      img: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=200"
    }
  ];

  return (
    <section id="depoimentos" className="py-24 bg-off-white text-matte-black">
      <div className="container mx-auto px-6">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-gold uppercase tracking-widest text-xs font-bold mb-4 block">Experiências Reais</span>
          <h2 className="text-4xl md:text-5xl font-serif">O que nossos <span className="italic">clientes</span> dizem</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {reviews.map((rev, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white p-8 shadow-sm border border-matte-black/5 flex flex-col items-center text-center"
            >
              <div className="flex mb-4 text-gold">
                {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="currentColor" />)}
              </div>
              <p className="text-matte-black/70 italic mb-8 leading-relaxed">"{rev.text}"</p>
              <img 
                src={rev.img} 
                alt={rev.name} 
                className="w-16 h-16 rounded-full object-cover mb-4 border-2 border-gold"
                referrerPolicy="no-referrer"
              />
              <h4 className="font-serif text-lg">{rev.name}</h4>
              <span className="text-[10px] uppercase tracking-widest text-matte-black/40 font-bold">{rev.role}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  return (
    <footer className="bg-matte-black pt-24 pb-12 border-t border-gold/10">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          <div className="lg:col-span-1">
            <h2 className="text-2xl font-serif font-bold tracking-widest text-gold mb-6">VISIONNAIRE</h2>
            <p className="text-sm text-off-white/50 leading-relaxed mb-8">
              Redefinindo a experiência óptica com luxo, tecnologia e cuidado personalizado.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gold hover:text-off-white transition-colors"><Instagram size={20} /></a>
              <a href="#" className="text-gold hover:text-off-white transition-colors"><Facebook size={20} /></a>
            </div>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] font-bold text-gold mb-6">Localização</h4>
            <div className="space-y-4 text-sm text-off-white/60">
              <div className="flex items-start gap-3">
                <MapPin size={18} className="text-gold shrink-0" />
                <span>Av. das Américas, 5000 - Barra da Tijuca, Rio de Janeiro - RJ</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone size={18} className="text-gold shrink-0" />
                <span>(21) 99999-9999</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] font-bold text-gold mb-6">Horários</h4>
            <div className="space-y-4 text-sm text-off-white/60">
              <div className="flex items-start gap-3">
                <Clock size={18} className="text-gold shrink-0" />
                <div>
                  <p>Segunda a Sexta: 09h às 20h</p>
                  <p>Sábado: 09h às 18h</p>
                  <p>Domingo: Fechado</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] font-bold text-gold mb-6">Newsletter</h4>
            <p className="text-sm text-off-white/50 mb-4">Receba novidades e convites exclusivos.</p>
            <div className="flex">
              <input 
                type="email" 
                placeholder="Seu e-mail" 
                className="bg-off-white/5 border border-off-white/10 px-4 py-2 text-sm w-full focus:outline-none focus:border-gold transition-colors"
              />
              <button className="bg-gold text-matte-black px-4 py-2 hover:bg-gold-light transition-colors">
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* Map Placeholder */}
        <div className="w-full h-64 bg-off-white/5 border border-off-white/10 rounded-lg mb-12 flex items-center justify-center grayscale opacity-50">
          <div className="text-center">
            <MapPin size={32} className="mx-auto mb-2 text-gold" />
            <span className="text-[10px] uppercase tracking-widest font-bold">Mapa Integrado</span>
          </div>
        </div>

        <div className="border-t border-off-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] uppercase tracking-widest text-off-white/30 font-bold">
          <p>© 2024 Visionnaire Ótica. Todos os direitos reservados.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-gold transition-colors">Privacidade</a>
            <a href="#" className="hover:text-gold transition-colors">Termos</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

const WhatsAppButton = () => {
  return (
    <motion.a 
      href="https://wa.me/5521999999999"
      target="_blank"
      rel="noopener noreferrer"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.1 }}
      className="fixed bottom-8 right-8 z-50 bg-[#25D366] text-white p-4 rounded-full shadow-2xl flex items-center justify-center"
    >
      <MessageCircle size={32} fill="currentColor" />
      <span className="absolute right-full mr-4 bg-white text-matte-black px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap shadow-xl opacity-0 hover:opacity-100 transition-opacity pointer-events-none">
        Fale Conosco
      </span>
    </motion.a>
  );
};

// --- Main App ---

export default function App() {
  return (
    <div className="min-h-screen selection:bg-gold selection:text-matte-black">
      <Navbar />
      <main>
        <Hero />
        <Differentials />
        <Collections />
        <LensSimulator />
        <Testimonials />
        
        {/* Call to Action Section */}
        <section id="agendar" className="py-24 bg-gold text-matte-black text-center relative overflow-hidden">
          <div className="container mx-auto px-6 relative z-10">
            <h2 className="text-4xl md:text-6xl font-serif mb-8">Pronto para ver o mundo com <span className="italic">mais clareza?</span></h2>
            <p className="text-lg md:text-xl mb-12 max-w-2xl mx-auto opacity-80">
              Agende seu exame de vista gratuito com nossos especialistas e descubra a armação perfeita para você.
            </p>
            <button className="bg-matte-black text-gold px-12 py-6 text-sm font-bold uppercase tracking-[0.2em] hover:scale-105 transition-transform shadow-2xl">
              Agendar Agora no WhatsApp
            </button>
          </div>
          
          {/* Decorative Elements */}
          <div className="absolute top-0 left-0 w-64 h-64 border-matte-black/10 border-[40px] rounded-full -translate-x-1/2 -translate-y-1/2"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 border-matte-black/10 border-[60px] rounded-full translate-x-1/3 translate-y-1/3"></div>
        </section>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}
