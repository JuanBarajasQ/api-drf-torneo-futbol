from django.db.models import ProtectedError, Q
from django_filters.rest_framework import DjangoFilterBackend
from drf_spectacular.utils import extend_schema
from rest_framework import filters, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .filters import JugadorFilter, PartidoFilter
from .models import Equipo, Jugador, Partido
from .permissions import EsPropietarioOReadOnly
from .serializers import (
    EquipoSerializer,
    JugadorSerializer,
    PartidoSerializer,
    RegistrarResultadoSerializer,
)


class ProtectDeleteMixin:
    """Reto opcional: responder 400 amigable cuando un registro protegido no pueda borrarse."""
    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError as error:
            elementos = len(error.protected_objects)
            return Response(
                {
                    "detail": f"No se puede eliminar este registro porque tiene {elementos} registro(s) asociado(s)."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )


class YoView(APIView):
    """
    Endpoint para consultar los datos del usuario autenticado.
    200 con token válido, 401 si falta o es inválido.
    """
    permission_classes = [IsAuthenticated]

    @extend_schema(
        summary="Usuario actual autenticado",
        description="Devuelve el id, uid, nombre y correo del usuario verificado.",
        responses={
            200: {
                "type": "object",
                "properties": {
                    "id": {"type": "integer"},
                    "uid": {"type": "string"},
                    "nombre": {"type": "string"},
                    "correo": {"type": "string"},
                },
            },
            401: {"type": "object", "properties": {"detail": {"type": "string"}}},
        },
    )
    def get(self, request):
        user = request.user
        return Response(
            {
                "id": user.id,
                "uid": user.username,
                "nombre": user.first_name or user.username,
                "correo": user.email,
            },
            status=status.HTTP_200_OK,
        )


class EquipoViewSet(ProtectDeleteMixin, viewsets.ModelViewSet):
    queryset = Equipo.objects.all()
    serializer_class = EquipoSerializer
    permission_classes = [EsPropietarioOReadOnly]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["nombre", "ciudad"]
    ordering_fields = ["nombre", "ciudad"]
    ordering = ["nombre"]

    def perform_create(self, serializer):
        serializer.save(creado_por=self.request.user)

    @extend_schema(
        summary="Listar partidos de un equipo",
        description="Devuelve todos los partidos donde el equipo participa como local o como visitante.",
        responses={200: PartidoSerializer(many=True)},
    )
    @action(detail=True, methods=["get"], url_path="partidos")
    def partidos(self, request, pk=None):
        equipo = self.get_object()
        partidos = Partido.objects.filter(Q(local=equipo) | Q(visitante=equipo)).select_related("local", "visitante")
        serializer = PartidoSerializer(partidos, many=True)
        return Response(serializer.data)


class JugadorViewSet(ProtectDeleteMixin, viewsets.ModelViewSet):
    """
    Recurso principal:
    - Filtros: equipo y posicion
    - Búsqueda: por nombre
    - Ordenación: por numero y nombre
    - Orden por defecto: numero
    """
    queryset = Jugador.objects.select_related("equipo").all()
    serializer_class = JugadorSerializer
    permission_classes = [EsPropietarioOReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = JugadorFilter
    search_fields = ["nombre"]
    ordering_fields = ["numero", "nombre"]
    ordering = ["numero"]

    def perform_create(self, serializer):
        serializer.save(creado_por=self.request.user)


class PartidoViewSet(ProtectDeleteMixin, viewsets.ModelViewSet):
    queryset = Partido.objects.select_related("local", "visitante").all()
    serializer_class = PartidoSerializer
    permission_classes = [EsPropietarioOReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = PartidoFilter
    search_fields = ["estadio", "local__nombre", "visitante__nombre"]
    ordering_fields = ["fecha", "goles_local", "goles_visitante"]
    ordering = ["fecha"]

    def perform_create(self, serializer):
        serializer.save(creado_por=self.request.user)

    @extend_schema(
        summary="Registrar resultado de un partido",
        description="Recibe goles_local y goles_visitante, guarda el marcador y actualiza el estado a jugado.",
        request=RegistrarResultadoSerializer,
        responses={200: PartidoSerializer, 400: dict, 403: dict},
    )
    @action(detail=True, methods=["post"], url_path="registrar-resultado")
    def registrar_resultado(self, request, pk=None):
        # self.get_object() evalúa check_object_permissions(request, obj)
        # retornando 403 automáticamente si el usuario no es obj.creado_por
        partido = self.get_object()

        if partido.estado == "jugado" or partido.goles_local is not None or partido.goles_visitante is not None:
            return Response(
                {"estado": ["El partido ya tenía un resultado registrado."]},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = RegistrarResultadoSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        partido.goles_local = serializer.validated_data["goles_local"]
        partido.goles_visitante = serializer.validated_data["goles_visitante"]
        partido.estado = "jugado"
        partido.save()

        salida = PartidoSerializer(partido)
        return Response(salida.data, status=status.HTTP_200_OK)
