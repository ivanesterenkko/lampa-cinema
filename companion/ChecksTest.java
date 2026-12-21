package io.cinemaglass.companion;

public final class ChecksTest {
    public static void main(String[] args) {
        assert Checks.position(-1,500,9000,true,1)==-1;
        assert Checks.position(3000,500,1500,true,1)==4000;
        assert Checks.position(3000,500,1500,false,1)==3000;
        assert !Checks.safe(3000,0,1);
        assert !Checks.safe(3000,22999,1);
        assert !Checks.safe(3000,50000,2);
        assert Checks.safe(3000,50000,1);
        assert !Checks.confirmed(5000,13000);
        assert Checks.confirmed(15000,13000);
        assert !Checks.confirmed(23000,13000);
        System.out.println("Companion checks passed");
    }
}
