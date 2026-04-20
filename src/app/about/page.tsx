'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft, Target, Eye, Lightbulb, Building } from 'lucide-react';
import { GlassCard, GlowButton } from '@/components/ui';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-surface-dark bg-mesh">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-surface-dark/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-cyan-500 to-teal-500 flex items-center justify-center shadow-glow-sm">
              <span className="text-white font-bold text-lg">Q</span>
            </div>
            <span className="text-xl font-bold text-white">Q-Insight</span>
          </Link>
          
          <Link href="/app">
            <GlowButton size="sm">
              دخول المنصة
            </GlowButton>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-16 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
              عن <span className="text-gradient">Q-Insight</span>
            </h1>
            <p className="text-xl text-white/60 leading-relaxed">
              منصة ذكاء الجودة الأولى من نوعها في القطاع الصحي السعودي،
              صُممت لتحويل طريقة إدارة الجودة والاستشارات في التجمعات الصحية
            </p>
          </motion.div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <GlassCard variant="glow">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 rounded-2xl bg-cyan-500/20 flex items-center justify-center text-cyan-400">
                  <Eye size={28} />
                </div>
                <h2 className="text-2xl font-bold text-white">الرؤية</h2>
              </div>
              <p className="text-lg text-white/70 leading-relaxed">
                أن نكون المنصة الرائدة في ذكاء الجودة الصحية على مستوى المملكة،
                ممكّنين للمنشآت الصحية من تحقيق أعلى معايير الجودة وسلامة المرضى
                من خلال التقنية والذكاء الاصطناعي.
              </p>
            </GlassCard>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <GlassCard variant="glow-violet">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 rounded-2xl bg-violet-500/20 flex items-center justify-center text-violet-400">
                  <Target size={28} />
                </div>
                <h2 className="text-2xl font-bold text-white">الرسالة</h2>
              </div>
              <p className="text-lg text-white/70 leading-relaxed">
                تمكين فرق الجودة في المنشآت الصحية من الوصول الفوري للمعرفة والخبرات،
                وتحويل كل استشارة إلى فرصة للتعلم والتحسين المستمر،
                مع رصد استباقي للمخاطر وبناء قدرات مستدامة.
              </p>
            </GlassCard>
          </motion.div>
        </div>
      </section>

      {/* Strategic Role */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl font-bold text-white mb-4">الدور الاستراتيجي</h2>
            <p className="text-white/50 max-w-2xl mx-auto">
              Q-Insight ليست مجرد منصة استشارات، بل منظومة متكاملة لذكاء الجودة
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Lightbulb,
                title: 'مركز المعرفة',
                description: 'تحويل كل استشارة إلى معرفة مؤسسية قابلة للمشاركة والتطوير',
              },
              {
                icon: Building,
                title: 'جسر التواصل',
                description: 'ربط فرق الجودة في المستشفيات بخبراء التجمع الصحي بشكل فوري',
              },
              {
                icon: Target,
                title: 'رصد استباقي',
                description: 'اكتشاف أنماط المخاطر والفجوات قبل تحولها إلى مشكلات حقيقية',
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={idx}
                  className="p-6 rounded-3xl bg-white/5 border border-white/10 text-center"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center mx-auto mb-4 text-white/60">
                    <Icon size={32} />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-3">{item.title}</h3>
                  <p className="text-white/50">{item.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Built */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <GlassCard>
              <h2 className="text-2xl font-bold text-white mb-6 text-center">لماذا بُنيت Q-Insight؟</h2>
              <div className="space-y-4 text-white/70">
                <p className="leading-relaxed">
                  في ظل التحول الرقمي للقطاع الصحي السعودي ورؤية 2030، أصبحت الحاجة ملحة
                  لمنصة ذكية تجمع بين سرعة الاستجابة وعمق الخبرة في مجال جودة الرعاية الصحية.
                </p>
                <p className="leading-relaxed">
                  لاحظنا أن فرق الجودة في المستشفيات تواجه تحديات يومية في الوصول للمعلومة الصحيحة
                  في الوقت المناسب، وأن الخبرات المتراكمة تضيع مع الوقت دون توثيق.
                </p>
                <p className="leading-relaxed">
                  Q-Insight جاءت لتحل هذه المعادلة: استشارات فورية، معرفة موثقة، ورصد استباقي للمخاطر،
                  كل ذلك في منصة واحدة متكاملة تخدم التجمع الصحي بأكمله.
                </p>
              </div>
            </GlassCard>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl font-bold text-white mb-6">
              انضم إلى منظومة ذكاء الجودة
            </h2>
            <Link href="/app">
              <GlowButton size="lg" icon={<ArrowLeft size={20} />} iconPosition="end">
                ابدأ الآن
              </GlowButton>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-white/10">
        <div className="max-w-6xl mx-auto px-6 text-center text-sm text-white/30">
          © 2026 Q-Insight. جميع الحقوق محفوظة.
        </div>
      </footer>
    </div>
  );
}
