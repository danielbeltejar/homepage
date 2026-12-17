import { useEffect, useRef } from 'react';
import Header from './Header';
import Hero from './Hero';
const Layout = () => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const isLowEndDevice = navigator.hardwareConcurrency < 2 || /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      
      if (prefersReducedMotion || isLowEndDevice) {
        video.pause();
      } else {
        video.play().catch(() => {
          // Autoplay might be blocked, that's fine
        });
      }
    }
  }, []);

  return (
    <>
      <div>
        <video
          ref={videoRef}
          loop
          muted
          playsInline
          webkit-playsinline="true"
          className="neuphormism-video"
          preload="none"
        >
          <source src="/assets/videos/background.webm" type="video/webm" />
          <source src="/assets/videos/background.mp4" type="video/mp4" />
        </video>
      </div>
      <div className="glow-orbs">
        <div className="orb-3"></div>
      </div>
      <div className="dot-grid"></div>
      <div className="shadow-elevated rounded-b-2xl overflow-hidden inner-glow">
        <Header />
        <Hero />
      </div>
    </>
  );
};

export default Layout;
