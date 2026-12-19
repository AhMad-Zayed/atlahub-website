'use strict';
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination, Autoplay, EffectFade } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';

export default function HeroSlider({ data }) {
  const slides = data?.slides || [];
  return (
    <section className="relative h-screen w-full bg-brand-dark overflow-hidden" id="hero" data-analytics-section="hero">
      <div className="absolute inset-0 z-0 bg-tech-pattern" />

      <Swiper
        modules={[Pagination, Autoplay, EffectFade]}
        effect={'fade'}
        speed={1000}
        loop={true}
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
        }}
        pagination={{
          clickable: true,
          renderBullet: (index, className) => {
            return `<span class="${className} !bg-brand-azure shadow-[0_0_10px_rgba(0,123,255,0.8)]"></span>`;
          },
        }}
        className="h-full w-full"
      >
        {slides.map((slide, index) => {
          const HeadingTag = index === 0 ? 'h1' : 'h2';
          return (
            <SwiperSlide key={index} className="relative h-full w-full">
              <Image
                src={slide.image}
                alt={slide.title}
                fill
                className="object-cover"
                priority={index === 0}
              />
              <div className="absolute inset-0 bg-brand-dark/70 mix-blend-multiply" />
              <div className="absolute inset-0 flex flex-col justify-center items-center text-center px-6 md:px-20">
                <div className="text-white max-w-3xl transition-opacity duration-700">
                  <HeadingTag className="font-cairo text-4xl sm:text-5xl md:text-6xl font-extrabold mb-5 leading-tight md:leading-[1.25]">
                    {slide.title}
                  </HeadingTag>
                  <p className="font-tajawal text-base sm:text-xl md:text-2xl text-blue-100 mb-8 leading-relaxed">
                    {slide.description}
                  </p>
                  <div className="flex flex-wrap justify-center gap-4">
                    <Link href="#contact" className="inline-flex items-center justify-center font-tajawal font-bold bg-brand-azure text-white px-8 py-3 rounded-full shadow-[0_0_20px_rgba(0,123,255,0.5)] hover:shadow-[0_0_35px_rgba(0,123,255,0.8)] hover:-translate-y-1 transition-all duration-300">
                      {data?.ctaPrimary}
                    </Link>
                    <Link href="#portfolio" className="inline-flex items-center justify-center font-tajawal font-bold border border-white/20 bg-white/5 backdrop-blur-md text-white px-8 py-3 rounded-full hover:bg-white/10 hover:border-white/40 hover:shadow-[0_0_20px_rgba(255,255,255,0.1)] transition-all duration-300">
                      {data?.ctaSecondary}
                    </Link>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>
    </section>
  );
}
