package ec.edu.espe.conjunto.service.impl;

import ec.edu.espe.conjunto.dto.UnidadInmobiliariaRespuesta;
import ec.edu.espe.conjunto.dto.UnidadInmobiliariaSolicitud;
import ec.edu.espe.conjunto.entity.Bloque;
import ec.edu.espe.conjunto.entity.ConjuntoHabitacional;
import ec.edu.espe.conjunto.entity.Etapa;
import ec.edu.espe.conjunto.entity.Manzana;
import ec.edu.espe.conjunto.entity.Piso;
import ec.edu.espe.conjunto.entity.UnidadInmobiliaria;
import ec.edu.espe.conjunto.repository.UnidadInmobiliariaRepository;
import ec.edu.espe.conjunto.service.UnidadInmobiliariaService;
import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Service;

@Service
public class UnidadInmobiliariaServiceImpl extends CrudServiceImpl<UnidadInmobiliaria, UnidadInmobiliariaSolicitud, UnidadInmobiliariaRespuesta>
        implements UnidadInmobiliariaService {
    public UnidadInmobiliariaServiceImpl(UnidadInmobiliariaRepository repository, EntityManager entityManager) {
        super(repository, entityManager, UnidadInmobiliaria.class);
    }

    @Override
    protected UnidadInmobiliaria nuevaEntidad() {
        return new UnidadInmobiliaria();
    }

    @Override
    protected void aplicar(UnidadInmobiliaria entidad, UnidadInmobiliariaSolicitud solicitud) {
        ConjuntoHabitacional conjunto = buscar(ConjuntoHabitacional.class, solicitud.conjuntoId());
        Etapa etapa = buscar(Etapa.class, solicitud.etapaId());
        Manzana manzana = buscar(Manzana.class, solicitud.manzanaId());
        Bloque bloque = buscar(Bloque.class, solicitud.bloqueId());
        Piso piso = buscar(Piso.class, solicitud.pisoId());
        if (etapa != null) validarRelacion(conjunto, etapa.getConjunto(), "La etapa debe pertenecer al conjunto");
        if (manzana != null) {
            validarRelacion(conjunto, manzana.getConjunto(), "La manzana debe pertenecer al conjunto");
            validarRelacion(etapa, manzana.getEtapa(), "La manzana debe pertenecer a la etapa indicada");
        }
        Bloque bloqueDelPiso = piso == null ? null : piso.getBloque();
        if (piso != null) validarRelacion(bloque, bloqueDelPiso, "El piso debe pertenecer al bloque indicado");
        Bloque bloqueAsociado = bloque == null ? bloqueDelPiso : bloque;
        if (bloqueAsociado != null) {
            validarRelacion(conjunto, bloqueAsociado.getConjunto(), "El bloque debe pertenecer al conjunto");
            validarRelacion(manzana, bloqueAsociado.getManzana(), "El bloque debe pertenecer a la manzana indicada");
            Etapa etapaDelBloque = bloqueAsociado.getEtapa();
            if (etapaDelBloque == null && bloqueAsociado.getManzana() != null) etapaDelBloque = bloqueAsociado.getManzana().getEtapa();
            validarRelacion(etapa, etapaDelBloque, "El bloque debe pertenecer a la etapa indicada");
        }

        entidad.setConjunto(conjunto);
        entidad.setEtapa(etapa);
        entidad.setManzana(manzana);
        entidad.setBloque(bloque);
        entidad.setPiso(piso);
        entidad.setCodigo(solicitud.codigo().trim());
        entidad.setTipoUnidad(solicitud.tipoUnidad());
        entidad.setAreaM2(solicitud.areaM2());
        entidad.setAlicuotaPct(solicitud.alicuotaPct());
        if (solicitud.estadoOcupacion() != null) entidad.setEstadoOcupacion(solicitud.estadoOcupacion());
        entidad.setDescripcion(solicitud.descripcion() == null ? null : solicitud.descripcion().trim());
        if (solicitud.estado() != null) entidad.setEstado(solicitud.estado());
    }

    @Override
    protected UnidadInmobiliariaRespuesta respuesta(UnidadInmobiliaria entidad) {
        return new UnidadInmobiliariaRespuesta(
                entidad.getId(),
                idDe(entidad.getConjunto()),
                idDe(entidad.getEtapa()),
                idDe(entidad.getManzana()),
                idDe(entidad.getBloque()),
                idDe(entidad.getPiso()),
                entidad.getCodigo(),
                entidad.getTipoUnidad(),
                entidad.getAreaM2(),
                entidad.getAlicuotaPct(),
                entidad.getEstadoOcupacion(),
                entidad.getDescripcion(),
                entidad.getEstado(), entidad.getCreatedAt(), entidad.getUpdatedAt(), entidad.getVersion());
    }
}
