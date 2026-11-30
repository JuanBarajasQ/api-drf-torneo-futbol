from django.contrib import admin
from .models import Equipo, Jugador, Partido


@admin.register(Equipo)
class EquipoAdmin(admin.ModelAdmin):
    list_display = ("id", "nombre", "ciudad", "creado_por")
    search_fields = ("nombre", "ciudad", "creado_por__username", "creado_por__email")
    list_filter = ("ciudad",)
    readonly_fields = ("creado_por",)


@admin.register(Jugador)
class JugadorAdmin(admin.ModelAdmin):
    list_display = ("id", "nombre", "numero", "posicion", "equipo", "creado_por")
    search_fields = ("nombre", "equipo__nombre", "creado_por__username", "creado_por__email")
    list_filter = ("posicion", "equipo")
    readonly_fields = ("creado_por",)


@admin.register(Partido)
class PartidoAdmin(admin.ModelAdmin):
    list_display = ("id", "local", "visitante", "fecha", "estadio", "estado", "goles_local", "goles_visitante", "creado_por")
    search_fields = ("local__nombre", "visitante__nombre", "estadio", "creado_por__username", "creado_por__email")
    list_filter = ("estado", "fecha", "local", "visitante")
    readonly_fields = ("creado_por",)
