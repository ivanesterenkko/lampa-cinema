package io.cinemaglass.companion;

final class Checks {
    static long position(long base,long stamp,long now,boolean playing,float speed) {
        if (base<0 || !playing || stamp<=0 || stamp>now) return base;
        return base+Math.round((now-stamp)*(double)speed);
    }
    static boolean safe(long position,long duration,float speed) {
        return position>=0 && duration>position && duration-position>=20000 && speed==1f;
    }
    static boolean confirmed(long position,long goal) {
        return position>=goal-1500 && position<=goal+4500;
    }
}
