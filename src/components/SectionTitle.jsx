import { motion } from 'framer-motion';

export default function SectionTitle({ subtitle, title, align = 'center', light = false }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5 }}
      className={`max-w-2xl ${align === 'center' ? 'mx-auto text-center' : 'text-left'}`}
    >
      <span className={`inline-block text-sm font-medium uppercase tracking-[0.2em] mb-3 ${
        light ? 'text-gold' : 'text-gold'
      }`}>
        {subtitle}
      </span>
      <h2 className={`font-serif text-3xl md:text-4xl lg:text-5xl font-bold leading-tight ${
        light ? 'text-cream' : 'text-dark'
      }`}>
        {title}
      </h2>
      <div className={`w-16 h-0.5 mt-4 ${align === 'center' ? 'mx-auto' : ''} ${
        light ? 'bg-gold' : 'bg-gold'
      }`} />
    </motion.div>
  );
}
