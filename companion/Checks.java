package io.cinemaglass.companion;

final class Checks {
    static long position(long base,long stamp,long now,boolean playing,float speed) {
        if (base<0 || !playing || stamp<=0 || stamp>now) return base;
        return base+Math.round((now-stamp)*(double)speed);
    }
    static boolean mark(long begin,long end,long duration,long expected) {
        return duration>0 && (expected==0 || Math.abs(expected-duration)<=2000)
            && begin>=0 && begin<Math.min(600000,duration*.45) && end<=duration*.55
            && end-begin>=5000 && end-begin<=240000;
    }
    static boolean automatic(int mode,boolean trusted,boolean remembered,long remaining) {
        return trusted && remaining>5000 && (mode==3 || (mode==2 && remembered));
    }
    static boolean safe(long position,long duration,float speed) {
        return position>=0 && duration>position && duration-position>=20000 && speed==1f;
    }
    static boolean confirmed(long position,long goal) {
        return position>=goal-1500 && position<=goal+4500;
    }
}
