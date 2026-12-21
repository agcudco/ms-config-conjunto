package ec.edu.espe.conjunto.finanzas;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.util.*;
final class FinanzasPdf {
 private FinanzasPdf(){}
 private static String safe(String s){return Normalizer.normalize(s,Normalizer.Form.NFD).replaceAll("\\p{M}","").replaceAll("[^ -~]"," ").replace("\\","\\\\").replace("(","\\(").replace(")","\\)");}
 static byte[] crear(String titulo,List<String> lineas){
   StringBuilder content=new StringBuilder("BT /F1 18 Tf 45 790 Td (").append(safe(titulo)).append(") Tj /F1 11 Tf ");
   for(var linea:lineas){for(int i=0;i<linea.length();i+=83)content.append("0 -24 Td (").append(safe(linea.substring(i,Math.min(i+83,linea.length())))).append(") Tj ");}
   content.append("ET");String stream=content.toString();
   var objects=List.of("<< /Type /Catalog /Pages 2 0 R >>","<< /Type /Pages /Kids [3 0 R] /Count 1 >>","<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>","<< /Length "+stream.length()+" >>\nstream\n"+stream+"\nendstream");
   var pdf=new ByteArrayOutputStream();pdf.writeBytes("%PDF-1.4\n".getBytes(StandardCharsets.US_ASCII));var offsets=new ArrayList<Integer>();
   for(int i=0;i<objects.size();i++){offsets.add(pdf.size());pdf.writeBytes(((i+1)+" 0 obj\n"+objects.get(i)+"\nendobj\n").getBytes(StandardCharsets.US_ASCII));}
   int xref=pdf.size();StringBuilder tail=new StringBuilder("xref\n0 6\n0000000000 65535 f \n");for(int off:offsets)tail.append(String.format(Locale.ROOT,"%010d 00000 n \n",off));tail.append("trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n").append(xref).append("\n%%EOF\n");pdf.writeBytes(tail.toString().getBytes(StandardCharsets.US_ASCII));return pdf.toByteArray();
 }
}
