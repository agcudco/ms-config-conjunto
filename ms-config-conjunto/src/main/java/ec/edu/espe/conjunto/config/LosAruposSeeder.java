package ec.edu.espe.conjunto.config;

import ec.edu.espe.conjunto.entity.Bloque;
import ec.edu.espe.conjunto.entity.ConjuntoHabitacional;
import ec.edu.espe.conjunto.entity.Etapa;
import ec.edu.espe.conjunto.entity.Manzana;
import ec.edu.espe.conjunto.entity.Piso;
import ec.edu.espe.conjunto.entity.UnidadInmobiliaria;
import ec.edu.espe.conjunto.enums.CategoriaProyecto;
import ec.edu.espe.conjunto.enums.TipoBloque;
import ec.edu.espe.conjunto.enums.TipoProyecto;
import ec.edu.espe.conjunto.enums.TipoUnidad;
import ec.edu.espe.conjunto.repository.ConjuntoHabitacionalRepository;
import jakarta.persistence.EntityManager;
import java.math.BigDecimal;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "app.seed.los-arupos.enabled", havingValue = "true", matchIfMissing = true)
public class LosAruposSeeder implements ApplicationRunner {

    private static final String CODIGO_CONJUNTO = "LOS-ARUPOS";

    private final ConjuntoHabitacionalRepository conjuntos;
    private final EntityManager entityManager;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (conjuntos.existsByCodigoIgnoreCase(CODIGO_CONJUNTO)) {
            return;
        }

        ConjuntoHabitacional conjunto = new ConjuntoHabitacional();
        conjunto.setCodigo(CODIGO_CONJUNTO);
        conjunto.setNombre("Conjunto Residencial Los Arupos");
        conjunto.setDescripcion("Conjunto mixto de viviendas y departamentos");
        conjunto.setCategoriaProyecto(CategoriaProyecto.CONJUNTO);
        conjunto.setTipoProyecto(TipoProyecto.MIXTO);
        entityManager.persist(conjunto);

        Etapa etapaViviendas = crearEtapa(conjunto, "ETP-001", "Etapa 1");
        Manzana viviendas = crearManzana(etapaViviendas, "A", "Manzana A - Viviendas");
        for (int numero = 1; numero <= 4; numero++) {
            UnidadInmobiliaria casa = nuevaUnidad(conjunto, "A-0" + numero, TipoUnidad.CASA, 120);
            casa.setManzana(viviendas);
            entityManager.persist(casa);
        }

        Etapa etapaEdificios = crearEtapa(conjunto, "ETP-002", "Etapa 2");
        Manzana edificios = crearManzana(etapaEdificios, "B", "Manzana B - Bloques y torres");
        crearEdificio(edificios, "BL-A", "Bloque A", TipoBloque.BLOQUE, 3);
        crearEdificio(edificios, "TR-B", "Torre B", TipoBloque.TORRE, 4);
    }

    private Etapa crearEtapa(ConjuntoHabitacional conjunto, String codigo, String nombre) {
        Etapa etapa = new Etapa();
        etapa.setConjunto(conjunto);
        etapa.setCodigo(codigo);
        etapa.setNombre(nombre);
        entityManager.persist(etapa);
        return etapa;
    }

    private Manzana crearManzana(Etapa etapa, String codigo, String nombre) {
        Manzana manzana = new Manzana();
        manzana.setConjunto(etapa.getConjunto());
        manzana.setEtapa(etapa);
        manzana.setCodigo(codigo);
        manzana.setNombre(nombre);
        entityManager.persist(manzana);
        return manzana;
    }

    private void crearEdificio(Manzana manzana, String codigo, String nombre, TipoBloque tipo, int niveles) {
        Bloque edificio = new Bloque();
        edificio.setConjunto(manzana.getConjunto());
        edificio.setManzana(manzana);
        edificio.setCodigo(codigo);
        edificio.setNombre(nombre);
        edificio.setTipoBloque(tipo);
        entityManager.persist(edificio);

        for (int nivel = 1; nivel <= niveles; nivel++) {
            Piso piso = new Piso();
            piso.setBloque(edificio);
            piso.setNumeroNivel(nivel);
            piso.setCodigo("P" + nivel);
            entityManager.persist(piso);

            UnidadInmobiliaria departamento = nuevaUnidad(
                    manzana.getConjunto(), codigo + "-" + (nivel * 100 + 1), TipoUnidad.DEPARTAMENTO, 85);
            departamento.setPiso(piso);
            entityManager.persist(departamento);
        }
    }

    private UnidadInmobiliaria nuevaUnidad(
            ConjuntoHabitacional conjunto, String codigo, TipoUnidad tipo, int areaM2) {
        UnidadInmobiliaria unidad = new UnidadInmobiliaria();
        unidad.setConjunto(conjunto);
        unidad.setCodigo(codigo);
        unidad.setTipoUnidad(tipo);
        unidad.setAreaM2(BigDecimal.valueOf(areaM2));
        return unidad;
    }
}
