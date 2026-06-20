'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Lottie from 'lottie-react';
import styles from './loading.module.css';
import rubikAnimation from '@/../public/rubiks.json';

export default function Loading({ onLoadComplete }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onLoadComplete();
    }, 3000); // 3 seconds loading screen

    return () => clearTimeout(timer);
  }, [onLoadComplete]);

  return (
    <div className={styles.loadingScreen}>
      <div className={styles.logoContainer}>
        <Image
          src="/HUGH JASS.svg"
          alt="HUGH JASS"
          className={styles.logo}
          width={300}
          height={150}
          priority
        />
      </div>
      <div className={styles.rubiks}>
        <Lottie
          animationData={rubikAnimation}
          loop={true}
          autoplay={true}
          style={{ width: '100%', height: '100%' }}
          rendererSettings={{
            preserveAspectRatio: 'xMidYMid meet'
          }}
        />
      </div>
    </div>
  );
} 