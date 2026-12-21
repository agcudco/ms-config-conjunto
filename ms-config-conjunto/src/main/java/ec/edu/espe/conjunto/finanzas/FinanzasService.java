package ec.edu.espe.conjunto.finanzas;

import ec.edu.espe.conjunto.entity.*;
import ec.edu.espe.conjunto.enums.EstadoRegistro;
import ec.edu.espe.conjunto.exception.ReglaNegocioException;
import jakarta.persistence.*;
import java.math.*;
import java.time.*;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class FinanzasService {
 private final EntityManager em;
 static final ZoneId ZONA=ZoneId.of("America/Guayaquil");
 static final BigDecimal CERO=BigDecimal.ZERO.setScale(2);
 public FinanzasService(EntityManager em){this.em=em;}
 static LocalDate hoy(){return LocalDate.now(ZONA);}
 static void exigir(boolean ok,String msg){if(!ok)throw new ReglaNegocioException(msg);}
 static String texto(String s,int max){exigir(s!=null&&!s.isBlank()&&s.length()<=max,"Texto obligatorio (maximo "+max+")");return s.trim();}
 static BigDecimal monto(BigDecimal v){exigir(v!=null&&v.signum()>0&&v.compareTo(new BigDecimal("9999999999.99"))<=0&&v.stripTrailingZeros().scale()<=2,"Monto positivo con hasta dos decimales");return FinanzasCalculos.dinero(v);}
 static BigDecimal pct(BigDecimal v){exigir(v!=null&&v.signum()>=0&&v.compareTo(new BigDecimal("100"))<=0&&v.stripTrailingZeros().scale()<=4,"Porcentaje entre 0 y 100");return v;}
 static YearMonth periodo(String s){try{return YearMonth.parse(s);}catch(Exception e){throw new ReglaNegocioException("Periodo requerido: AAAA-MM");}}
 private <T extends BaseEntity>T buscar(Class<T> c,UUID id){exigir(id!=null,"Identificador requerido");T r=em.find(c,id);exigir(r!=null&&r.getEstado()==EstadoRegistro.ACTIVO&&r.getDeletedAt()==null,"Registro inexistente o inactivo");return r;}
 private ConjuntoHabitacional conjunto(UUID id,boolean lock){var c=buscar(ConjuntoHabitacional.class,id);if(lock)em.lock(c,LockModeType.PESSIMISTIC_WRITE);return c;}
 private UnidadInmobiliaria unidad(UUID id,boolean lock){var u=buscar(UnidadInmobiliaria.class,id);conjunto(u.getConjunto().getId(),false);if(lock)em.lock(u,LockModeType.PESSIMISTIC_WRITE);return u;}
 private <T>List<T> lista(Class<T> c,String campo,UUID id){return em.createQuery("select r from "+c.getSimpleName()+" r where r."+campo+"=:id order by r.createdAt,r.id",c).setParameter("id",id).getResultList();}
 private List<UnidadInmobiliaria> unidades(UUID c){return em.createQuery("select u from UnidadInmobiliaria u where u.conjunto.id=:id and u.estado=:activo and u.deletedAt is null order by u.codigo",UnidadInmobiliaria.class).setParameter("id",c).setParameter("activo",EstadoRegistro.ACTIVO).getResultList();}
 private void pertenencia(UnidadInmobiliaria u,UUID c){exigir(u.getConjunto().getId().equals(c),"Unidad de otro conjunto");}
 private void propio(UnidadInmobiliaria u,UUID usuario){
   var dia=hoy();
   boolean ok=u.getTitularidades().stream().anyMatch(t->usuario.equals(t.getPersonaId())&&vigente(t,t.getFechaInicio(),t.getFechaFin(),dia))||u.getOcupaciones().stream().anyMatch(o->usuario.equals(o.getPersonaId())&&vigente(o,o.getFechaInicio(),o.getFechaFin(),dia));
   if(!ok)throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.FORBIDDEN,"No tiene acceso vigente a esta vivienda");
 }
 private boolean vigente(BaseEntity b,LocalDate i,LocalDate f,LocalDate d){return b.getEstado()==EstadoRegistro.ACTIVO&&b.getDeletedAt()==null&&i!=null&&!i.isAfter(d)&&(f==null||!f.isBefore(d));}
 private FinPresupuesto presupuesto(UUID c,int anio){return lista(FinPresupuesto.class,"conjuntoId",c).stream().filter(p->p.anio==anio).findFirst().orElseThrow(()->new ReglaNegocioException("No existe presupuesto aprobado para el anio"));}
 public record RubroDto(String codigo,String nombre,String tipo,String referencia){}
 public FinRubro rubro(UUID c,RubroDto d){conjunto(c,true);var r=new FinRubro();r.conjuntoId=c;r.codigo=texto(d.codigo,40).toUpperCase(Locale.ROOT);r.nombre=texto(d.nombre,160);r.tipo=texto(d.tipo,20);exigir(Set.of("INGRESO","EGRESO","RESERVA").contains(r.tipo),"Tipo de rubro invalido");r.referencia=d.referencia==null?null:texto(d.referencia,250);exigir(lista(FinRubro.class,"conjuntoId",c).stream().noneMatch(x->x.codigo.equals(r.codigo)),"Codigo de rubro repetido");em.persist(r);return r;}
 public record PartidaDto(UUID rubroId,BigDecimal monto){}
 public record PresupuestoDto(int anio,String acta,BigDecimal reservaPct,BigDecimal moraPct,int vencimientoDia,boolean automatico,List<PartidaDto> partidas){}
 public FinPresupuesto registrarPresupuesto(UUID c,PresupuestoDto d){
   conjunto(c,true);exigir(d.anio>=2000&&d.anio<=2100,"Anio invalido");exigir(d.vencimientoDia>=1&&d.vencimientoDia<=28,"Dia de vencimiento entre 1 y 28");
   exigir(lista(FinPresupuesto.class,"conjuntoId",c).stream().noneMatch(p->p.anio==d.anio),"Solo un presupuesto aprobado por anio");
   exigir(d.partidas!=null&&!d.partidas.isEmpty()&&d.partidas.size()<=200,"Registre partidas de egresos");var p=new FinPresupuesto();p.conjuntoId=c;p.anio=d.anio;p.acta=texto(d.acta,160);p.reservaPct=pct(d.reservaPct);p.moraPct=pct(d.moraPct);p.vencimientoDia=d.vencimientoDia;p.automatico=d.automatico;
   var ids=new HashSet<UUID>();var partidas=new ArrayList<FinPartida>();p.total=CERO;
   for(var item:d.partidas){exigir(item!=null&&ids.add(item.rubroId),"Rubro duplicado");var r=buscar(FinRubro.class,item.rubroId);exigir(r.conjuntoId.equals(c)&&r.tipo.equals("EGRESO"),"Seleccione un rubro de egreso del conjunto");var l=new FinPartida();l.rubroId=r.getId();l.monto=monto(item.monto);p.total=p.total.add(l.monto);partidas.add(l);}
   monto(p.total);em.persist(p);for(var l:partidas){l.presupuestoId=p.getId();em.persist(l);}return p;
 }
 public record AlicuotaDto(UUID unidadId,BigDecimal porcentaje){}
 public void alicuotas(UUID c,List<AlicuotaDto> datos){conjunto(c,true);var us=unidades(c);exigir(datos!=null&&datos.size()==us.size()&&!us.isEmpty(),"Debe configurar todas las unidades activas");var map=new HashMap<UUID,BigDecimal>();for(var d:datos){exigir(d!=null&&map.putIfAbsent(d.unidadId,pct(d.porcentaje))==null,"Unidad repetida");}for(var u:us){exigir(map.containsKey(u.getId()),"Falta una unidad");}try{FinanzasCalculos.distribuir(BigDecimal.ONE,us.stream().map(u->map.get(u.getId())).toList());}catch(IllegalArgumentException e){throw new ReglaNegocioException(e.getMessage());}for(var u:us){em.lock(u,LockModeType.PESSIMISTIC_WRITE);u.setAlicuotaPct(map.get(u.getId()));}}
 public record Distribucion(UUID unidadId,String codigo,BigDecimal alicuota,BigDecimal valor){}
 @Transactional(readOnly=true)
 public List<Distribucion> simular(UUID c,String mes){conjunto(c,false);var m=periodo(mes);var p=presupuesto(c,m.getYear());return distribuir(c,FinanzasCalculos.mensual(p.total,m.getMonthValue()));}
 private List<Distribucion> distribuir(UUID c,BigDecimal total){var us=unidades(c);try{var valores=FinanzasCalculos.distribuir(total,us.stream().map(UnidadInmobiliaria::getAlicuotaPct).toList());var out=new ArrayList<Distribucion>();for(int i=0;i<us.size();i++)out.add(new Distribucion(us.get(i).getId(),us.get(i).getCodigo(),us.get(i).getAlicuotaPct(),valores.get(i)));return out;}catch(IllegalArgumentException ex){throw new ReglaNegocioException(ex.getMessage());}}
 private FinPeriodo buscarPeriodo(UUID c,String mes){return lista(FinPeriodo.class,"conjuntoId",c).stream().filter(p->p.mes.equals(mes)).findFirst().orElse(null);}
 public FinPeriodo generar(UUID c,String mes){
   conjunto(c,true);var m=periodo(mes);exigir(!m.isAfter(YearMonth.from(hoy())),"No generar periodos futuros");var actual=buscarPeriodo(c,mes);if(actual!=null)return actual;
   var anteriores=lista(FinPeriodo.class,"conjuntoId",c);if(!anteriores.isEmpty()){var ultimo=anteriores.stream().max(Comparator.comparing(p->p.mes)).orElseThrow();exigir(ultimo.cerrado&&periodo(ultimo.mes).plusMonths(1).equals(m),"Cierre primero el periodo anterior y genere en orden");}
   var p=presupuesto(c,m.getYear());var dist=distribuir(c,FinanzasCalculos.mensual(p.total,m.getMonthValue()));
   var per=new FinPeriodo();per.conjuntoId=c;per.mes=mes;per.presupuestoId=p.getId();em.persist(per);
   for(var d:dist){unidad(d.unidadId,true);crearCargo(c,d.unidadId,mes,"ORDINARIA","ORD:"+mes,"Expensa "+mes,p.acta,m.atDay(p.vencimientoDia),d.valor,p.moraPct);}
   return per;
 }
 private FinCargo crearCargo(UUID c,UUID u,String mes,String tipo,String clave,String concepto,String acta,LocalDate vence,BigDecimal valor,BigDecimal moraPct){
   exigir(lista(FinCargo.class,"unidadId",u).stream().noneMatch(x->x.clave.equals(clave)),"Obligacion ya registrada para la vivienda");var cargo=new FinCargo();cargo.conjuntoId=c;cargo.unidadId=u;cargo.mes=mes;cargo.tipo=tipo;cargo.clave=clave;cargo.concepto=concepto;cargo.acta=acta;cargo.vence=vence;cargo.monto=valor;cargo.moraPct=moraPct;em.persist(cargo);em.flush();aplicarCreditos(u);return cargo;
 }
 public record ExtraDto(String mes,String concepto,String acta,LocalDate vence,BigDecimal total,UUID unidadId){}
 public void extraordinaria(UUID c,ExtraDto d){
   conjunto(c,true);var m=periodo(d.mes);var per=buscarPeriodo(c,d.mes);exigir(per!=null&&!per.cerrado,"El periodo debe estar generado y abierto");
   var acta=texto(d.acta,180);var concepto=texto(d.concepto,160);exigir(d.vence!=null&&!d.vence.isBefore(hoy())&&!d.vence.isBefore(m.atDay(1)),"Vencimiento invalido");
   var p=buscar(FinPresupuesto.class,per.presupuestoId);var clave="EXT:"+UUID.nameUUIDFromBytes((d.mes+"|"+acta+"|"+concepto).getBytes(java.nio.charset.StandardCharsets.UTF_8));var total=monto(d.total);
   if(d.unidadId!=null){var u=unidad(d.unidadId,true);pertenencia(u,c);crearCargo(c,u.getId(),d.mes,"EXTRAORDINARIA",clave,concepto,acta,d.vence,total,p.moraPct);}
   else for(var x:distribuir(c,total)){unidad(x.unidadId,true);crearCargo(c,x.unidadId,d.mes,"EXTRAORDINARIA",clave,concepto,acta,d.vence,x.valor,p.moraPct);}
 }
 private BigDecimal saldo(FinCargo x){return x.monto.add(x.mora).subtract(x.abonado);}
 private BigDecimal moraCalculada(FinCargo x){return x.mora.signum()==0&&hoy().isAfter(x.vence)&&x.monto.compareTo(x.abonado)>0?FinanzasCalculos.mora(x.monto.subtract(x.abonado),x.moraPct):x.mora;}
 private BigDecimal saldoReal(FinCargo x){return x.monto.add(moraCalculada(x)).subtract(x.abonado);}
 private void actualizarMora(FinCargo x){x.mora=moraCalculada(x);}
 public record PagoDto(BigDecimal monto,String metodo,String referencia,String mime,String comprobante){}
 private static byte[] prueba(String mime,String b64){
   if(b64==null||b64.isBlank())return null;
   exigir(b64.length()<=2800000,"Comprobante maximo de 2 MB");byte[] datos;try{datos=Base64.getDecoder().decode(b64);}catch(IllegalArgumentException e){throw new ReglaNegocioException("Comprobante invalido");}
   exigir(datos.length>=8&&datos.length<=2097152,"Comprobante invalido");
   boolean ok=("application/pdf".equals(mime)&&datos[0]==37&&datos[1]==80&&datos[2]==68&&datos[3]==70&&datos[4]==45)||("image/png".equals(mime)&&(datos[0]&255)==137&&datos[1]==80&&datos[2]==78&&datos[3]==71)||("image/jpeg".equals(mime)&&(datos[0]&255)==255&&(datos[1]&255)==216&&(datos[2]&255)==255);
   exigir(ok,"Comprobante debe ser PDF, PNG o JPEG");return datos;
 }
 public FinPago pago(UUID uid,UUID usuario,boolean admin,PagoDto d){
   var u=unidad(uid,false);var c=u.getConjunto().getId();conjunto(c,true);unidad(uid,true);if(!admin)propio(u,usuario);
   var p=new FinPago();p.conjuntoId=c;p.unidadId=uid;p.solicitante=usuario;p.monto=monto(d.monto);p.disponible=CERO;p.metodo=texto(d.metodo,20);exigir(Set.of("EFECTIVO","TRANSFERENCIA","DEPOSITO","CHEQUE").contains(p.metodo),"Metodo invalido");
   p.referencia=d.referencia==null||d.referencia.isBlank()?null:texto(d.referencia,120);
   if(!p.metodo.equals("EFECTIVO"))exigir(p.referencia!=null,"Referencia bancaria obligatoria");
   p.comprobante=prueba(d.mime,d.comprobante);p.mime=p.comprobante!=null?d.mime:null;
   if(!admin)exigir(p.metodo.equals("TRANSFERENCIA")&&p.comprobante!=null,"El residente debe cargar un comprobante de transferencia");
   p.situacion="PENDIENTE";p.fecha=hoy();em.persist(p);if(admin)aprobar(p,usuario);return p;
 }
 public record RevisionDto(boolean aprobar,String motivo){}
 public FinPago revisar(UUID id,UUID usuario,RevisionDto d){
   var p=buscar(FinPago.class,id);conjunto(p.conjuntoId,true);unidad(p.unidadId,true);em.refresh(p,LockModeType.PESSIMISTIC_WRITE);exigir(p.situacion.equals("PENDIENTE"),"El pago ya fue revisado");if(d.aprobar)aprobar(p,usuario);else{p.situacion="RECHAZADO";p.revisor=usuario;p.motivo=texto(d.motivo,300);}return p;
 }
 private void aprobar(FinPago p,UUID usuario){
   exigir(p.situacion.equals("PENDIENTE"),"Pago no pendiente");if(p.referencia!=null){p.referenciaUnica=p.metodo+":"+p.referencia.toUpperCase(Locale.ROOT);exigir(p.referenciaUnica.length()<=120,"Referencia demasiado larga");exigir(lista(FinPago.class,"conjuntoId",p.conjuntoId).stream().noneMatch(x->!x.getId().equals(p.getId())&&p.referenciaUnica.equals(x.referenciaUnica)),"Referencia bancaria ya registrada");}
   long numero=lista(FinPago.class,"conjuntoId",p.conjuntoId).stream().filter(x->x.recibo!=null).count()+1;p.recibo=String.format(Locale.ROOT,"REC-%09d",numero);p.situacion="APROBADO";p.fechaAprobacion=hoy();p.revisor=usuario;p.disponible=p.monto;em.flush();aplicarCreditos(p.unidadId);
 }
 private void aplicarCreditos(UUID u){
   var cargos=new ArrayList<>(lista(FinCargo.class,"unidadId",u));cargos.sort(Comparator.comparing((FinCargo x)->x.vence).thenComparing(x->x.clave));
   for(var p:lista(FinPago.class,"unidadId",u).stream().filter(x->"APROBADO".equals(x.situacion)).sorted(Comparator.comparing((FinPago x)->x.fechaAprobacion).thenComparing(x->x.recibo)).toList()){if(!"APROBADO".equals(p.situacion)||p.disponible.signum()<=0)continue;
     for(var c:cargos){if(p.fechaAprobacion.isAfter(c.vence))actualizarMora(c);var aplicar=saldo(c).min(p.disponible);if(aplicar.signum()<=0)continue;
       var a=new FinAplicacion();a.pagoId=p.getId();a.cargoId=c.getId();a.fechaAplicacion=hoy();a.monto=aplicar;em.persist(a);c.abonado=c.abonado.add(aplicar);p.disponible=p.disponible.subtract(aplicar);if(p.disponible.signum()==0)break;}
   }
   cargos.forEach(this::actualizarMora);
 }
 public record Cuenta(UUID unidadId,String codigo,boolean periodoActualGenerado,BigDecimal generado,BigDecimal mora,BigDecimal abonado,BigDecimal saldo,BigDecimal credito,List<CargoVista> cargos,List<PagoVista> pagos,List<AcuerdoVista> acuerdos,List<String> avisos){}
 public record CargoVista(UUID id,String mes,String tipo,String concepto,LocalDate vence,BigDecimal monto,BigDecimal mora,BigDecimal abonado,BigDecimal saldo){}
 public record PagoVista(UUID id,UUID unidadId,BigDecimal monto,BigDecimal disponible,String metodo,String referencia,String situacion,String recibo,LocalDate fecha,LocalDate fechaAprobacion,boolean comprobante,String motivo){}
 public record AcuerdoVista(UUID id,String referencia,BigDecimal saldoInicial,String situacion,List<CuotaVista> cronograma){}
 public record CuotaVista(LocalDate vencimiento,BigDecimal monto,BigDecimal cubierto,String estado){}
 public record Solvencia(UUID unidadId,boolean alDia,BigDecimal saldoPendiente,LocalDate fechaConsulta){}
 @Transactional(readOnly=true)
 public Cuenta cuenta(UUID uid,UUID usuario,boolean admin){var u=unidad(uid,false);if(!admin)propio(u,usuario);return cuenta(u,usuario,admin);}
 private Cuenta cuenta(UnidadInmobiliaria u,UUID usuario,boolean admin){
   var cargos=lista(FinCargo.class,"unidadId",u.getId());var pagos=lista(FinPago.class,"unidadId",u.getId());
   var generado=cargos.stream().map(c->c.monto).reduce(CERO,BigDecimal::add);var mora=cargos.stream().map(this::moraCalculada).reduce(CERO,BigDecimal::add);var abonado=cargos.stream().map(c->c.abonado).reduce(CERO,BigDecimal::add);var saldo=generado.add(mora).subtract(abonado);
   var credito=pagos.stream().filter(x->x.situacion.equals("APROBADO")).map(x->x.disponible).reduce(CERO,BigDecimal::add);
   var cargoViews=cargos.stream().map(x->new CargoVista(x.getId(),x.mes,x.tipo,x.concepto,x.vence,x.monto,moraCalculada(x),x.abonado,saldoReal(x))).toList();
   var views=pagos.stream().filter(x->admin||usuario.equals(x.solicitante)||x.situacion.equals("APROBADO")).map(x->new PagoVista(x.getId(),x.unidadId,x.monto,x.disponible,x.metodo,admin||usuario.equals(x.solicitante)?x.referencia:null,x.situacion,x.recibo,x.fecha,x.fechaAprobacion,x.mime!=null&&(admin||usuario.equals(x.solicitante)),x.motivo)).toList();
   var acuerdos=lista(FinAcuerdo.class,"unidadId",u.getId()).stream().map(a->acuerdoVista(a,cargos)).toList();
   var avisos=cargos.stream().filter(x->saldoReal(x).signum()>0&&!x.vence.isAfter(hoy().plusDays(5))).map(x->x.concepto+" - "+(hoy().isAfter(x.vence)?"Vencido":"Vence "+x.vence)+" - $"+saldoReal(x)).toList();
   boolean generadoActual=cargos.stream().anyMatch(x->x.tipo.equals("ORDINARIA")&&x.mes.equals(YearMonth.from(hoy()).toString()));
   return new Cuenta(u.getId(),u.getCodigo(),generadoActual,generado,mora,abonado,saldo,credito,cargoViews,views,acuerdos,avisos);
 }
 @Transactional(readOnly=true)
 public Solvencia solvencia(UUID uid){var a=cuenta(uid,null,true);return new Solvencia(uid,a.periodoActualGenerado&&a.saldo.signum()==0,a.saldo,hoy());}
 public void verificarSolvencia(UUID uid){var s=solvencia(uid);exigir(s.alDia,"Unidad con obligaciones pendientes o sin expensa del mes generada; solvencia no verificada");}
 public record AcuerdoDto(String referencia,LocalDate inicio,int cuotas){}
 public AcuerdoVista acuerdo(UUID uid,AcuerdoDto d){var u=unidad(uid,false);conjunto(u.getConjunto().getId(),true);unidad(uid,true);var a=cuenta(u,null,true);exigir(a.saldo.signum()>0&&d.inicio!=null&&!d.inicio.isBefore(hoy())&&d.cuotas>=1&&d.cuotas<=60,"Acuerdo requiere saldo, fecha futura y 1 a 60 cuotas");exigir(a.acuerdos.stream().noneMatch(x->x.situacion.equals("VIGENTE")||x.situacion.equals("INCUMPLIDO")),"Existe un acuerdo sin liquidar");var x=new FinAcuerdo();x.conjuntoId=u.getConjunto().getId();x.unidadId=uid;x.saldoInicial=a.saldo;x.inicio=d.inicio;x.cuotas=d.cuotas;x.referencia=texto(d.referencia,180);x.situacion="VIGENTE";em.persist(x);var cargos=lista(FinCargo.class,"unidadId",uid);for(var cargo:cargos){actualizarMora(cargo);if(saldo(cargo).signum()>0){var l=new FinAcuerdoCargo();l.acuerdoId=x.getId();l.cargoId=cargo.getId();l.saldoInicial=saldo(cargo);l.abonadoInicial=cargo.abonado;em.persist(l);}}em.flush();return acuerdoVista(x,cargos);}
 private AcuerdoVista acuerdoVista(FinAcuerdo a,List<FinCargo> cargos){var porId=new HashMap<UUID,FinCargo>();for(var cargo:cargos)porId.put(cargo.getId(),cargo);var aplicado=lista(FinAcuerdoCargo.class,"acuerdoId",a.getId()).stream().filter(l->porId.containsKey(l.cargoId)).map(l->porId.get(l.cargoId).abonado.subtract(l.abonadoInicial).max(CERO).min(l.saldoInicial)).reduce(CERO,BigDecimal::add);var pagado=aplicado;var cuota=a.saldoInicial.divide(BigDecimal.valueOf(a.cuotas),2,RoundingMode.DOWN);var plan=new ArrayList<CuotaVista>();boolean incumplido=false;for(int i=0;i<a.cuotas;i++){var valor=i==a.cuotas-1?a.saldoInicial.subtract(cuota.multiply(BigDecimal.valueOf(i))):cuota;var cubierto=pagado.min(valor);pagado=pagado.subtract(cubierto);var fecha=a.inicio.plusMonths(i);String estado=cubierto.compareTo(valor)==0?"PAGADA":hoy().isAfter(fecha)?"VENCIDA":"PENDIENTE";incumplido|=estado.equals("VENCIDA");plan.add(new CuotaVista(fecha,valor,cubierto,estado));}return new AcuerdoVista(a.getId(),a.referencia,a.saldoInicial,aplicado.compareTo(a.saldoInicial)>=0?"LIQUIDADO":incumplido?"INCUMPLIDO":"VIGENTE",plan);}
 public record Moroso(UUID unidadId,String codigo,BigDecimal saldo,BigDecimal vencido,long diasAtraso){}
 @Transactional(readOnly=true)
 public List<Moroso> morosidad(UUID c){conjunto(c,false);var out=new ArrayList<Moroso>();for(var u:unidades(c)){var cargos=lista(FinCargo.class,"unidadId",u.getId());var vencidos=cargos.stream().filter(x->hoy().isAfter(x.vence)&&saldoReal(x).signum()>0).toList();if(!vencidos.isEmpty())out.add(new Moroso(u.getId(),u.getCodigo(),cargos.stream().map(this::saldoReal).reduce(CERO,BigDecimal::add),vencidos.stream().map(this::saldoReal).reduce(CERO,BigDecimal::add),vencidos.stream().mapToLong(x->java.time.temporal.ChronoUnit.DAYS.between(x.vence,hoy())).max().orElse(0)));}return out;}
 public FinPeriodo cerrar(UUID c,String mes){
   conjunto(c,true);var m=periodo(mes);exigir(m.isBefore(YearMonth.from(hoy())),"Solo se cierran meses finalizados");var per=buscarPeriodo(c,mes);exigir(per!=null&&!per.cerrado,"Periodo inexistente o cerrado");
   // Solo dinero aplicado a obligaciones; los anticipos sin aplicar se mantienen como credito.
   var cargos=lista(FinCargo.class,"conjuntoId",c);var ids=cargos.stream().map(x->x.getId()).toList();var aplicaciones=ids.isEmpty()?List.<FinAplicacion>of():em.createQuery("select a from FinAplicacion a where a.cargoId in :ids and a.fechaAplicacion>=:inicio and a.fechaAplicacion<:fin",FinAplicacion.class).setParameter("ids",ids).setParameter("inicio",m.atDay(1)).setParameter("fin",m.plusMonths(1).atDay(1)).getResultList();
   per.ingresos=aplicaciones.stream().map(x->x.monto).reduce(CERO,BigDecimal::add);var p=buscar(FinPresupuesto.class,per.presupuestoId);per.reserva=FinanzasCalculos.mora(per.ingresos,p.reservaPct);per.comun=per.ingresos.subtract(per.reserva);per.cerrado=true;per.fechaCierre=hoy();
   if(per.reserva.signum()>0)movimiento(c,mes,"RESERVA",per.reserva,"Cierre mensual",null);if(per.comun.signum()>0)movimiento(c,mes,"COMUN",per.comun,"Cierre mensual (sin egresos HU-05)",null);return per;
 }
 private void movimiento(UUID c,String mes,String fondo,BigDecimal valor,String concepto,String acta){var f=new FinFondo();f.conjuntoId=c;f.mes=mes;f.fondo=fondo;f.monto=valor;f.concepto=concepto;f.acta=acta;em.persist(f);}
 public record FondoDto(String fondo,BigDecimal monto,String concepto,String acta){}
 public void retiroFondo(UUID c,FondoDto d){conjunto(c,true);exigir(Set.of("RESERVA","COMUN").contains(d.fondo),"Fondo invalido");var m=monto(d.monto);var saldo=lista(FinFondo.class,"conjuntoId",c).stream().filter(f->f.fondo.equals(d.fondo)).map(f->f.monto).reduce(CERO,BigDecimal::add);exigir(saldo.compareTo(m)>=0,"Saldo de fondo insuficiente");movimiento(c,YearMonth.from(hoy()).toString(),d.fondo,m.negate(),texto(d.concepto,200),texto(d.acta,180));}
 public record UnidadResumen(UUID id,String codigo,BigDecimal alicuota){}
 public record ExtraVista(String id,String mes,String concepto,String acta,LocalDate vence,BigDecimal total,int viviendas){}
 private List<ExtraVista> extras(UUID c){
   var grupos=new TreeMap<String,List<FinCargo>>();
   for(var cargo:lista(FinCargo.class,"conjuntoId",c))if(cargo.tipo.equals("EXTRAORDINARIA"))grupos.computeIfAbsent(cargo.clave,k->new ArrayList<>()).add(cargo);
   return grupos.entrySet().stream().map(e->{var cargos=e.getValue();var primero=cargos.get(0);return new ExtraVista(e.getKey(),primero.mes,primero.concepto,primero.acta,primero.vence,cargos.stream().map(x->x.monto).reduce(CERO,BigDecimal::add),cargos.size());}).toList();
 }
 public record Resumen(List<FinRubro> rubros,List<FinPresupuesto> presupuestos,List<FinPartida> partidas,List<FinPeriodo> periodos,List<UnidadResumen> unidades,List<FinFondo> fondos,List<PagoVista> pendientes,List<Moroso> morosos,List<ExtraVista> extraordinarias){}
 @Transactional(readOnly=true)
 public Resumen resumen(UUID c){conjunto(c,false);var ps=lista(FinPresupuesto.class,"conjuntoId",c);var partidas=ps.stream().flatMap(p->lista(FinPartida.class,"presupuestoId",p.getId()).stream()).toList();var pendientes=lista(FinPago.class,"conjuntoId",c).stream().filter(p->p.situacion.equals("PENDIENTE")).map(p->new PagoVista(p.getId(),p.unidadId,p.monto,p.disponible,p.metodo,p.referencia,p.situacion,p.recibo,p.fecha,p.fechaAprobacion,p.mime!=null,p.motivo)).toList();return new Resumen(lista(FinRubro.class,"conjuntoId",c),ps,partidas,lista(FinPeriodo.class,"conjuntoId",c),unidades(c).stream().map(u->new UnidadResumen(u.getId(),u.getCodigo(),u.getAlicuotaPct())).toList(),lista(FinFondo.class,"conjuntoId",c),pendientes,morosidad(c),extras(c));}
 @Transactional(readOnly=true)
 public FinPago comprobante(UUID id,UUID usuario,boolean admin){var p=buscar(FinPago.class,id);if(!admin){propio(unidad(p.unidadId,false),usuario);if(!usuario.equals(p.solicitante))throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.FORBIDDEN,"Comprobante de otro usuario");}exigir(p.comprobante!=null,"Sin comprobante");return p;}
 @Transactional(readOnly=true)
 public byte[] recibo(UUID id,UUID usuario,boolean admin){var p=buscar(FinPago.class,id);var u=unidad(p.unidadId,false);if(!admin)propio(u,usuario);exigir(p.situacion.equals("APROBADO"),"Recibo disponible solo para pagos aprobados");return FinanzasPdf.crear("RECIBO "+p.recibo,List.of(u.getConjunto().getNombre(),"Vivienda: "+u.getCodigo(),"Fecha de registro: "+p.fecha,"Fecha de aprobacion: "+p.fechaAprobacion,"Valor recibido: USD "+p.monto,"Metodo: "+p.metodo,"Saldo a favor sin aplicar: USD "+p.disponible,"Documento de gestion interna."));}
 @Transactional(readOnly=true)
 public byte[] certificado(UUID uid,UUID usuario,boolean admin){var u=unidad(uid,false);if(!admin)propio(u,usuario);var s=solvencia(uid);exigir(s.alDia,"No se puede emitir certificado: existen obligaciones o mes sin generar");return FinanzasPdf.crear("CERTIFICADO DE ESTAR AL DIA",List.of(u.getConjunto().getNombre(),"Vivienda: "+u.getCodigo(),"Fecha consulta: "+hoy(),"Saldo pendiente: USD "+s.saldoPendiente,"La vivienda se encuentra al dia segun los registros financieros.","Certificado de consulta interna; no contiene firma electronica."));}
 @Transactional(readOnly=true)
 public List<UUID> automaticos(){return em.createQuery("select p.conjuntoId from FinPresupuesto p where p.anio=:a and p.automatico=true",UUID.class).setParameter("a",hoy().getYear()).getResultList();}
 public void actualizarMoras(UUID c){conjunto(c,true);for(var u:unidades(c)){unidad(u.getId(),true);aplicarCreditos(u.getId());}}
}
