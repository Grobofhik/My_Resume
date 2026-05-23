import { motion } from 'framer-motion';
import { Code, Send, Briefcase, PlaySquare, Mail } from 'lucide-react';

const socialLinks = [
  { 
    name: 'GitHub', 
    icon: Code, 
    url: 'https://github.com/scaramouche',
    hoverClass: 'hover:bg-[#24292e] hover:border-[#24292e] hover:shadow-[0_0_20px_rgba(36,41,46,0.5)]'
  },
  { 
    name: 'Telegram', 
    icon: Send, 
    url: 'https://t.me/scaramouche',
    hoverClass: 'hover:bg-[#2AABEE] hover:border-[#2AABEE] hover:shadow-[0_0_20px_rgba(42,171,238,0.5)]'
  },
  { 
    name: 'LinkedIn', 
    icon: Briefcase, 
    url: '#',
    hoverClass: 'hover:bg-[#0077b5] hover:border-[#0077b5] hover:shadow-[0_0_20px_rgba(0,119,181,0.5)]'
  },
  { 
    name: 'YouTube', 
    icon: PlaySquare, 
    url: '#',
    hoverClass: 'hover:bg-[#FF0000] hover:border-[#FF0000] hover:shadow-[0_0_20px_rgba(255,0,0,0.5)]'
  },
  { 
    name: 'Почта', 
    icon: Mail, 
    url: 'mailto:mail@example.com',
    hoverClass: 'hover:bg-[#ea4335] hover:border-[#ea4335] hover:shadow-[0_0_20px_rgba(234,67,53,0.5)]'
  },
];

export const Socials = () => {
  return (
    // Этот блок создает градиентный переход: от прозрачного (где видно видео) до полностью залитого темного
    <section className="relative z-10 pt-32 pb-16 bg-gradient-to-b from-transparent via-slate-950/90 to-slate-950">
      <div className="max-w-6xl mx-auto px-4">
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">Где меня найти</h2>
          <p className="text-slate-400 mt-4 text-lg font-light">Открыт к предложениям и новым проектам</p>
        </motion.div>

        <div className="flex flex-wrap justify-center gap-4 md:gap-6">
          {socialLinks.map((link, index) => (
            <motion.a
              key={link.name}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, type: "spring", stiffness: 100 }}
              className={`flex items-center gap-3 px-6 py-4 rounded-2xl bg-white/5 border border-white/10 text-slate-200 backdrop-blur-md transition-all duration-300 group ${link.hoverClass}`}
            >
              <link.icon size={24} className="group-hover:scale-110 group-hover:text-white transition-transform duration-300" />
              <span className="font-medium tracking-wide group-hover:text-white transition-colors">{link.name}</span>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
};
