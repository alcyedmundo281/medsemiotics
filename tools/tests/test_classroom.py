"""El plan de Classroom debe ser coherente con el sílabo, el sitio y los artículos."""

from __future__ import annotations

from datetime import date, timedelta

from casos.articulo import leer_articulos
from casos.compilar import RAIZ, Rutas
from classroom.__main__ import CURSO, SILABO
from classroom.plan import construir
from classroom.portal import generar
from classroom.validar import MESES, cargar, contraste_silabo, errores


def _dia_mes_anio(fecha: date) -> str:
    """Fecha como la escribe el sílabo: «02 dic 2026».

    Las pruebas derivan las fechas del plan en vez de fijarlas: así un cambio de
    cronograma no las rompe y siguen comprobando lo que dicen comprobar.
    """
    mes = next(nombre for nombre, numero in MESES.items() if numero == fecha.month)
    return f"{fecha.day:02d} {mes} {fecha.year}"


def test_plan_real_es_coherente() -> None:
    plan = cargar(CURSO)
    articulos = leer_articulos(Rutas(RAIZ).posts)
    assert errores(plan, RAIZ, set(articulos)) == []


def test_actividad_se_conserva_al_regenerar_portal_y_plan() -> None:
    plan = cargar(CURSO)
    articulos = leer_articulos(Rutas(RAIZ).posts)
    actividad = plan.sesiones[0].actividad
    assert actividad == "medicina_y_datos/sesion-1/index.html"
    html = generar(plan, RAIZ, articulos)
    con_actividad = [s for s in plan.sesiones if s.actividad]
    assert con_actividad
    for sesion in con_actividad:
        assert f'href="{sesion.actividad}"' in html
        assert f"Abrir actividad de la sesión {sesion.n}" in html
    for sesion in plan.sesiones:
        if not sesion.actividad:
            assert f"Abrir actividad de la sesión {sesion.n}" not in html
    assert 'class="fas fa-play-circle mr-2" aria-hidden="true"' in html
    css = (RAIZ / "assets" / "tailwind.css").read_text(encoding="utf-8")
    assert ".bg-indigo-700" in css
    ops = construir(plan, {key: value.slug for key, value in articulos.items()})
    assert ops["topics"][0]["materiales"][0]["link"]["url"] == plan.curso.base_url + actividad


def test_detecta_actividad_inexistente() -> None:
    plan = cargar(CURSO)
    roto = plan.model_copy(
        update={
            "sesiones": [
                plan.sesiones[0].model_copy(update={"actividad": "no-existe.html"}),
                *plan.sesiones[1:],
            ]
        }
    )
    articulos = leer_articulos(Rutas(RAIZ).posts)
    assert "Sesión 1: actividad inexistente no-existe.html" in errores(roto, RAIZ, set(articulos))


def test_plan_detecta_fecha_fuera_de_miercoles() -> None:
    plan = cargar(CURSO)
    roto = plan.model_copy(
        update={
            "sesiones": [
                plan.sesiones[0].model_copy(
                    update={"fecha": plan.sesiones[1].fecha.replace(day=19)}
                ),
                *plan.sesiones[1:],
            ]
        }
    )
    assert any("no es miércoles" in e for e in errores(roto, RAIZ, {"HM:6009"}))


def test_tareas_quedan_en_borrador_con_vencimiento_local() -> None:
    plan = cargar(CURSO)
    slugs = {c: "x" for s in plan.sesiones for c in s.condiciones}
    ops = construir(plan, slugs)
    assert all(t["state"] == "DRAFT" for t in ops["courseWork"])
    ultima = plan.tareas[-1]
    entrega = next(s for s in plan.sesiones if s.n == ultima.sesion_entrega)
    assert ops["courseWork"][-1]["dueAt"] == f"{entrega.fecha.isoformat()}T21:30:00-05:00"


def test_plan_coincide_con_el_silabo() -> None:
    plan = cargar(CURSO)
    assert contraste_silabo(plan, SILABO.read_text(encoding="utf-8")) == []


def test_contraste_detecta_fecha_y_caso_distintos() -> None:
    plan = cargar(CURSO)
    silabo = SILABO.read_text(encoding="utf-8")
    tercera = plan.sesiones[2]
    otro_dia = tercera.fecha + timedelta(days=1)
    roto = silabo.replace(
        f"| 3 · {_dia_mes_anio(tercera.fecha)}", f"| 3 · {_dia_mes_anio(otro_dia)}"
    ).replace("HM6044", "HM6099")
    fallos = contraste_silabo(plan, roto)
    assert any("Sesión 3" in f and otro_dia.isoformat() in f for f in fallos)
    assert any("Sesión 7" in f for f in fallos)


def test_detecta_entregas_distintas_en_el_silabo() -> None:
    plan = cargar(CURSO)
    silabo = SILABO.read_text(encoding="utf-8")
    tarea = next(t for t in plan.tareas if t.id == "informe_caso_u1")
    entrega = next(s for s in plan.sesiones if s.n == tarea.sesion_entrega)
    fecha = _dia_mes_anio(entrega.fecha)
    roto = silabo.replace(
        f"{fecha} (s{tarea.sesion_entrega})", f"{fecha} (s{tarea.sesion_entrega + 1})"
    )
    fallos = contraste_silabo(plan, roto)
    assert any("informe_caso_u1" in f for f in fallos)
    sin_tabla = silabo.replace("| Proyecto integrador (parejas)", "| Otro nombre")
    assert any("proyecto_integrador" in f for f in contraste_silabo(plan, sin_tabla))
