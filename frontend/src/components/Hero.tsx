import { motion } from 'framer-motion';

export const Hero = () => {
  return (
    <section className="min-h-screen flex flex-col items-center justify-center text-center px-4 relative overflow-hidden">
      {/* Фоновое свечение позади текста */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] md:w-[600px] md:h-[600px] bg-blue-600/30 rounded-full blur-[100px] md:blur-[150px] -z-10 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }} // Кастомный easing для очень плавного появления
        className="z-10 flex flex-col items-center"
      >
        <div className="inline-block mb-4 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md">
          <span className="text-sm font-medium tracking-wider text-blue-300 uppercase">Свободен для проектов</span>
        </div>

        <motion.h1 
          initial={{ letterSpacing: "-0.05em", filter: "blur(8px)", opacity: 0 }}
          animate={{ letterSpacing: "-0.02em", filter: "blur(0px)", opacity: 1 }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
          className="text-5xl md:text-7xl lg:text-8xl font-black mb-6 tracking-tighter drop-shadow-2xl"
        >
          <span className="text-transparent bg-clip-text bg-gradient-to-b from-white via-slate-100 to-slate-400 font-mono">./Scaramouche</span>
          <span className="block md:inline-block md:ml-4 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 font-light font-sans">
             by code
          </span>
        </motion.h1>
        
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="text-2xl md:text-4xl text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 font-light tracking-wide mb-8"
        >
          <span className="text-white font-medium">Software</span> Engineer
        </motion.p>
      </motion.div>

      <motion.p
         initial={{ opacity: 0 }}
         animate={{ opacity: 1 }}
         transition={{ delay: 0.7, duration: 1 }}
         className="text-slate-400 max-w-2xl mx-auto text-lg md:text-xl leading-relaxed mb-12 font-light"
      >
        Проектирую архитектуру, пишу красивый код, создаю интерактивные интерфейсы. <br className="hidden md:block"/>
        Внимание к каждой детали и плавной анимации.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.8, type: "spring", stiffness: 100 }}
      >
         <a 
           href="#projects" 
           className="px-8 py-4 rounded-full bg-white text-slate-950 font-bold text-lg hover:scale-105 transition-transform duration-300 flex items-center gap-3 group shadow-[0_0_40px_rgba(255,255,255,0.3)] hover:shadow-[0_0_60px_rgba(255,255,255,0.5)]"
         >
           Смотреть работы
           <span className="group-hover:translate-y-1 transition-transform">↓</span>
         </a>
      </motion.div>
    </section>
  );
};
