import java.util.Scanner;

public class Calculadora {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println("operacion (suma/div)?");
        String op = sc.nextLine();
        int a = sc.nextInt();
        int b = sc.nextInt();
        int r = 0;
        if (op == "suma") r = a + b;
        if (op == "div") r = a / b;
        System.out.println("el resultado es " + r);
        //System.out.println("prueba " + a);
        System.out.println("fin");
    }
}
