package ec.edu.espe.conjunto.finanzas;

import java.math.*;
import java.util.*;

public final class FinanzasCalculos {
 private FinanzasCalculos() {}
 public static BigDecimal dinero(BigDecimal v) { return v.setScale(2,RoundingMode.HALF_UP); }
 public static BigDecimal mensual(BigDecimal anual,int mes) {
   long centavos=anual.movePointRight(2).longValueExact();
   return BigDecimal.valueOf(centavos/12+(mes<=centavos%12?1:0),2);
 }
 public static List<BigDecimal> distribuir(BigDecimal total,List<BigDecimal> pesos) {
   if(pesos.isEmpty()||pesos.stream().anyMatch(p->p==null||p.signum()<=0)||pesos.stream().reduce(BigDecimal.ZERO,BigDecimal::add).compareTo(new BigDecimal("100"))!=0)
     throw new IllegalArgumentException("Las alicuotas de las unidades activas deben sumar exactamente 100%");
   long centavos=total.movePointRight(2).longValueExact();
   List<Long> bases=new ArrayList<>(); List<BigDecimal> residuos=new ArrayList<>();
   long asignado=0;
   for(var p:pesos){var exacto=BigDecimal.valueOf(centavos).multiply(p).movePointLeft(2);long base=exacto.longValue();bases.add(base);residuos.add(exacto.subtract(BigDecimal.valueOf(base)));asignado+=base;}
   var indices=new ArrayList<Integer>();for(int i=0;i<pesos.size();i++)indices.add(i);
   indices.sort(Comparator.comparing((Integer i)->residuos.get(i)).reversed().thenComparingInt(i->i));
   for(int i=0;i<centavos-asignado;i++){int j=indices.get(i);bases.set(j,bases.get(j)+1);}
   return bases.stream().map(v->BigDecimal.valueOf(v,2)).toList();
 }
 public static BigDecimal mora(BigDecimal pendiente,BigDecimal porcentaje){return dinero(pendiente.multiply(porcentaje).movePointLeft(2));}
}
